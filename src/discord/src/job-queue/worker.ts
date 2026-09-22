import moduleAlias from 'module-alias';
moduleAlias.addAlias('punycode', 'punycode/');
import { Worker } from 'bullmq';
import { jobHandler, handleState } from './handler';
import connectDB from '../database';
import { IEvent, KafkaProducer, logger, topicsRegistry } from '@cashoco/shared';
import { QUEUES } from './queue';
import '../kafka/events';
import { DiscordAccount } from '../models';
import TOPICS from '../kafka/config';

connectDB();

const KAFKA_BROKERS: string[] = process.env.KAFKA_BROKER!.split(',');

const kafkaProducer = KafkaProducer.getInstance(KAFKA_BROKERS);

// Create the worker
const emailWorker = new Worker(QUEUES.CHECK, jobHandler, {
  connection: {
    host: process.env.REDIS_HOST!,
    port: +process.env.REDIS_PORT!,
  },
  concurrency: 1,
});

// Event listeners for the worker
emailWorker.on('active', (job) => {
  logger.info(`Job ${job.id} is active`);
  handleState(job.id!, 'active', job.data, job.data.trackerId);
});

emailWorker.on('completed', async (job) => {
  console.log(`Job ${job.id} has been completed!`);
  const userId = job.data.userId;
  const account = job.data.discordAccountId;
  const options = {
    new: true,
    projection: { _id: 0, id: 1, userEmail: 1, isActive: 1, lastSync: 1, pendingJobCount: 1 },
  };
  const discordAccount = await DiscordAccount.findOneAndUpdate(
    { id: account },
    { $inc: { pendingJobCount: -1 } },
    options,
  );
  if (discordAccount?.pendingJobCount === 0) {
    let kafkaEvent: IEvent = {
      event_type: topicsRegistry[TOPICS.DISCORD_CONNECTION].produce_scrape_ended(),
      data: {
        userId,
        userEmail: discordAccount?.discordUserEmail,
        trackerId: job.data.trackerId,
        account: account,
        lastSync: discordAccount?.lastSync.toDateString(),
      },
    };
    kafkaProducer.sendMessage(TOPICS.DISCORD_CONNECTION, kafkaEvent);
  }
  handleState(job.id!, 'completed', job.data, job.data.trackerId);
});

// the job is possibly undefiend
emailWorker.on('failed', (job, error) => {
  if (job) {
    console.log(
      `Job ${job.id} has been failed , error:${JSON.stringify(
        error,
        Object.getOwnPropertyNames(error),
      )}`,
    );
    handleState(
      job.id!,
      'failed',
      { error: JSON.stringify(error, Object.getOwnPropertyNames(error)) },
      job.data.trackerId,
    );
  }
});

emailWorker.on('progress', (job, progress) => {
  console.log(`Job ${job.id} is in progress: ${progress}`);
  handleState(job.id!, 'progress', { data: job.data, progress: progress }, job.data.trackerId);
});

emailWorker.on('stalled', async (jobId, error) => {
  console.log(`Job ${jobId} is stalled : ${JSON.stringify(error)}`);
  handleState(jobId, 'stalled', { error: JSON.stringify(error) });
});
