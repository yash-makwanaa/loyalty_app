import { model, Schema } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';
import { ALERT_STATUS, ALERT_TYPES } from '../utils/constants';

export interface IUserAlert {
  id: string;
  userId: string;
  todoId: string;
  tokenTicker: string;
  targetPrice: number;
  alertType: string;
  status: string;
}

const UserAlertSchema = new Schema({
  id: { type: String, default: uuidv4, required: true, unique: true },
  userId: { type: String, required: true },
  todoId: { type: String, required: true, ref: 'UserTodo' },
  tokenTicker: { type: String, required: true },
  targetPrice: { type: Number, required: true },
  alertType: { type: String, enum: Object.values(ALERT_TYPES), required: true },
  status: { type: String, enum: Object.values(ALERT_STATUS), default: ALERT_STATUS.CREATED },
  createdAt: { type: Date, default: Date.now },
});

export const UserAlert = model<IUserAlert>('UserAlert', UserAlertSchema);
