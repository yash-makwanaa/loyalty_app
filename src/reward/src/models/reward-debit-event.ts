import { model, Schema, SchemaTypes } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';

export interface IRewardDebitEvent {
  id: string;
  userId: string;
  rewardPoints: number;
  userWithdrawlId: string;
  createdAt: Date;
  trackerId: string;
}

const RewardDebitEventSchema: Schema = new Schema({
  id: { type: SchemaTypes.UUID, default: uuidv4, required: true, unique: true },
  userId: { type: String, required: true },
  rewardPoints: { type: Number, required: true },
  userWithdrawlId: { type: String, required: true, unique: true },
  createdAt: { type: Date, require: true },
  trackerId: { type: String, required: true },
});

export const RewardDebitEvent = model<IRewardDebitEvent>(
  'RewardDebitEvent',
  RewardDebitEventSchema,
);
