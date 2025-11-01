import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { randomUUID } from 'crypto';
import { getTestDataSource } from '../../../../../setup/integration-setup';
import { AddBookHandler } from 'src/modules/books/application/commands/add-book/add-book.handler';
import { AddBookCommand } from 'src/modules/books/application/commands/add-book/add-book.command';
import { BookRepository } from 'src/modules/books/infrastructure/persistence/repositories/book.repository';
import { BookEntity } from 'src/modules/books/infrastructure/persistence/entities/book.entity';
import { IEventBus } from 'src/infrastructure/messaging/event-bus.interface';
import { BookAdded } from 'src/modules/books/domain/events/book-added';

describe('AddBookHandler Integration', () => {
  let handler: AddBookHandler;
  let repository: BookRepository;
  let typeOrmRepository: Repository<BookEntity>;
  let eventBus: IEventBus;
  let publishedEvents: any[];

  beforeEach(async () => {
    const dataSource = getTestDataSource();
    typeOrmRepository = dataSource.getRepository(BookEntity);
    publishedEvents = [];

    const mockEventBus: IEventBus = {
      publish: jest.fn().mockImplementation(async (event) => {
        publishedEvents.push(event);
      }),
      publishAll: jest.fn().mockImplementation(async (events) => {
        publishedEvents.push(...events);
      }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AddBookHandler,
        BookRepository,
        {
          provide: getRepositoryToken(BookEntity),
          useValue: typeOrmRepository,
        },
        {
          provide: 'IBookRepository',
          useClass: BookRepository,
        },
        {
          provide: 'IEventBus',
          useValue: mockEventBus,
        },
      ],
    }).compile();

    handler = module.get<AddBookHandler>(AddBookHandler);
    repository = module.get<BookRepository>(BookRepository);
    eventBus = module.get<IEventBus>('IEventBus');

    await typeOrmRepository.clear();
  });

  describe('execute', () => {
    it('creates book and persists to database', async () => {
      const bookId = randomUUID();
      const command = new AddBookCommand();
      command.id = bookId;
      command.title = 'Integration Test Book';
      command.author = 'Integration Author';
      command.isbn = '978-0-666666-66-6';

      await handler.execute(command);

      const saved = await repository.findById(bookId);
      expect(saved).not.toBeNull();
      expect(saved?.title).toBe('Integration Test Book');
      expect(saved?.author).toBe('Integration Author');
      expect(saved?.isbn).toBe('978-0-666666-66-6');
    });

    it('publishes BookAdded domain event', async () => {
      const bookId = randomUUID();
      const command = new AddBookCommand();
      command.id = bookId;
      command.title = 'Event Test Book';
      command.author = 'Event Author';
      command.isbn = null;

      await handler.execute(command);

      expect(eventBus.publishAll).toHaveBeenCalled();
      expect(publishedEvents).toHaveLength(1);
      expect(publishedEvents[0]).toBeInstanceOf(BookAdded);
      expect(publishedEvents[0].aggregateId).toBe(bookId);
    });

    it('creates book without ISBN', async () => {
      const bookId = randomUUID();
      const command = new AddBookCommand();
      command.id = bookId;
      command.title = 'No ISBN Book';
      command.author = 'No ISBN Author';
      command.isbn = null;

      await handler.execute(command);

      const saved = await repository.findById(bookId);
      expect(saved?.isbn).toBeNull();
    });
  });
});

