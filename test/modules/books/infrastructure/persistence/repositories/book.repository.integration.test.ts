import { DataSource, Repository } from 'typeorm';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { randomUUID } from 'crypto';
import { getTestDataSource } from '../../../../../setup/integration-setup';
import { BookRepository } from 'src/modules/books/infrastructure/persistence/repositories/book.repository';
import { BookEntity } from 'src/modules/books/infrastructure/persistence/entities/book.entity';
import { Book } from 'src/modules/books/domain/entities/book';
import { BookStatus } from 'src/modules/books/domain/entities/book-status.enum';

describe('BookRepository Integration', () => {
  let repository: BookRepository;
  let typeOrmRepository: Repository<BookEntity>;
  let dataSource: DataSource;

  beforeEach(async () => {
    dataSource = getTestDataSource();
    typeOrmRepository = dataSource.getRepository(BookEntity);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BookRepository,
        {
          provide: getRepositoryToken(BookEntity),
          useValue: typeOrmRepository,
        },
      ],
    }).compile();

    repository = module.get<BookRepository>(BookRepository);
    await typeOrmRepository.clear();
  });

  describe('save', () => {
    it('persists book to database', async () => {
      const bookId = randomUUID();
      const book = Book.create(bookId, 'Test Book', 'Test Author', '978-0-123456-78-9');

      await repository.save(book);

      const entity = await typeOrmRepository.findOne({ where: { id: bookId } });
      expect(entity).not.toBeNull();
      expect(entity?.title).toBe('Test Book');
      expect(entity?.author).toBe('Test Author');
      expect(entity?.isbn).toBe('978-0-123456-78-9');
      expect(entity?.status).toBe(BookStatus.TO_READ);
    });

    it('updates existing book in database', async () => {
      const bookId = randomUUID();
      const book = Book.create(bookId, 'Original Title', 'Original Author', '978-0-123456-78-9');
      await repository.save(book);

      book.startReading();
      await repository.save(book);

      const entity = await typeOrmRepository.findOne({ where: { id: bookId } });
      expect(entity?.status).toBe(BookStatus.READING);
      expect(entity?.progressPercentage).toBe(0);
      expect(entity?.progressCurrentPage).toBe(0);
    });
  });

  describe('findById', () => {
    it('retrieves book from database', async () => {
      const bookId = randomUUID();
      const book = Book.create(bookId, 'Find Test', 'Find Author', '978-0-987654-32-1');
      await repository.save(book);

      const found = await repository.findById(bookId);

      expect(found).not.toBeNull();
      expect(found?.id).toBe(bookId);
      expect(found?.title).toBe('Find Test');
      expect(found?.author).toBe('Find Author');
      expect(found?.status).toBe(BookStatus.TO_READ);
    });

    it('returns null when book not found', async () => {
      const nonExistentId = randomUUID();
      const found = await repository.findById(nonExistentId);

      expect(found).toBeNull();
    });
  });

  describe('findByIsbn', () => {
    it('retrieves book by ISBN from database', async () => {
      const bookId = randomUUID();
      const isbn = '978-0-111222-33-4';
      const book = Book.create(bookId, 'ISBN Test', 'ISBN Author', isbn);
      await repository.save(book);

      const found = await repository.findByIsbn(isbn);

      expect(found).not.toBeNull();
      expect(found?.isbn).toBe(isbn);
      expect(found?.title).toBe('ISBN Test');
    });

    it('returns null when ISBN not found', async () => {
      const found = await repository.findByIsbn('978-0-999999-99-9');

      expect(found).toBeNull();
    });
  });

  describe('findAll', () => {
    it('retrieves all books from database', async () => {
      const bookId1 = randomUUID();
      const bookId2 = randomUUID();
      const book1 = Book.create(bookId1, 'Book 1', 'Author 1', '978-0-111111-11-1');
      const book2 = Book.create(bookId2, 'Book 2', 'Author 2', '978-0-222222-22-2');
      await repository.save(book1);
      await repository.save(book2);

      const books = await repository.findAll();

      expect(books).toHaveLength(2);
      expect(books.map((b) => b.id)).toContain(bookId1);
      expect(books.map((b) => b.id)).toContain(bookId2);
    });

    it('returns empty array when no books exist', async () => {
      const books = await repository.findAll();

      expect(books).toHaveLength(0);
    });
  });

  describe('delete', () => {
    it('removes book from database', async () => {
      const bookId = randomUUID();
      const book = Book.create(bookId, 'Delete Test', 'Delete Author', '978-0-333333-33-3');
      await repository.save(book);

      await repository.delete(bookId);

      const entity = await typeOrmRepository.findOne({ where: { id: bookId } });
      expect(entity).toBeNull();
    });
  });

  describe('book with progress', () => {
    it('persists and retrieves book with reading progress', async () => {
      const bookId = randomUUID();
      const book = Book.create(bookId, 'Progress Book', 'Progress Author', '978-0-444444-44-4');
      book.startReading();
      book.updateProgress(50, 100, 'Halfway through');
      await repository.save(book);

      const found = await repository.findById(bookId);

      expect(found?.status).toBe(BookStatus.READING);
      const progress = found?.progress;
      expect(progress?.getPercentage()).toBe(50);
      expect(progress?.getCurrentPage()).toBe(100);
      expect(progress?.getNotes()).toBe('Halfway through');
    });

    it('persists and retrieves completed book', async () => {
      const bookId = randomUUID();
      const book = Book.create(bookId, 'Completed Book', 'Completed Author', '978-0-555555-55-5');
      book.startReading();
      book.complete();
      await repository.save(book);

      const found = await repository.findById(bookId);

      expect(found?.status).toBe(BookStatus.COMPLETED);
      expect(found?.completedAt).not.toBeNull();
      const progress = found?.progress;
      expect(progress?.getPercentage()).toBe(100);
    });
  });
});

