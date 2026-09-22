import moduleAlias from 'module-alias';
moduleAlias.addAlias('punycode', 'punycode/');
import { Worker } from 'bullmq';
import { JobHandler, handleState } from './handler';
import connectDB from '../database';
import { IEvent, KafkaProducer, logger, topicsRegistry } from '@cashoco/shared';
import QUEUES from './queue';
import { AmazonAccount } from '../models';
import TOPICS from '../kafka/config';
import CONSTANTS from '../utils/constants';
import '../kafka/events';
import { AmazonDataHandler } from '../utils';
import path from 'path';
connectDB();
const credentialsPath = path.join(__dirname, "..", "service_account_key.json");

process.env.GOOGLE_APPLICATION_CREDENTIALS = credentialsPath;
const KAFKA_BROKERS: string[] = process.env.KAFKA_BROKER!.split(',');

const kafkaProducer = KafkaProducer.getInstance(KAFKA_BROKERS);

// Create the worker
const amazonWorker = new Worker(QUEUES.AMAZON, JobHandler, {
  connection: {
    host: process.env.REDIS_HOST!,
    port: +process.env.REDIS_PORT!,
  },
  concurrency: 1,
});

// Event listeners for the worker
amazonWorker.on('active', (job) => {
  logger.info(`Job ${job.id} is active`);
  handleState(job.id!, 'active', job.data, job.data.trackerId);
});
amazonWorker.on('completed', async (job) => {
  console.log(`Job ${job.id} has been completed!`);
  const userId = job.data.userId;
  const account = job.data.account;
  const trackerId = job.data.trackerId;
  const currentDate = new Date();
  let update: any = {
    $inc: { pendingJobCount: -1 },
  };
  if (job.data.endOfScrape) {
    const existingAccount = await AmazonAccount.findOne({ id: account });
    const amazonHandler = new AmazonDataHandler();
    const lastestOrderId = await amazonHandler.getLatestOrder(userId, account);
    update = {
      $inc: { pendingJobCount: -1 },
      lastSessionSync: currentDate,
      lastSessionOrderId: lastestOrderId,
      isActive: true,
      lastActivated: currentDate,
    };
    if (!existingAccount?.lastRewardsUpdated) {
      update = {
        $inc: { pendingJobCount: -1 },
        lastSessionSync: currentDate,
        lastSessionOrderId: lastestOrderId,
        isActive: true,
        lastRewardsUpdated: currentDate,
        lastActivated: currentDate,
      };
    }
    const nextSyncDate = new Date();
    nextSyncDate.setDate(nextSyncDate.getDate() + CONSTANTS.NEXT_SYNC_IN_DAYS);
    const kafkaEvent: IEvent = {
      event_type: topicsRegistry[TOPICS.AMAZON_CONNECTION].produce_amazon_connected(),
      data: {
        userId,
        account,
        platform: CONSTANTS.PLATFORM_NAME,
        nextSync: nextSyncDate.toISOString(),
        lastSync: currentDate.toISOString(),
        lastRewardsUpdated: currentDate.toISOString(),
        lastActivated: currentDate.toISOString(),
        trackerId,
        rewardPoints: process.env.AMAZON_CONNECTION_BONUS ?? 0,
      },
    };
    kafkaProducer.sendMessage(TOPICS.AMAZON_CONNECTION, kafkaEvent);

    const scrapeEndedEvent: IEvent = {
      event_type: topicsRegistry[TOPICS.AMAZON_CONNECTION].produce_scrape_ended(),
      data: {
        userId,
        account,
        nextSync: nextSyncDate.toDateString(),
        lastSync: new Date().toDateString(),
        trackerId,
      },
    };
    kafkaProducer.sendMessage(TOPICS.AMAZON_CONNECTION, scrapeEndedEvent);
  }
  await AmazonAccount.findOneAndUpdate({ id: account }, update);
  handleState(job.id!, 'completed', job.data, job.data.trackerId);
});

// the job is possibly undefiend
amazonWorker.on('failed', (job, error) => {
  if (job) {
    logger.info(
      `Job ${job.id} has been failed , ${JSON.stringify(
        error,
        Object.getOwnPropertyNames(error),
      )}}`,
    );
    handleState(
      job.id!,
      'failed',
      { error: JSON.stringify(error, Object.getOwnPropertyNames(error)) },
      job.data.trackerId,
    );
  }
});

amazonWorker.on('progress', (job, progress) => {
  console.log(`Job ${job.id} is in progress: ${progress}`);
  handleState(job.id!, 'progress', { data: job.data, progress: progress }, job.data.trackerId);
});

amazonWorker.on('stalled', async (jobId, error) => {
  console.log(
    `Job ${jobId} is stalled : ${JSON.stringify(error, Object.getOwnPropertyNames(error))}`,
  );
  handleState(jobId, 'stalled', {
    error: JSON.stringify(error, Object.getOwnPropertyNames(error)),
  });
});
