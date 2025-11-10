import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index } from 'typeorm';


export type PayrollStatus = 'OPEN' | 'CLOSED';


@Entity('payroll_runs')
export class PayrollRun {
@PrimaryGeneratedColumn('uuid')
id: string;


@Index()
@Column('uuid')
org_id: string;


@Column('uuid')
payroll_type_id: string; // FK manual, sin cascade


@Column({ type: 'date' })
start_date: string;


@Column({ type: 'date' })
end_date: string;


@Column({ type: 'varchar', length: 16, default: 'OPEN' })
status: PayrollStatus; // OPEN | CLOSED


@CreateDateColumn()
created_at: Date;


@UpdateDateColumn()
updated_at: Date;
}