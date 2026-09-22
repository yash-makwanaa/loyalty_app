import { Queue } from 'bullmq';

export enum QUEUES {
  FLIPKART = 'Flipkart',
}

export function getQueue(): Queue {
  return new Queue(QUEUES.FLIPKART, {
    connection: {
      host: process.env.REDIS_HOST,
      port: Number(process.env.REDIS_PORT),
    },
  });
}
