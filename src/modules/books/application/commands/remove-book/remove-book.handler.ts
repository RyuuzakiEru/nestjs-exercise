import { Injectable, NotFoundException, Inject } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { IBookRepository } from '../../../domain/repositories/book-repository.interface';
import { RemoveBookCommand } from './remove-book.command';

@Injectable()
@CommandHandler(RemoveBookCommand)
export class RemoveBookHandler implements ICommandHandler<RemoveBookCommand> {
  constructor(
    @Inject('IBookRepository')
    private readonly bookRepository: IBookRepository,
  ) {}

  async execute(command: RemoveBookCommand): Promise<void> {
    const book = await this.bookRepository.findById(command.id);
    if (!book) {
      throw new NotFoundException(`Book with ID ${command.id} not found`);
    }
    await this.bookRepository.delete(command.id);
  }
}

