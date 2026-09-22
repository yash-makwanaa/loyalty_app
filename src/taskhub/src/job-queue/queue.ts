import { Queue } from 'bullmq';

export enum QUEUES {
  TASHUB = 'TaskHub',
}

class QueueSingleton {
  private static instance: Queue;

  public static getInstance(): Queue {
    if (!QueueSingleton.instance) {
      QueueSingleton.instance = new Queue(QUEUES.TASHUB, {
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
