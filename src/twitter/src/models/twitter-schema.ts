import { model, Schema, SchemaTypes } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';

export interface ITwitteruser {
  twitterName: string;
  twitterUserName: string;
  twitterId: string;
}
export interface ITwitterData {
  id: string;
  userId: string;
  account: string;
  following: ITwitteruser[];
  followers: ITwitteruser[];
}
const TwitterDataSchema: Schema = new Schema({
  id: { type: SchemaTypes.UUID, default: uuidv4, required: true, unique: true },
  userId: { type: String, required: true },
  account: { type: String, required: true },
  following: [
    {
      twitterName: { type: String, required: true },
      twitterUserName: { type: String, required: true },
      twitterId: { type: String, required: true },
    },
  ],
  followers: [
    {
      twitterName: { type: String, required: true },
      twitterUserName: { type: String, required: true },
      twitterId: { type: String, required: true },
    },
  ],
});

export const TwitterData = model<ITwitterData>('TwitterData', TwitterDataSchema);