import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('action_documents')
export class ActionDocument {
  @PrimaryGeneratedColumn('uuid')
  action_doc_id: string;

  @Column()
  action_id: string;

  @Column()
  file_name: string;

  @Column({ type: 'date' })
  uploaded_at: Date;

  @CreateDateColumn()
  created_at: Date;
}
