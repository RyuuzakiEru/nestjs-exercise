import { DomainEvent } from '../../modules/books/domain/events/domain-event';

export interface IEventBus {
  publish(event: DomainEvent): Promise<void>;
  publishAll(events: DomainEvent[]): Promise<void>;
}

