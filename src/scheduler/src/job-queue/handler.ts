import { Job } from 'bullmq';
import { KafkaProducer, logger, topicsRegistry } from '@cashoco/shared';
import { JobStore } from './models';
import TOPICS from '../kafka/config';
import { Schedule } from '../models/schedule';
import { randomUUID } from 'crypto';
import { JOB_ORIGIN, JOB_TYPES } from '../utils';

export async function jobHandler(job: Job): Promise<void> {
  const KAFKA_BROKERS: string[] = process.env.KAFKA_BROKER!.split(',');
  const producer = KafkaProducer.getInstance(KAFKA_BROKERS);
  if (job.data.origin === JOB_ORIGIN.SYSTEM) {
    const currentDate = new Date(job.timestamp);
    const topic = job.data.topic;
    const trackerId = `system-${randomUUID()}`;
    const kafkaEvent = {
      event_type: job.data.eventType,
      data: {
        ...job.data,
        job_timestamp: currentDate.toISOString(),
        tracker_id: trackerId,
      },
    };
    producer.sendMessage(topic, kafkaEvent);
  } else if (job.name == JOB_TYPES.REMINDER) {
    const userId = job.data.user_id;
    const account = job.data.account_id;
    const jobId = job.data.reminder_id;
    const update = { $inc: { currentIterations: 1 } };
    await Schedule.findOneAndUpdate({ userId, account, jobId }, update);
    const event = {
      event_type: topicsRegistry[TOPICS.SCHEDULER].produce_invoke_reminder(),
      data: { ...job.data },
    };
    producer.sendMessage(TOPICS.SCHEDULER, event);
  } else {
    const userId = job.data.user_id;
    const account = job.data.account;
    const jobId = job.data.isPlatformJobRepeatable ? job.repeatJobKey : job.id;
    const platform = job.data.platform;
    const eventClass = topicsRegistry[TOPICS.SCHEDULER];
    const functionName = `produce_${platform.toLowerCase()}_timer_exceeded`;
    const update = job.data.isPlatformJobRepeatable
      ? { $inc: { currentIterations: 1 } }
      : { status: 'completed' };
    await Schedule.findOneAndUpdate({ userId, account, jobId }, update);
    if (eventClass && typeof eventClass[functionName] === 'function') {
      const event = {
        event_type: eventClass[functionName](),
        data: { ...job.data },
      };
      producer.sendMessage(TOPICS.SCHEDULER, event);
    } else {
      logger.error(`Unsupported platform: ${platform}`);
    }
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
