import { Injectable, NotFoundException, Inject } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { IBookRepository } from '../../../domain/repositories/book-repository.interface';
import { IEventBus } from '../../../../../infrastructure/messaging/event-bus.interface';
import { CompleteBookCommand } from './complete-book.command';

@Injectable()
@CommandHandler(CompleteBookCommand)
export class CompleteBookHandler implements ICommandHandler<CompleteBookCommand> {
  constructor(
    @Inject('IBookRepository')
    private readonly bookRepository: IBookRepository,
    @Inject('IEventBus')
    private readonly eventBus: IEventBus,
  ) {}

  async execute(command: CompleteBookCommand): Promise<void> {
    const book = await this.bookRepository.findById(command.id);
    if (!book) {
      throw new NotFoundException(`Book with ID ${command.id} not found`);
    }
    book.complete();
    await this.bookRepository.save(book);

    const events = book.getDomainEvents();
    book.clearDomainEvents();
    await this.eventBus.publishAll(events);
  }
}

