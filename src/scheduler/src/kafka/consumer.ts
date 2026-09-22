import moduleAlias from 'module-alias';
moduleAlias.addAlias('punycode', 'punycode/');
import { KafkaConsumer } from '@cashoco/shared';
import TOPICS from './config';
import connectDB from '../database';

connectDB().then(() => {
  import('./events');

  const KAFKA_BROKERS: string[] = process.env.KAFKA_BROKER!.split(',');

  const consumer = new KafkaConsumer(KAFKA_BROKERS);

  consumer.subscribe(
    [
      TOPICS.AMAZON_CONNECTION,
      TOPICS.SCHEDULER,
      TOPICS.GMAIL_CONNECTION,
      TOPICS.FLIPKART_CONNECTION,
      TOPICS.TWITTER_CONNECTION,
      TOPICS.DISCORD_CONNECTION,
      TOPICS.STEAM_CONNECTION,
      TOPICS.USER,
      TOPICS.NETFLIX_CONNECTION,
      TOPICS.TAKEOUT,
      TOPICS.TASK_HUB,
    ],
    'scheduler_consumer_group',
    false,
  );
});
