import { v4 as uuidv4 } from 'uuid';
import { model, Schema, SchemaTypes } from 'mongoose';

export interface IAppleStoreOrder {
  id: string;
  gmailAccountId: string;
  gmailMessageId: string;
  orderDate: Date;
  taxOnOrder: number;
  totalPrice: number;
  paymentMethod: string;
  storeCredit: number;
  orderAddress: { addressL1: string; pincode: number };
}

const AppleStoreOrderSchema: Schema = new Schema({
  id: { type: SchemaTypes.UUID, default: uuidv4, required: true, unique: true },
  gmailAccountId: { type: String, required: true },
  gmailMessageId: { type: String, required: true, unique: true },
  orderDate: { type: Date, required: true },
  taxOnOrder: { type: Number, required: true },
  totalPrice: { type: Number, required: true },
  paymentMethod: { type: String, required: true },
  storeCredit: { type: Number, required: true },
  orderAddress: {
    addressL1: { type: String, required: true },
    pincode: { type: Number, required: true },
  },
});

export const AppleStoreOrder = model<IAppleStoreOrder>('AppleStoreOrder', AppleStoreOrderSchema);

export interface IAppleStoreOrderItem {
  id: string;
  gmailAccountId: string;
  gmailMessageId: string;
  appleStoreOrderId: string;
  orderDate: Date;
  name: string;
  description: string;
  price: number;
}

const OrderItemSchema: Schema = new Schema({
  id: { type: SchemaTypes.UUID, default: uuidv4, required: true, unique: true },
  gmailAccountId: { type: String, required: true },
  gmailMessageId: { type: String, required: true },
  appleStoreOrderId: { type: SchemaTypes.UUID, required: true },
  orderDate: { type: Date, required: true },
  name: { type: String, required: true },
  description: { type: String, required: true },
  price: { type: Number, required: true },
});

OrderItemSchema.index({ gmailMessageId: 1, name: 1, price: 1 }, { unique: true });

export const AppleStoreOrderItem = model<IAppleStoreOrderItem>(
  'AppleStoreOrderItem',
  OrderItemSchema,
);
