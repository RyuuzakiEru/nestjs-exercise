# DDD Tracker Backend

A Domain-Driven Design (DDD) backend application built with NestJS, implementing CQRS pattern, domain events via Kafka (KRaft mode), and PostgreSQL persistence. This project demonstrates clean architecture principles with strict layer separation.

## Architecture

The application follows Domain-Driven Design principles with three distinct layers:

- **Domain Layer**: Pure business logic with entities, value objects, domain events, and repository interfaces
- **Application Layer**: Command and query handlers (CQRS), DTOs, and mappers
- **Infrastructure Layer**: Database implementations (TypeORM), Kafka event bus, and external service integrations

### Project Structure

```
src/
├── modules/
│   └── books/              # Books module (bounded context)
│       ├── domain/          # Domain layer
│       │   ├── entities/    # Domain entities
│       │   ├── value-objects/ # Value objects
│       │   ├── events/       # Domain events
│       │   └── repositories/ # Repository interfaces
│       ├── application/     # Application layer
│       │   ├── commands/    # Command handlers (write side)
│       │   └── queries/     # Query handlers (read side)
│       └── infrastructure/  # Infrastructure layer
│           ├── api/         # API infrastructure
│           │   ├── controllers/ # REST controllers
│           │   ├── dtos/     # Data transfer objects
│           │   └── mappers/  # API mappers (domain ↔ DTOs)
│           └── persistence/ # Database implementation
│               ├── entities/ # TypeORM entities
│               ├── mappers/ # Infrastructure mappers (domain ↔ DB)
│               └── repositories/ # Concrete repositories
└── infrastructure/
    ├── messaging/           # Kafka event bus implementation
    └── database/            # Database configuration
```

## Features

- **CQRS Pattern**: Separate read and write models for scalability
- **Domain Events**: Event-driven architecture using Kafka
- **DDD Principles**: Clean separation of concerns with domain, application, and infrastructure layers
- **Advanced Pagination**: Offset-based pagination with filtering and sorting
- **Type Safety**: Strict TypeScript configuration with no `any` types
- **Validation**: Request validation using class-validator
- **Testing**: Unit, integration, and E2E tests with AAA pattern
- **Database Migrations**: TypeORM migrations for schema management
- **Package Manager**: pnpm (version 10.20.0)

## Tech Stack

- **Framework**: NestJS
- **Language**: TypeScript (strict mode)
- **Database**: PostgreSQL with TypeORM
- **Messaging**: Kafka for domain events
- **Validation**: class-validator, class-transformer
- **Testing**: Jest (unit, integration, E2E)
- **Package Manager**: pnpm 10.20.0

## Prerequisites

- Node.js 18+
- Docker and Docker Compose
- pnpm (recommended) or npm

## Setup

1. **Clone the repository**

```bash
git clone <repository-url>
cd showcase
```

2. **Install dependencies**

```bash
pnpm install
```

3. **Start infrastructure services**

Using Makefile (recommended):
```bash
make up
```

Or using Docker Compose directly:
```bash
docker-compose up -d
```

This starts PostgreSQL and Kafka (using KRaft mode, no Zookeeper required).

**Note**: The `make up` command will check for `.env` file and wait for services to be ready.

4. **Configure environment variables**

Create a `.env` file in the root directory:

```bash
cp .env.example .env
```

The `.env.example` file contains all required environment variables:

```env
DB_URL=postgresql://postgres:postgres@localhost:5432/tracker_db
DB_SYNCHRONIZE=false
DB_MIGRATIONS_RUN=true
DB_LOGGING=false

KAFKA_CLIENT_ID=tracker-backend
KAFKA_BROKERS=localhost:9092
```

**Required Environment Variables:**
- `DB_URL`: PostgreSQL connection string for the application database
- `DB_SYNCHRONIZE`: Whether to synchronize schema automatically (should be `false` in production)
- `DB_MIGRATIONS_RUN`: Whether to run migrations on startup
- `DB_LOGGING`: Enable database query logging
- `KAFKA_CLIENT_ID`: Kafka client identifier
- `KAFKA_BROKERS`: Comma-separated list of Kafka broker addresses

**Optional Environment Variables:**
- `TEST_DB_URL`: PostgreSQL connection string for integration tests (defaults to `postgresql://postgres:postgres@localhost:5432/tracker_db_test`)

5. **Run database migrations**

Migrations run automatically on application startup when `DB_MIGRATIONS_RUN=true`.

You can also run migrations manually:
```bash
pnpm migration:run
```

Other migration commands:
```bash
pnpm migration:generate -n MigrationName
pnpm migration:revert
pnpm migration:show
```

6. **Start the application**

```bash
pnpm run start:dev
```

The API will be available at `http://localhost:3000`

## API Endpoints

### Books

