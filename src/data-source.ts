import { DataSource } from 'typeorm';
import { BookEntity } from './modules/books/infrastructure/persistence/entities/book.entity';
import { config } from 'dotenv';
config();

const dbUrl = process.env['DB_URL'];
if (!dbUrl) {
  throw new Error('DB_URL environment variable is required');
}

export default new DataSource({
  type: 'postgres',
  url: dbUrl,
  entities: [BookEntity],
  migrations: ['src/migrations/*.ts'],
  migrationsTableName: 'migrations',
  synchronize: false,
});
