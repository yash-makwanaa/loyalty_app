import { Request, Response } from 'express';
import { TokenInsight } from '../../models';
import { IEvent, topicsRegistry } from '@cashoco/shared';
import TOPICS from '../../kafka/config';
import { REPORT_FORMATS } from '../../tasks';

export const deleteTokenInsight = async (req: Request, res: Response) => {
  const trackerId = req.header('x-request-id');
  const userId = req.currentUser?.user_id;
  const tokenInsightId = req.params.id;
  await TokenInsight.findOneAndDelete({ id: tokenInsightId, userId });
  res.json({}).status(204);
};

export const getTokenInsights = async (req: Request, res: Response) => {
  const trackerId = req.header('x-request-id');
  const userId = req.currentUser?.user_id;
  const format = req.query.format ?? REPORT_FORMATS.PODCAST;
  let project: any = {
    podcast: '$podcastView.podcastText',
    status: '$podcastView.status',
    summary: '$podcastView.summary',
    audioUrl: '$podcastView.audioUrl',
  };
  if (format === REPORT_FORMATS.JSON) {
    project = {
      recommendation: '$jsonView.recommendation',
      headline: '$jsonView.headline',
      currentPrice: '$jsonView.currentPrice',
      priceChange24h: '$jsonView.priceChange24h',
      entryPrice: '$jsonView.entryPrice',
      targetPrice: '$jsonView.targetPrice',
      stopLoss: '$jsonView.stopLoss',
      thesis: '$jsonView.thesis',
      duration: '$jsonView.duration',
      confidence: '$jsonView.confidence',
      status: '$jsonView.status',
    };
  }

  const tokenInsights = await TokenInsight.aggregate([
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
        ...project,
      },
    },
  ]);
  res.json(tokenInsights).status(200);
};

export const createTokenInsight = async (req: Request, res: Response) => {
  const trackerId = req.header('x-request-id');
  const userId = req.currentUser?.user_id;
  const { tokenName, tokenTicker, tokenAddress, chain, extraInfo } = req.body;
  const newtokenInsight = new TokenInsight({
    userId: userId,
    name: tokenName,
    address: tokenAddress,
    chain: chain,
    ticker: tokenTicker,
    metadata: extraInfo,
  });
  const tokenInsight = await newtokenInsight.save();
  const producer = req.app.locals.kafkaProducer;
  const kafkaEvent: IEvent = {
    event_type: topicsRegistry[TOPICS.INSIGHT_HUB].produce_begin_token_extraction(),
    data: {
      userId,
      id: tokenInsight.id,
      tokenName,
      tokenTicker,
      tokenAddress,
      chain,
      metadata: extraInfo,
      trackerId,
    },
  };
  producer.sendMessage(TOPICS.INSIGHT_HUB, kafkaEvent);
  res.json(tokenInsight).status(200);
};
