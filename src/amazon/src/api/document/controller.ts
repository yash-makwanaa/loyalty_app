import { Request, Response } from 'express';
import { logger, BadRequestError, IEvent, topicsRegistry, DuplicateError } from '@cashoco/shared';
import { AmazonDataHandler, UserDocument } from '../../utils';
import CONSTANTS from '../../utils/constants';
import { AmazonAccount, IAmazonAccount } from '../../models';
import TOPICS from '../../kafka/config';
import { countryCodeToTLD } from '../../utils/country-tld';

export const identity = async (req: Request, res: Response) => {
  logger.info(`request ID ${req.header('x-request-id')}`);
  const trackerId = req.header('x-request-id');
  const html = req.body.document;
  if (!html) {
    throw new BadRequestError('html not found');
  }
  const userId = req.currentUser!.user_id;
  const amazonDataHandler = new AmazonDataHandler();
  const profileData: UserDocument = {
    userId: userId,
    htmlDocument: html,
  };
  let userAmazonAccount;
  try {
    userAmazonAccount = await amazonDataHandler.processIdentity(profileData);
  } catch (error: any) {
    if (error.errorCode == 409) {
      throw new DuplicateError('Email is linked to another account.');
    }
    throw new BadRequestError('Error occured while creating amazon account');
  }
  let filter;
  const result = [];
  const currentDate = new Date();
  const lastsync = new Date(currentDate);
  lastsync.setFullYear(currentDate.getFullYear() - 2);
  const date = userAmazonAccount!.lastSessionSync ?? lastsync;
  const differenceInDays = (currentDate.getTime() - date.getTime()) / (1000 * 60 * 60 * 24);
  const lastestOrderId = userAmazonAccount?.lastSessionOrderId;
  let scrapeJs: string = CONSTANTS.SCRAPE_JS;
  scrapeJs = scrapeJs.split('{0}').join(lastestOrderId ?? '');
  scrapeJs = scrapeJs.split('{1}').join(lastestOrderId ? lastestOrderId.length.toString() : '0');

  const commonResultData = {
    actionJs: CONSTANTS.ACTION_JS,
    maxActionCount: CONSTANTS.MAX_ACTION_COUNT,
    userAgent: CONSTANTS.USERAGENT,
    scraper: {
      scrapeJs: scrapeJs,
      resEndpoint: CONSTANTS.ORDER_RES_END_POINT + `?identifier=${userAmazonAccount?.id}`,
    },
    isGlobalExit: false,
  };

  const country_code = req.currentUser?.user_info.country_code;
  let amazonTLD;
  if (country_code && countryCodeToTLD[country_code]) {
    amazonTLD = countryCodeToTLD[country_code];
  } else {
    amazonTLD = 'com';
  }
  if (differenceInDays <= 30) {
    filter = `?orderFilter=last30`;
    const connectUrl = `${'https://www.amazon.' + amazonTLD + CONSTANTS.ORDERS_PAGE_PATH}${filter}`;
    const resultData = { ...commonResultData, connectUrl: connectUrl };
    result.push(resultData);
  } else if (differenceInDays > 30 && differenceInDays <= 120) {
    filter = `?orderFilter=months-3`;
    const connectUrl = `${'https://www.amazon.' + amazonTLD + CONSTANTS.ORDERS_PAGE_PATH}${filter}`;
    const resultData = { ...commonResultData, connectUrl: connectUrl };
    result.push(resultData);
  } else {
    const yearDiffernce = currentDate.getFullYear() - date.getFullYear();
    for (let i = yearDiffernce; i >= 0; i--) {
      const connectUrl = `${
        'https://www.amazon.' + amazonTLD + CONSTANTS.ORDERS_PAGE_PATH
      }?orderFilter=year-${currentDate.getFullYear() - i}`;
      const resultData = { ...commonResultData, connectUrl: connectUrl };
      result.push(resultData);
    }
  }
  const kafkaProducer = req.app.locals.kafkaProducer;

  const kafkaEvent: IEvent = {
    event_type: topicsRegistry[TOPICS.AMAZON_CONNECTION].produce_scrape_started(),
    data: {
      userId: userAmazonAccount?.userId,
      account: userAmazonAccount?.id,
      userEmail: userAmazonAccount?.email,
      isActive: userAmazonAccount?.isActive,
      lastSessionSync: userAmazonAccount?.lastSessionSync,
      pendingJobCount: userAmazonAccount?.pendingJobCount,
      lastSessionOrderId: userAmazonAccount?.lastSessionOrderId,
      trackerId,
    },
  };
  kafkaProducer.sendMessage(TOPICS.AMAZON_CONNECTION, kafkaEvent);

  if (result.length > 0) {
    result[result.length - 1].isGlobalExit = true;
  }

  res.json(result).status(200);
};

export const order = async (req: Request, res: Response) => {
  logger.info(`request ID ${req.header('x-request-id')}`);
  const trackerId = req.header('x-request-id');
  const userId = req.currentUser!.user_id;
  const html = req.body.document;
  const endOfScrape = req.body.endOfScrape;
  const amazonAccountId = req.query.identifier;
  const account = await AmazonAccount.findOne({ id: amazonAccountId });
  if (account?.userId != userId) {
    throw new BadRequestError('Account linked with another existing user');
  } else {
    const queue = req.app.locals.amazonQueue;
    queue.add(`extractData`, {
      trackerId: trackerId,
      userId: userId,
      html: html,
      account: amazonAccountId,
      endOfScrape: endOfScrape,
    });
    await AmazonAccount.findOneAndUpdate({ id: amazonAccountId }, { $inc: { pendingJobCount: 1 } });
    res.json({ message: 'ok' }).status(200);
  }
};
