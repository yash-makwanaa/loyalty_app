import { BadRequestError, IEvent, logger, topicsRegistry } from '@cashoco/shared';
import { Request, Response } from 'express';
import CONSTANTS from '../../utils/constants';
import TOPICS from '../../kafka/config';
import { FlipkartAccount } from '../../models';

export const connect = async (req: Request, res: Response) => {
  logger.info(`request ID ${req.header('x-request-id')}`);
  const trackerId = req.header('x-request-id');
  const country_code = req.currentUser?.user_info.country_code;
  const isGeoSensitive = process.env.IS_GEO_SENSITIVE?.toLowerCase() === 'true';
  if (isGeoSensitive && country_code !== 'IN') {
    throw new BadRequestError('This service is not available at the moment.');
  }
  res
    .json({
      connectUrl: CONSTANTS.IDENTITY_URL,
      maxActionCount: CONSTANTS.MAX_ACTION_COUNT,
      headers: {
        'x-user-agent':CONSTANTS.USER_AGENT
      },
      scraper: {
        resEndpoint: CONSTANTS.IDENTITY_RES_END_POINT,
        scrapeJs: CONSTANTS.SCRAPE_JS_FOR_IDENTITY,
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

  const userAccount = await FlipkartAccount.findOneAndUpdate(filter, update, options);
  const producer = req.app.locals.kafkaProducer;

  if (!userAccount) {
    throw new BadRequestError(`No active Account for user ${userId}`);
  }

  let kafkaEvent: IEvent = {
    event_type: topicsRegistry[TOPICS.FLIPKART_CONNECTION].produce_flipkart_disconnected(),
    data: {
      userId,
      phoneNumber: userAccount?.phoneNumber,
      email: userAccount?.email,
      flipkartAccountId: userAccount?.id,
      lastDeactivated: userAccount?.lastDeactivated?.toISOString(),
      lastActivated: userAccount?.lastActivated?.toISOString(),
      platform: CONSTANTS.PLATFORM_NAME,
      activeBonus: process.env.FLIPKART_ACTIVE_BONUS ?? 0,
      trackerId,
    },
  };
  producer.sendMessage(TOPICS.FLIPKART_CONNECTION, kafkaEvent);

  res.send(userAccount).status(200);
};
