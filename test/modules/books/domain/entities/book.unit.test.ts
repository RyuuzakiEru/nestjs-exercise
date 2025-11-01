import { Book } from '../../../../../src/modules/books/domain/entities/book';
import { BookStatus } from '../../../../../src/modules/books/domain/entities/book-status.enum';
import { BookAdded } from '../../../../../src/modules/books/domain/events/book-added';
import { ReadingStarted } from '../../../../../src/modules/books/domain/events/reading-started';
import { ReadingCompleted } from '../../../../../src/modules/books/domain/events/reading-completed';
import { ProgressUpdated } from '../../../../../src/modules/books/domain/events';

describe('Book', () => {
  const bookId = '123e4567-e89b-12d3-a456-426614174000';
  const title = 'Test Book';
  const author = 'Test Author';
  const isbn = '978-0-123456-78-9';

  describe('create', () => {
    it('creates a book with TO_READ status', () => {
      const book = Book.create(bookId, title, author, isbn);

      expect(book.id).toBe(bookId);
      expect(book.title).toBe(title);
      expect(book.author).toBe(author);
      expect(book.isbn).toBe(isbn);
      expect(book.status).toBe(BookStatus.TO_READ);
      expect(book.completedAt).toBeNull();
      expect(book.progress).toBeNull();
    });

    it('emits BookAdded domain event', () => {
      const book = Book.create(bookId, title, author, isbn);

      const events = book.getDomainEvents();
      expect(events).toHaveLength(1);
      expect(events[0]).toBeInstanceOf(BookAdded);
      expect(events[0]?.aggregateId).toBe(bookId);
    });
  });

  describe('startReading', () => {
    it('changes status to READING and creates progress', () => {
      const book = Book.create(bookId, title, author, isbn);
      book.clearDomainEvents();

      book.startReading();

      expect(book.status).toBe(BookStatus.READING);
      const progress = book.progress;
      expect(progress).not.toBeNull();
      expect(progress?.getPercentage()).toBe(0);
      expect(progress?.getCurrentPage()).toBe(0);
    });

    it('emits ReadingStarted domain event', () => {
      const book = Book.create(bookId, title, author, isbn);
      book.clearDomainEvents();

      book.startReading();

      const events = book.getDomainEvents();
      expect(events).toHaveLength(1);
      expect(events[0]).toBeInstanceOf(ReadingStarted);
      expect(events[0]?.aggregateId).toBe(bookId);
    });

    it('throws error when trying to start reading a completed book', () => {
      const book = Book.create(bookId, title, author, isbn);
      book.startReading();
      book.complete();
      book.clearDomainEvents();

      expect(() => book.startReading()).toThrow('Cannot start reading a completed book');
    });
  });

  describe('updateProgress', () => {
    it('updates reading progress', () => {
      const book = Book.create(bookId, title, author, isbn);
      book.startReading();
      book.clearDomainEvents();

      book.updateProgress(50, 100, 'Halfway through');

      const progress = book.progress;
      expect(progress?.getPercentage()).toBe(50);
      expect(progress?.getCurrentPage()).toBe(100);
      expect(progress?.getNotes()).toBe('Halfway through');
    });

    it('emits ProgressUpdated domain event', () => {
      const book = Book.create(bookId, title, author, isbn);
      book.startReading();
      book.clearDomainEvents();

      book.updateProgress(50, 100, 'Halfway through');

      const events = book.getDomainEvents();
      expect(events).toHaveLength(1);
      expect(events[0]).toBeInstanceOf(ProgressUpdated);
      const event = events[0] as ProgressUpdated;
      expect(event.aggregateId).toBe(bookId);
      expect(event.percentage).toBe(50);
      expect(event.currentPage).toBe(100);
      expect(event.notes).toBe('Halfway through');
    });

    it('throws error when updating progress for non-reading book', () => {
      const book = Book.create(bookId, title, author, isbn);

      expect(() => book.updateProgress(50, 100)).toThrow(
        'Can only update progress for books being read',
      );
    });
  });

  describe('complete', () => {
    it('changes status to COMPLETED and sets completion date', () => {
      const book = Book.create(bookId, title, author, isbn);
      book.startReading();
      book.clearDomainEvents();

      book.complete();

      expect(book.status).toBe(BookStatus.COMPLETED);
      expect(book.completedAt).not.toBeNull();
      const progress = book.progress;
      expect(progress?.getPercentage()).toBe(100);
    });

    it('emits ReadingCompleted domain event', () => {
      const book = Book.create(bookId, title, author, isbn);
      book.startReading();
      book.clearDomainEvents();

      book.complete();

      const events = book.getDomainEvents();
      expect(events).toHaveLength(1);
      expect(events[0]).toBeInstanceOf(ReadingCompleted);
      expect(events[0]?.aggregateId).toBe(bookId);
    });

    it('throws error when completing a book that is not being read', () => {
      const book = Book.create(bookId, title, author, isbn);

      expect(() => book.complete()).toThrow('Can only complete books that are being read');
    });
  });

  describe('abandon', () => {
    it('changes status to ABANDONED', () => {
      const book = Book.create(bookId, title, author, isbn);
      book.startReading();

      book.abandon();

      expect(book.status).toBe(BookStatus.ABANDONED);
    });
  });

  describe('clearDomainEvents', () => {
    it('removes all domain events', () => {
      const book = Book.create(bookId, title, author, isbn);
      expect(book.getDomainEvents()).toHaveLength(1);

      book.clearDomainEvents();

      expect(book.getDomainEvents()).toHaveLength(0);
    });
  });
});

