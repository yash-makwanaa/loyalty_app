import { Job } from 'bullmq';
import { IEvent, KafkaProducer, logger, topicsRegistry } from '@cashoco/shared';
import { JobStore } from './models';
import { FlipkartDataHandler, DataDocument } from '../utils';
import TOPICS from '../kafka/config';

const KAFKA_BROKERS: string[] = process.env.KAFKA_BROKER!.split(',');
const kafkaProducer = KafkaProducer.getInstance(KAFKA_BROKERS)

export async function jobHandler(job: Job): Promise<void> {
  const userId = job.data.userId;
  const document = job.data.document;
  const account = job.data.account;
  const dataDocument: DataDocument = {
    userId,
    document: document,
    account,
  };
  if (document) {
    const flipkart = new FlipkartDataHandler();
    const insertedDocs = await flipkart.processData(dataDocument);
    let kafkaEvent: IEvent = {
      event_type: topicsRegistry[TOPICS.FLIPKART_CONNECTION].produce_recordes_added(),
      data: {
        userId,
        recordsAdded:insertedDocs.insertedDocs,
        account,
        trackerId:job.data.trackerId
      },
    };
    kafkaProducer.sendMessage(TOPICS.FLIPKART_CONNECTION, kafkaEvent);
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
  } catch (err) {
    logger.info(`error occured while adding job state :${err}`);
  }
}
