# Social Trading Service

Service for managing trading groups and activity feeds.

## Features

- Create public/private groups
- Join/leave groups
- Activity feed aggregation
- Group member management
- Integration with Polymarket trading events

## API Endpoints

See `/docs/social-trading-implementation-plan.md` for full API documentation.

## Development

```bash
npm run app:dev      # Run HTTP server
npm run consumer:dev # Run Kafka consumer
```

## Environment Variables

- `MONGO_HOST`
- `MONGO_PORT`
- `MONGO_INITDB_ROOT_USERNAME`
- `MONGO_INITDB_ROOT_PASSWORD`
- `MONGO_INITDB_DATABASE`
- `KAFKA_BROKER`
- `JWT_KEY`

