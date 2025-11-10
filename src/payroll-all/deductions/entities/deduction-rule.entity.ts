import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

export type DeductionRuleType = 'PERCENT' | 'FIXED' | 'FORMULA';

@Index(['org_id', 'name'], { unique: false })
@Entity('deduction_rules')
export class DeductionRule {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid')
  org_id: string;

  @Column({ type: 'varchar', length: 120 })
  name: string;

  @Column({ type: 'enum', enum: ['PERCENT', 'FIXED', 'FORMULA'] })
  type: DeductionRuleType;

  // Para PERCENT: porcentaje (0–100). Para FIXED: monto en CRC. Para FORMULA: valor base (opcional).
  @Column({ type: 'numeric', precision: 12, scale: 2, default: 0 })
  value: number;

  // Tope opcional
  @Column({ type: 'numeric', precision: 12, scale: 2, nullable: true })
  cap: number | null;

  // Vigencia
  @Column({ type: 'date' })
  valid_from: string;

  @Column({ type: 'date', nullable: true })
  valid_to: string | null;

  // Reglas del sistema (solo lectura)
  @Column({ type: 'boolean', default: false })
  system: boolean;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
