import { model, Schema, SchemaTypes } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';
import REWARDEVENTS from '../utils/reward-events';

export interface IRewardCreditEvent {
  id: string;
  userId: string;
  connection?: string;
  connectionAccountId?: string;
  rewardPoints: number;
  rewardType: string;
  orderId?: string;
  createdAt: Date;
  trackerId: string;
}

const RewardCreditEventSchema: Schema = new Schema({
  id: { type: SchemaTypes.UUID, default: uuidv4, required: true, unique: true },
  userId: { type: String, required: true },
  connection: { type: String, required: false },
  connectionAccountId: { type: String, required: false },
  rewardPoints: { type: Number, required: true },
  createdAt: { type: Date, require: true },
  orderId: { type: String, required: false },
  trackerId: { type: String, required: true },
  rewardType: { type: String, required: true, enum: Object.values(REWARDEVENTS) },
});

export const RewardCreditEvent = model<IRewardCreditEvent>(
  'RewardCreditEvent',
  RewardCreditEventSchema,
);
