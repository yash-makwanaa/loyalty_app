import { getRedisClient } from './redis';

// Initialize Redis client
const redisClient = getRedisClient()

// Decorator function for caching
export default function cache(key: string, ttl = 10): MethodDecorator {
  return (target, propertyKey, descriptor: PropertyDescriptor) => {
    const originalFunction = descriptor.value;

    descriptor.value = async function (...args: any[]): Promise<any> {
      const cachedResult = await redisClient.get(key);
      if (cachedResult) {
        return JSON.parse(cachedResult);
      }

      // Call the original function and cache the result
      const result = await originalFunction.apply(this, args);
      await redisClient.set(key, JSON.stringify(result), 'EX', ttl);
      return result;
    };

    return descriptor;
  };
}
