import { Module } from '@nestjs/common';
import { KafkaEventBus } from './kafka-event-bus';

@Module({
  providers: [
    {
      provide: 'IEventBus',
      useClass: KafkaEventBus,
    },
    KafkaEventBus,
  ],
  exports: ['IEventBus', KafkaEventBus],
})
export class EventBusModule {}

