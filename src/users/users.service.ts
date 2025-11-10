import {
  Injectable,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { LogsService } from '../logs/logs.service';
import { HistoriesService } from '../histories/histories.service';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User) private readonly repo: Repository<User>,
    private readonly logs: LogsService,
    private readonly histories: HistoriesService,
  ) {}

  /**
   * Crea un usuario aceptando:
   * - dto.password (tu shape)
   * - dto.passwordHash (shape de tu compañera)
   * La entidad usa la propiedad "id" (columna 'user_id') y "passwordHash" (columna 'password_hash').
   */
  async create(dto: CreateUserDto): Promise<User> {
    // 1) validar username único
    const exists = await this.repo.findOne({
      where: { username: dto.username },
      withDeleted: false,
    });
    if (exists) {
      throw new ConflictException('Username ya existe');
    }

    // 2) normalizar password → passwordHash de la entidad
    const normalizedPasswordHash = dto.password ?? (dto as any).passwordHash;

    // 3) construir entidad
    const user = this.repo.create({
      username: dto.username,
      passwordHash: normalizedPasswordHash, // la entidad debe tener "passwordHash"
      role: dto.role,
      // Soporta ambos esquemas: relación o campo plano.
      // Si tu entidad tiene relación: se asigna "employee".
      // Si tu entidad tiene string employee_id: se ignora "employee" y toma "employee_id".
      employee: dto.employee_id ? ({ id: dto.employee_id } as any) : undefined,
      employee_id: (dto as any).employee_id, // si tu entidad aún usa string, lo toma; si no, se ignora
    } as Partial<User>);

    // 4) guardar
    const saved = await this.repo.save(user);

    // 5) logs + histories (usar saved.id, NO saved.user_id)
    await this.logs.createLog(
      dto.actor_user_id ?? saved.id,
      'USER_CREATE',
      saved,
    );
    await this.histories.createHistory('user', saved.id, 'CREATED', saved);

    return saved;
  }

  async findAll(): Promise<User[]> {
    return this.repo.find();
  }

  async findOne(id: string): Promise<User> {
    // usar { id } (propiedad de la entidad), no { user_id: id }
    const user = await this.repo.findOne({ where: { id } });
    if (!user) throw new NotFoundException('Usuario no encontrado');
    return user;
  }

  /**
   * Actualiza un usuario. Normaliza passwordHash y valida cambio de username.
   */
  async update(id: string, dto: UpdateUserDto): Promise<User> {
    const user = await this.findOne(id);

    // 1) si viene username y cambia, validar duplicado
    if (dto.username && dto.username !== user.username) {
      const usernameTaken = await this.repo.findOne({
        where: { username: dto.username },
        withDeleted: false,
      });
      if (usernameTaken) {
        throw new ConflictException('Username ya existe');
      }
    }

    // 2) normalizar password → passwordHash
    const normalizedPasswordHash =
      dto.password ?? (dto as any).passwordHash ?? user['passwordHash'];

    // 3) separar campos que no se deben asignar directos
    const { actor_user_id, password, passwordHash, ...rest } = dto as any;

    // 4) aplicar cambios permitidos
    Object.assign(user, rest);

    // asignar passwordHash si llegó
    if (normalizedPasswordHash) {
      (user as any).passwordHash = normalizedPasswordHash;
    }

    // soportar ambos esquemas de empleado
    if ((dto as any).employee_id) {
      // si la entidad tiene relación:
      (user as any).employee = { id: (dto as any).employee_id } as any;
      // si la entidad tiene campo plano:
      (user as any).employee_id = (dto as any).employee_id;
    }

    // 5) guardar
    const saved = await this.repo.save(user);

    // 6) logs + histories (usar id)
    await this.logs.createLog(actor_user_id ?? id, 'USER_UPDATE', dto);
    await this.histories.createHistory('user', id, 'UPDATED', dto);

    return saved;
  }

  /**
   * Eliminación directa. Si luego migras a soft delete, cambia a repo.softDelete(id).
   */
  async remove(id: string, actor_user_id?: string): Promise<void> {
    // opcional: validar existencia
    await this.findOne(id);

    await this.repo.delete(id);

    await this.logs.createLog(actor_user_id ?? id, 'USER_DELETE', { user_id: id });
    await this.histories.createHistory('user', id, 'DELETED');
  }
}
