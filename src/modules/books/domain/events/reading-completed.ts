import { DomainEvent } from './domain-event';

export class ReadingCompleted extends DomainEvent {
  constructor(aggregateId: string) {
    super(aggregateId);
  }
}

