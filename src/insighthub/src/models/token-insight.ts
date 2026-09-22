import { v4 as uuidv4 } from 'uuid';
import { model, Schema } from 'mongoose';

export enum TOKEN_INSIGHT_STATUS {
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  FAILED = 'failed',
}
export interface ITokenInsight {
  id: string;
  userId: string;
  name: string;
  ticker: string;
  address: string;
  chain: string;
  metadata?: string;
  podcastView: {
    audioUrl: string;
    summary: string;
    status: string;
    podcastText: string;
  };
  status: string;
  createdAt: Date;
  updatedAt: Date;
}

const TokenInsightSchema: Schema = new Schema(
  {
    id: { type: String, default: uuidv4, required: true, unique: true },
    userId: { type: String, required: true },
    name: { type: String, required: true },
    ticker: { type: String, required: true },
    address: { type: String, required: false },
    chain: { type: String, required: true },
    podcastView: {
      audioUrl: { type: String, required: false, default: '' },
      summary: { type: String, required: false, default: '' },
      podcastText: { type: String, required: false, default: '' },
      status: {
        type: String,
        required: true,
        default: TOKEN_INSIGHT_STATUS.IN_PROGRESS,
        enum: Object.values(TOKEN_INSIGHT_STATUS),
      },
    },
    jsonView: {
      recommendation: { type: String, required: false },
      headline: { type: String, required: false },
      currentPrice: { type: String, required: false },
      priceChange24h: { type: String, required: false },
      entryPrice: { type: String, required: false },
      targetPrice: { type: String, required: false },
      stopLoss: { type: String, required: false },
      thesis: [
        {
          title: { type: String, required: false },
          description: { type: String, required: false },
        },
      ],
      duration: { type: String, required: false },
      confidence: { type: Number, required: false },
      status: { type: String, required: true, default: TOKEN_INSIGHT_STATUS.IN_PROGRESS },
    },
  },
  {
    timestamps: true,
  },
);

export const TokenInsight = model<ITokenInsight>('TokenInsight', TokenInsightSchema);
