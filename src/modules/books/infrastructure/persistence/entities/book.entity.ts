import {
  Entity,
  PrimaryColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { BookStatus } from '../../../domain/entities/book-status.enum';

@Entity('books')
export class BookEntity {
  @PrimaryColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 255 })
  title!: string;

  @Column({ type: 'varchar', length: 255 })
  author!: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  isbn!: string | null;

  @Column({ type: 'varchar', length: 255 })
  status!: BookStatus;

  @Column({ type: 'timestamp' })
  addedAt!: Date;

  @Column({ type: 'timestamp', nullable: true })
  completedAt!: Date | null;

  @Column({ type: 'int', nullable: true })
  progressPercentage!: number | null;

  @Column({ type: 'int', nullable: true })
  progressCurrentPage!: number | null;

  @Column({ type: 'text', nullable: true })
  progressNotes!: string | null;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}

