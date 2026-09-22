import moduleAlias from 'module-alias';
moduleAlias.addAlias('punycode', 'punycode/');
import express from 'express';
import 'express-async-errors';
import connectDB from './database';
import {
  morganMiddleware,
  logger,
  errorHandler,
  KafkaProducer,
  camelToSnake,
} from '@cashoco/shared';
import apiRouter from './api';
import healthRouter from './api/health';
import './kafka/events';
import { Queue } from 'bullmq';
import swaggerUi from 'swagger-ui-express';
import swaggerDocument from './swagger.json';

const app = express();

app.locals.netflixQueue = new Queue(process.env.QUEUE ?? 'Netflix', {
  connection: {
    host: process.env.REDIS_HOST,
    port: +process.env.REDIS_PORT!,
  },
});

const KAFKA_BROKERS: string[] = process.env.KAFKA_BROKER!.split(',');
app.locals.kafkaProducer = KafkaProducer.getInstance(KAFKA_BROKERS);

app.use('/api/netflix/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

const port = 3090;

connectDB();
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE');
  res.setHeader('Access-Control-Allow-Headers', '*');
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  next();
});
app.use(morganMiddleware);

app.use(camelToSnake);

app.use(express.json({ limit: '400kb' }));

app.use('/health', healthRouter);

app.use('/api/netflix', apiRouter);

app.use(errorHandler);

app.listen(port, () => {
  logger.info(`Server running at http://localhost:${port}`);
});
