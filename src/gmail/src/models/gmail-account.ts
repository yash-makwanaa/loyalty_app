import { model, Schema, SchemaTypes } from 'mongoose';
import { platformsRegistry } from '../platforms';
import { v4 as uuidv4 } from 'uuid';

export interface IUserPlatformDetail {
  lastFetch: Date;
  records: number;
}
export interface IGmailAccount {
  id: string;
  userId: string;
  userEmail: string;
  platforms: Map<string, IUserPlatformDetail>;
  refreshToken: string | null;
  lastSync: Date;
  isActive: boolean;
  pendingJobCount: number;
  lastRewardsUpdated: Date;
  lastActivated?: Date;
  lastDeactivated?: Date;
}

const UserPlatformSchema = new Schema({
  lastFetch: { type: Date, required: true },
  records: { type: Number, required: false },
});

const GmailAccountSchema: Schema = new Schema({
  id: { type: SchemaTypes.UUID, default: uuidv4, required: true, unique: true },
  userId: { type: String, required: true },
  userEmail: {
    type: String,
    required: true,
    unique: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(.\w{2,3})+$/, 'Please fill a valid email address'],
  },
  platforms: {
    type: Map,
    of: UserPlatformSchema,
    default: new Map(),
    validate: {
      validator: function (map: Map<string, IUserPlatformDetail>) {
        for (const key of map.keys()) {
          if (!Object.keys(platformsRegistry).includes(key)) {
            return false;
          }
        }
        return true;
      },
      message: (props: { value: string }) =>
        `Invalid key in map: ${props.value}. Allowed keys are: ${Object.keys(
          platformsRegistry,
        ).join(', ')}`,
    },
  },
  refreshToken: { type: String, require: true },
  isActive: { type: Boolean, required: true, default: true },
  lastSync: { type: Date, required: true },
  pendingJobCount: { type: Number, required: true, default: 0 },
  lastRewardsUpdated: { type: Date, required: true },
  lastActivated: { type: Date, required: false },
  lastDeactivated: { type: Date, required: false },
});
export const GmailAccount = model<IGmailAccount>('GmailAccount', GmailAccountSchema);
