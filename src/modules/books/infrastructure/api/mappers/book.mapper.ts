import { Book } from '../../../domain/entities/book';
import { BookDto } from '../dtos/book.dto';

export class BookMapper {
  static toDto(book: Book): BookDto {
    const dto = new BookDto();
    dto.id = book.id;
    dto.title = book.title;
    dto.author = book.author;
    dto.isbn = book.isbn;
    dto.status = book.status;
    dto.addedAt = book.addedAt;
    dto.completedAt = book.completedAt;

    const progress = book.progress;
    if (progress !== null) {
      dto.progressPercentage = progress.getPercentage();
      dto.progressCurrentPage = progress.getCurrentPage();
      dto.progressNotes = progress.getNotes();
    } else {
      dto.progressPercentage = null;
      dto.progressCurrentPage = null;
      dto.progressNotes = null;
    }

    return dto;
  }

  static toDtoList(books: Book[]): BookDto[] {
    return books.map((book) => this.toDto(book));
  }
}

