import { model, Schema } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';
import { INTENT_TYPES } from '../utils/constants';

export interface IUserToDo {
  id: string;
  userId: string;
  parentId?: string;
  metadata: {
    intent: string;
    userInfo: {
      phone_number: string;
      country_code: string;
      timezone: string;
      device_id:string;
    };
  };
  name: string;
  checked: boolean;
}

const UserToDoSchema: Schema = new Schema({
  id: { type: String, default: uuidv4, required: true, unique: true },
  userId: { type: String, required: true },
  parentId: { type: String, required: true, default: null, ref: 'UserTodo' },
  name: { type: String, required: true },
  metadata: {
    intent: {
      type: String,
      required: true,
      enum: Object.values(INTENT_TYPES),
      default: INTENT_TYPES.NOTIFY,
    },
    userInfo: {
      phone_number: { type: String, required: true },
      country_code: { type: String, required: true },
      timezone: { type: String, required: true },
      device_id: { type: String, required: true },
    },
  },
  checked: { type: Boolean, required: true, default: false },
});

export const UserToDo = model<IUserToDo>('UserTodo', UserToDoSchema);
