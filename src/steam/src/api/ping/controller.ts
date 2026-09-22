import { logger } from '@cashoco/shared';
import { Request, Response } from 'express';

export const ping = async (req: Request, res: Response) => {
  logger.info(`request ID ${req.header('x-request-id')}`);
  const trackerId = req.header('x-request-id');
  res
    .json({
      message: 'Ok',
    })
    .status(200);
};
