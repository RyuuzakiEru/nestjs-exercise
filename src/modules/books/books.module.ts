import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BookEntity } from './infrastructure/persistence/entities/book.entity';
import { BookRepository } from './infrastructure/persistence/repositories/book.repository';
import {
  AddBookHandler,
  StartReadingHandler,
  UpdateProgressHandler,
  CompleteBookHandler,
  RemoveBookHandler,
} from './application/commands';
import { GetBookHandler, ListBooksHandler } from './application/queries';
import { EventBusModule } from '../../infrastructure/messaging';
import {
  AddBookController,
  GetBookController,
  ListBooksController,
  StartReadingController,
  UpdateProgressController,
  CompleteBookController,
  DeleteBookController,
} from './infrastructure/api/controllers';

const CommandHandlers = [
  AddBookHandler,
  StartReadingHandler,
  UpdateProgressHandler,
  CompleteBookHandler,
  RemoveBookHandler,
];

const QueryHandlers = [GetBookHandler, ListBooksHandler];

@Module({
  imports: [
    CqrsModule,
    TypeOrmModule.forFeature([BookEntity]),
    EventBusModule,
  ],
  controllers: [
    AddBookController,
    GetBookController,
    ListBooksController,
    StartReadingController,
    UpdateProgressController,
    CompleteBookController,
    DeleteBookController,
  ],
  providers: [
    {
      provide: 'IBookRepository',
      useClass: BookRepository,
    },
    BookRepository,
    ...CommandHandlers,
    ...QueryHandlers,
  ],
  exports: ['IBookRepository', BookRepository],
})
export class BooksModule {}

