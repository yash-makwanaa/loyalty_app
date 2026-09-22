import moduleAlias from 'module-alias';
moduleAlias.addAlias('punycode', 'punycode/');
import { Worker } from 'bullmq';
import { jobHandler, handleState } from './handler';
import connectDB from '../database';
import { IEvent, KafkaProducer, logger, topicsRegistry } from '@cashoco/shared';
import { QUEUES } from './queue';
import { GmailAccount } from '../models';
import { platformsRegistry } from '../platforms';
import TOPICS from '../kafka/config';
import '../kafka/events';
import { JOB_TYPES } from '../utils/constants';
import { AblyMessageData, publishMessageToAbly } from '../services';

connectDB();

const KAFKA_BROKERS: string[] = process.env.KAFKA_BROKER!.split(',');

const kafkaProducer = KafkaProducer.getInstance(KAFKA_BROKERS);

// Create the worker
const emailWorker = new Worker(QUEUES.FETCH, jobHandler, {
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
  const userEmail = job.data.userEmail;
  const gmailAccountId = job.data.gmailAccountId;
  const platform = job.data.platform;
  const trackerId = job.data.trackerId;
  if (platform in platformsRegistry) {
    const options = {
      new: true,
      projection: { _id: 0, id: 1, userEmail: 1, isActive: 1, lastSync: 1, pendingJobCount: 1 },
    };
    const gmailAccount = await GmailAccount.findOneAndUpdate(
      { id: gmailAccountId },
      { $inc: { pendingJobCount: -1 } },
      options,
    );

    const recordsAddedEvent: IEvent = {
      event_type: topicsRegistry[TOPICS.GMAIL_CONNECTION].produce_records_added(platform),
      data: {
        userId: userId,
        trackerId: trackerId,
        platform: platform,
        userEmail: userEmail,
        gmailAccountId: gmailAccountId,
      },
    };
    kafkaProducer.sendMessage(TOPICS.GMAIL_CONNECTION, recordsAddedEvent);

    if (gmailAccount?.pendingJobCount === 0) {
      logger.info(`All jobs completed for user ${userId} and email ${userEmail}`);

      const scrapeEndedEvent: IEvent = {
        event_type: topicsRegistry[TOPICS.GMAIL_CONNECTION].produce_scrape_ended(),
        data: {
          userId,
          userEmail,
          platform: 'gmail',
          account: gmailAccountId,
          lastSync: gmailAccount.lastSync.toDateString(),
          trackerId,
        },
      };
      kafkaProducer.sendMessage(TOPICS.GMAIL_CONNECTION, scrapeEndedEvent);
    }
  }
  handleState(job.id!, 'completed', job.data, job.data.trackerId);
});

// the job is possibly undefiend
emailWorker.on('failed', async (job, error) => {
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
  }
  // if (job?.data.type == JOB_TYPES.ASSISTANT) {
  //   const messageData: AblyMessageData = {
  //     userId: job.data.userId,
  //     eventType: 'ASSISTANT_FAILED',
  //     data: {
  //       error: JSON.stringify(error, Object.getOwnPropertyNames(error)),
  //     },
  //   };
  //   await publishMessageToAbly(messageData);
  // }
});

emailWorker.on('progress', (job, progress) => {
  console.log(`Job ${job.id} is in progress: ${progress}`);
  handleState(job.id!, 'progress', { data: job.data, progress: progress }, job.data.trackerId);
});

emailWorker.on('stalled', async (jobId, error) => {
  console.log(
    `Job ${jobId} is stalled : ${JSON.stringify(error, Object.getOwnPropertyNames(error))}`,
  );
  handleState(jobId, 'stalled', {
    error: JSON.stringify(error, Object.getOwnPropertyNames(error)),
  });
});
