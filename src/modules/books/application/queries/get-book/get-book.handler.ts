import { Injectable, NotFoundException, Inject } from '@nestjs/common';
import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { IBookRepository } from '../../../domain/repositories/book-repository.interface';
import { BookDto } from '../../../infrastructure/api/dtos';
import { BookMapper } from '../../../infrastructure/api/mappers';
import { GetBookQuery } from './get-book.query';

@Injectable()
@QueryHandler(GetBookQuery)
export class GetBookHandler implements IQueryHandler<GetBookQuery> {
  constructor(
    @Inject('IBookRepository')
    private readonly bookRepository: IBookRepository,
  ) {}

  async execute(query: GetBookQuery): Promise<BookDto> {
    const book = await this.bookRepository.findById(query.id);
    if (!book) {
      throw new NotFoundException(`Book with ID ${query.id} not found`);
    }
    return BookMapper.toDto(book);
  }
}

