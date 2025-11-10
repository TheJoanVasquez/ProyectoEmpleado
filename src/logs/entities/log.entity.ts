import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, Index } from 'typeorm';

export enum LogStatus {
  SUCCESS = 'SUCCESS',
  FAILURE = 'FAILURE',
}

@Entity('logs')
export class Log {
  @PrimaryGeneratedColumn('uuid')
  log_id: string;

  @Column()
  actor_user_id: string;

  @Column()
  action: string;

  @Index()
  @Column({ type: 'uuid', nullable: true })
  org_id?: string | null;

  @Index()
  @Column({ type: 'varchar', length: 120, nullable: true })
  resource?: string | null;

  @Index()
  @Column({ type: 'uuid', nullable: true })
  resource_id?: string | null;

  @Index()
  @Column({ type: 'enum', enum: LogStatus, nullable: true })
  status?: LogStatus | null;

  @Column({ type: 'varchar', length: 64, nullable: true })
  request_id?: string | null;

  @Column({ type: 'varchar', length: 64, nullable: true })
  ip_address?: string | null;

  @Column({ type: 'varchar', length: 180, nullable: true })
  user_agent?: string | null;

  @Column({ type: 'varchar', length: 40, nullable: true })
  module?: string | null;

  @Column({ type: 'text', nullable: true })
  context?: string;

  @Column({ type: 'jsonb', nullable: true })
  old_values?: Record<string, any> | null;

  @Column({ type: 'jsonb', nullable: true })
  new_values?: Record<string, any> | null;

  @Column({ type: 'text', nullable: true })
  note?: string;

  @CreateDateColumn()
  @Index()
  created_at: Date;
}
