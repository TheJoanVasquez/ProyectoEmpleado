import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn
} from 'typeorm';

@Entity('record_documents')
export class RecordDocument {
  @PrimaryGeneratedColumn('uuid')
  doc_id: string;

  @Column()
  record_id: string;

  @Column()
  type: string;

  @Column()
  file_name: string;

  @Column()
  version: number;

  @Column({ type: 'date' })
  uploaded_at: Date;

  @Column()
  uploaded_by: string;

  @CreateDateColumn()
  created_at: Date;
}
