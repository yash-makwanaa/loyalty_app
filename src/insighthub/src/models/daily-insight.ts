import { v4 as uuidv4 } from 'uuid';
import { model, Schema, SchemaTypes } from 'mongoose';

export interface IDailyInsight {
  id: string;
  summary: string;
  podcast: string;
  audioUrl: string;
  createdAt: Date;
  updatedAt: Date;
}

const DailyInsightSchema: Schema = new Schema(
  {
    id: { type: SchemaTypes.UUID, default: uuidv4, required: true, unique: true },
    summary: { type: String, required: true },
    podcast: { type: String, required: true },
    audioUrl: { type: String, required: true },
  },
  {
    timestamps: true,
  },
);

export const DailyInsight = model<IDailyInsight>('DailyInsight', DailyInsightSchema);
