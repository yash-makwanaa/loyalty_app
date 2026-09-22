import { model, Schema, SchemaTypes } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';

export interface INetflixAccountProfile {
  id: string;
  userId: string;
  accountId: string;
  name: string;
  netflixProfileId: string;
  insights: Record<string, any>;
}
const NetflixAccountProfileSchema: Schema = new Schema({
  id: { type: SchemaTypes.UUID, default: uuidv4, required: true, unique: true },
  userId: { type: String, required: true },
  accountId: { type: String, required: true },
  name: { type: String, required: true, unique: true },
  netflixProfileId: { type: String, required: true },
  insights: { type: SchemaTypes.Mixed, required: true, default: {} },
});

NetflixAccountProfileSchema.index({ accountId: 1, netflixProfileId: 1 }, { unique: true });

export const NetflixAccountProfile = model<INetflixAccountProfile>(
  'NetflixAccountProfile',
  NetflixAccountProfileSchema,
);
