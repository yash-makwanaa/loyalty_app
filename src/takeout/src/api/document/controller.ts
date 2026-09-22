import { BadRequestError, DuplicateError, IEvent, logger, topicsRegistry } from '@cashoco/shared';
import { Request, Response } from 'express';
import { ITakeoutAccount, TakeoutAccount } from '../../models';
import { getQueue } from '../../job-queue/queue';
import { CONSTANTS, IdentityDocument, TakeoutDataHandler } from '../../utils';
import TOPICS from '../../kafka/config';

export const identity = async (req: Request, res: Response) => {
  const userId = req.currentUser?.user_id;
  const trackerId = req.header('x-request-id');
  const html = req.body.document;
  if (!html) {
    throw new BadRequestError('Html not attached');
  }
  const dataHandler = new TakeoutDataHandler();
  const profileData: IdentityDocument = {
    userId: userId!,
    htmlDocument: html,
  };
  let userAccount;
  try {
    userAccount = await dataHandler.processIdentity(profileData);
  } catch (error: any) {
    if (error.errorCode == 409) {
      throw new DuplicateError('Email is linked to another account.');
    }
    throw new BadRequestError('Error occured while creating Flipkart account');
  }

  const accountId = userAccount!.id;
  const res_endpoint = CONSTANTS.RES_ENDPOINT_FILE + `?identifier=${accountId}`;
  const result = [
    {
      connect_url: CONSTANTS.CONNECT_URL,
      action_js: CONSTANTS.ACTION_JS,
      max_action_count: CONSTANTS.MAX_ACTION_COUNT,
      interceptor: [
        {
          api: CONSTANTS.INTERCEPT_API,
          attributes_to_capture: [],
          http_method: CONSTANTS.INTERCEPT_HTTP_METHOD,
          res_endpoint: res_endpoint,
          cookie_for: CONSTANTS.COOKIE_FOR,
          response_type: CONSTANTS.INTERCEPT_RES_TYPE,
        },
      ],
      is_global_exit: true,
    },
  ];
  res.json(result).status(200);
};

export const document = async (req: Request, res: Response) => {
  const userId = req.currentUser?.user_id;
  const accountId = req.query.identifier;
  const filter = { id: accountId };
  const existingAccount: ITakeoutAccount | null = await TakeoutAccount.findOne(filter);
  if (existingAccount?.userId != userId) {
    throw new BadRequestError('Account linked with another existing user');
  }
  logger.info(`Existing User : ${JSON.stringify(existingAccount)}`);
  let result;
  if (req.headers['content-type'] === 'application/json') {
    result = await reportProgressHandler(req);
  } else {
    result = await fileUploadHandler(req);
  }
  res.status(200).send(result);
};

export const fileUploadHandler = async (req: Request) => {
  const trackerId = req.header('x-request-id');
  const accountId = req.query.identifier;
  if (!req.file) {
    throw new BadRequestError('Document not attached');
  }

  const userAccount = await TakeoutAccount.findOneAndUpdate(
    { id: accountId },
    { $inc: { pendingJobCount: 1 } },
  );
  const fileData = req.file.buffer.toString('base64');
  const fileName = req.file.originalname;
  const fileExists = userAccount?.downloadHistory.some((x) => {
    return x.fileName == fileName;
  });
  const queue = getQueue();
  queue.add('upload', {
    userId: req.currentUser?.user_id,
    account: accountId,
    fileData: fileData,
    mimetype: req.file.mimetype,
    fileName: fileName,
    fileExists: fileExists,
    pathToS3: 'takeout/' + accountId + '/' + fileName,
    trackerId: trackerId,
  });

  return { message: 'ok' };
};
export const reportProgressHandler = async (req: Request) => {
  const trackerId = req.header('x-request-id');
  const accountId = req.query.identifier;
  const currentDate = new Date();
  const filter = { id: accountId };
  const update = {
    isActive: true,
    $push: { downloadHistory: { start: currentDate } },
    lastUpdated: currentDate,
  };
  const producer = req.app.locals.kafkaProducer;
  let userAccount: ITakeoutAccount | null;
  try {
    userAccount = await TakeoutAccount.findOneAndUpdate(filter, update);
  } catch (error) {
    throw new BadRequestError('Error while saving user data');
  }
  let nextSyncDate = new Date();
  nextSyncDate.setMinutes(nextSyncDate.getMinutes() + CONSTANTS.NEXT_SYNC_IN_MINUTES);
  let kafkaEvent: IEvent = {
    event_type: topicsRegistry[TOPICS.TAKEOUT].produce_takeout_in_process(),
    data: {
      ...update,
      lastUpdated: currentDate.toISOString(),
      userId: userAccount?.userId,
      nextSync: nextSyncDate.toISOString(),
      platform: CONSTANTS.PLATFORM_NAME,
      tracker_id: trackerId,
      account: userAccount?.id,
    },
  };
  producer.sendMessage(TOPICS.TAKEOUT, kafkaEvent);

  return {
    id: userAccount?.id,
    lastSync: userAccount?.lastSync,
    userEmail: userAccount?.userEmail,
    pendinJobCount: userAccount?.pendingJobCount,
    isActive: userAccount?.isActive,
  };
};
