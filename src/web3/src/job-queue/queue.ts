import { Queue } from 'bullmq';

export enum QUEUES {
  WEB3 = 'web3',
}

class QueueSingleton {
  private static instance: Queue;

  public static getInstance(): Queue {
    if (!QueueSingleton.instance) {
      QueueSingleton.instance = new Queue(QUEUES.WEB3, {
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
