import { model, Schema, SchemaTypes } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';

export interface IMyntraOrder {
  id: string;
  gmailAccountId: string;
  gmailMessageId: string;
  orderAddress: {
    addressL1: string;
    locality: string;
    city: string;
    state: string;
    zipcode: number;
  };
  expectedOrderDate: Date;
  orderConfirmationDate: Date;
  discount?: number;
  platformFee?: number;
  totalPrice: number;
}

const MyntraOrderSchema: Schema = new Schema({
  id: { type: SchemaTypes.UUID, default: uuidv4, required: true, unique: true },
  gmailAccountId: { type: String, required: true },
  gmailMessageId: { type: String, required: true, unique: true },
  orderAddress: {
    addressL1: { type: String, required: true },
    locality: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    zipcode: { type: Number, required: true },
  },
  expectedOrderDate: { type: Date, required: true },
  orderConfirmationDate: { type: Date, required: true },
  discount: { type: Number, required: true, default: 0 },
  platformFee: { type: Number, required: false },
  totalPrice: { type: Number, required: true },
});

export const MyntraOrder = model<IMyntraOrder>('MyntraOrder', MyntraOrderSchema);

export interface IMyntraOrderItem {
  id: string;
  gmailAccountId: string;
  myntraOrderId: string;
  gmailMessageId: string;
  name: string;
  quantity: number;
  size: string;
  brand: string;
  seller: string;
  price: number;
  orderConfirmationDate: Date;
}

const OrderItemSchema: Schema = new Schema({
  id: { type: SchemaTypes.UUID, default: uuidv4, required: true, unique: true },
  gmailAccountId: { type: String, required: true },
  myntraOrderId: { type: SchemaTypes.UUID, required: true },
  gmailMessageId: { type: String, required: true },
  name: { type: String, required: true },
  quantity: { type: Number, required: true },
  size: { type: String, required: true },
  brand: { type: String, required: true },
  seller: { type: String, required: false },
  price: { type: Number, required: true },
  orderConfirmationDate: { type: Date, required: true },
});
OrderItemSchema.index({ gmailMessageId: 1, name: 1, size: 1 }, { unique: true });

export const MyntraOrderItem = model<IMyntraOrderItem>('MyntraOrderItem', OrderItemSchema);
