import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

export type AmountType = 'PERCENT' | 'FIXED';

@Index(['org_id', 'employee_id', 'start_date', 'end_date'])
@Entity('active_deductions')
export class ActiveDeduction {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid')
  org_id: string;

  @Column('uuid')
  employee_id: string;

  @Column('uuid')
  rule_id: string;

  @Column({ type: 'enum', enum: ['PERCENT', 'FIXED'] })
  amount_type: AmountType;

  // Si PERCENT => 0..100; si FIXED => monto CRC
  @Column({ type: 'numeric', precision: 12, scale: 2, default: 0 })
  amount_value: number;

  // Tope opcional por asignación
  @Column({ type: 'numeric', precision: 12, scale: 2, nullable: true })
  cap: number | null;

  // Vigencia
  @Column({ type: 'date' })
  start_date: string;

  @Column({ type: 'date', nullable: true })
  end_date: string | null;

  // Estado
  @Column({ type: 'boolean', default: true, name: 'is_active' })
  is_active: boolean;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
