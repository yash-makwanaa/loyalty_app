import { model, Schema, SchemaTypes } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';

export interface IDiscordAccount {
  id: string;
  userId: string;
  discordUserEmail: string;
  discordHandleId: string;
  refreshToken: string | null;
  lastSync: Date;
  isActive: boolean;
  pendingJobCount: number;
  lastRewardsUpdated: Date;
  lastActivated?: Date;
  lastDeactivated?: Date;
}

const DiscordAccountSchema: Schema = new Schema({
  id: { type: SchemaTypes.UUID, default: uuidv4, required: true, unique: true },
  userId: { type: String, required: true },
  discordUserEmail: {
    type: String,
    required: true,
    unique: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(.\w{2,3})+$/, 'Please fill a valid email address'],
  },
  discordHandleId: { type: String, required: true },
  refreshToken: { type: String, require: true },
  isActive: { type: Boolean, required: true, default: true },
  lastSync: { type: Date, required: true },
  pendingJobCount: { type: Number, required: true, default: 0 },
  lastRewardsUpdated: { type: Date, required: true },
  lastActivated: { type: Date, required: false },
  lastDeactivated: { type: Date, required: false },
});
export const DiscordAccount = model<IDiscordAccount>('DiscordAccount', DiscordAccountSchema);
