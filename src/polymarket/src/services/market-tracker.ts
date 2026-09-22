import WebSocket from 'ws';
import { logger } from '@cashoco/shared';
import { ABLY_CHANNELS, RECONNECT_INTERVAL_IN_MS } from '../utils/constants';
import { PolySwapTx } from '../models';
import { publishMessageToAbly } from './ably-service';

export class PolyMarketTracker {
  private baseWsUrl = 'wss://feed-api.cielo.finance/api/v1/ws';
  private ws: WebSocket | null = null;
  private reconnectTimer: NodeJS.Timeout | null = null;

  public async start() {
    await this.connect();
    this.setupReconnectTimer();
  }

  private async connect() {
    try {
      this.ws = new WebSocket(this.baseWsUrl, {
        headers: {
          'X-API-KEY': process.env.CIELO_API_KEY,
        },
      });
      this.ws.on('open', () => {
        this.ws?.send(JSON.stringify({ type: 'unsubscribe_feed' }));
        logger.info('Connected to Cielo WebSocket');
        this.ws?.send(
          JSON.stringify({
            type: 'subscribe_feed',
            list_id: 103761,
            filter: {
              tx_types: ['swap'],
              chains: ['polygon'],
              min_usd_value: 1,
            },
          }),
        );
      });

      this.ws.on('message', (data) => {
        this.handleMessage(data.toString());
      });

      this.ws.on('error', (error) => {
        logger.error(`WebSocket error: ${error.message}`);
      });

      this.ws.on('close', () => {
        logger.info('WebSocket connection closed');
        setTimeout(() => this.connect(), 5000);
      });
    } catch (error) {
      logger.error(`Failed to connect to WebSocket: ${error}`);
      setTimeout(() => this.connect(), 5000);
    }
  }

  private async handleMessage(data: string) {
    const transaction = JSON.parse(data);
    const { type, data: txData } = transaction;
    switch (type) {
      case 'feed_unsubscribed':
        logger.info(`Feed unsubscribed Successfully`);
        break;
      case 'feed_subscribed':
        logger.info(`Feed subscribed successfully`);
        break;
      case 'tx':
        await this.processEventMessage(txData);
        break;
      default:
        logger.info(`Event type not supported: ${type}`);
        break;
    }
  }
  private async processEventMessage(txData: any) {
    try {
      const commonFields = {
        walletAddress: txData.wallet,
        walletLabel: txData.wallet_label,
        txHash: txData.tx_hash,
        txType: txData.tx_type,
        chain: txData.chain,
        timestamp: txData.timestamp,
        other: {
          block: txData.block,
          firstInteraction: txData.first_interaction,
          dex: txData.dex,
        },
      };

      let fromToken = null;
      let toToken = null;

      if (txData.tx_type == 'swap' && txData.dex == 'polymarket') {
        fromToken = {
          address: txData.token0_address,
          amount: txData.token0_amount,
          amountUsd: txData.token0_amount_usd,
          priceUsd: txData.token0_price_usd,
          name: txData.token0_name,
          ticker: txData.token0_symbol,
          logo: txData.token0_icon_link,
        };
        toToken = {
          address: txData.token1_address,
          amount: txData.token1_amount,
          amountUsd: txData.token1_amount_usd,
          priceUsd: txData.token1_price_usd,
          name: txData.token1_name,
          ticker: txData.token1_symbol,
          logo: txData.token1_icon_link,
        };
      } else {
        logger.info(`Transaction type not supported: ${txData.tx_type}`);
        return;
      }

      const newTx = new PolySwapTx({
        ...commonFields,
        fromToken,
        toToken,
        action: txData.is_sell ? 'sell' : 'buy',
      });

      await newTx.save();
      await publishMessageToAbly({
        channel: ABLY_CHANNELS.WHALE_TXS,
        eventType: 'WHALE_POLY_TXS',
        data: {
          id: newTx.id,
          walletAddress: newTx.walletAddress,
          walletLabel: newTx.walletLabel,
          txHash: newTx.txHash,
          txType: newTx.txType,
          action: newTx.action,
          chain: newTx.chain,
          fromToken: newTx.fromToken,
          toToken: newTx.toToken,
          createdAt: newTx.createdAt,
        },
      });
    } catch (error) {
      logger.error(`Error handling WebSocket message: ${error}`);
    }
  }

  private setupReconnectTimer() {
    this.reconnectTimer = setInterval(() => {
      logger.info('Reconnecting WebSocket (scheduled refresh)');
      this.ws?.close();
    }, RECONNECT_INTERVAL_IN_MS);
  }

  public stop() {
    if (this.ws) {
      this.ws?.send(JSON.stringify({ type: 'unsubscribe_feed' }));
      this.ws.terminate();
      this.ws = null;
    }

    if (this.reconnectTimer) {
      clearInterval(this.reconnectTimer);
      this.reconnectTimer = null;
    }
  }
}
