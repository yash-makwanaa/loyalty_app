import { model, Schema, SchemaTypes } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';

export interface ISchedule {
  id: string;
  userId: string;
  account: string;
  platform: string;
  metadata: object;
  jobId: string;
  createdAt: Date;
  status: string;
  currentIterations: number;
}

const ScheduleSchema: Schema = new Schema({
  id: { type: SchemaTypes.UUID, default: uuidv4, required: true, unique: true },
  userId: { type: String, required: true },
  account: { type: String, required: true },
  platform: { type: String, required: true },
  metadata: { type: Object, required: false },
  jobId: { type: String, required: true, unique: true },
  createdAt: { type: Date, required: true },
  status: { type: String, required: true },
  currentIterations: { type: Number, required: true, default: 0 },
});

ScheduleSchema.index({ userId: 1, account: 1, jobId: 1 }, { unique: true });

export const Schedule = model<ISchedule>('Schedule', ScheduleSchema);
