import { Request, Response } from 'express';
import { BadRequestError, logger } from '@cashoco/shared';
import { CHAIN_SUPPORT } from '../../utils';

export const chainSupport = async (req: Request, res: Response) => {
  try {
    res
      .json(
        Object.fromEntries(
          Object.entries(CHAIN_SUPPORT).map(([key, value]) => {
            const { rpcUrls, ...rest } = value;
            return [key, rest];
          }),
        ),
      )
      .status(200);
  } catch (error) {
    logger.error('Error sending supported chains', error);
    throw new BadRequestError('Error sending supported chains');
  }
};
