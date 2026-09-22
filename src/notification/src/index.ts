import express from 'express';
import { morganMiddleware, logger, errorHandler, KafkaProducer, topicsRegistry } from '@cashoco/shared';
import healthRouter from './api/health';
import apiRouter from './api';
import './kafka/events';

const app = express();
const KAFKA_BROKERS: string[] = process.env.KAFKA_BROKER!.split(',');
app.locals.kafkaProducer = KafkaProducer.getInstance(KAFKA_BROKERS);
const port = 3000;

app.use(morganMiddleware);
app.use('/health', healthRouter);
app.use('/api/notification', apiRouter);

app.use('/api/registry/', (req, res) => {
  console.log('registery', topicsRegistry);
  res.send('ok');
});

app.use(errorHandler);

app.listen(port, () => {
  logger.info(`Server running att http://localhost:${port}`);
});
