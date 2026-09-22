import { logger } from '@cashoco/shared';
import {
  tokenInsightSystemPrompt,
  tokenInsightSummaryPrompt,
  tokenSignalSummaryPrompt,
} from './system-prompt';
import { AudioHandler, llmCall, tavilySearch } from '../services';
import { TokenInsight, TokenSignal } from '../models';
import { TOKEN_INSIGHT_STATUS } from '../models/token-insight';

interface tokenExractionPayload {
  id?: string;
  chain?: string;
  tokenName: string;
  tokenTicker: string;
  tokenAddress: string;
  tokenInfo: any;
  ohlcv1d: any;
  ohlcv15m: any;
  trades: any;
  traders: any;
  holders: any;
}

export const REPORT_FORMATS = {
  PODCAST: 'PODCAST',
  JSON: 'json',
};
export class TokenAnalysis {
  private data: tokenExractionPayload;
  constructor(data: tokenExractionPayload) {
    this.data = data;
  }

  private async sourceInputData(): Promise<string> {
    const tavilyResponse = await tavilySearch(
      `${this.data.tokenInfo?.name ?? this.data.tokenName},${
        this.data.tokenInfo?.symbol ?? this.data.tokenTicker
      },${this.data.tokenInfo?.address ?? this.data.tokenAddress},
        crypto token latest news, recent updates, headlines, investment analysis, fundamentals, risks`,
    );
    const inputData = `Token information : ${JSON.stringify(this.data.tokenInfo)}
        Token OHLCV as 1D for last 30 days ${JSON.stringify(this.data.ohlcv1d)}
        Token OHLCV as 15m for last 3 days${JSON.stringify(this.data.ohlcv15m)}
        Top token holders ${JSON.stringify(this.data.holders)}
        Top token traders ${JSON.stringify(this.data.traders)}
        Recent trades for the token${JSON.stringify(this.data.trades)}
        some extra info : ${JSON.stringify(tavilyResponse)}`;
    return inputData;
  }

  public async genReport(format: string) {
    try {
      const inputData = await this.sourceInputData();

      switch (format) {
        case REPORT_FORMATS.PODCAST:
          await this.handleTextFormat(inputData);
          break;
        case REPORT_FORMATS.JSON:
          await this.handleJsonFormat(inputData);
          break;
        default:
          throw new Error(`Unsupported format: ${format}`);
      }
    } catch (error: any) {
      logger.error(error.message || String(error));
      const viewKey = format === 'text' ? 'podcastView' : 'jsonView';
      await TokenInsight.findOneAndUpdate(
        { id: this.data.id },
        { [viewKey]: { status: TOKEN_INSIGHT_STATUS.FAILED } },
      );
    }
  }
  public async genSignal() {
    try {
      const inputData = await this.sourceInputData();
      const summary = await llmCall(inputData, tokenSignalSummaryPrompt);
      const {
        recommendation,
        headline,
        thesis,
        current_price,
        price_change_24h,
        entry_price,
        target_price,
        stop_loss,
        confidence,
        duration,
      } = JSON.parse(summary);
      const newTokenSignal = new TokenSignal({
        name: this.data.tokenName,
        address: this.data.tokenAddress,
        chain: this.data.chain,
        ticker: this.data.tokenTicker,
        confidence: confidence,
        recommendation: recommendation,
        headline: headline,
        currentPrice: current_price,
        priceChange24h: price_change_24h,
        entryPrice: entry_price,
        targetPrice: target_price,
        stopLoss: stop_loss,
        thesis: thesis,
        duration: duration,
      });
      await newTokenSignal.save();
    } catch (error: any) {
      const errorMessage = error.message || String(error);
      logger.error(`Token signal creation failed ${errorMessage}`);
    }
  }
  catch(error: any) {
    logger.error(error.message || String(error));
  }

  private async handleTextFormat(inputData: string) {
    const podcast = await llmCall(inputData, tokenInsightSystemPrompt);
    const summary = await llmCall(inputData, tokenInsightSummaryPrompt);

    const audioHandler = new AudioHandler();
    const audioTranscript = await audioHandler.generateAudioTranscript(podcast);
    const audioUrl = await audioHandler.uploadToS3(this.data.id!, audioTranscript);

    await TokenInsight.findOneAndUpdate(
      { id: this.data.id },
      {
        podcastView: {
          audioUrl: `${process.env.AUDIO_DOMAIN}/${audioUrl}`,
          podcastText: podcast,
          summary,
          status: TOKEN_INSIGHT_STATUS.COMPLETED,
        },
      },
    );
  }

  private async handleJsonFormat(inputData: string) {
    const summary = await llmCall(inputData, tokenSignalSummaryPrompt);
    const {
      recommendation,
      headline,
      thesis,
      current_price,
      price_change_24h,
      entry_price,
      target_price,
      stop_loss,
      confidence,
      duration,
    } = JSON.parse(summary);

    await TokenInsight.findOneAndUpdate(
      { id: this.data.id },
      {
        jsonView: {
          status: TOKEN_INSIGHT_STATUS.COMPLETED,
          confidence,
          recommendation,
          headline,
          currentPrice: current_price,
          priceChange24h: price_change_24h,
          entryPrice: entry_price,
          targetPrice: target_price,
          stopLoss: stop_loss,
          thesis,
          duration,
        },
      },
    );
  }
}
