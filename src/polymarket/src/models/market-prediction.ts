import { Schema, model } from 'mongoose';

export interface IMarketPrediction {
  marketId: string;
  tokenIds: string[];
  outcomePrices: string[];
  outcomes: string[];
  confidence: number;
  rationale: string;
  title: string;
  buyTokenId: string;
  buyOutcome: string;
  description: string;
  volume: number;
  liquidity: number;
  tavilyResults: string[];
  createdAt: Date;
  updatedAt: Date;
}

const MarketPredictionSchema = new Schema<IMarketPrediction>(
  {
    marketId: { type: String, required: true, unique: true },
    tokenIds: { type: [String], required: true },
    outcomePrices: { type: [String], required: true },
    outcomes: { type: [String], required: true },
    confidence: { type: Number, required: true },
    rationale: { type: String, required: true },
    buyTokenId: { type: String, required: true },
    buyOutcome: { type: String, required: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    volume: { type: Number, required: true },
    liquidity: { type: Number, required: true },
  },
  {
    timestamps: true,
  },
);

export const MarketPrediction = model<IMarketPrediction>(
  'MarketPredictions',
  MarketPredictionSchema,
);
