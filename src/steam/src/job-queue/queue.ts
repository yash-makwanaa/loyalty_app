import { Queue } from 'bullmq';

export enum QUEUES {
  FETCH_DATA = 'FETCH_DATA',
}

export function getQueue(): Queue {
  return new Queue(QUEUES.FETCH_DATA, {
    connection: {
      host: process.env.REDIS_HOST,
      port: Number(process.env.REDIS_PORT),
    },
  });
}
