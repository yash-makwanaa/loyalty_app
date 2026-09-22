import { logger } from '@cashoco/shared';
import { EventStore } from '../models';


export const addToEventStore = async (
  eventType: string,
  userId: string,
  payload: object,
  trackerId: string,
) => {
  const event = new EventStore({
    eventType: eventType,
    userId: userId,
    payload: payload,
    trackerId: trackerId,
  });
  logger.info(JSON.stringify(event))
  try {
    await event.save();
  } catch (err) {
    logger.info(`error occured while storing event :${err}`);
  }
};
