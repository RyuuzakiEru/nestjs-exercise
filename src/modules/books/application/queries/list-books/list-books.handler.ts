import { Injectable, Inject } from '@nestjs/common';
import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { IBookRepository } from '../../../domain/repositories/book-repository.interface';
import { BookDto, PaginatedResponseDto, SortField, SortOrder } from '../../../infrastructure/api/dtos';
import { BookMapper } from '../../../infrastructure/api/mappers';
import { ListBooksQuery } from './list-books.query';
import { Book } from '../../../domain/entities/book';

@Injectable()
@QueryHandler(ListBooksQuery)
export class ListBooksHandler implements IQueryHandler<ListBooksQuery> {
  constructor(
    @Inject('IBookRepository')
    private readonly bookRepository: IBookRepository,
  ) {}

  async execute(query: ListBooksQuery): Promise<PaginatedResponseDto<BookDto>> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const offset = (page - 1) * limit;

    let books = await this.bookRepository.findAll();

    if (query.filters) {
      books = this.applyFilters(books, query.filters);
    }

    if (query.sort) {
      books = this.applySorting(books, query.sort);
    }

    const total = books.length;
    const paginatedBooks = books.slice(offset, offset + limit);
    const totalPages = Math.ceil(total / limit);

    return {
      data: BookMapper.toDtoList(paginatedBooks),
      page,
      limit,
      total,
      totalPages,
    };
  }

  private applyFilters(
    books: Book[],
    filters: NonNullable<ListBooksQuery['filters']>,
  ): Book[] {
    let filtered = books;

    if (filters.status) {
      filtered = filtered.filter((book) => book.status === filters.status);
    }

    if (filters.author) {
      const authorLower = filters.author.toLowerCase();
      filtered = filtered.filter((book) =>
        book.author.toLowerCase().includes(authorLower),
      );
    }

    if (filters.addedAfter) {
      filtered = filtered.filter(
        (book) => book.addedAt >= filters.addedAfter!,
      );
    }

    if (filters.addedBefore) {
      filtered = filtered.filter(
        (book) => book.addedAt <= filters.addedBefore!,
      );
    }

    if (filters.completedAfter) {
      filtered = filtered.filter((book) => {
        const completedAt = book.completedAt;
        return completedAt !== null && completedAt >= filters.completedAfter!;
      });
    }

    if (filters.completedBefore) {
      filtered = filtered.filter((book) => {
        const completedAt = book.completedAt;
        return completedAt !== null && completedAt <= filters.completedBefore!;
      });
    }

    return filtered;
  }

  private applySorting(
    books: Book[],
    sort: NonNullable<ListBooksQuery['sort']>,
  ): Book[] {
    const sorted = [...books];
    const sortField = sort.sortBy ?? SortField.ADDED_AT;
    const sortOrder = sort.sortOrder ?? SortOrder.DESC;

    sorted.sort((a, b) => {
      let comparison = 0;

      switch (sortField) {
        case SortField.TITLE:
          comparison = a.title.localeCompare(b.title);
          break;
        case SortField.AUTHOR:
          comparison = a.author.localeCompare(b.author);
          break;
        case SortField.ADDED_AT:
          comparison = a.addedAt.getTime() - b.addedAt.getTime();
          break;
        case SortField.COMPLETED_AT: {
          const aCompleted = a.completedAt;
          const bCompleted = b.completedAt;
          if (aCompleted === null && bCompleted === null) {
            comparison = 0;
          } else if (aCompleted === null) {
            comparison = 1;
          } else if (bCompleted === null) {
            comparison = -1;
          } else {
            comparison = aCompleted.getTime() - bCompleted.getTime();
          }
          break;
        }
      }

      return sortOrder === SortOrder.ASC ? comparison : -comparison;
    });

    return sorted;
  }
}

