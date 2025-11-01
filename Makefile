.PHONY: up down restart logs ps clean stop start

up:
	@if [ ! -f .env ]; then \
		echo "Error: .env file not found. Please create it from .env.example"; \
		exit 1; \
	fi
	docker-compose up -d
	@echo "Waiting for infrastructure to be ready..."
	@sleep 5
	@echo "Infrastructure is up! PostgreSQL and Kafka are ready."
	@echo "You can now run the application locally with: pnpm run start:dev"

down:
	docker-compose down

restart:
	docker-compose restart

logs:
	docker-compose logs -f

ps:
	docker-compose ps

clean:
	docker-compose down -v

stop:
	docker-compose stop

start:
	docker-compose start

