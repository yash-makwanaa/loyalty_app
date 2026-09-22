import axios from 'axios';
import { logger } from '@cashoco/shared';
import { llmCall, PolymarketService, tavilySearch } from '../services';
import { IMarketPrediction, MarketPrediction } from '../models/market-prediction';
import { topMarketRankingPrompt } from './system-prompt';
import { UserWallet } from '../models';
import { AUTO_TRADE_AMOUNT_IN_USD, RISK_TOLERANCE } from '../utils';

type MarketData = {
  id: string;
  tokenIds: string[];
  outcomePrices: string[];
  outcomes: string[];
  title: string;
  description: string;
  volume: number;
  liquidity: number;
  startDate: string;
  endDate: string;
  tavilyResults: string[];
};
type LLMPrediction = {
  marketId: string;
  confidence: number;
  rationale: string;
  buyTokenId: string;
  buyOutcome: string;
};
export class MarketAnalysis {
  constructor() {}

  public async run(): Promise<void> {
    const markets = await this.fetchTopMarkets();
    if (!markets.length) {
      logger.info('No markets returned from the Polymarket API');
      return;
    }

    const enrichedMarkets = await this.enrichWithSearch(markets);
    const predictions = await this.predictMarkets(enrichedMarkets);
    await this.persistPredictions(predictions);
    await this.placeUserOrders();
  }

  private async fetchTopMarkets(): Promise<MarketData[]> {
    try {
      const response = await axios.get(
        `${process.env.POLYMARKET_API_KEY}/markets?limit=30&order=volume24hr&ascending=false&offset=0&closed=false`,
      );
      const markets = (response.data ?? []).map((m: any) => ({
        id: m.id,
        tokenIds: m.clobTokenIds,
        outcomePrices: m.outcomePrices,
        outcomes: m.outcomes,
        title: m.question,
        description: m.description,
        volume: Number(m.volume24hr),
        liquidity: Number(m.liquidity),
        startDate: m.startDate,
        endDate: m.endDate,
        tavilyResults: [],
      })) as MarketData[];
      return markets;
    } catch (error: any) {
      const message = error?.message ?? String(error);
      logger.error(`Failed to fetch Polymarket markets: ${message}`);
      return [];
    }
  }

  private async enrichWithSearch(markets: MarketData[]): Promise<MarketData[]> {
    return Promise.all(
      markets.map(async (market) => {
        const title = market.title;
        let tavilyResults: string[] = [];
        try {
          tavilyResults = await tavilySearch(
            `${title} latest news analysis probability prediction`,
          );
        } catch (error: any) {
          const message = error?.message ?? String(error);
          logger.info(`Tavily search failed for market ${market.id}: ${message}`);
        }

        return { ...market, tavilyResults };
      }),
    );
  }

  private async predictMarkets(data: MarketData[]): Promise<IMarketPrediction[]> {
    try {
      const llmResponse = await llmCall(JSON.stringify(data), topMarketRankingPrompt);

      const predictions = this.parseLLMResponse(llmResponse);

      const MarketDataMap = new Map(data.map((m) => [m.id, m]));

      return predictions
        .map((r) => {
          const match = MarketDataMap.get(r.marketId);
          if (!match) return null;
          const outcomeIndex = match.outcomes.indexOf(r.buyOutcome);
          const tokenIndex = match.tokenIds.indexOf(r.buyTokenId);

          if (outcomeIndex === -1 || tokenIndex === -1 || outcomeIndex !== tokenIndex) return null;

          return {
            marketId: match.id,
            tokenIds: match.tokenIds,
            outcomePrices: match.outcomePrices,
            outcomes: match.outcomes,
            confidence: r.confidence,
            rationale: r.rationale,
            buyTokenId: r.buyTokenId,
            buyOutcome: r.buyOutcome,
            title: match.title,
            description: match.description,
            volume: match.volume,
            liquidity: match.liquidity,
            tavilyResults: match.tavilyResults,
            createdAt: new Date(),
            updatedAt: new Date(),
          };
        })
        .filter((v): v is IMarketPrediction => v !== null);
    } catch (error: any) {
      const message = error?.message ?? String(error);
      logger.error(`Failed to rank markets via LLM: ${message}`);
      return [];
    }
  }

  private parseLLMResponse(response: string): LLMPrediction[] {
    try {
      const parsed = JSON.parse(response);
      if (!Array.isArray(parsed)) {
        throw new Error('LLM response is not an array');
      }

      return parsed
        .map((entry) => ({
          marketId: entry.marketId,
          confidence: Number(entry.confidence),
          rationale: entry.rationale,
          buyTokenId: entry.buyTokenId,
          buyOutcome: entry.buyOutcome,
        }))
        .filter((entry) => entry.marketId && Number.isFinite(entry.confidence));
    } catch (error: any) {
      const message = error?.message ?? String(error);
      logger.error(`Failed to parse LLM market ranking: ${message}`);
      return [];
    }
  }

  private async persistPredictions(predictions: IMarketPrediction[]) {
    try {
      await MarketPrediction.deleteMany({});
      await MarketPrediction.insertMany(predictions, { ordered: false });
    } catch (error: any) {
      const message = error?.message ?? String(error);
      logger.error(`Failed to persist market rankings: ${message}`);
    }
  }
  private async placeUserOrders() {
    try {
      const predictions = await MarketPrediction.find({
        confidence: { $gte: 100 - RISK_TOLERANCE },
      });
      const users = await UserWallet.find({ autoTrade: true });
      if (predictions.length == 0) {
        logger.error(`No predictions found to place order`);
      }
      if (users.length == 0) {
        logger.error(`No Users for Auto trading`);
      }
      for (var user of users) {
        const service = new PolymarketService(user.privateKey as string);
        for (var prediction of predictions) {
          try {
            const { orderID, takingAmount, makingAmount, status, transactionsHashes } =
              await service.placeMarketOrder(prediction.buyTokenId, true, AUTO_TRADE_AMOUNT_IN_USD);
            logger.info(`Succesfully placed order for user: ${user.id} 
              order details: { 
              orderID : ${orderID},
              takingAmount: ${takingAmount},
              makingAmount: ${makingAmount}, 
              status: ${status}, 
              transactionsHashes: ${transactionsHashes}
              }`);
          } catch (error: any) {
            const message = error?.message ?? String(error);
            logger.error(`Error placing automate order : ${message} for user ${user.id}`);
          }
        }
      }
    } catch (error: any) {
      const message = error?.message ?? String(error);
      logger.error(`Failed to persist market rankings: ${message}`);
    }
  }
}
