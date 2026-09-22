import moduleAlias from 'module-alias';
moduleAlias.addAlias('punycode', 'punycode/');
import { Worker } from 'bullmq';
import { jobHandler, handleState } from './handler';
import connectDB from '../database';
import { IEvent, KafkaProducer, logger, topicsRegistry } from '@cashoco/shared';
import { QUEUES } from './queue';
import '../kafka/events';
import { FlipkartDataHandler } from '../utils';
import CONSTANTS from '../utils/constants';
import TOPICS from '../kafka/config';
import { FlipkartAccount } from '../models';

connectDB();

const KAFKA_BROKERS: string[] = process.env.KAFKA_BROKER!.split(',');

const kafkaProducer = KafkaProducer.getInstance(KAFKA_BROKERS);

// Create the worker
const emailWorker = new Worker(QUEUES.FLIPKART, jobHandler, {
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
  const account = job.data.account;
  const trackerId = job.data.trackerId;
  const currentDate = new Date();
  const flipkartHandler = new FlipkartDataHandler();
  const lastestOrderId = await flipkartHandler.getLatestOrder(userId, account);
  let update: any = {
    $inc: { pendingJobCount: -1 },
  };
  if (job.data.endOfScrape) {
    const existingAccount = await FlipkartAccount.findOne({ id: account });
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
    let nextSyncDate = new Date();
    nextSyncDate.setDate(nextSyncDate.getDate() + CONSTANTS.NEXT_SYNC_IN_DAYS);
    let kafkaEvent: IEvent = {
      event_type: topicsRegistry[TOPICS.FLIPKART_CONNECTION].produce_flipkart_connected(),
      data: {
        userId,
        account,
        platform: CONSTANTS.PLATFORM_NAME,
        nextSync: nextSyncDate.toISOString(),
        lastSync: currentDate.toISOString(),
        lastRewardsUpdated: currentDate.toISOString(),
        lastActivated: currentDate.toISOString(),
        trackerId,
        rewardPoints: process.env.FLIPKART_CONNECTION_BONUS ?? 0,
      },
    };
    kafkaProducer.sendMessage(TOPICS.FLIPKART_CONNECTION, kafkaEvent);

    let scrapeEndedEvent: IEvent = {
      event_type: topicsRegistry[TOPICS.FLIPKART_CONNECTION].produce_scrape_ended(),
      data: {
        userId,
        account,
        nextSync: nextSyncDate.toDateString(),
        lastSync: new Date().toDateString(),
        trackerId,
      },
    };
    kafkaProducer.sendMessage(TOPICS.FLIPKART_CONNECTION, scrapeEndedEvent);
  }
  await FlipkartAccount.findOneAndUpdate({ id: account }, update);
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
