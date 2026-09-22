import { Request, Response } from 'express';
import { PolymarketRecord } from '../../models';
import { JOB_TYPES } from '../../utils/constants';
import { getQueue } from '../../job-queue/queue';

export const deleteMarketInsight = async (req: Request, res: Response) => {
  const trackerId = req.header('x-request-id');
  const userId = req.currentUser?.user_id;
  const marketInsightId = req.params.id;
  await PolymarketRecord.findOneAndDelete({ id: marketInsightId, userId });
  res.json({}).status(204);
};

export const getMarketInsights = async (req: Request, res: Response) => {
  const trackerId = req.header('x-request-id');
  const userId = req.currentUser?.user_id;

  const marketInsights = await PolymarketRecord.aggregate([
    { $match: { userId } },
    {
      $project: {
        id: 1,
        chain: 1,
        name: 1,
        ticker: 1,
        address: 1,
        createdAt: 1,
        _id: 0,
        podcast: '$podcastView.podcastText',
        status: '$podcastView.status',
        summary: '$podcastView.summary',
        audioUrl: '$podcastView.audioUrl',
      },
    },
  ]);
  res.json(marketInsights).status(200);
};

export const createMarketInsight = async (req: Request, res: Response) => {
  const trackerId = req.header('x-request-id');
  const userId = req.currentUser?.user_id;
  const { title, description, volume, liquidity, currentChance, startDate, endDate } = req.body;
  const newMarketInsight = new PolymarketRecord({
    userId: userId,
    title,
    description,
    volume,
    liquidity,
    currentChance,
    startDate: new Date(startDate),
    endDate: new Date(endDate),
  });
  const marketInsight = await newMarketInsight.save();
  const queue = getQueue();

  queue.add(JOB_TYPES.CREATE_POLYMARKET_INSIGHT, {
    userId,
    id: marketInsight.id,
    title: marketInsight.title,
    description: marketInsight.description,
    volume: marketInsight.volume,
    liquidity: marketInsight.liquidity,
    currentChance: marketInsight.currentChance,
    startDate: marketInsight.startDate.toDateString(),
    endDate: marketInsight.endDate.toDateString(),
    trackerId,
  });
  res.json(marketInsight).status(200);
};
