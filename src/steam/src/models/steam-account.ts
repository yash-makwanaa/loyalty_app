import { model, Schema, SchemaTypes } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';

export interface ISteamAccount {
  id: string;
  userId: string;
  steamId: string;
  personaName: string;
  profileUrl: string;
  lastSync?: Date;
  pendingJobCount: number;
  isActive: boolean;
  lastRewardsUpdated: Date;
  lastActivated?: Date;
  lastDeactivated?: Date;
}

const SteamAccountSchema: Schema = new Schema({
  id: { type: SchemaTypes.UUID, default: uuidv4, required: true, unique: true },
  userId: { type: String, required: true, unique: true },
  steamId: { type: String, required: true, unique: true },
  personaName: { type: String, required: true },
  profileUrl: { type: String, required: true },
  lastSync: { type: Date, required: false },
  pendingJobCount: { type: Number, required: true },
  isActive: { type: Boolean, required: true, default: false },
  lastRewardsUpdated: { type: Date, required: true },
  lastActivated: { type: Date, required: false },
  lastDeactivated: { type: Date, required: false },
});
export const SteamAccount = model<ISteamAccount>('SteamAccount', SteamAccountSchema);
