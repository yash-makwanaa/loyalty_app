import { model, Schema, SchemaTypes } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';

export interface IPlayStoreOrder {
  id: string;
  gmailAccountId: string;
  gmailMessageId: string;
  legalEntity: string;
  orderItemName: string;
  orderPrice: number;
  orderDate: Date;
  taxOnOrder: number;
  paymentMethod: string;
}

const PlayStoreOrderSchema: Schema = new Schema({
  id: { type: SchemaTypes.UUID, default: uuidv4, required: true, unique: true },
  gmailAccountId: { type: String, required: true },
  gmailMessageId: { type: String, required: true, unique: true },
  legalEntity: { type: String, required: true },
  orderItemName: { type: String, required: true },
  orderPrice: { type: Number, required: true },
  orderDate: { type: Date, required: true },
  taxOnOrder: { type: Number, required: true },
  paymentMethod: { type: String, required: true },
});

PlayStoreOrderSchema.index({ gmailMessageId: 1, orderItemName: 1 }, { unique: true });
export const PlayStoreOrder = model<IPlayStoreOrder>('PlayStoreOrder', PlayStoreOrderSchema);
