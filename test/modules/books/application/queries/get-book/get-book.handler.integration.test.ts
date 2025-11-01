import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { randomUUID } from 'crypto';
import { getTestDataSource } from '../../../../../setup/integration-setup';
import { GetBookHandler } from 'src/modules/books/application/queries/get-book/get-book.handler';
import { GetBookQuery } from 'src/modules/books/application/queries/get-book/get-book.query';
import { BookRepository } from 'src/modules/books/infrastructure/persistence/repositories/book.repository';
import { BookEntity } from 'src/modules/books/infrastructure/persistence/entities/book.entity';
import { Book } from 'src/modules/books/domain/entities/book';

describe('GetBookHandler Integration', () => {
  let handler: GetBookHandler;
  let repository: BookRepository;
  let typeOrmRepository: Repository<BookEntity>;

  beforeEach(async () => {
    const dataSource = getTestDataSource();
    typeOrmRepository = dataSource.getRepository(BookEntity);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetBookHandler,
        BookRepository,
        {
          provide: getRepositoryToken(BookEntity),
          useValue: typeOrmRepository,
        },
        {
          provide: 'IBookRepository',
          useClass: BookRepository,
        },
      ],
    }).compile();

    handler = module.get<GetBookHandler>(GetBookHandler);
    repository = module.get<BookRepository>(BookRepository);

    await typeOrmRepository.clear();
  });

  describe('execute', () => {
    it('returns book DTO when book exists', async () => {
      const bookId = randomUUID();
      const book = Book.create(bookId, 'Query Test Book', 'Query Author', '978-0-777777-77-7');
      await repository.save(book);

      const query = new GetBookQuery();
      query.id = bookId;

      const result = await handler.execute(query);

      expect(result.id).toBe(bookId);
      expect(result.title).toBe('Query Test Book');
      expect(result.author).toBe('Query Author');
      expect(result.isbn).toBe('978-0-777777-77-7');
      expect(result.status).toBe('TO_READ');
    });

    it('throws NotFoundException when book does not exist', async () => {
      const nonExistentId = randomUUID();
      const query = new GetBookQuery();
      query.id = nonExistentId;

      await expect(handler.execute(query)).rejects.toThrow(NotFoundException);
    });

    it('returns book DTO with progress information', async () => {
      const bookId = randomUUID();
      const book = Book.create(bookId, 'Progress Query Book', 'Progress Author', null);
      book.startReading();
      book.updateProgress(75, 150, 'Almost done');
      await repository.save(book);

      const query = new GetBookQuery();
      query.id = bookId;

      const result = await handler.execute(query);

      expect(result.progressPercentage).toBe(75);
      expect(result.progressCurrentPage).toBe(150);
      expect(result.progressNotes).toBe('Almost done');
    });

    it('returns book DTO with completed status', async () => {
      const bookId = randomUUID();
      const book = Book.create(bookId, 'Completed Query Book', 'Completed Author', '978-0-888888-88-8');
      book.startReading();
      book.complete();
      await repository.save(book);

      const query = new GetBookQuery();
      query.id = bookId;

      const result = await handler.execute(query);

      expect(result.status).toBe('COMPLETED');
      expect(result.completedAt).not.toBeNull();
      expect(result.progressPercentage).toBe(100);
    });
  });
});

