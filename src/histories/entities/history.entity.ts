import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('histories')
export class History {
  @PrimaryGeneratedColumn('uuid')
  history_id: string;

  @Column()
  subject_type: string; // 'user', 'employee', 'action', 'record', etc.

  @Column()
  subject_id: string; // ID del elemento auditado

  @Column()
  change_type: string; // CREATED, UPDATED, DELETED

  @Column({ type: 'text', nullable: true })
  details?: string; // contenido del cambio

  @CreateDateColumn()
  created_at: Date;
}
