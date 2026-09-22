import { Request, Response } from 'express';
import { BadRequestError, logger } from '@cashoco/shared';
import { PolySwapTx } from '../../models';

export const getWhaleTxs = async (req: Request, res: Response) => {
  const trackerId = req.header('x-request-id');
  const offset = +(req.query.offset ?? 0);
  const limit = +(req.query.limit ?? 20);
  try {
    const result = await PolySwapTx.aggregate([
      { $sort: { createdAt: -1 } },
      { $skip: offset },
      { $limit: limit },
      {
        $project: {
          id: 1,
          walletAddress: 1,
          walletLabel: 1,
          txHash: 1,
          txType: 1,
          action: 1,
          chain: 1,
          fromToken: 1,
          toToken: 1,
          createdAt: 1,
        },
      },
    ]);
    res.status(200).json(result);
  } catch (error: any) {
    const errorMessage = error.message || String(error);
    logger.info(`Error fetch whale alerts ${errorMessage}`);
    throw new BadRequestError(`Error fetch whale alerts`);
  }
};
