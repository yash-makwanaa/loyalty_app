import { BadRequestError, IEvent, logger, topicsRegistry } from '@cashoco/shared';
import { Request, Response } from 'express';
import CONSTANTS from '../../utils/constants';
import { AmazonAccount } from '../../models';
import TOPICS from '../../kafka/config';
import { countryCodeToTLD } from '../../utils/country-tld';

export const connect = async (req: Request, res: Response) => {
  logger.info(`request ID ${req.header('x-request-id')}`);
  const country_code = req.currentUser?.user_info.country_code;
  const isGeoSensitive = process.env.IS_GEO_SENSITIVE?.toLowerCase() === 'true';
  // if (isGeoSensitive && country_code !== 'IN') {
  //   throw new BadRequestError('This service is not available at the moment.');
  // }
  let amazonTLD;
  if (country_code && countryCodeToTLD[country_code]) {
    amazonTLD = countryCodeToTLD[country_code];
  } else {
    amazonTLD = 'com';
  }
  const trackerId = req.header('x-request-id');
  res
    .json({
      connectUrl: 'https://www.amazon.' + amazonTLD + CONSTANTS.IDENTITY_PATH,
      maxActionCount: CONSTANTS.MAX_ACTION_COUNT,
      userAgent: CONSTANTS.USERAGENT,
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

  const userAccount = await AmazonAccount.findOneAndUpdate(filter, update, options);
  const producer = req.app.locals.kafkaProducer;

  if (!userAccount) {
    throw new BadRequestError(`No active Account for user ${userId}`);
  }

  const kafkaEvent: IEvent = {
    event_type: topicsRegistry[TOPICS.AMAZON_CONNECTION].produce_amazon_disconnected(),
    data: {
      userId,
      phoneNumber: userAccount?.phoneNumber,
      email: userAccount?.email,
      amazonAccountId: userAccount?.id,
      lastActivated: userAccount?.lastActivated?.toISOString(),
      lastDeactivated: userAccount?.lastDeactivated?.toISOString(),
      platform: CONSTANTS.PLATFORM_NAME,
      activeBonus: process.env.AMAZON_ACTIVE_BONUS ?? 0,
      trackerId,
    },
  };
  producer.sendMessage(TOPICS.AMAZON_CONNECTION, kafkaEvent);

  res.send(userAccount).status(200);
};
