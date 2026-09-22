import { Queue } from 'bullmq';

export enum QUEUES {
  FETCH = 'Fetch',
}

class QueueSingleton {
  private static instance: Queue;

  public static getInstance(): Queue {
    if (!QueueSingleton.instance) {
      QueueSingleton.instance = new Queue(QUEUES.FETCH, {
        connection: {
          host: process.env.REDIS_HOST,
          port: Number(process.env.REDIS_PORT),
        },
      });
    }
    return QueueSingleton.instance;
  }
}

export function getQueue(): Queue {
  return QueueSingleton.getInstance();
}
