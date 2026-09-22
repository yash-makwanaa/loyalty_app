import { Job } from 'bullmq';
import { IEvent, KafkaProducer, logger, topicsRegistry } from '@cashoco/shared';
import { JobStore } from './models';
import { AmazonDataHandler, UserDocument } from '../utils';
import TOPICS from '../kafka/config';

const KAFKA_BROKERS: string[] = process.env.KAFKA_BROKER!.split(',');

const kafkaProducer = KafkaProducer.getInstance(KAFKA_BROKERS)

export async function JobHandler(job: Job): Promise<void> {
  const userId = job.data.userId;
  const html = job.data.html;
  const account = job.data.account;
  if (html) {
    const userDocument: UserDocument = {
      userId,
      htmlDocument: html,
      account,
    };
    const amazon = new AmazonDataHandler();
    const insertedDocs = await amazon.processData(userDocument);
    
    const kafkaEvent: IEvent = {
      event_type: topicsRegistry[TOPICS.AMAZON_CONNECTION].produce_records_added(),
      data: {
        userId,
        recordsAdded:insertedDocs.insertedDocs,
        account,
        trackerId:job.data.trackerId
      },
    };
    kafkaProducer.sendMessage(TOPICS.AMAZON_CONNECTION, kafkaEvent);
  }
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
    logger.info(`Successuflly added to JobStore.`);
  } catch (err) {
    logger.info(`error occured while adding job state :${err}`);
  }
}
