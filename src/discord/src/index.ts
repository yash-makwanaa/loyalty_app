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
import { getQueue } from './job-queue/queue';
import swaggerUi from 'swagger-ui-express';
import swaggerDocument from './swagger.json';
import './kafka/events';

const app = express();

app.locals.fetchQueue = getQueue();
const KAFKA_BROKERS: string[] = process.env.KAFKA_BROKER!.split(',');
app.locals.kafkaProducer = KafkaProducer.getInstance(KAFKA_BROKERS);

const port = 3060;

connectDB();
app.use(camelToSnake);
app.use('/api/discord/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

app.use(express.json());

app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE');
  res.setHeader('Access-Control-Allow-Headers', '*');
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  next();
});

app.use(morganMiddleware);

app.use('/health', healthRouter);

app.use('/api/discord', apiRouter);

app.use(errorHandler);

app.listen(port, () => {
  logger.info(`Server running at http://localhost:${port}`);
});
