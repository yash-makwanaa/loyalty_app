import { v4 as uuidv4 } from 'uuid';
import { model, Schema, SchemaTypes } from 'mongoose';

export interface ISwapTx {
  id: string;
  walletAddress: string;
  walletLabel: string;
  txHash: string;
  txType: string;
  chain: string;
  timestamp: number;
  fromToken: {
    address: string;
    amount: number;
    amountUsd: number;
    priceUsd: number;
    name: string;
    ticker: string;
    logo: string;
  };
  toToken: {
    address: string;
    amount: number;
    amountUsd: number;
    priceUsd: number;
    name: string;
    symbol: string;
    logo: string;
  };
  action: string;
  extraInfo: {
    toWallet: string;
    toWalletLabel: string;
    block: number;
    dex: string;
    firstInteraction: boolean;
  };
  createdAt: Date;
}

const SwapTxSchema: Schema = new Schema(
  {
    id: { type: String, default: uuidv4, required: true, unique: true },
    walletAddress: { type: String, required: true },
    walletLabel: { type: String, required: true },
    txHash: { type: String, required: true },
    txType: { type: String, required: true },
    chain: { type: String, required: true },
    timestamp: { type: Number, required: true },
    fromToken: {
      address: { type: String, required: true },
      amount: { type: Number, required: true },
      amountUsd: { type: Number, required: true },
      priceUsd: { type: Number, required: true },
      name: { type: String, required: true },
      ticker: { type: String, required: true },
      logo: { type: String, required: true },
    },
    toToken: {
      address: { type: String, required: true },
      amount: { type: Number, required: true },
      amountUsd: { type: Number, required: true },
      priceUsd: { type: Number, required: true },
      name: { type: String, required: true },
      ticker: { type: String, required: true },
      logo: { type: String, required: true },
    },
    action: { type: String, required: false, default: 'buy' },
    other: {
      dex: { type: String, required: false },
      block: { type: Number, required: false },
      toWallet: { type: String, required: true },
      toWalletLabel: { type: String, required: true },
      firstInteraction: { type: Boolean, required: false },
    },
  },
  {
    timestamps: true,
  },
);

export const SwapTx = model<ISwapTx>('SwapTx', SwapTxSchema);
