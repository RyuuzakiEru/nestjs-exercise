import { Book } from '../../../domain/entities/book';
import { BookStatus } from '../../../domain/entities/book-status.enum';
import { ReadingProgress } from '../../../domain/value-objects/reading-progress';
import { BookEntity } from '../entities/book.entity';

export class BookMapper {
  static toDomain(entity: BookEntity): Book {
    const progress =
      entity.progressPercentage !== null && entity.progressCurrentPage !== null
        ? ReadingProgress.from(
            entity.progressPercentage,
            entity.progressCurrentPage,
            entity.progressNotes,
          )
        : null;

    return Book.from(
      entity.id,
      entity.title,
      entity.author,
      entity.isbn,
      entity.status as BookStatus,
      entity.addedAt,
      entity.completedAt,
      progress,
    );
  }

  static toEntity(book: Book): BookEntity {
    const entity = new BookEntity();
    entity.id = book.id;
    entity.title = book.title;
    entity.author = book.author;
    entity.isbn = book.isbn;
    entity.status = book.status;
    entity.addedAt = book.addedAt;
    entity.completedAt = book.completedAt;

    const progress = book.progress;
    if (progress !== null) {
      entity.progressPercentage = progress.getPercentage();
      entity.progressCurrentPage = progress.getCurrentPage();
      entity.progressNotes = progress.getNotes();
    } else {
      entity.progressPercentage = null;
      entity.progressCurrentPage = null;
      entity.progressNotes = null;
    }

    return entity;
  }
}

