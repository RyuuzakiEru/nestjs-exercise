export abstract class DomainEvent {
  private readonly occurredOn: Date;

  protected constructor(public readonly aggregateId: string) {
    this.occurredOn = new Date();
  }

  getOccurredOn(): Date {
    return this.occurredOn;
  }
}

