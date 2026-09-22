import { Schema, SchemaTypes, model } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';
import REWARDTYPES from '../utils/reward-type';

export interface IUserAccountReward {
  id: string;
  userId: string;
  accountId: string;
  rewardPoints: number;
  updatedAt: Date;
  rewardType: string;
}

const UserAccountRewardSchema = new Schema({
  id: { type: SchemaTypes.UUID, default: uuidv4, required: true, unique: true },
  userId: { type: String, required: true },
  accountId: { type: String, required: true },
  rewardPoints: { type: Number, required: true, default: 0 },
  updatedAt: { type: Date, required: true },
  rewardType: { type: String, required: true, enum: Object.values(REWARDTYPES) },
});

UserAccountRewardSchema.index({ accountId: 1, rewardType: 1 }, { unique: true });

export const UserAccountReward = model<IUserAccountReward>(
  'UserAccountReward',
  UserAccountRewardSchema,
);
