import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Kafka, Producer } from 'kafkajs';
import { IEventBus } from './event-bus.interface';
import { DomainEvent } from '../../modules/books/domain/events/domain-event';
import { BookAdded } from '../../modules/books/domain/events/book-added';
import { ReadingStarted } from '../../modules/books/domain/events/reading-started';
import { ReadingCompleted } from '../../modules/books/domain/events/reading-completed';
import { ProgressUpdated } from '../../modules/books/domain/events/progress-updated';

@Injectable()
export class KafkaEventBus implements IEventBus, OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(KafkaEventBus.name);
  private producer!: Producer;
  private kafka!: Kafka;

  constructor(private readonly configService: ConfigService) {}

  async onModuleInit(): Promise<void> {
    const clientId = this.configService.get<string>('KAFKA_CLIENT_ID');
    const brokers = this.configService.get<string>('KAFKA_BROKERS');

    if (!clientId) {
      throw new Error('KAFKA_CLIENT_ID environment variable is required');
    }
    if (!brokers) {
      throw new Error('KAFKA_BROKERS environment variable is required');
    }

    this.kafka = new Kafka({
      clientId,
      brokers: brokers.split(','),
    });

    this.producer = this.kafka.producer();
    await this.producer.connect();
    this.logger.log('Kafka producer connected');
  }

  async onModuleDestroy(): Promise<void> {
    await this.producer.disconnect();
    this.logger.log('Kafka producer disconnected');
  }

  async publish(event: DomainEvent): Promise<void> {
    const topic = this.getTopic(event);
    const message = this.serializeEvent(event);

    try {
      await this.producer.send({
        topic,
        messages: [
          {
            key: event.aggregateId,
            value: JSON.stringify(message),
            headers: {
              eventType: event.constructor.name,
              occurredOn: event.getOccurredOn().toISOString(),
            },
          },
        ],
      });
      this.logger.log(`Published event ${event.constructor.name} for aggregate ${event.aggregateId}`);
    } catch (error) {
      this.logger.error(`Failed to publish event ${event.constructor.name}`, error);
      throw error;
    }
  }

  async publishAll(events: DomainEvent[]): Promise<void> {
    if (events.length === 0) {
      return;
    }

    const messages = events.map((event) => {
      const topic = this.getTopic(event);
      return {
        topic,
        messages: [
          {
            key: event.aggregateId,
            value: JSON.stringify(this.serializeEvent(event)),
            headers: {
              eventType: event.constructor.name,
              occurredOn: event.getOccurredOn().toISOString(),
            },
          },
        ],
      };
    });

    try {
      await this.producer.sendBatch({ topicMessages: messages });
      this.logger.log(`Published ${events.length} events`);
    } catch (error) {
      this.logger.error(`Failed to publish events`, error);
      throw error;
    }
  }

  private getTopic(event: DomainEvent): string {
    if (event instanceof BookAdded) {
      return 'book-events';
    }
    if (event instanceof ReadingStarted) {
      return 'book-events';
    }
    if (event instanceof ReadingCompleted) {
      return 'book-events';
    }
    if (event instanceof ProgressUpdated) {
      return 'book-events';
    }
    return 'domain-events';
  }

  private serializeEvent(event: DomainEvent): Record<string, unknown> {
    if (event instanceof BookAdded) {
      return {
        aggregateId: event.aggregateId,
        title: event.title,
        author: event.author,
        isbn: event.isbn,
        occurredOn: event.getOccurredOn().toISOString(),
      };
    }
    if (event instanceof ReadingStarted) {
      return {
        aggregateId: event.aggregateId,
        occurredOn: event.getOccurredOn().toISOString(),
      };
    }
    if (event instanceof ReadingCompleted) {
      return {
        aggregateId: event.aggregateId,
        occurredOn: event.getOccurredOn().toISOString(),
      };
    }
    if (event instanceof ProgressUpdated) {
      return {
        aggregateId: event.aggregateId,
        percentage: event.percentage,
        currentPage: event.currentPage,
        notes: event.notes,
        occurredOn: event.getOccurredOn().toISOString(),
      };
    }
    return {
      aggregateId: event.aggregateId,
      occurredOn: event.getOccurredOn().toISOString(),
    };
  }
}

