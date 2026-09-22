import { Queue } from 'bullmq';

export enum QUEUES {
  SCHEDULER = 'SCHEDULER',
}

export function getQueue(): Queue {
  return new Queue(QUEUES.SCHEDULER, {
    connection: {
      host: process.env.REDIS_HOST,
      port: Number(process.env.REDIS_PORT),
    },
  });
}
