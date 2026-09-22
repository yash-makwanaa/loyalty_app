import { model, Schema, SchemaTypes } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';

export interface ITwitterAccount {
  id: string;
  userId: string;
  twitterHandleName: string;
  twitterHandleId: string;
  twitterId: string;
  refreshToken: string;
  lastSync?: Date;
  pendingJobCount: number;
  isActive: boolean;
  lastRewardsUpdated: Date;
  lastActivated?: Date;
  lastDeactivated?: Date;
}

const TwitterAccountSchema: Schema = new Schema({
  id: { type: SchemaTypes.UUID, default: uuidv4, required: true, unique: true },
  userId: { type: String, required: true, unique: true },
  twitterHandleId: { type: String, required: true, unique: true },
  twitterHandleName: { type: String, required: true },
  twitterId: { type: String, required: true },
  refreshToken: { type: String, required: true },
  lastSync: { type: Date, required: false },
  pendingJobCount: { type: Number, required: true },
  isActive: { type: Boolean, required: true, default: false },
  lastRewardsUpdated: { type: Date, required: true },
  lastActivated: { type: Date, required: false },
  lastDeactivated: { type: Date, required: false },
});
export const TwitterAccount = model<ITwitterAccount>('TwitterAccount', TwitterAccountSchema);
