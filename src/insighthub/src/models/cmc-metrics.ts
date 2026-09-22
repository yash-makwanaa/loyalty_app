import { v4 as uuidv4 } from 'uuid';
import { model, Schema } from 'mongoose';

export interface ICMCMetrics {
  id: string;
  marketCap: number;
  marketCapChange: number;
  btcDominance: number;
  btcDominanceChange: number;
  fearGreed: number;
  fearGreedChange: number;
  createdAt: Date;
}

const CMCMetricsSchema: Schema = new Schema(
  {
    id: { type: String, default: uuidv4, required: true, unique: true },
    marketCap: { type: Number, required: true },
    marketCapChange: { type: Number, required: true },
    btcDominance: { type: Number, required: true },
    btcDominanceChange: { type: Number, required: true },
    fearGreed: { type: Number, required: true },
    fearGreedChange: { type: Number, required: true },
  },
  {
    timestamps: true,
  },
);

export const CMCMetrics = model<ICMCMetrics>('cmcMetrics', CMCMetricsSchema);
