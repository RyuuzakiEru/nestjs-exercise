import { BookStatus } from './book-status.enum';
import { ReadingProgress } from '../value-objects/reading-progress';
import { BookAdded } from '../events/book-added';
import { ReadingStarted } from '../events/reading-started';
import { ReadingCompleted } from '../events/reading-completed';
import { ProgressUpdated } from '../events/progress-updated';

export class Book {
  private domainEvents: Array<
    BookAdded | ReadingStarted | ReadingCompleted | ProgressUpdated
  > = [];

  private constructor(
    private readonly _id: string,
    private _title: string,
    private _author: string,
    private _isbn: string | null,
    private _status: BookStatus,
    private readonly _addedAt: Date,
    private _completedAt: Date | null,
    private _progress: ReadingProgress | null,
  ) {}

  static create(
    id: string,
    title: string,
    author: string,
    isbn: string | null,
  ): Book {
    const book = new Book(
      id,
      title,
      author,
      isbn,
      BookStatus.TO_READ,
      new Date(),
      null,
      null,
    );
    book.addDomainEvent(
      new BookAdded(book._id, book._title, book._author, book._isbn),
    );
    return book;
  }

  static from(
    id: string,
    title: string,
    author: string,
    isbn: string | null,
    status: BookStatus,
    addedAt: Date,
    completedAt: Date | null,
    progress: ReadingProgress | null,
  ): Book {
    return new Book(id, title, author, isbn, status, addedAt, completedAt, progress);
  }

  get id(): string {
    return this._id;
  }

  get title(): string {
    return this._title;
  }

  get author(): string {
    return this._author;
  }

  get isbn(): string | null {
    return this._isbn;
  }

  get status(): BookStatus {
    return this._status;
  }

  get addedAt(): Date {
    return this._addedAt;
  }

  get completedAt(): Date | null {
    return this._completedAt;
  }

  get progress(): ReadingProgress | null {
    return this._progress;
  }

  updateTitle(title: string): void {
    this._title = title;
  }

  updateAuthor(author: string): void {
    this._author = author;
  }

  startReading(): void {
    if (this._status === BookStatus.READING) {
      return;
    }
    if (this._status === BookStatus.COMPLETED) {
      throw new Error('Cannot start reading a completed book');
    }
    this._status = BookStatus.READING;
    this._progress = ReadingProgress.create(0, 0);
    this.addDomainEvent(new ReadingStarted(this._id));
  }

  updateProgress(percentage: number, currentPage: number, notes: string | null = null): void {
    if (this._status !== BookStatus.READING) {
      throw new Error('Can only update progress for books being read');
    }
    const newProgress = ReadingProgress.create(percentage, currentPage, notes);
    this._progress = newProgress;
    this.addDomainEvent(
      new ProgressUpdated(this._id, percentage, currentPage, notes),
    );
  }

  complete(): void {
    if (this._status === BookStatus.COMPLETED) {
      return;
    }
    if (this._status !== BookStatus.READING) {
      throw new Error('Can only complete books that are being read');
    }
    this._status = BookStatus.COMPLETED;
    this._completedAt = new Date();
    if (this._progress) {
      this._progress = this._progress.updateProgress(100, this._progress.getCurrentPage());
    }
    this.addDomainEvent(new ReadingCompleted(this._id));
  }

  abandon(): void {
    if (this._status === BookStatus.ABANDONED) {
      return;
    }
    this._status = BookStatus.ABANDONED;
  }

  getDomainEvents(): Array<BookAdded | ReadingStarted | ReadingCompleted | ProgressUpdated> {
    return [...this.domainEvents];
  }

  clearDomainEvents(): void {
    this.domainEvents = [];
  }

  private addDomainEvent(
    event: BookAdded | ReadingStarted | ReadingCompleted | ProgressUpdated,
  ): void {
    this.domainEvents.push(event);
  }
}

