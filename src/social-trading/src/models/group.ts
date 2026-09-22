import { model, Schema } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';

export interface IGroup {
  id: string;
  name: string;
  description?: string;
  type: 'public' | 'private';
  inviteCode?: string;
  creatorId: string;
  imageUrl?: string;
  bannerUrl?: string;
  memberCount: number;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

const GroupSchema: Schema = new Schema(
  {
    id: { type: String, default: uuidv4, required: true, unique: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    type: {
      type: String,
      enum: ['public', 'private'],
      required: true,
      default: 'public',
    },
    inviteCode: {
      type: String,
      unique: true,
      sparse: true,
      minlength: 6,
      maxlength: 6,
    },
    creatorId: { type: String, required: true },
    imageUrl: { type: String },
    bannerUrl: { type: String },
    memberCount: { type: Number, required: true, default: 0 },
    deletedAt: { type: Date },
  },
  {
    timestamps: true,
  },
);

// Indexes
GroupSchema.index({ name: 'text', description: 'text' });
GroupSchema.index({ type: 1, createdAt: -1 });
GroupSchema.index({ creatorId: 1 });
GroupSchema.index({ inviteCode: 1 }, { unique: true, sparse: true });
GroupSchema.index({ deletedAt: 1 });

export const Group = model<IGroup>('Group', GroupSchema);

