import moduleAlias from 'module-alias';
moduleAlias.addAlias('punycode', 'punycode/');
import { KafkaConsumer } from '@cashoco/shared';
import TOPICS from './config';
import './events';
import connectDB from '../database';

connectDB();

const KAFKA_BROKERS: string[] = process.env.KAFKA_BROKER!.split(',');

const consumer = new KafkaConsumer(KAFKA_BROKERS);

consumer.subscribe(
  [TOPICS.USER, TOPICS.TASK_HUB, TOPICS.INSIGHT_HUB],
  'web3_consumer_group',
  false,
);
