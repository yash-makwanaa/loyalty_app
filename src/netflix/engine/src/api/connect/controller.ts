import { BadRequestError, IEvent, logger, topicsRegistry } from '@cashoco/shared';
import { Request, Response } from 'express';
import CONSTANTS from '../../utils/constants';
import TOPICS from '../../kafka/config';
import { NetflixAccount } from '../../models';

export const connect = async (req: Request, res: Response) => {
  const trackerId = req.header('x-request-id');
  logger.info(`request ID ${trackerId}`);
  res
    .json({
      connectUrl: CONSTANTS.IDENTITY_PAGE_PATH,
      maxActionCount: CONSTANTS.MAX_ACTION_COUNT,
      headers: {
        'x-user-agent': CONSTANTS.USER_AGENT,
      },
      scraper: {
        scrapeJs: CONSTANTS.SCRAPE_JS_FOR_IDENTITY,
        resEndpoint: CONSTANTS.IDENTITY_RES_END_POINT,
      },
      isGlobalExit: false,
    })
    .status(200);
};

export const deactivateAccount = async (req: Request, res: Response) => {
  const trackerId = req.header('x-request-id');
  const userId = req.currentUser?.user_id;

  logger.info(`Deactivating account for user ${userId} `);
  const filter = { userId, isActive: true };
  const update = { isActive: false, lastDeactivated: new Date() };

  const options = {
    new: true,
  };

  const userAccount = await NetflixAccount.findOneAndUpdate(filter, update, options);
  const producer = req.app.locals.kafkaProducer;

  if (!userAccount) {
    throw new BadRequestError(`No active Account for user ${userId}`);
  }

  let kafkaEvent: IEvent = {
    event_type: topicsRegistry[TOPICS.NETFLIX_CONNECTION].produce_netflix_disconnected(),
    data: {
      userId,
      phoneNumber: userAccount?.phoneNumber,
      email: userAccount?.email,
      account: userAccount?.id,
      lastActivated: userAccount?.lastActivated?.toISOString(),
      lastDeactivated: userAccount?.lastDeactivated?.toISOString(),
      platform: CONSTANTS.PLATFORM_NAME,
      activeBonus: process.env.NETFLIX_ACTIVE_BONUS ?? 0,
      trackerId,
    },
  };
  producer.sendMessage(TOPICS.NETFLIX_CONNECTION, kafkaEvent);

  res.send(userAccount).status(200);
};
