import { model, Schema, SchemaTypes } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';

export interface IFlipkartOrder {
  id: string;
  userId: string;
  account: string;
  orderId: string;
  deliveryDate: Date;
  itemName: string;
  itemImage: string;
  itemColor: string;
  brand: string;
  price: number;
  paymentMethods: string[];
  itemSize: string;
  category: string;
  itemUrl: string;
  sellingPrice: number;
  quantity: number;
}
const FlipkartOrderSchema: Schema = new Schema({
  id: { type: SchemaTypes.UUID, default: uuidv4, required: true, unique: true },
  userId: { type: String, required: true },
  account: { type: String, required: true },
  orderId: { type: String, required: true },
  deliveryDate: { type: Date, required: true },
  itemName: { type: String, required: true },
  itemImage: { type: String, required: true },
  itemColor: { type: String, required: false },
  brand: { type: String, required: true },
  price: { type: Number, required: true },
  paymentMethods: [{ type: String }],
  itemSize: { type: String, required: false },
  category: { type: String, required: true },
  itemUrl: { type: String, required: true },
  sellingPrice: { type: Number, required: true },
  quantity: { type: Number, required: true, default: 1 },
});

FlipkartOrderSchema.index({ itemName: 1, orderId: 1 }, { unique: true });

export const FlipkartOrder = model<IFlipkartOrder>('FlipkartOrder', FlipkartOrderSchema);
