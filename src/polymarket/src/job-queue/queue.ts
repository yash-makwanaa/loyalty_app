import { Queue } from 'bullmq';

export enum QUEUES {
  POLYMARKET = 'Polymarket',
}

class QueueSingleton {
  private static instance: Queue;

  public static getInstance(): Queue {
    if (!QueueSingleton.instance) {
      QueueSingleton.instance = new Queue(QUEUES.POLYMARKET, {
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
