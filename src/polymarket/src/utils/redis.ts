import Redis from 'ioredis';

class RedisSingleton {
  private static instance: Redis;

  public static getInstance(): Redis {
    if (!RedisSingleton.instance) {
      RedisSingleton.instance = new Redis({
        host: process.env.REDIS_HOST,
        port: Number(process.env.REDIS_PORT),
      });
    }
    return RedisSingleton.instance;
  }
}

export function getRedisClient(): Redis {
  return RedisSingleton.getInstance();
}
