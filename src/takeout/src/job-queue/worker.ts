import moduleAlias from 'module-alias';
moduleAlias.addAlias('punycode', 'punycode/');
import { Worker } from 'bullmq';
import { jobHandler, handleState } from './handler';
import connectDB from '../database';
import { IEvent, KafkaProducer, logger, topicsRegistry } from '@cashoco/shared';
import { QUEUES } from './queue';
import { ITakeoutAccount, TakeoutAccount } from '../models';
import TOPICS from '../kafka/config';
import { CONSTANTS } from '../utils';
import '../kafka/events';

connectDB();

const KAFKA_BROKERS: string[] = process.env.KAFKA_BROKER!.split(',');

const kafkaProducer = KafkaProducer.getInstance(KAFKA_BROKERS);

// Create the worker
const emailWorker = new Worker(QUEUES.UPLOAD, jobHandler, {
  connection: {
    host: process.env.REDIS_HOST!,
    port: +process.env.REDIS_PORT!,
  },
  concurrency: 1,
});

// Event listeners for the worker
emailWorker.on('active', (job) => {
  logger.info(`Job ${job.id} is active`);
  const { fileData, ...otherData } = job.data;
  handleState(job.id!, 'active', otherData, job.data.trackerId);
});

emailWorker.on('completed', async (job) => {
  console.log(`Job ${job.id} has been completed!`);
  const accountId = job.data.account;
  const trackerId = job.data.trackerId;
  const pathToS3 = job.data.pathToS3;
  const fileName = job.data.fileName;
  const fileExists = job.data.fileExists;
  const filter = { id: accountId };
  const existingAccount: ITakeoutAccount | null = await TakeoutAccount.findOne(filter);
  const currentDate = new Date();
  let lastRewardsUpdated = existingAccount?.lastRewardsUpdated;
  let update: any = {
    $inc: { pendingJobCount: -1 },
    isActive: true,
    lastSync: currentDate,
    lastActivated: currentDate,
  };
  let options: any = {
    upsert: true,
    new: true,
    projection: {
      _id: 0,
      id: 1,
      userId: 1,
      userEmail: 1,
      isActive: 1,
      lastSync: 1,
      lastActivated: 1,
      lastRewardsUpdated: 1,
    },
  };
  if (!existingAccount?.lastRewardsUpdated) {
    update.lastRewardsUpdated = currentDate;
    lastRewardsUpdated = currentDate;
  }
  if (fileExists) {
  } else if (
    existingAccount?.downloadHistory?.[existingAccount.downloadHistory.length - 1]?.end ||
    existingAccount?.downloadHistory.length === 0
  ) {
    update.$push = {
      downloadHistory: {
        start: currentDate,
        end: currentDate,
        path: pathToS3,
        fileName: fileName,
      },
    };
  } else {
    update.$set = {
      'downloadHistory.$[elem].end': currentDate,
      'downloadHistory.$[elem].path': pathToS3,
      'downloadHistory.$[elem].fileName': fileName,
    };
    options.arrayFilters = [
      {
        'elem._id':
          existingAccount?.downloadHistory?.[existingAccount.downloadHistory.length - 1]._id,
      },
    ];
  }

  const userAccount = await TakeoutAccount.findOneAndUpdate(filter, update, options);

  let kafkaEvent: IEvent = {
    event_type: topicsRegistry[TOPICS.TAKEOUT].produce_takeout_connected(),
    data: {
      userId: existingAccount?.userId,
      account: existingAccount?.id,
      userEmail: existingAccount?.userEmail,
      isActive: existingAccount?.isActive,
      lastRewardsUpdated: lastRewardsUpdated,
      lastActivated: currentDate.toISOString(),
      lastSync: currentDate.toISOString(),
      rewardPoints: process.env.TAKEOUT_CONNECTION_BONUS ?? 0,
      platform: CONSTANTS.PLATFORM_NAME,
      trackerId,
    },
  };
  kafkaProducer.sendMessage(TOPICS.TAKEOUT, kafkaEvent);
  const { fileData, ...otherData } = job.data;
  handleState(job.id!, 'completed', otherData, job.data.trackerId);
});

// the job is possibly undefiend
emailWorker.on('failed', async (job, error) => {
  if (job) {
    console.log(
      `Job ${job.id} has been failed ,${JSON.stringify(error, Object.getOwnPropertyNames(error))}`,
    );
    const accountId = job.data.account;
    const trackerId = job.data.trackerId;
    const filter = { id: accountId };
    const update = {
      $inc: { pendingJobCount: -1 },
    };
    await TakeoutAccount.findOneAndUpdate(filter, update);
    let kafkaEvent: IEvent = {
      event_type: topicsRegistry[TOPICS.TAKEOUT].produce_takeout_job_failed(),
      data: {
        userId: job.data.userId,
        account: accountId,
        platform: CONSTANTS.PLATFORM_NAME,
        trackerId,
      },
    };
    kafkaProducer.sendMessage(TOPICS.TAKEOUT, kafkaEvent);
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
  const { fileData, ...otherData } = job.data;
  handleState(job.id!, 'progress', { data: otherData, progress: progress }, job.data.trackerId);
});

emailWorker.on('stalled', async (jobId, error) => {
  console.log(
    `Job ${jobId} is stalled : ${JSON.stringify(error, Object.getOwnPropertyNames(error))}`,
  );
  handleState(jobId, 'stalled', {
    error: JSON.stringify(error, Object.getOwnPropertyNames(error)),
  });
});
