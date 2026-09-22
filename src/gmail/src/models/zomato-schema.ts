import { model, Schema, SchemaTypes } from 'mongoose';

export interface IZomatoOrderItem {
  name: string;
  quantity: string;
  price?: number;
}

export interface IZomatoOrder {
  id: string;
  gmailAccountId: string;
  gmailMessageId: string;
  restaurantName: string;
  orderAddress: string;
  orderDate: Date;
  deliveryFee?: number;
  packingFee?: number;
  taxOnOrder?: number;
  discount?: number;
  totalPrice: number;
  paymentMethod?: string;
  items: IZomatoOrderItem[];
}

const ZomatoOrderSchema: Schema = new Schema({
  id: { type: SchemaTypes.UUID, required: true, unique: true },
  gmailAccountId: { type: String, required: true },
  gmailMessageId: { type: String, required: true, unique: true },
  restaurantName: { type: String, required: true },
  orderAddress: { type: String, required: true },
  orderDate: { type: Date, required: true },
  deliveryFee: { type: Number, required: false },
  packingFee: { type: Number, required: false },
  taxOnOrder: { type: Number, required: false },
  discount: { type: Number, required: false },
  totalPrice: { type: Number, required: true },
  paymentMethod: { type: String, required: false },
  items: [
    {
      name: { type: String, required: true },
      quantity: { type: String, required: true },
      price: { type: Number, required: false },
    },
  ],
});

export const ZomatoOrder = model<IZomatoOrder>('ZomatoOrder', ZomatoOrderSchema);
