import { model, Schema, SchemaTypes } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';
import { BRANDS } from '../vouchers/constants';

export interface IBrand {
  id: string;
  name: string;
  logo: string;
  backgroundColor: string;
  displayName: string;
  isFeatured: boolean;
}

const BrandSchema: Schema = new Schema({
  id: { type: SchemaTypes.UUID, default: uuidv4, required: true, unique: true },
  name: { type: String, required: true, enum: Object.values(BRANDS), unique: true },
  logo: { type: String, required: true },
  backgroundColor: { type: String, required: true },
  displayName: { type: String, require: true },
  isFeatured: { type: Boolean, require: true },
});

export const Brand = model<IBrand>('Brand', BrandSchema);
