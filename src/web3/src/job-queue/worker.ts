import moduleAlias from 'module-alias';
moduleAlias.addAlias('punycode', 'punycode/');
import { Worker } from 'bullmq';
import { jobHandler, handleState } from './handler';
import connectDB from '../database';
import { QUEUES } from './queue';
import { AblyMessageData, publishMessageToAbly } from '../services';
import { KafkaProducer, logger } from '@cashoco/shared';
import '../kafka/events';

connectDB();

const KAFKA_BROKERS: string[] = process.env.KAFKA_BROKER!.split(',');

export const kafkaProducer = KafkaProducer.getInstance(KAFKA_BROKERS)

// Create the worker
const web3Worker = new Worker(QUEUES.WEB3, jobHandler, {
  connection: {
    host: process.env.REDIS_HOST!,
    port: +process.env.REDIS_PORT!,
  },
  concurrency: 1,
});

// Event listeners for the worker
web3Worker.on('active', (job) => {
  logger.info(`Job ${job.id} is active`);
  handleState(job.id!, 'active', job.data, job.data.trackerId);
});

web3Worker.on('completed', async (job) => {
  console.log(`Job ${job.id} has been completed!`);
  handleState(job.id!, 'completed', job.data, job.data.trackerId);
});

// the job is possibly undefiend
web3Worker.on('failed', async (job, error) => {
  if (job) {
    console.log(
      `Job ${job.id} has been failed ,${JSON.stringify(error, Object.getOwnPropertyNames(error))}`,
    );
    handleState(
      job.id!,
      'failed',
      { error: JSON.stringify(error, Object.getOwnPropertyNames(error)) },
      job.data.trackerId,
    );
    const messageData: AblyMessageData = {
      userId: job.data.userId,
      eventType: 'ASSISTANT_FAILED',
      data: {
        error: JSON.stringify(error, Object.getOwnPropertyNames(error)),
      },
    };
    await publishMessageToAbly(messageData);
  }
});

web3Worker.on('progress', (job, progress) => {
  console.log(`Job ${job.id} is in progress: ${progress}`);
  handleState(job.id!, 'progress', { data: job.data, progress: progress }, job.data.trackerId);
});

web3Worker.on('stalled', async (jobId, error) => {
  console.log(
    `Job ${jobId} is stalled : ${JSON.stringify(error, Object.getOwnPropertyNames(error))}`,
  );
  handleState(jobId, 'stalled', {
    error: JSON.stringify(error, Object.getOwnPropertyNames(error)),
  });
});
