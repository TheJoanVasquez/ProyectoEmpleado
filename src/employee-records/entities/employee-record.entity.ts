import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn
} from 'typeorm';

@Entity('employee_records')
export class EmployeeRecord {
  @PrimaryGeneratedColumn('uuid')
  record_id: string;

  @Column()
  employee_id: string;

  @CreateDateColumn()
  created_at: Date;

  @Column()
  status: string;
}
