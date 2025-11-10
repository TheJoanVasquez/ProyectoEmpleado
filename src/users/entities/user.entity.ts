import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  OneToOne,
  JoinColumn,
  Unique,
} from 'typeorm';
import { Employee } from '../../employees/entities/employee.entity';

@Entity({ name: 'users' })
@Unique(['username'])
@Unique(['email'])
export class User {
  @PrimaryGeneratedColumn('uuid', { name: 'user_id' })
  id: string;

  @OneToOne(() => Employee, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'employee_id' })
  employee?: Employee;

  // --- Datos de usuario base ---
  @Column({ type: 'varchar', length: 100 })
  username: string;

  // Campo de contraseña (mapea el nombre que usa tu compañera)
  @Column({ type: 'varchar', length: 255, name: 'password_hash' })
  passwordHash: string;

  // Tu campo "rol"
  @Column({ type: 'varchar', length: 50, nullable: true })
  role: string;

  // --- Campos adicionales que necesita tu compañera ---
  @Column({ type: 'varchar', length: 255, nullable: true })
  email: string;

  @Column({ type: 'boolean', name: 'is_active', default: true })
  isActive: boolean;

  @Column({ type: 'timestamp', name: 'last_login', nullable: true })
  lastLogin: Date;

  // --- Timestamps estándar ---
  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', nullable: true })
  updatedAt: Date;

  @DeleteDateColumn({ name: 'deleted_at', nullable: true })
  deletedAt: Date;
}
