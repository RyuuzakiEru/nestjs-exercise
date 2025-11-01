import { DomainEvent } from './domain-event';

export class ReadingStarted extends DomainEvent {
  constructor(aggregateId: string) {
    super(aggregateId);
  }
}

