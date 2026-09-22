import { ClobClient, Chain, Side, OrderType } from '@polymarket/clob-client';
import { BuilderConfig, BuilderApiKeyCreds } from '@polymarket/builder-signing-sdk';
import { Wallet } from '@ethersproject/wallet';
import { BadRequestError, logger } from '@cashoco/shared';
import { POLYGON_RPC_URL } from '../utils';
import { ethers } from 'ethers';
import { ctfAbi } from './abis';
import axios from 'axios';
import { getCtfContract, getUsdcContract } from './setAllowances';

export class PolymarketService {
  private host = 'https://clob-poly.staging.casho.co';
  private dataHost = 'https://data-poly.staging.casho.co';
  private signer: Wallet;
  private chainId = Chain.POLYGON;
  private clobClient: ClobClient | null = null;
  private builderCreds: BuilderApiKeyCreds = {
    key: process.env.POLY_BUILDER_API_KEY!,
    secret: process.env.POLY_BUILDER_SECRET!,
    passphrase: process.env.POLY_BUILDER_PASSPHRASE!,
  };

  constructor(privateKey: string) {
    this.signer = new Wallet(privateKey);
  }

  private async getClient(): Promise<ClobClient> {
    if (!this.clobClient) {
      const tempClient = new ClobClient(this.host, this.chainId, this.signer);
      const creds = await tempClient.createOrDeriveApiKey();

      const builderConfig = new BuilderConfig({
        localBuilderCreds: this.builderCreds,
      });

      this.clobClient = new ClobClient(
        this.host,
        this.chainId,
        this.signer,
        creds,
        undefined,
        undefined,
        undefined,
        false,
        builderConfig,
      );
    }
    return this.clobClient;
  }

  async placeMarketOrder(tokenId: string, isBuy: boolean, amount: number) {
    const client = await this.getClient();
    try {
      const result = await client.createAndPostMarketOrder({
        tokenID: tokenId,
        side: isBuy ? Side.BUY : Side.SELL,
        amount: amount,
        orderType: OrderType.FOK,
      });
      if (result['error']) {
        throw new Error(result['error']);
      }
      return result;
    } catch (error) {
      logger.error('Place market order error', JSON.stringify(error));
      throw new BadRequestError(`Error: ${String(error)}`);
    }
  }
  async placeLimitOrder(tokenId: string, isBuy: boolean, size: number, price: number) {
    const client = await this.getClient();
    try {
      const result = await client.createAndPostOrder({
        tokenID: tokenId,
        side: isBuy ? Side.BUY : Side.SELL,
        size: size,
        price: price,
      });
      if (result['error']) {
        throw new Error(result['error']);
      }
      return result;
    } catch (error) {
      logger.error('Place limit order error', JSON.stringify(error));
      throw new BadRequestError(`Error: ${String(error)}`);
    }
  }

  async getOrderBook(tokenId: string) {
    const client = await this.getClient();
    try {
      const result = await client.getOrderBook(tokenId);
      return result;
    } catch (error) {
      logger.error('Get order book error', JSON.stringify(error));
      throw new BadRequestError(`Error: ${String(error)}`);
    }
  }

  async getOpenOrders() {
    const client = await this.getClient();
    try {
      const result = await client.getOpenOrders();
      return result;
    } catch (error) {
      logger.error('Get open orders error', JSON.stringify(error));
      throw new BadRequestError(`Error: ${String(error)}`);
    }
  }

  async cancelOrder(orderId: string) {
    const client = await this.getClient();
    try {
      const result = await client.cancelOrder({ orderID: orderId });
      if (result['error']) {
        throw new Error(result['error']);
      }
      return result;
    } catch (error) {
      logger.error('Cancel order error', JSON.stringify(error));
      throw new BadRequestError(`Error: ${String(error)}`);
    }
  }
  async orderStatus(orderId: string) {
    const client = await this.getClient();
    try {
      const result = await client.getOrder(orderId);
      return result;
    } catch (error) {
      logger.error('Order status error', JSON.stringify(error));
      throw new BadRequestError(`Error: ${String(error)}`);
    }
  }
  async userHoldings(limit = 10, offset = 0, redeemable = false) {
    try {
      const res = await axios.get(
        `${this.dataHost}/positions?user=${this.signer.address}&limit=${limit}&offset=${offset}&redeemable=${redeemable}`,
      );
      return await res.data;
    } catch (error) {
      logger.error('User holdings error', JSON.stringify(error));
      throw new BadRequestError(`Error: ${String(error)}`);
    }
  }

  async userClosedPositions(limit = 10, offset = 0) {
    try {
      const res = await axios.get(
        `${this.dataHost}/closed-positions?user=${this.signer.address}&limit=${limit}&offset=${offset}`,
      );
      return await res.data;
    } catch (error) {
      logger.error('User closed positions error', JSON.stringify(error));
      throw new BadRequestError(`Error: ${String(error)}`);
    }
  }

  static async redeemToken(marketOutcomeIndex: number, privateKey: string, marketConditionId: string) {
    try {
      const provider = new ethers.JsonRpcProvider(POLYGON_RPC_URL);
      let signer = new ethers.Wallet(privateKey);
      let index = 1 << marketOutcomeIndex;
      const indexSets = [index];
      const usdcContract = getUsdcContract(signer);
      const ctfContract = getCtfContract(signer);
      const ctf = new ethers.Contract(await ctfContract.getAddress(), ctfAbi, signer.connect(provider));

      const tx = await ctf.redeemPositions(
        await usdcContract.getAddress(),
        ethers.ZeroHash,
        marketConditionId,
        indexSets,
      );

      return await tx.wait();
    } catch (error) {
      logger.error('Redeem token error', JSON.stringify(error));
      throw new BadRequestError(`Error: ${String(error)}`);
    }
  }
}
