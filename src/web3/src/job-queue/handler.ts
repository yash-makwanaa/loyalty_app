import { IEvent, logger, topicsRegistry } from '@cashoco/shared';
import { JobStore } from './models';
import { Job } from 'bullmq';
import { JOB_TYPES } from '../utils';
import { TokenDataExtractor } from '../tasks';
import TOPICS from '../kafka/config';
import { kafkaProducer } from '../job-queue/worker';

// import { Agent } from '../services';

export async function jobHandler(job: Job): Promise<void> {
  const userId = job.data.userId;
  const trackerId = job.data.trackerId;
  const sysGen = job.data.sysGen ?? false;
  // const agent = await Agent.getInstance();
  // if (sysGen) {
  //   await agent!.invokeAndKafka(job.data.message, userId!, job.data);
  // } else {
  //   await agent!.invokeAndAbly(job.data.message, userId!);
  // }
  if (job.name == JOB_TYPES.BEGIN_TOKEN_EXTRACTION) {
    try {
      const extracter = new TokenDataExtractor();
      const { tokenName, tokenTicker, tokenAddress, chain } = job.data;
      const extractedData = await extracter.process({
        tokenName,
        tokenTicker,
        tokenAddress,
        chain,
      });
      let kafkaEvent: IEvent = {
        event_type: topicsRegistry[TOPICS.WEB3].produce_token_extraction_success(),
        data: {
          ...job.data,
          extractedData: extractedData,
        },
      };
      kafkaProducer.sendMessage(TOPICS.WEB3, kafkaEvent);
    } catch (error: any) {
      const errorMessage = error.message || String(error);
      logger.info(`error extracting data: ${errorMessage}`);
      let kafkaEvent: IEvent = {
        event_type: topicsRegistry[TOPICS.WEB3].produce_token_extraction_failed(),
        data: {
          ...job.data,
        },
      };
      kafkaProducer.sendMessage(TOPICS.WEB3, kafkaEvent);
    }
  } else {
    logger.info(`job type ${job.name} not supported.`);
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
