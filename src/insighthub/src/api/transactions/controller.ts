import { Request, Response } from 'express';
import { getWhaleAlerts } from '../../actions';
import { BadRequestError, logger } from '@cashoco/shared';
import { SwapTx } from '../../models';

export const getWhaleTxs = async (req: Request, res: Response) => {
  const trackerId = req.header('x-request-id');
  const offset = +(req.query.offset ?? 0);
  const limit = +(req.query.limit ?? 20);
  const chain = (req.query.chain as string) || undefined;
  try {
    const result = await getWhaleAlerts({ offset, limit, chain });
    res.json(result).status(200);
  } catch (error: any) {
    const errorMessage = error.message || String(error);
    logger.info(`Error fetch whale alerts ${errorMessage}`);
    throw new BadRequestError(`Error fetch whale alerts`);
  }
};

export const getGroupedWhaleTxs = async (req: Request, res: Response) => {
  const trackerId = req.header('x-request-id');
  const groupBy = req.query.by ?? '';
  if (groupBy !== 'token') {
    throw new BadRequestError('Invalid "by" parameter. Only "token" is supported.');
  }
  try {
    const result = await SwapTx.aggregate([
      {
        $match: {
          timestamp: { $gte: Date.now() - 24 * 60 * 60 * 1000 },
        },
      },
      {
        $group: {
          _id: {
            tokenName: '$toToken.ticker',
            chain: '$chain',
          },
          uniqueWallets: { $addToSet: '$walletAddress' },
          tokenInfo: { $first: '$toToken' },
        },
      },
      {
        $project: {
          tokenInfo: 1,
          whales: { $size: '$uniqueWallets' },
          _id: 0,
        },
      },
      {
        $sort: { whales: -1 },
      },
    ]);
    res.json(result).status(200);
  } catch (error: any) {
    const errorMessage = error.message || String(error);
    logger.info(`Error fetch whale alerts ${errorMessage}`);
    throw new BadRequestError(`Error fetch whale alerts`);
  }
};
