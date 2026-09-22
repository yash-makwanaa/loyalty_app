import { v4 as uuidv4 } from 'uuid';
import { model, Schema } from 'mongoose';

export enum POLYMARKET_RECORD_STATUS {
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  FAILED = 'failed',
}
export interface IPolymarketRecord {
  id: string;
  userId: string;
  title: string;
  description: string;
  currentChance: string;
  volume: number;
  liquidity: number;
  startDate: Date;
  endDate: Date;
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

const PolymarketRecordSchema: Schema = new Schema(
  {
    id: { type: String, default: uuidv4, required: true, unique: true },
    userId: { type: String, required: true },
    title: { type: String, required: true },
    description: { type: String, required: false },
    currentChance: { type: String, required: false },
    volume: { type: Number, required: false },
    liquidity: { type: Number, required: false },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    podcastView: {
      audioUrl: { type: String, required: false, default: '' },
      summary: { type: String, required: false, default: '' },
      podcastText: { type: String, required: false, default: '' },
      status: {
        type: String,
        required: true,
        default: POLYMARKET_RECORD_STATUS.IN_PROGRESS,
        enum: Object.values(POLYMARKET_RECORD_STATUS),
      },
    },
  },
  {
    timestamps: true,
  },
);

export const PolymarketRecord = model<IPolymarketRecord>('PolymarketRecord', PolymarketRecordSchema);
