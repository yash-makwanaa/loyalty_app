import { IEvent, KafkaProducer, logger, topicsRegistry } from '@cashoco/shared';
import { ALERT_TYPES, getRedisClient, LLMResponse } from '../../utils';
import TOPICS from '../../kafka/config';

interface CreateAlertParams {
  userId: string;
  tokenTicker: string;
  alertType: string;
  targetPrice: number;
  currentPrice: number;
  action: string;
}

export async function createAlertAction(params: CreateAlertParams) {
  let { userId, tokenTicker, targetPrice, currentPrice, alertType, action } = params;
  try {
    targetPrice = +targetPrice.toFixed(2);
    currentPrice = +currentPrice.toFixed(2);
    logger.info(`Creating alert for user ${userId}`);
    const redisClient = getRedisClient()
    const supportedTokensMap = JSON.parse(
      (await redisClient.get(process.env.BINANCE_TOKEN_PRICES_CACHE_KEY!)) ?? '{}',
    );
    if (!Object.keys(supportedTokensMap).includes(tokenTicker)) {
      throw new Error(`Currently we don't support ${tokenTicker} token`);
    }
    const alert = targetPrice - currentPrice > 0 ? ALERT_TYPES.RISE : ALERT_TYPES.DROP;
    if (alertType !== alert) {
      throw new Error(`Invalid alert`);
    }
    const kafkaProducer = KafkaProducer.getInstance(process.env.KAFKA_BROKER!.split(','));
    const kafkaEvent: IEvent = {
      event_type: topicsRegistry[TOPICS.WEB3].produce_create_alert(),
      data: {
        userId: userId,
        tokenTicker: tokenTicker,
        targetPrice: targetPrice,
        alertType: alertType,
        action: action,
      },
    };
    kafkaProducer.sendMessage(TOPICS.WEB3, kafkaEvent);
    const response: LLMResponse<string, CreateAlertParams> = {
      success: true,
      result: 'Alert created successfully',
      args: params,
    };
    return response;
  } catch (error: any) {
    const errorMessage = error.message || String(error);
    logger.error(`Error creating alert: ${errorMessage}`);
    const response: LLMResponse<string, CreateAlertParams> = {
      success: false,
      error: errorMessage,
      args: params,
    };
    return response;
  }
}
