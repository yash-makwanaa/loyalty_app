import { model, Schema } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';
import { WALLET_SUPPORT } from '../utils';
import { fieldEncryption } from 'mongoose-field-encryption';

export interface IUserWallet {
  id: string;
  userId: string;
  walletType: string;
  privateKey: string;
  publicAddress: string;
  isAutoTradingEnabled: boolean;
  lastExportedAt: Date;
  createdAt: Date;
}

const UserWalletSchema: Schema = new Schema({
  id: { type: String, default: uuidv4, required: true, unique: true },
  userId: { type: String, required: true },
  walletType: {
    type: String,
    required: true,
    default: WALLET_SUPPORT.SVM,
    enum: Object.values(WALLET_SUPPORT),
  },
  privateKey: {
    type: String,
    required: true,
  },
  autoTrade: { type: Boolean, required: true, default: false },
  publicAddress: { type: String, required: true, unique: true },
  createdAt: { type: Date, required: true, default: Date.now },
});

UserWalletSchema.plugin(fieldEncryption, {
  fields: ['privateKey'],
  secret: process.env.ENCRYPT_KEY,
});

export const UserWallet = model('UserWallet', UserWalletSchema);
