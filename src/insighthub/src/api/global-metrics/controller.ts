import { Request, Response } from 'express';
import { BadRequestError, logger } from '@cashoco/shared';
import { CMCMetrics } from '../../models';

export const getGlobalMetrics = async (req: Request, res: Response) => {
  const trackerId = req.header('x-request-id');
  try {
    const result = await CMCMetrics.findOne({}).lean();
    res.json(result).status(200);
  } catch (error: any) {
    const errorMessage = error.message || String(error);
    logger.info(`Error fetching market insights ${errorMessage}`);
    throw new BadRequestError(`Error fetching market insights`);
  }
};
