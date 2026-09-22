import { Job } from 'bullmq';
import { IEvent, KafkaProducer, logger, topicsRegistry } from '@cashoco/shared';
import { JobStore } from './models'
import { DiscordDataHandler } from '../utils';
import TOPICS from '../kafka/config';

const KAFKA_BROKERS: string[] = process.env.KAFKA_BROKER!.split(',');

const kafkaProducer = KafkaProducer.getInstance(KAFKA_BROKERS)

export async function jobHandler(job: Job): Promise<void> {
  const account = job.data.discordAccountId;

  const dataHandler = new DiscordDataHandler()
  const insertedDocs = await dataHandler.processData(account)
  
  let kafkaEvent: IEvent = {
    event_type: topicsRegistry[TOPICS.DISCORD_CONNECTION].produce_records_added(),
    data: {
      userId:job.data.userId,
      recordsAdded:insertedDocs.insertedDocs,
      account,
      trackerId:job.data.trackerId
    },
  };
  kafkaProducer.sendMessage(TOPICS.DISCORD_CONNECTION, kafkaEvent);
}

export async function handleState(id: string, state: string, payload: object, trackerId?: string) {
  const jobEvent = new JobStore({
    jobId: id,
    jobState: state,
    payload: payload,
    createdAt: new Date(),
    trackerId: trackerId,
  });
  try {
    jobEvent.save();
  } catch (err) {
    logger.info(`error occured while adding job state :${err}`);
  }
}
