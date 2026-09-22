import moduleAlias from 'module-alias';
moduleAlias.addAlias('punycode', 'punycode/');
import express, { Request, Response } from 'express';
import connectDB from './database';
import { morganMiddleware, logger, errorHandler, KafkaProducer } from '@cashoco/shared';
import apiRouter from './api';
import healthRouter from './api/health';
import { getQueue } from './job-queue/queue';
import './kafka/events';

const app = express();

app.locals.fetchQueue = getQueue();
const KAFKA_BROKERS: string[] = process.env.KAFKA_BROKER!.split(',');
app.locals.kafkaProducer = KafkaProducer.getInstance(KAFKA_BROKERS);
const port = 3030;

connectDB();
app.use(morganMiddleware);
app.use('/health', healthRouter);

app.use('/api/scheduler', apiRouter);

app.use(errorHandler);

app.listen(port, () => {
  logger.info(`Server running at http://localhost:${port}`);
});
