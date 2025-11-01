import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { BookEntity } from '../../modules/books/infrastructure/persistence/entities/book.entity';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => {
        const dbUrl = configService.get<string>('DB_URL');
        if (!dbUrl) {
          throw new Error('DB_URL environment variable is required');
        }
        return {
          type: 'postgres',
          url: dbUrl,
          entities: [BookEntity],
          synchronize: configService.get<boolean>('DB_SYNCHRONIZE', false),
          migrations: ['dist/migrations/*.js'],
          migrationsRun: configService.get<boolean>('DB_MIGRATIONS_RUN', true),
          logging: configService.get<boolean>('DB_LOGGING', false),
        };
      },
      inject: [ConfigService],
    }),
  ],
})
export class DatabaseModule {}

