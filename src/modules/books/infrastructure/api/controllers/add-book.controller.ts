import {
  Controller,
  Post,
  Body,
  HttpCode,
  HttpStatus,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { AddBookCommand } from '../../../application/commands/add-book/add-book.command';
import { GetBookQuery } from '../../../application/queries/get-book/get-book.query';
import { BookDto } from '../dtos';

@Controller('books')
export class AddBookController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @UsePipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }))
  async createBook(@Body() command: AddBookCommand): Promise<BookDto> {
    await this.commandBus.execute(command);
    const query = new GetBookQuery();
    query.id = command.id;
    return this.queryBus.execute(query);
  }
}

