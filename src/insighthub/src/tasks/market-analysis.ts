import { logger } from '@cashoco/shared';
import { marketInsightSystemPrompt, marketInsightSummaryPrompt } from './system-prompt';
import { AudioHandler, llmCall, tavilySearch } from '../services';
import { PolymarketRecord } from '../models';
import { POLYMARKET_RECORD_STATUS } from '../models/polymarket-record';

interface marketExractionPayload {
  id: string;
  title: string;
  description: string;
  volume: number;
  liquidity: number;
  currentChance: string;
  startDate: string;
  endDate: string;
}

export class MarketAnalysis {
  private data: marketExractionPayload;
  constructor(data: marketExractionPayload) {
    this.data = data;
  }

  private async sourceInputData(): Promise<string> {
    const tavilyResponse = await tavilySearch(
      `Polymarket market with title ${this.data.title} polymarket prediction`,
    );
    const inputData = `Market information : 
        title: ${this.data.title},
        description: ${this.data.description},
        volume: ${this.data.volume},
        liquidity: ${this.data.liquidity},
        currentChance: ${this.data.currentChance},
        startDate: ${this.data.startDate},
        endDate: ${this.data.endDate}
        
        tavily search response: ${JSON.stringify(tavilyResponse)}`;
    return inputData;
  }

  public async genReport() {
    try {
      const inputData = await this.sourceInputData();
      await this.handleTextFormat(inputData);
    } catch (error: any) {
      logger.error(error.message || String(error));
      await PolymarketRecord.findOneAndUpdate(
        { id: this.data.id },
        { podcastView: { status: POLYMARKET_RECORD_STATUS.FAILED } },
      );
    }
  }

  private async handleTextFormat(inputData: string) {
    const podcast = await llmCall(inputData, marketInsightSystemPrompt);
    const summary = await llmCall(inputData, marketInsightSummaryPrompt);

    const audioHandler = new AudioHandler();
    const audioTranscript = await audioHandler.generateAudioTranscript(podcast);
    const audioUrl = await audioHandler.uploadToS3(this.data.id!, audioTranscript);

    await PolymarketRecord.findOneAndUpdate(
      { id: this.data.id },
      {
        podcastView: {
          audioUrl: `${process.env.AUDIO_DOMAIN}/${audioUrl}`,
          podcastText: podcast,
          summary,
          status: POLYMARKET_RECORD_STATUS.COMPLETED,
        },
      },
    );
  }
}
