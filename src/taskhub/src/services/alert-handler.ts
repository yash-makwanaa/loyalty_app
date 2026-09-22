import { KafkaProducer, logger, singleton } from '@cashoco/shared';
import { Redis } from 'ioredis';
import { UserAlert, IUserAlert } from '../models';
import { ALERT_STATUS, ALERT_TYPES, JOB_TYPES } from '../utils/constants';
import { randomUUID } from 'crypto';
import { getQueue } from '../job-queue/queue';

interface PriceMap {
  [key: string]: {
    currentPrice: number;
    prevPrice: number;
  };
}

@singleton
export class AlertHandler {
  private redisClient = new Redis({
    host: process.env.REDIS_HOST,
    port: Number(process.env.REDIS_PORT),
  });
  private kafkaProducer = KafkaProducer.getInstance(process.env.KAFKA_BROKER!.split(','));

  private async getPriceMapFromRedis(): Promise<PriceMap> {
    try {
      const priceMap = JSON.parse(
        (await this.redisClient.get(process.env.BINANCE_TOKEN_PRICES_CACHE_KEY!)) || '{}',
      );
      return priceMap;
    } catch (error) {
      logger.error('Error fetching price map from Redis:', error);
      return {};
    }
  }

  async findMatchingAlerts(token: string, currentTokenprice: number, alertType: string) {
    const $match: any = {
      tokenTicker: token,
      alertType: alertType,
      status: ALERT_STATUS.CREATED,
    };
    if (alertType === ALERT_TYPES.RISE) {
      $match['targetPrice'] = { $lte: currentTokenprice };
    } else {
      $match['targetPrice'] = { $gte: currentTokenprice };
    }
    return UserAlert.aggregate([
      {
        $match: $match,
      },
      {
        $lookup: {
          from: 'usertodos',
          localField: 'todoId',
          foreignField: 'id',
          as: 'todoDetails',
        },
      },
      { $unwind: '$todoDetails' },
      {
        $project: {
          _id: 0,
          id: 1,
          userId: 1,
          tokenTicker: 1,
          targetPrice: 1,
          alertType: 1,
          status: 1,
          userMessage: '$todoDetails.name',
          metadata: '$todoDetails.metadata',
        },
      },
    ]);
  }

  private async processMatchingAlerts(
    alerts: (IUserAlert & {
      userMessage: string;
      metadata: {
        intent: string;
        userInfo: {
          phone_number: string;
          country_code: string;
          timezone: string;
          device_id: string;
        };
      };
    })[],
  ) {
    const alertIds = alerts.map((alert) => alert.id);

    if (alertIds.length > 0) {
      logger.info(`Processing ${alertIds.length} Price alerts for token ${alerts[0].tokenTicker}.`);
      const queue = getQueue();
      await UserAlert.updateMany(
        { id: { $in: alertIds } },
        { $set: { status: ALERT_STATUS.IN_PROGRESS } },
      );

      for (const alert of alerts) {
        queue.add(JOB_TYPES.EXECUTE_ALERT, {
          userAlert: alert,
          trackerId: `system:${randomUUID()}`,
        });
      }
    } else {
      logger.info(`No Price alerts found.`);
    }
  }

  public async handlePriceAlerts() {
    try {
      const priceMap = await this.getPriceMapFromRedis();

      for (const [token, prices] of Object.entries(priceMap)) {
        const { currentPrice, prevPrice } = prices;
        if (!currentPrice || !prevPrice) continue;

        const priceChange = currentPrice - prevPrice;
        if (priceChange === 0) continue;

        const alertType = priceChange > 0 ? ALERT_TYPES.RISE : ALERT_TYPES.DROP;

        const matchingAlerts = await this.findMatchingAlerts(token, currentPrice, alertType);

        await this.processMatchingAlerts(matchingAlerts);
      }
    } catch (error) {
      logger.error('Error processing price alerts:', error);
      throw error;
    }
  }
}
