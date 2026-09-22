import { model, Schema, SchemaTypes } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';
import WITHDRAWLTYPES from '../utils/withdrawl-type';

export interface IUserWithdrawl {
  id: string;
  recieptId: string;
  userId: string;
  withdrawlType: string;
  rewardPoints: number;
  amount: number;
  createdAt: Date;
  trackerId: string;
}

const UserWithdrawlSchema: Schema = new Schema({
  id: { type: SchemaTypes.UUID, default: uuidv4, required: true, unique: true },
  recieptId: { type: String, required: true },
  userId: { type: String, required: true },
  rewardPoints: { type: Number, required: true },
  withdrawlType: { type: String, required: true, enum: Object.values(WITHDRAWLTYPES) },
  amount: { type: Number, require: true },
  createdAt: { type: Date, require: true },
  trackerId: { type: String, require: true },
});

export const UserWithdrawl = model<IUserWithdrawl>('UserWithdrawl', UserWithdrawlSchema);
