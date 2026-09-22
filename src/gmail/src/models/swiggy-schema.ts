import { model, Schema, SchemaTypes } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';

export interface ISwiggyOrder {
  id: string;
  gmailAccountId: string;
  gmailMessageId: string;
  restaurantName: string;
  placedAt: Date;
  deliveredAt: Date;
  orderedFrom: string;
  deliveredTo: string;
  platformFee?: number;
  deliveryFee?: number;
  totalPrice: number;
  taxOnOrder: number;
  discount?: number;
}

const SwiggyOrderSchema: Schema = new Schema({
  id: { type: SchemaTypes.UUID, default: uuidv4, required: true, unique: true },
  gmailAccountId: { type: String, required: true },
  gmailMessageId: { type: String, required: true, unique: true },
  restaurantName: { type: String, required: true },
  placedAt: { type: Date, required: true },
  deliveredAt: { type: Date, required: true },
  orderedFrom: { type: String, required: true },
  deliveredTo: { type: String, required: true },
  platformFee: { type: Number, required: false },
  deliveryFee: { type: Number, required: false },
  totalPrice: { type: Number, required: true },
  taxOnOrder: { type: Number, required: true },
  discount: { type: Number, required: false },
});

export const SwiggyOrder = model<ISwiggyOrder>('SwiggyOrder', SwiggyOrderSchema);

export interface ISwiggyOrderItem {
  id: string;
  gmailAccountId: string;
  gmailMessageId: string;
  swiggyOrderId: string;
  name: string;
  quantity: number;
  price: number;
}

const OrderItemSchema: Schema = new Schema({
  id: { type: SchemaTypes.UUID, default: uuidv4, required: true, unique: true },
  gmailAccountId: { type: String, required: true },
  swiggyOrderId: { type: SchemaTypes.UUID, required: true },
  gmailMessageId: { type: String, required: true },
  name: { type: String, required: true },
  quantity: { type: Number, required: true },
  price: { type: Number, required: true },
});

OrderItemSchema.index({ gmailMessageId: 1, name: 1, price: 1 }, { unique: true });

export const SwiggyOrderItem = model<ISwiggyOrderItem>('SwiggyOrderItem', OrderItemSchema);
