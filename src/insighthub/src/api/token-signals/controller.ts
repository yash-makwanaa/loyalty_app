import { Request, Response } from 'express';
import { TokenSignal } from '../../models';

export const getTokenSignals = async (req: Request, res: Response) => {
  const offset = +(req.query.offset ?? 0);
  const limit = +(req.query.limit ?? 20);
  const tokenSignal = await TokenSignal.aggregate([
    {
      $match: {},
    },
    {
      $sort: { createdAt: -1 },
    },
    { $skip: offset },
    { $limit: limit },
  ]);
  res.json(tokenSignal).status(200);
};
