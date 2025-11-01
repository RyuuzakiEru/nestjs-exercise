import { Injectable, Inject } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Book } from '../../../domain/entities/book';
import { IBookRepository } from '../../../domain/repositories/book-repository.interface';
import { IEventBus } from '../../../../../infrastructure/messaging/event-bus.interface';
import { AddBookCommand } from './add-book.command';

@Injectable()
@CommandHandler(AddBookCommand)
export class AddBookHandler implements ICommandHandler<AddBookCommand> {
  constructor(
    @Inject('IBookRepository')
    private readonly bookRepository: IBookRepository,
    @Inject('IEventBus')
    private readonly eventBus: IEventBus,
  ) {}

  async execute(command: AddBookCommand): Promise<void> {
    const book = Book.create(
      command.id,
      command.title,
      command.author,
      command.isbn ?? null,
    );
    await this.bookRepository.save(book);

    const events = book.getDomainEvents();
    book.clearDomainEvents();
    await this.eventBus.publishAll(events);
  }
}

