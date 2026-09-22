import { model, Schema, SchemaTypes } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';

export interface IVoucher {
  id: string;
  brandId: string;
  xoxoProductId: string;
  name: string;
  valueDenominations: string;
  countryCode: string;
  currencyCode: string;
  deliveryType: string;
  valueType: string; 
  xoxoPayload: Object;
}

const VoucherSchema: Schema = new Schema({
  id: { type: SchemaTypes.UUID, default: uuidv4, required: true, unique: true },
  brandId: { type: String, required: true },
  xoxoProductId: { type: String, required: false, unique: true },
  name: { type: String, required: true },
  valueDenominations: { type: String, require: true }, //  200,100,10,1
  countryCode: { type: String, require: true }, // IN
  currencyCode: { type: String, require: true }, //  INR
  deliveryType: { type: String, require: true }, //  realtime
  valueType: { type: String, require: true }, //  fixed_denomination
  xoxoPayload: { type: Object, require: true },
});

VoucherSchema.index({ brandId: 1, xoxoProductId: 1 }, { unique: true });

export const Voucher = model<IVoucher>('Voucher', VoucherSchema);
