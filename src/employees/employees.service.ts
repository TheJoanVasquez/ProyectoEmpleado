import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull, DataSource } from 'typeorm';
import { Employee } from './entities/employee.entity';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { UpdateEmployeeDto } from './dto/update-employee.dto';
import { LogsService } from '../logs/logs.service';
import { HistoriesService } from '../histories/histories.service';

@Injectable()
export class EmployeesService {
  constructor(
    @InjectRepository(Employee)
    private readonly repo: Repository<Employee>,
    private readonly logs: LogsService,
    private readonly histories: HistoriesService,
    private readonly dataSource: DataSource,
  ) {}

  /**
   * Crea un empleado (nuevo o reactivado) usando transacciones.
   * Incluye registro en historial y bitácora.
   * Si algo falla, todo se revierte con rollback.
   */
  async create(dto: CreateEmployeeDto): Promise<Employee | any> {
    if (!dto.org_id || !dto.first_name || !dto.last_name) {
      throw new BadRequestException('Campos requeridos faltantes');
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const existing = await queryRunner.manager.findOne(Employee, {
        where: [
          { org_id: dto.org_id, national_id: dto.national_id },
          { org_id: dto.org_id, email: dto.email },
        ],
        withDeleted: true,
      });

      if (existing && existing.deleted_at) {
        // --- snapshot ANTES de reactivar (para log) ---
        const beforeRestore = { ...existing };

        existing.deleted_at = null;
        existing.status = 'Activo';

        existing.first_name = dto.first_name;
        existing.middle_name = dto.middle_name;
        existing.last_name = dto.last_name;
        existing.national_id = dto.national_id;
        existing.email = dto.email;
        existing.phone = dto.phone;
        existing.address = dto.address;
        existing.hire_date = new Date(dto.hire_date);
        existing.termination_date = dto.termination_date ? new Date(dto.termination_date) : null;
        existing.employment_type = dto.employment_type;
        existing.contract_type = dto.contract_type;
        existing.salary = dto.salary;
        existing.department_id = dto.department_id;
        existing.position_id = dto.position_id;

        const restored = await queryRunner.manager.save(existing);

        const message = 'Empleado ya estaba registrado y fue reactivado automáticamente.';

        // ⬇️ Log: mantenemos tu acción, solo añadimos old/new en context
        await this.logs.createLog(dto.org_id, 'EMPLOYEE_RESTORED', {
          org_id: dto.org_id,
          old: beforeRestore,
          new: restored,
          note: message,
        }, queryRunner);

        await this.histories.createHistory('employee', restored.employee_id, 'RESTORED', {
          ...restored,
          note: message,
        }, queryRunner);

        await queryRunner.commitTransaction();

        return {
          ...restored,
          message,
        };
      }

      if (existing) {
        throw new ConflictException('national_id o email ya existe en esta organización');
      }

      const employee = queryRunner.manager.create(Employee, {
        ...dto,
        status: 'Activo',
      });

      const saved = await queryRunner.manager.save(employee);

      // ⬇️ CREATE: sin cambiar tu lógica, añadimos org_id al context (new lo rellena el service por fallback)
      await this.logs.createLog(dto.org_id, 'EMPLOYEE_CREATE', { ...saved, org_id: dto.org_id }, queryRunner);
      await this.histories.createHistory('employee', saved.employee_id, 'CREATED', saved, queryRunner);

      await queryRunner.commitTransaction();
      return saved;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw new BadRequestException('Error al crear empleado: ' + error.message);
    } finally {
      await queryRunner.release();
    }
  }

  /**
   * Actualiza un empleado con control de organización.
   * Usa transacción para asegurar consistencia entre empleado, log e historial.
   */
  async update(id: string, org_id: string, dto: UpdateEmployeeDto): Promise<Employee> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const employee = await queryRunner.manager.findOne(Employee, {
        where: { employee_id: id },
      });

      if (!employee) throw new NotFoundException('Empleado no encontrado');
      if (employee.org_id !== org_id) throw new ForbiddenException('No tiene permiso para esta organización');

      if (dto.national_id || dto.email) {
        const conflict = await queryRunner.manager.findOne(Employee, {
          where: [
            { org_id, national_id: dto.national_id },
            { org_id, email: dto.email },
          ],
        });

        if (conflict && conflict.employee_id !== id) {
          throw new ConflictException('national_id o email ya en uso en esta organización');
        }
      }

      // --- snapshot ANTES (sin cambiar tu lógica) ---
      const before = { ...employee };

      Object.assign(employee, dto);
      const saved = await queryRunner.manager.save(employee);

      // ⬇️ Log: misma acción, solo añadimos old/new en el context para que el service llene old_values/new_values
      await this.logs.createLog(org_id, 'EMPLOYEE_UPDATE', {
        org_id,
        old: before,
        new: saved,
      }, queryRunner);

      // Mantengo tu historia tal cual
      await this.histories.createHistory('employee', id, 'UPDATED', dto, queryRunner);

      await queryRunner.commitTransaction();
      return saved;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw new BadRequestException('Error al actualizar empleado: ' + error.message);
    } finally {
      await queryRunner.release();
    }
  }

  // Obtener empleado por ID
  async findById(id: string, org_id: string, includeDeleted = false): Promise<Employee> {
    const employee = await this.repo.findOne({
      where: { employee_id: id, org_id },
      withDeleted: includeDeleted,
    });

    if (!employee) {
      throw new NotFoundException('Empleado no encontrado');
    }

    if (!includeDeleted && employee.deleted_at) {
      throw new NotFoundException('Empleado ha sido eliminado');
    }

    return employee;
  }

  // Obtener todos los empleados por organización (con opción de incluir eliminados)
  async findAllByOrg(org_id: string, includeDeleted = false): Promise<Employee[]> {
    const query = this.repo.createQueryBuilder('e')
      .where('e.org_id = :org_id', { org_id });

    if (!includeDeleted) {
      query.andWhere('e.deleted_at IS NULL');
    }

    return query.orderBy('e.created_at', 'DESC').getMany();
  }

  /**
   * Elimina lógicamente un empleado (soft delete).
   * Usa transacción para asegurar log e historial.
   */
  async remove(id: string, org_id: string): Promise<{ message: string }> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const employee = await queryRunner.manager.findOne(Employee, {
        where: { employee_id: id, org_id },
      });

      if (!employee) {
        throw new NotFoundException('Empleado no encontrado o no pertenece a esta organización');
      }

      // --- snapshot ANTES de eliminar (para log) ---
      const beforeDelete = { ...employee };

      employee.deleted_at = new Date();
      employee.status = 'Inactivo';
      await queryRunner.manager.save(employee);

      // ⬇️ Log: misma acción, solo añadimos old para que el service llene old_values (DELETE)
      await this.logs.createLog(org_id, 'EMPLOYEE_DELETE', {
        org_id,
        old: beforeDelete,
      }, queryRunner);

      await this.histories.createHistory('employee', id, 'DELETED', null, queryRunner);

      await queryRunner.commitTransaction();
      return { message: 'Empleado eliminado correctamente' };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw new BadRequestException('Error al eliminar empleado: ' + error.message);
    } finally {
      await queryRunner.release();
    }
  }
}
