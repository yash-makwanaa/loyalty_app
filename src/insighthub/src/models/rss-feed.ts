import { v4 as uuidv4 } from 'uuid';
import { model, Schema } from 'mongoose';

export interface IRSSFeed {
  id: string;
  content: string;
  title: string;
  keywords: string[];
  link: string;
  createdAt: Date;
}

const RSSFeedSchema: Schema = new Schema(
  {
    id: { type: String, default: uuidv4, required: true, unique: true },
    content: { type: String, required: true },
    title: { type: String, required: true },
    link: { type: String, required: true, unique: true },
    keywords: [{ type: String, required: false }],
  },
  {
    timestamps: true,
  },
);

export const RSSFeed = model<IRSSFeed>('RSSFeed', RSSFeedSchema);
