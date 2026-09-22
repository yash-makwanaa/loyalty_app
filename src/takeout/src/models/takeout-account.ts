import { model, Schema, SchemaTypes } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';

export interface ITakeoutAccount {
  id: string;
  userId: string;
  userEmail: string;
  downloadHistory: { start: Date; end: Date; path: string; fileName: string; _id: string }[];
  lastSync: Date;
  isActive: boolean;
  pendingJobCount: number;
  lastRewardsUpdated: Date;
  lastActivated?: Date;
  lastDeactivated?: Date;
}

const TakeoutAccountSchema: Schema = new Schema({
  id: { type: SchemaTypes.UUID, default: uuidv4, required: true, unique: true },
  userId: { type: String, required: true },
  userEmail: {
    type: String,
    required: true,
    unique: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(.\w{2,3})+$/, 'Please fill a valid email address'],
  },
  isActive: { type: Boolean, required: true, default: false },
  downloadHistory: {
    type: [
      {
        start: { type: Date, required: true },
        end: { type: Date, required: true },
        path: { type: String, required: true },
        fileName: { type: String, required: true },
      },
    ],
    default: [],
  },
  pendingJobCount: { type: Number, required: true, default: 0 },
  lastSync: { type: Date, required: false },
  lastRewardsUpdated: { type: Date, required: false },
  lastActivated: { type: Date, required: false },
  lastDeactivated: { type: Date, required: false },
});
export const TakeoutAccount = model<ITakeoutAccount>('TakeoutAccount', TakeoutAccountSchema);
