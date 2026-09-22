import { model, Schema, SchemaTypes } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';

export interface IUserReminder {
  id: string;
  userId: string;
  todoId: string;
  scheduleDateTime: Date;
  content: string;
  repeat: {
    cooldownPeriodInSeconds: number;
    maxIterations: number;
    pattern: string;
  };
  currentIterations: number;
  successIterations: number
}

const UserReminderSchema: Schema = new Schema({
  id: { type: String, default: uuidv4, required: true, unique: true },
  userId: { type: String, required: true },
  todoId: { type: String, required: true, ref: 'UserTodo' },
  scheduleDateTime: { type: Date, required: true },
  content: { type: String, required: true },
  repeat: {
    cooldownPeriodInSeconds: {
      type: Number,
      required: true,
    },
    maxIterations: { type: Number, required: true },
    pattern: { type: String, required: true },
  },
  currentIterations: { type: Number, required: true, default: 0 },
  successIterations: { type: Number, required: true, default: 0 },
});

export const UserReminder = model<IUserReminder>('UserReminder', UserReminderSchema);
