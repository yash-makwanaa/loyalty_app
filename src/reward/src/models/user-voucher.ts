import { model, Schema, SchemaTypes } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';

export interface IUserVoucher {
  id: string;
  voucherId: string;
  brandId: string;
  userId: string;
  xoxoOrderId: string;
  rewardPoints: number;
  poNumber: string;
  validity: string;
  voucherCode: string;
  amount: number;
  orderStatus: string;
  xoxoPayload: Object;
  createdAt: Date;
  trackerId: string;
}

const UserVoucherSchema: Schema = new Schema({
  id: { type: SchemaTypes.UUID, default: uuidv4, required: true, unique: true },
  voucherId: { type: String, required: true },
  brandId: { type: String, required: true },
  userId: { type: String, required: true },
  xoxoOrderId: { type: String, required: true, unique: true },
  rewardPoints: { type: Number, required: true },
  poNumber: { type: String, require: true },
  validity: { type: String, require: true },
  voucherCode: { type: String, require: true },
  amount: { type: Number, require: true },
  orderStatus: { type: String, require: true },
  xoxoPayload: { type: Object, require: true },
  createdAt: { type: Date, require: true },
  trackerId: { type: String, require: true },
});

export const UserVoucher = model<IUserVoucher>('UserVoucher', UserVoucherSchema);
