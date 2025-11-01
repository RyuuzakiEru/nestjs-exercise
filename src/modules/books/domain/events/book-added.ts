import { DomainEvent } from './domain-event';

export class BookAdded extends DomainEvent {
  constructor(
    aggregateId: string,
    public readonly title: string,
    public readonly author: string,
    public readonly isbn: string | null,
  ) {
    super(aggregateId);
  }
}

