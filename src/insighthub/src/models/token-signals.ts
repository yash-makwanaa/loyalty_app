import { v4 as uuidv4 } from 'uuid';
import { model, Schema } from 'mongoose';

export interface ITokenSignal {
  id: string;
  name: string;
  ticker: string;
  address: string;
  chain: string;
  recommendation: string;
  headline: string;
  currentPrice: string;
  priceChange24h: string;
  entryPrice: string;
  targetPrice: string;
  stopLoss: string;
  thesis: {
    title: string;
    description: string;
  }[];
  duration: string;
  confidence: number;
  createdAt: Date;
  updatedAt: Date;
}

const TokenSignalSchema: Schema = new Schema(
  {
    id: { type: String, default: uuidv4, required: true, unique: true },
    name: { type: String, required: true },
    ticker: { type: String, required: true },
    address: { type: String, required: true },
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
    chain: { type: String, required: false },
    confidence: { type: Number, required: false },
  },
  {
    timestamps: true,
  },
);

export const TokenSignal = model<ITokenSignal>('TokenSignal', TokenSignalSchema);
