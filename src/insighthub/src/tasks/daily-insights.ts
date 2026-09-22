import { AudioHandler, llmCall } from '../services';
import { DailyInsight, RSSFeed, SwapTx } from '../models';
import { dailyInsightSummaryPrompt, dailyInsightSystemPrompt } from './system-prompt';
import { randomUUID } from 'crypto';
import { persistRSSFeddToDB } from './rss-feed';

export class DailyInsights {
  public async summarize() {
    const id = randomUUID();
    await persistRSSFeddToDB();
    let twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    let news = await RSSFeed.find({ createdAt: { $gte: twentyFourHoursAgo } });
    const txs = await SwapTx.aggregate([
      { $match: { createdAt: { $gte: twentyFourHoursAgo } } },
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
          chain: '$_id.chain',
          whaleCount: { $size: '$uniqueWallets' },
          _id: 0,
        },
      },
      { $sort: { whaleCount: -1 } },
      { $limit: 5 },
    ]);
    const topVolume = await SwapTx.aggregate([
      { $match: { createdAt: { $gte: twentyFourHoursAgo } } },
      { $sort: { 'toToken.amountUsd': -1 } },
      {
        $group: {
          _id: {
            tokenName: '$toToken.ticker',
            chain: '$chain',
          },
          tokenInfo: { $first: '$toToken' },
        },
      },
      {
        $project: {
          tokenInfo: 1,
          chain: '$_id.chain',
          _id: 0,
        },
      },
      { $limit: 5 },
    ]);

    const inputData = JSON.stringify({
      current_date: new Date(),
      data: news.map((item) => item.content),
      top3mostBoughtTokens24hr: txs,
      top3BuyVolumeTokens24hr: topVolume,
    });
    const podcast = await llmCall(inputData, dailyInsightSystemPrompt);
    const summary = await llmCall(inputData, dailyInsightSummaryPrompt);
    const audioHandler = new AudioHandler();
    const audioTranscript = await audioHandler.generateAudioTranscript(podcast);
    const audioUrl = await audioHandler.uploadToS3(id, audioTranscript);
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    await DailyInsight.findOneAndUpdate(
      {
        createdAt: { $gte: startOfDay, $lte: endOfDay },
      },
      {
        id: id,
        podcast: podcast,
        summary: summary,
        audioUrl: `${process.env.AUDIO_DOMAIN}/${audioUrl}`,
      },
      {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true,
      },
    );
  }
}
