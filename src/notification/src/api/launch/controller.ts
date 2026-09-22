import { Request, Response } from 'express';
import { logger, DatabaseConnectionError, topicsRegistry } from '@cashoco/shared';
import TOPICS from '../../kafka/config';

export const ping = (req: Request, res: Response) => {
  logger.info(`request ID ${req.header('x-request-id')}`);
  const producer = req.app.locals.kafkaProducer;
  const event = {
    eventType: 'user_registered',
    data: {
      fcm_token: 'test',
      user_id: 'test',
    },
  };
  producer.sendMessage(TOPICS.USER, event);
  res.json({ message: 'notification V1' }).status(200);
};

export const error = (req: Request, res: Response) => {
  logger.info(`request ID ${req.header('x-request-id')}`);
  throw new DatabaseConnectionError();
};

export const verify = (req: Request, res: Response) => {
  logger.info(`user info ${req.currentUser?.user_info?.email}`);
  res.json({ message: 'notification V1' }).status(200);
};
