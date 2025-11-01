import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';

describe('BooksController (e2e)', () => {
  let app: INestApplication;

  const mockEventBus = {
    publish: jest.fn().mockResolvedValue(undefined),
    publishAll: jest.fn().mockResolvedValue(undefined),
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider('IEventBus')
      .useValue(mockEventBus)
      .compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );

    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /books', () => {
    it('creates a new book', () => {
      const bookData = {
        id: '123e4567-e89b-12d3-a456-426614174000',
        title: 'Test Book',
        author: 'Test Author',
        isbn: '978-0-123456-78-9',
      };

      return request(app.getHttpServer())
        .post('/books')
        .send(bookData)
        .expect(201)
        .expect((res) => {
          expect(res.body).toHaveProperty('id', bookData.id);
          expect(res.body).toHaveProperty('title', bookData.title);
          expect(res.body).toHaveProperty('author', bookData.author);
          expect(res.body).toHaveProperty('status', 'TO_READ');
        });
    });

    it('rejects invalid data', () => {
      const invalidData = {
        id: 'invalid-id',
        title: '',
      };

      return request(app.getHttpServer())
        .post('/books')
        .send(invalidData)
        .expect(400);
    });
  });

  describe('GET /books/:id', () => {
    it('returns a book by id', () => {
      const bookId = '123e4567-e89b-12d3-a456-426614174000';

      return request(app.getHttpServer())
        .get(`/books/${bookId}`)
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('id');
        });
    });

    it('returns 404 for non-existent book', () => {
      const bookId = '999e9999-e99b-99d9-a999-999999999999';

      return request(app.getHttpServer()).get(`/books/${bookId}`).expect(404);
    });
  });

  describe('GET /books', () => {
    it('returns paginated list of books', () => {
      return request(app.getHttpServer())
        .get('/books')
        .query({ page: 1, limit: 10 })
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('data');
          expect(res.body).toHaveProperty('page', 1);
          expect(res.body).toHaveProperty('limit', 10);
          expect(res.body).toHaveProperty('total');
          expect(res.body).toHaveProperty('totalPages');
          expect(Array.isArray(res.body.data)).toBe(true);
        });
    });

    it('filters books by status', () => {
      return request(app.getHttpServer())
        .get('/books')
        .query({ filters: { status: 'TO_READ' } })
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('data');
          expect(Array.isArray(res.body.data)).toBe(true);
        });
    });

    it('sorts books by addedAt desc', () => {
      return request(app.getHttpServer())
        .get('/books')
        .query({ sort: { sortBy: 'addedAt', sortOrder: 'DESC' } })
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('data');
          expect(Array.isArray(res.body.data)).toBe(true);
        });
    });
  });

  describe('PUT /books/:id/start-reading', () => {
    it('starts reading a book', () => {
      const bookId = '123e4567-e89b-12d3-a456-426614174000';

      return request(app.getHttpServer())
        .put(`/books/${bookId}/start-reading`)
        .expect(204);
    });
  });

  describe('PATCH /books/:id/progress', () => {
    it('updates reading progress', () => {
      const bookId = '123e4567-e89b-12d3-a456-426614174000';
      const progressData = {
        percentage: 50,
        currentPage: 100,
        notes: 'Halfway through',
      };

      return request(app.getHttpServer())
        .patch(`/books/${bookId}/progress`)
        .send(progressData)
        .expect(204);
    });

    it('rejects invalid progress data', () => {
      const bookId = '123e4567-e89b-12d3-a456-426614174000';
      const invalidData = {
        percentage: 150,
        currentPage: -1,
      };

      return request(app.getHttpServer())
        .patch(`/books/${bookId}/progress`)
        .send(invalidData)
        .expect(400);
    });
  });

  describe('PUT /books/:id/complete', () => {
    it('completes a book', () => {
      const bookId = '123e4567-e89b-12d3-a456-426614174000';

      return request(app.getHttpServer())
        .put(`/books/${bookId}/complete`)
        .expect(204);
    });
  });

  describe('DELETE /books/:id', () => {
    it('deletes a book', () => {
      const bookId = '123e4567-e89b-12d3-a456-426614174000';

      return request(app.getHttpServer())
        .delete(`/books/${bookId}`)
        .expect(204);
    });
  });
});

