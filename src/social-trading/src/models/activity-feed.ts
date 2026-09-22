import { model, Schema } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';

export interface IActivityFeed {
  id: string;
  userId: string;
  groupId?: string;
  activityType: 'trade' | 'order' | 'position_closed' | 'position_opened';
  source: 'polymarket' | 'perps' | 'web3';
  sourceId: string;
  marketId?: string;
  tokenId?: string;
  outcome?: string;
  action?: 'buy' | 'sell';
  amount?: number;
  price?: number;
  pnl?: number;
  leverage?: number;
  metadata: {
    marketTitle?: string;
    marketDescription?: string;
    tokenSymbol?: string;
    imageUrl?: string;
    conditionId?: string;
    outcomePrice?: number;
    valueInUSD?: number;
    slug?: string;
    labels?: string[]; // Market tags/labels
  };
  visibility: 'public' | 'group' | 'private';
  sharedGroups: string[];
  createdAt: Date;
  updatedAt: Date;
}

const ActivityFeedSchema: Schema = new Schema(
  {
    id: { type: String, default: uuidv4, required: true, unique: true },
    userId: { type: String, required: true },
    groupId: { type: String },
    activityType: {
      type: String,
      enum: ['trade', 'order', 'position_closed', 'position_opened'],
      required: true,
    },
    source: {
      type: String,
      enum: ['polymarket', 'perps', 'web3'],
      required: true,
    },
    sourceId: { type: String, required: true },
    marketId: { type: String },
    tokenId: { type: String },
    outcome: { type: String },
    action: { type: String, enum: ['buy', 'sell'] },
    amount: { type: Number },
    price: { type: Number },
    pnl: { type: Number },
    leverage: { type: Number },
    metadata: {
      marketTitle: { type: String },
      marketDescription: { type: String },
      tokenSymbol: { type: String },
      imageUrl: { type: String },
      conditionId: { type: String },
      outcomePrice: { type: Number },
      valueInUSD: { type: Number },
      slug: { type: String },
      labels: [{ type: String }], // Market tags/labels
    },
    visibility: {
      type: String,
      enum: ['public', 'group', 'private'],
      required: true,
      default: 'public',
    },
    sharedGroups: [{ type: String }],
  },
  {
    timestamps: true,
  },
);

// Indexes
ActivityFeedSchema.index({ userId: 1, createdAt: -1 });
ActivityFeedSchema.index({ groupId: 1, createdAt: -1 });
ActivityFeedSchema.index({ sharedGroups: 1, createdAt: -1 });
ActivityFeedSchema.index({ activityType: 1, createdAt: -1 });
ActivityFeedSchema.index({ source: 1, sourceId: 1 });
ActivityFeedSchema.index({ createdAt: -1 });
ActivityFeedSchema.index({ 'metadata.labels': 1 }); // Index for label filtering

export const ActivityFeed = model<IActivityFeed>('ActivityFeed', ActivityFeedSchema);

