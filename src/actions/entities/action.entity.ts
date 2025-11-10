import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn
} from 'typeorm';

@Entity('actions')
export class Action {
  @PrimaryGeneratedColumn('uuid')
  action_id: string;

  @Column()
  employee_id: string;

  @Column()
  action_type: string;

  @Column({ type: 'date' })
  action_date: string;

  @Column({ type: 'date' })
  execution_date: string;

  @Column()
  approved_by: string;

  @Column()
  status: string;

  @CreateDateColumn()
  created_at: Date;
}
