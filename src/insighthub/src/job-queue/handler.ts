import { Job } from 'bullmq';
import { logger } from '@cashoco/shared';
import { JobStore } from './models';
import { JOB_TYPES } from '../utils/constants';
import { persistRSSFeddToDB } from '../tasks/rss-feed';
import { DailyInsights, persistCMCMetricsToDB, TokenAnalysis } from '../tasks';
import { MarketAnalysis } from '../tasks/market-analysis';

export async function jobHandler(job: Job): Promise<void> {
  if (job.name == JOB_TYPES.CREATE_DAILY_INSIGHTS) {
    logger.info(`Creating daily insights from ${job.data.log}`);
    const dailyInsights = new DailyInsights();
    await dailyInsights.summarize();
  } else if (job.name == JOB_TYPES.CREATE_TOKEN_SIGNAL) {
    const tokenSignal = new TokenAnalysis({
      id: job.data.id,
      tokenName: job.data.token_name,
      tokenTicker: job.data.token_ticker,
      tokenAddress: job.data.token_address,
      tokenInfo: job.data.extracted_data.info,
      ohlcv1d: job.data.extracted_data.ohlcv1d,
      ohlcv15m: job.data.extracted_data.ohlcv15m,
      trades: job.data.extracted_data.trades,
      traders: job.data.extracted_data.traders,
      holders: job.data.extracted_data.holders,
      chain: job.data.chain,
    });
    await tokenSignal.genSignal();
  } else if (job.name == JOB_TYPES.CREATE_TOKEN_INSIGHT) {
    const tokenInsight = new TokenAnalysis({
      id: job.data.id,
      tokenName: job.data.token_name,
      tokenTicker: job.data.token_ticker,
      tokenAddress: job.data.token_address,
      tokenInfo: job.data.extracted_data.info,
      ohlcv1d: job.data.extracted_data.ohlcv1d,
      ohlcv15m: job.data.extracted_data.ohlcv15m,
      trades: job.data.extracted_data.trades,
      traders: job.data.extracted_data.traders,
      holders: job.data.extracted_data.holders,
    });
    await tokenInsight.genReport(job.data.format);
  } else if (job.name == JOB_TYPES.CREATE_CMC_GLOBAL_METRIC) {
    logger.info(`persist cmc data from ${job.data.log}`);
    await persistCMCMetricsToDB();
  } else if (job.name == JOB_TYPES.CREATE_RSS_FEED) {
    logger.info(`persist rss feed from ${job.data.log}`);
    await persistRSSFeddToDB();
  } else if (job.name == JOB_TYPES.CREATE_POLYMARKET_INSIGHT) {
    const marketAnalysis = new MarketAnalysis({
      id: job.data.id,
      title: job.data.title,
      description: job.data.description,
      volume: job.data.volume,
      liquidity: job.data.liquidity,
      currentChance: job.data.currentChance,
      startDate: job.data.startDate,
      endDate: job.data.endDate,
    });
    await marketAnalysis.genReport();
  } else {
    logger.info(`job type ${job.name} not supported.`);
  }
}

export async function handleState(id: string, state: string, payload: object, trackerId?: string) {
  const jobEvent = new JobStore({
    jobId: id,
    jobState: state,
    payload: payload,
    createdAt: new Date(),
    trackerId: trackerId,
  });
  try {
    jobEvent.save();
  } catch (err) {
    logger.info(`error occured while adding job state :${err}`);
  }
}
