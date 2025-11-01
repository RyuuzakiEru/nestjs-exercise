import { Injectable, NotFoundException, Inject } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { IBookRepository } from '../../../domain/repositories/book-repository.interface';
import { IEventBus } from '../../../../../infrastructure/messaging/event-bus.interface';
import { StartReadingCommand } from './start-reading.command';

@Injectable()
@CommandHandler(StartReadingCommand)
export class StartReadingHandler implements ICommandHandler<StartReadingCommand> {
  constructor(
    @Inject('IBookRepository')
    private readonly bookRepository: IBookRepository,
    @Inject('IEventBus')
    private readonly eventBus: IEventBus,
  ) {}

  async execute(command: StartReadingCommand): Promise<void> {
    const book = await this.bookRepository.findById(command.id);
    if (!book) {
      throw new NotFoundException(`Book with ID ${command.id} not found`);
    }
    book.startReading();
    await this.bookRepository.save(book);

    const events = book.getDomainEvents();
    book.clearDomainEvents();
    await this.eventBus.publishAll(events);
  }
}

