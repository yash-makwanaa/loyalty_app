import moduleAlias from 'module-alias';
moduleAlias.addAlias('punycode', 'punycode/');
import { Worker } from 'bullmq';
import { jobHandler, handleState } from './handler';
import connectDB from '../database';
import { logger } from '@cashoco/shared';
import { QUEUES } from './queue';
import '../kafka/events';

connectDB().then(() => {
  import('./jobs');

  // Create the worker
  const emailWorker = new Worker(QUEUES.POLYMARKET, jobHandler, {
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
    handleState(job.id!, 'completed', job.data, job.data.trackerId);
  });

  // the job is possibly undefiend
  emailWorker.on('failed', async (job, error) => {
    if (job) {
      console.log(
        `Job ${job.id} has been failed ,${JSON.stringify(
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
    console.log(
      `Job ${jobId} is stalled : ${JSON.stringify(error, Object.getOwnPropertyNames(error))}`,
    );
    handleState(jobId, 'stalled', {
      error: JSON.stringify(error, Object.getOwnPropertyNames(error)),
    });
  });
});
