import { model, Schema } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';

export interface IGroupMember {
  id: string;
  groupId: string;
  userId: string;
  role: 'member' | 'admin';
  joinedAt: Date;
  leftAt?: Date;
  isActive: boolean;
  firstName?: string; // Cached from identity service when user joins
  profilePic?: string; // Cached from identity service when user joins
}

const GroupMemberSchema: Schema = new Schema(
  {
    id: { type: String, default: uuidv4, required: true, unique: true },
    groupId: { type: String, required: true },
    userId: { type: String, required: true },
    role: {
      type: String,
      enum: ['member', 'admin'],
      required: true,
      default: 'member',
    },
    joinedAt: { type: Date, required: true, default: Date.now },
    leftAt: { type: Date },
    isActive: { type: Boolean, required: true, default: true },
    firstName: { type: String }, // Cached from identity service
    profilePic: { type: String }, // Cached from identity service
  },
  {
    timestamps: true,
  },
);

// Indexes
GroupMemberSchema.index({ groupId: 1, userId: 1 }, { unique: true });
GroupMemberSchema.index({ userId: 1, isActive: 1 });
GroupMemberSchema.index({ groupId: 1, isActive: 1 });

export const GroupMember = model<IGroupMember>('GroupMember', GroupMemberSchema);

