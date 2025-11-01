import { DomainEvent } from './domain-event';

export class ProgressUpdated extends DomainEvent {
  constructor(
    aggregateId: string,
    public readonly percentage: number,
    public readonly currentPage: number,
    public readonly notes: string | null,
  ) {
    super(aggregateId);
  }
}

