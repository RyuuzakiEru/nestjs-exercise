import { Controller, Get, Param } from '@nestjs/common';
import { QueryBus } from '@nestjs/cqrs';
import { GetBookQuery } from '../../../application/queries/get-book/get-book.query';
import { BookDto } from '../dtos';

@Controller('books')
export class GetBookController {
  constructor(private readonly queryBus: QueryBus) {}

  @Get(':id')
  async getBook(@Param('id') id: string): Promise<BookDto> {
    const query = new GetBookQuery();
    query.id = id;
    return this.queryBus.execute(query);
  }
}

