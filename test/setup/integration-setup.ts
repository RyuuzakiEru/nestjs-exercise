import { DataSource } from 'typeorm';
import { Client } from 'pg';
import { BookEntity } from '../../src/modules/books/infrastructure/persistence/entities/book.entity';

let dataSource: DataSource;

async function ensureTestDatabase(): Promise<void> {
  const testDbUrl = process.env['TEST_DB_URL'] || 'postgresql://postgres:postgres@localhost:5432/tracker_db_test';
  const url = new URL(testDbUrl);
  const dbName = url.pathname.slice(1);

  const adminUrl = testDbUrl.replace(`/${dbName}`, '/postgres');
  const client = new Client(adminUrl);

  try {
    await client.connect();
    const result = await client.query(
      `SELECT 1 FROM pg_database WHERE datname = $1`,
      [dbName],
    );

    if (result.rows.length === 0) {
      await client.query(`CREATE DATABASE "${dbName}"`);
    }
  } finally {
    await client.end();
  }
}

export async function createTestDataSource(): Promise<DataSource> {
  const testDbUrl = process.env['TEST_DB_URL'] || 'postgresql://postgres:postgres@localhost:5432/tracker_db_test';

  await ensureTestDatabase();

  if (dataSource?.isInitialized) {
    await dataSource.destroy();
    dataSource = undefined as any;
  }

  const tempDataSource = new DataSource({
    type: 'postgres',
    url: testDbUrl,
    entities: [BookEntity],
  });

  await tempDataSource.initialize();
  await tempDataSource.query(`DROP SCHEMA IF EXISTS public CASCADE`);
  await tempDataSource.query(`CREATE SCHEMA IF NOT EXISTS public`);
  await tempDataSource.destroy();

  dataSource = new DataSource({
    type: 'postgres',
    url: testDbUrl,
    entities: [BookEntity],
    synchronize: true,
    dropSchema: false,
  });

  await dataSource.initialize();
  return dataSource;
}

export async function closeTestDataSource(): Promise<void> {
  if (dataSource?.isInitialized) {
    await dataSource.destroy();
  }
}

export function getTestDataSource(): DataSource {
  if (!dataSource?.isInitialized) {
    throw new Error('Test data source not initialized');
  }
  return dataSource;
}

beforeAll(async () => {
  await createTestDataSource();
});

afterAll(async () => {
  await closeTestDataSource();
});

