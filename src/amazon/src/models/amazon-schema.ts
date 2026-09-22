import { model, Schema, SchemaTypes } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';

export interface IAmazonOrderItem {
  name: string;
  image: string;
  status?: string;
}
export interface IAmazonOrder {
  id: string;
  userId: string;
  orderId: string;
  account: string;
  orderDate: Date;
  totalPrice: string;
  address?: string;
  state?: string;
  country?: string;
  items: IAmazonOrderItem[];
}
const AmazonOrderSchema: Schema = new Schema({
  id: { type: SchemaTypes.UUID, default: uuidv4, required: true, unique: true },
  userId: { type: String, required: true },
  account: { type: String, required: true },
  orderId: { type: String, required: true, unique: true },
  orderDate: { type: Date, required: true },
  totalPrice: { type: String, required: true },
  address: { type: String, required: false },
  state: { type: String, required: false },
  country:{ type: String, required: false },
  items: [
    {
      name: { type: String, required: true },
      image: { type: String, required: true },
      status: { type: String, required: false },
    },
  ],
});

AmazonOrderSchema.path('items').validate(function (value) {
  return value && value.length > 0;
}, 'At least one item is required.');

export const AmazonOrder = model<IAmazonOrder>('AmazonOrder', AmazonOrderSchema);

export interface IAmazonFreshOrder {
  id: string;
  userId: string;
  orderId: string;
  account: string;
  orderDate: Date;
  totalPrice: string;
  address?: string;
  state?: string;
  country?: string;
  items: IAmazonOrderItem[];
}
const AmazonFreshOrderSchema: Schema = new Schema({
  id: { type: SchemaTypes.UUID, required: true, unique: true },
  userId: { type: String, required: true },
  account: { type: String, required: true },
  orderId: { type: String, required: true, unique: true },
  orderDate: { type: Date, required: true },
  totalPrice: { type: String, required: true },
  address: { type: String, required: false },
  state: { type: String, required: false },
  country:{ type: String, required: false },
  items: [
    {
      name: { type: String, required: true },
      image: { type: String, required: true },
      status: { type: String, required: false },
    },
  ],
});

AmazonFreshOrderSchema.path('items').validate(function (value) {
  return value && value.length > 0;
}, 'At least one item is required.');

export const AmazonFreshOrder = model<IAmazonFreshOrder>(
  'AmazonFreshOrder',
  AmazonFreshOrderSchema,
);
