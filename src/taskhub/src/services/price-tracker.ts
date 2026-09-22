import WebSocket from 'ws';
import { logger } from '@cashoco/shared';
import { CONSTANTS, DEFAULT_TOKENS } from '../utils/constants';
import Redis from 'ioredis';

export class PriceTracker {
  private baseWsUrl = 'wss://stream.binance.com:443/stream?streams=';
  private ws: WebSocket | null = null;
  private tokenPriceMap: { [key: string]: number } = {};
  private reconnectTimer: NodeJS.Timeout | null = null;
  private priceMonitorTimer: NodeJS.Timeout | null = null;
  private redisClient = new Redis({
    host: process.env.REDIS_HOST,
    port: Number(process.env.REDIS_PORT),
  });

  public async start() {
    await this.connect();
    this.setupReconnectTimer();
    this.setupPriceMonitoring();
  }
  private get binanceWsUrl() {
    return (
      this.baseWsUrl +
      Object.values(DEFAULT_TOKENS)
        .map((token) => `${token}@trade`)
        .join('/')
    );
  }

  private async connect() {
    try {
      this.ws = new WebSocket(this.binanceWsUrl);

      this.ws.on('open', () => {
        logger.info('Connected to Binance WebSocket');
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

  private handleMessage(data: string) {
    try {
      const message = JSON.parse(data);
      if (!message.data || !message.data.s) return;

      const price = parseFloat(message.data.p);

      const tokenSymbol = message.data.s.replace('USDT', '');

      this.tokenPriceMap[tokenSymbol] = price;
    } catch (error) {
      logger.error(`Error handling WebSocket message: ${error}`);
    }
  }

  private setupReconnectTimer() {
    this.reconnectTimer = setInterval(() => {
      logger.info('Reconnecting WebSocket (scheduled refresh)');
      this.ws?.close();
    }, CONSTANTS.RECONNECT_INTERVAL_IN_MS);
  }

  private setupPriceMonitoring() {
    this.priceMonitorTimer = setInterval(() => {
      this.monitorPricesAndPersist();
    }, CONSTANTS.PRICE_UPDATE_INTERVAL_IN_MS);
  }

  private async monitorPricesAndPersist() {
    try {
      const priceMap = JSON.parse(
        (await this.redisClient.get(process.env.BINANCE_TOKEN_PRICES_CACHE_KEY!)) || '{}',
      );
      for (const token in this.tokenPriceMap) {
        const currentPrice = this.tokenPriceMap[token];
        const prevPrice = priceMap[token]?.currentPrice || currentPrice;
        priceMap[token] = {
          currentPrice: currentPrice,
          prevPrice: prevPrice,
        };
      }
      await this.redisClient.set(
        process.env.BINANCE_TOKEN_PRICES_CACHE_KEY!,
        JSON.stringify(priceMap),
      );
      logger.info('Successfully persisted token prices to Redis');
    } catch (error) {
      logger.error(`Failed to monitor prices or persist to Redis: ${error}`);
    }
  }

  public stop() {
    if (this.ws) {
      this.ws.terminate();
      this.ws = null;
    }

    if (this.reconnectTimer) {
      clearInterval(this.reconnectTimer);
      this.reconnectTimer = null;
    }

    if (this.priceMonitorTimer) {
      clearInterval(this.priceMonitorTimer);
      this.priceMonitorTimer = null;
    }
  }
}
