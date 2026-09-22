import { Request, Response } from 'express';
import { logger, BadRequestError, IEvent, topicsRegistry, DuplicateError } from '@cashoco/shared';
import { FlipkartDataHandler, IdentityDocument } from '../../utils';
import CONSTANTS from '../../utils/constants';
import { FlipkartAccount } from '../../models';
import TOPICS from '../../kafka/config';

export const identity = async (req: Request, res: Response) => {
  logger.info(`request ID ${req.header('x-request-id')}`);
  const trackerId = req.header('x-request-id');
  const html = req.body.document;
  if (!html) {
    throw new BadRequestError('html not found');
  }
  const userId = req.currentUser!.user_id;
  const flipkartDataHandler = new FlipkartDataHandler();
  const profileData: IdentityDocument = {
    userId: userId,
    htmlDocument: html,
  };
  let userFlipkartAccount;
  try {
    userFlipkartAccount = await flipkartDataHandler.processIdentity(profileData);
  } catch (error: any) {
    if (error.errorCode == 409) {
      throw new DuplicateError('Email is linked to another account.');
    }
    throw new BadRequestError('Error occured while creating Flipkart account');
  }

  const flipkartAccountId = userFlipkartAccount!.id;
  const latestOrderId = userFlipkartAccount?.lastSessionOrderId;

  let connectUrl = '';
  connectUrl = `${CONSTANTS.ORDERS_PAGE_URL}`;

  const kafkaProducer = req.app.locals.kafkaProducer;

  let kafkaEvent: IEvent = {
    event_type: topicsRegistry[TOPICS.FLIPKART_CONNECTION].produce_scrape_started(),
    data: {
      userId: userFlipkartAccount?.userId,
      account: userFlipkartAccount?.id,
      userEmail: userFlipkartAccount?.email,
      isActive: userFlipkartAccount?.isActive,
      lastSessionSync: userFlipkartAccount?.lastSessionSync,
      pendingJobCount: userFlipkartAccount?.pendingJobCount,
      lastSessionOrderId: userFlipkartAccount?.lastSessionOrderId,
      trackerId,
    },
  };
  kafkaProducer.sendMessage(TOPICS.FLIPKART_CONNECTION, kafkaEvent);

  res
    .json([
      {
        connectUrl: connectUrl,
        actionJs: CONSTANTS.ACTION_JS,
        maxActionCount: CONSTANTS.MAX_ACTION_COUNT,
        headers: {
          'x-user-agent':CONSTANTS.USER_AGENT
        },
        interceptor: [
          {
            httpMethod: 'GET',
            cookieFor: CONSTANTS.COOKIE_FOR,
            api: CONSTANTS.INTERCEPT_API,
            attributesToCapture: [
              { attribute: 'RESPONSE.multipleOrderDetailsView.orders', responseKey: 'orders' },
            ],
            resEndpoint: CONSTANTS.ORDER_RES_END_POINT + `?identifier=${flipkartAccountId}`,
            ...(latestOrderId ? { checkStop: latestOrderId } : {}),
          },
        ],
        isGlobalExit: true,
      },
    ])
    .status(200);
};

export const order = async (req: Request, res: Response) => {
  logger.info(`request ID ${req.header('x-request-id')}`);
  const trackerId = req.header('x-request-id');
  const userId = req.currentUser!.user_id;
  const document = req.body.document;
  const endOfScrape = req.body.endOfScrape;
  const flipkartAccountId = req.query.identifier;
  const account = await FlipkartAccount.findOne({ id: flipkartAccountId });
  if (account?.userId != userId) {
    throw new BadRequestError('Account linked with another existing user');
  } else {
    const queue = req.app.locals.flipkartQueue;
    queue.add(`extractData`, {
      trackerId: trackerId,
      userId: userId,
      document: document,
      account: flipkartAccountId,
      endOfScrape: endOfScrape,
    });
    await FlipkartAccount.findOneAndUpdate(
      { id: flipkartAccountId },
      { $inc: { pendingJobCount: 1 } },
    );
    res.json({ message: 'ok' }).status(200);
  }
};