- `POST /books` - Create a new book
- `GET /books/:id` - Get a book by ID
- `GET /books` - List books with pagination, filtering, and sorting
- `PUT /books/:id/start-reading` - Start reading a book
- `PATCH /books/:id/progress` - Update reading progress
- `PUT /books/:id/complete` - Mark book as completed
- `DELETE /books/:id` - Delete a book

### Query Parameters (GET /books)

- `page` - Page number (default: 1)
- `limit` - Items per page (default: 10, max: 100)
- `filters.status` - Filter by book status (TO_READ, READING, COMPLETED, ABANDONED)
- `filters.author` - Filter by author (partial match)
- `filters.addedAfter` - Filter by added date (ISO 8601)
- `filters.addedBefore` - Filter by added date (ISO 8601)
- `sort.sortBy` - Sort field (title, author, addedAt, completedAt)
- `sort.sortOrder` - Sort order (ASC, DESC)

### Example Requests

**Create a book:**
```bash
curl -X POST http://localhost:3000/books \
  -H "Content-Type: application/json" \
  -d '{
    "id": "123e4567-e89b-12d3-a456-426614174000",
    "title": "Clean Code",
    "author": "Robert C. Martin",
    "isbn": "978-0-13-235088-4"
  }'
```

**List books with filters:**
```bash
curl "http://localhost:3000/books?filters[status]=TO_READ&page=1&limit=10"
```

## Testing

The project includes three types of tests:

### Unit Tests
Tests individual units in isolation (domain entities, value objects):
```bash
pnpm test
```

### Integration Tests
Tests layer interactions with a real PostgreSQL database:
```bash
pnpm test:integration
```

**Note**: Integration tests require PostgreSQL to be running. The test database `tracker_db_test` will be automatically created.

### E2E Tests
Tests the complete HTTP request/response cycle:
```bash
pnpm test:e2e
```

### Other Test Commands
```bash
pnpm run test:watch      # Watch mode
pnpm run test:cov        # Coverage report
pnpm run test:debug      # Debug mode
```

### Test Structure
Tests are organized in `test/` following the same structure as `src/`:
- `test/modules/books/domain/` - Unit tests for domain entities
- `test/modules/books/application/` - Integration tests for handlers
- `test/modules/books/infrastructure/` - Integration tests for repositories
- `test/books.e2e.test.ts` - E2E tests

All tests follow the AAA pattern (Arrange-Act-Assert) and focus on outcomes rather than implementation details.

## Development

### Code Quality

- **TypeScript**: Strict mode enabled with all strict flags
- **ESLint**: Strict configuration with no `any`, explicit return types
- **Prettier**: Code formatting

### Build

```bash
pnpm run build
```

### Linting

```bash
pnpm run lint
```

### Formatting

```bash
pnpm run format
```

### Database Migrations

```bash
pnpm migration:run          # Run pending migrations
pnpm migration:generate     # Generate new migration
pnpm migration:revert       # Revert last migration
pnpm migration:show         # Show migration status
```

### Makefile Commands

Infrastructure management:
```bash
make up       # Start infrastructure (PostgreSQL, Kafka)
make down     # Stop infrastructure
make restart  # Restart infrastructure
make logs     # View infrastructure logs
make ps       # List running containers
make clean    # Remove containers and volumes
```

## Domain Model

### Book Entity

A book represents a reading item that can be tracked through different states:

- **TO_READ**: Book added but not started
- **READING**: Currently being read
- **COMPLETED**: Reading finished
- **ABANDONED**: Reading abandoned

### Domain Events

- `BookAdded` - Emitted when a new book is added
- `ReadingStarted` - Emitted when reading starts
- `ProgressUpdated` - Emitted when reading progress is updated
- `ReadingCompleted` - Emitted when a book is completed

Events are published to Kafka topic `book-events`.

## Trade-offs and Design Decisions

### Trade-offs

1. **In-Memory Filtering**: Currently, filtering and sorting happen in memory after fetching all books. For large datasets, this should be moved to the database level.

2. **Event Bus**: Kafka is used for event publishing. In a production environment, you might want to add event consumers for side effects.

3. **Repository Pattern**: The domain repository interface is implemented in the infrastructure layer. This maintains DDD boundaries but requires explicit dependency injection.

### Future Improvements

With more time, I would:

1. **Database-Level Filtering**: Implement filtering and sorting using TypeORM QueryBuilder for better performance
2. **Event Store**: Add an event store pattern for full event sourcing capabilities
3. **Read Models**: Create separate read models optimized for queries
4. **Authentication**: Add JWT-based authentication and authorization
5. **API Documentation**: Generate OpenAPI/Swagger documentation
6. **Caching**: Add Redis caching for frequently accessed data
7. **Monitoring**: Add logging, metrics, and distributed tracing
8. **Deployment**: Add CI/CD pipelines and Kubernetes manifests

## License

ISC

