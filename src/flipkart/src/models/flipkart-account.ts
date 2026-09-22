import { model, Schema, SchemaTypes } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';

export interface IFlipkartAccount {
  id: string;
  userId: string;
  email: string;
  name: string;
  phoneNumber: string;
  isActive: boolean;
  lastSessionSync?: Date;
  pendingJobCount: number;
  lastSessionOrderId?: string;
  lastRewardsUpdated?: Date;
  lastActivated?: Date;
  lastDeactivated?: Date;
}

const FlipkartAccountSchema: Schema = new Schema({
  id: { type: SchemaTypes.UUID, default: uuidv4, required: true, unique: true },
  userId: { type: String, required: true, unique: true },
  email: {
    type: String,
    required: true,
    unique: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(.\w{2,3})+$/, 'Please fill a valid email address'],
  },
  name: { type: String, required: true, unique: true },
  phoneNumber: { type: String, required: true, unique: true },
  isActive: { type: Boolean, required: true, default: false },
  lastSessionSync: { type: Date, required: false },
  pendingJobCount: { type: Number, required: true, default: 0 },
  lastSessionOrderId: { type: String, required: false },
  lastRewardsUpdated: { type: Date, required: false },
  lastActivated: { type: Date, required: false },
  lastDeactivated: { type: Date, required: false },
});

export const FlipkartAccount = model<IFlipkartAccount>('FlipkartAccount', FlipkartAccountSchema);
