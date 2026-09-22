import { model, Schema, SchemaTypes } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';

export interface INetflixAccount {
  id: string;
  userId: string;
  email: string;
  phoneNumber?: string;
  lastSessionSync?: Date;
  isActive: boolean;
  pendingJobCount: number;
  lastRewardsUpdated?: Date;
  lastActivated?: Date;
  lastDeactivated?: Date;
 
}

const NetflixAccountSchema: Schema = new Schema({
  id: { type: SchemaTypes.UUID, default: uuidv4, required: true, unique: true },
  userId: { type: String, required: true, unique: true },
  email: {
    type: String,
    required: true,
    unique: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(.\w{2,3})+$/, 'Please fill a valid email address'],
  },
  phoneNumber: { type: String, required: false },
  isActive: { type: Boolean, required: true, default: false },
  lastSessionSync: { type: Date, required: false },
  pendingJobCount: { type: Number, required: true, default: 0 },
  lastRewardsUpdated: { type: Date, required: false },
  lastActivated: { type: Date, required: false },
  lastDeactivated: { type: Date, required: false },
});
export const NetflixAccount = model<INetflixAccount>('NetflixAccount', NetflixAccountSchema);
