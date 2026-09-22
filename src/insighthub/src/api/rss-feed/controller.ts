import { Request, Response } from 'express';
import { BadRequestError, logger } from '@cashoco/shared';
import { RSSFeed } from '../../models';

export const getRSSFeed = async (req: Request, res: Response) => {
  const trackerId = req.header('x-request-id');
  const offset = +(req.query.offset ?? 0);
  const limit = +(req.query.limit ?? 20);
  try {
    const result = await RSSFeed.aggregate()
      .match({})
      .sort({ createdAt: -1 })
      .skip(offset)
      .limit(limit)
      .project({
        id: '$id',
        title: '$title',
        link: '$link',
        keywords: '$keywords',
      });
    res.json(result).status(200);
  } catch (error: any) {
    const errorMessage = error.message || String(error);
    logger.info(`Error fetch whale alerts ${errorMessage}`);
    throw new BadRequestError(`Error fetch whale alerts`);
  }
};
