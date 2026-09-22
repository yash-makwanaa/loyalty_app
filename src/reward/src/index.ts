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
import './vouchers';
import { updateDbVoucherRecords } from './vouchers';

const app = express();

connectDB();

setTimeout(updateDbVoucherRecords, 10000);

app.locals.fetchQueue = getQueue();
const KAFKA_BROKERS: string[] = process.env.KAFKA_BROKER!.split(',');
app.locals.kafkaProducer = KafkaProducer.getInstance(KAFKA_BROKERS);
const port = 3080;

app.use('/api/reward/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE');
  res.setHeader('Access-Control-Allow-Headers', '*');
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  next();
});

app.use(morganMiddleware);

app.use(camelToSnake);

app.use(express.json());

app.use('/health', healthRouter);

app.use('/api/reward', apiRouter);

app.use(errorHandler);

app.listen(port, () => {
  logger.info(`Server running at http://localhost:${port}`);
});
