import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { BookRepository } from '../../../../../../src/modules/books/infrastructure/persistence/repositories/book.repository';
import { BookEntity } from '../../../../../../src/modules/books/infrastructure/persistence/entities/book.entity';
import { Book } from '../../../../../../src/modules/books/domain/entities/book';
import { BookStatus } from '../../../../../../src/modules/books/domain/entities/book-status.enum';
import { BookMapper } from '../../../../../../src/modules/books/infrastructure/persistence/mappers/book.mapper';

describe('BookRepository', () => {
  let repository: BookRepository;

  const mockTypeOrmRepository = {
    save: jest.fn(),
    findOne: jest.fn(),
    find: jest.fn(),
    delete: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BookRepository,
        {
          provide: getRepositoryToken(BookEntity),
          useValue: mockTypeOrmRepository,
        },
      ],
    }).compile();

    repository = module.get<BookRepository>(BookRepository);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('save', () => {
    it('saves a book entity', async () => {
      const book = Book.create('123', 'Title', 'Author', 'ISBN');
      const entity = BookMapper.toEntity(book);
      mockTypeOrmRepository.save.mockResolvedValue(entity);

      await repository.save(book);

      expect(mockTypeOrmRepository.save).toHaveBeenCalledWith(entity);
    });
  });

  describe('findById', () => {
    it('returns book when found', async () => {
      const entity = new BookEntity();
      entity.id = '123';
      entity.title = 'Title';
      entity.author = 'Author';
      entity.isbn = 'ISBN';
      entity.status = BookStatus.TO_READ;
      entity.addedAt = new Date();
      entity.completedAt = null;
      entity.progressPercentage = null;
      entity.progressCurrentPage = null;
      entity.progressNotes = null;
      mockTypeOrmRepository.findOne.mockResolvedValue(entity);

      const result = await repository.findById('123');

      expect(result).not.toBeNull();
      expect(result?.id).toBe('123');
      expect(mockTypeOrmRepository.findOne).toHaveBeenCalledWith({
        where: { id: '123' },
      });
    });

    it('returns null when not found', async () => {
      mockTypeOrmRepository.findOne.mockResolvedValue(null);

      const result = await repository.findById('123');

      expect(result).toBeNull();
    });
  });

  describe('findAll', () => {
    it('returns all books', async () => {
      const entity1 = new BookEntity();
      entity1.id = '123';
      entity1.title = 'Title 1';
      entity1.author = 'Author 1';
      entity1.isbn = 'ISBN1';
      entity1.status = BookStatus.TO_READ;
      entity1.addedAt = new Date();
      entity1.completedAt = null;
      entity1.progressPercentage = null;
      entity1.progressCurrentPage = null;
      entity1.progressNotes = null;

      const entity2 = new BookEntity();
      entity2.id = '456';
      entity2.title = 'Title 2';
      entity2.author = 'Author 2';
      entity2.isbn = 'ISBN2';
      entity2.status = BookStatus.TO_READ;
      entity2.addedAt = new Date();
      entity2.completedAt = null;
      entity2.progressPercentage = null;
      entity2.progressCurrentPage = null;
      entity2.progressNotes = null;

      mockTypeOrmRepository.find.mockResolvedValue([entity1, entity2]);

      const result = await repository.findAll();

      expect(result).toHaveLength(2);
      expect(result[0]?.id).toBe('123');
      expect(result[1]?.id).toBe('456');
    });
  });

  describe('delete', () => {
    it('deletes a book', async () => {
      mockTypeOrmRepository.delete.mockResolvedValue({ affected: 1 });

      await repository.delete('123');

      expect(mockTypeOrmRepository.delete).toHaveBeenCalledWith('123');
    });
  });
});

