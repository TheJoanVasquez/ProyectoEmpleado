import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index } from 'typeorm';


export type PayrollPeriodicity = 'WEEKLY' | 'BIWEEKLY' | 'MONTHLY';


@Entity('payroll_types')
export class PayrollType {
@PrimaryGeneratedColumn('uuid')
id: string;


@Index()
@Column('uuid')
org_id: string;


@Column({ type: 'varchar', length: 120 })
name: string;


@Column({ type: 'varchar', length: 16 })
periodicity: PayrollPeriodicity; // WEEKLY | BIWEEKLY | MONTHLY


@Column({ type: 'text', nullable: true })
description?: string | null;


@CreateDateColumn()
created_at: Date;


@UpdateDateColumn()
updated_at: Date;
}