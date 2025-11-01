import { BookStatus } from '../../../domain/entities/book-status.enum';

export class BookDto {
  id!: string;
  title!: string;
  author!: string;
  isbn!: string | null;
  status!: BookStatus;
  addedAt!: Date;
  completedAt!: Date | null;
  progressPercentage!: number | null;
  progressCurrentPage!: number | null;
  progressNotes!: string | null;
}

