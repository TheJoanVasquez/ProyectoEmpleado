import { Entity, PrimaryGeneratedColumn, Column, Index } from 'typeorm';

@Entity('payroll_lines')
export class PayrollLine {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index()
  @Column('uuid')
  org_id: string;

  @Index()
  @Column('uuid')
  payroll_run_id: string;

  @Index()
  @Column('uuid')
  employee_id: string;

  // === NUEVOS CAMPOS PARA CANTIDADES ===
  @Column({ type: 'numeric', precision: 5, scale: 2, default: 0 })
  days_worked: string; // ej. 15.00

  @Column({ type: 'numeric', precision: 8, scale: 2, default: 0 })
  overtime_hours: string; // ej. 12.50

  // 👇 NUEVO: guarda el resultado del cálculo (deducciones legales + extras)
  @Column({ type: 'jsonb', nullable: true })
  breakdown?: any; // {gross, total_deductions_crc, breakdown:{ccss_worker_crc,...}}

  // (Opcional) desgloses para el PDF
  @Column({ type: 'jsonb', nullable: true })
  earnings_detail?: any; // [{concept:'Bonificación X', qty:'', amount:15000}, ...]

  @Column({ type: 'jsonb', nullable: true })
  deductions_detail?: any; // [{concept:'CCSS', amount:50000}, ...]

  @Column({ type: 'numeric', precision: 12, scale: 2, default: 0 })
  base_salary: string;

  @Column({ type: 'numeric', precision: 12, scale: 2, default: 0 })
  overtime: string;

  @Column({ type: 'numeric', precision: 12, scale: 2, default: 0 })
  deductions: string;

  @Column({ type: 'numeric', precision: 12, scale: 2, default: 0 })
  bonuses: string;

  @Column({ type: 'numeric', precision: 12, scale: 2, default: 0 })
  net_pay: string;
}
