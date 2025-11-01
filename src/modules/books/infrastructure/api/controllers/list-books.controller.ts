import { Controller, Get, Query } from '@nestjs/common';
import { QueryBus } from '@nestjs/cqrs';
import { ListBooksQuery } from '../../../application/queries/list-books/list-books.query';
import { BookDto, PaginatedResponseDto } from '../dtos';

@Controller('books')
export class ListBooksController {
  constructor(private readonly queryBus: QueryBus) {}

  @Get()
  async listBooks(
    @Query() query: ListBooksQuery,
  ): Promise<PaginatedResponseDto<BookDto>> {
    return this.queryBus.execute(query);
  }
}

