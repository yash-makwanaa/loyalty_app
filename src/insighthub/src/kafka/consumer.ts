import moduleAlias from 'module-alias';
moduleAlias.addAlias('punycode', 'punycode/');
import { KafkaConsumer } from '@cashoco/shared';
import TOPICS from './config';
import connectDB from '../database';

connectDB().then(() => {
  import('./events');

  const KAFKA_BROKERS: string[] = process.env.KAFKA_BROKER!.split(',');

  const consumer = new KafkaConsumer(KAFKA_BROKERS);

  consumer.subscribe([TOPICS.SCHEDULER, TOPICS.WEB3], 'insighthub_consumer_group', false);
});
