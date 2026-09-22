import moduleAlias from 'module-alias';
moduleAlias.addAlias('punycode', 'punycode/');
import { KafkaConsumer } from '@cashoco/shared';
import TOPICS from './config';
import './events';
import '../vouchers';
import connectDB from '../database';
import '../utils';

connectDB();

const KAFKA_BROKERS: string[] = process.env.KAFKA_BROKER!.split(',');

const consumer = new KafkaConsumer(KAFKA_BROKERS);

consumer.subscribe(
  [
    TOPICS.AMAZON_CONNECTION,
    TOPICS.DISCORD_CONNECTION,
    TOPICS.FLIPKART_CONNECTION,
    TOPICS.GMAIL_CONNECTION,
    TOPICS.STEAM_CONNECTION,
    TOPICS.TWITTER_CONNECTION,
    TOPICS.NETFLIX_CONNECTION,
    TOPICS.REWARD,
    TOPICS.CONNECT_HUB,
    TOPICS.USER,
    TOPICS.SCHEDULER,
    TOPICS.TAKEOUT,
  ],
  'reward_consumer_group',
  false,
);
