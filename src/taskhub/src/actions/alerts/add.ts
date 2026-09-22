import { logger } from '@cashoco/shared';
import { UserAlert, UserToDo } from '../../models';
import { ALERT_STATUS, ALERT_TYPES, CONSTANTS } from '../../utils/constants';
import { LLMResponse } from '../../utils/interfaces';
import { getRedisClient } from '../../utils/redis';

interface CreateAlertParams {
  userId: string;
  tokenTicker: string;
  alertType: string;
  targetPrice: number;
  currentPrice: number;
  action: string;
  intent: string;
  userInfo: {
    phone_number: string;
    country_code: string;
    timezone: string;
    device_id:string;
  };
}

export const createAlertAction = async (params: CreateAlertParams) => {
  let { userId, tokenTicker, targetPrice, currentPrice, action, intent, alertType, userInfo } =
    params;
  try {
    targetPrice = +targetPrice.toFixed(2);
    currentPrice = +currentPrice.toFixed(2);
    logger.info(`Creating alert for user ${userId}`);

    const redisClient = getRedisClient();
    const supportedTokensMap = JSON.parse(
      (await redisClient.get(process.env.BINANCE_TOKEN_PRICES_CACHE_KEY!)) ?? '{}',
    );
    if (!Object.keys(supportedTokensMap).includes(tokenTicker.toUpperCase())) {
      throw new Error(`Currently we don't support ${tokenTicker} token`);
    }
    const alert = targetPrice - currentPrice > 0 ? ALERT_TYPES.RISE : ALERT_TYPES.DROP;
    if (alertType !== alert) {
      throw new Error(`Invalid alert`);
    }
    const options = {
      upsert: true,
      new: true,
    };
    const parentTodo = await UserToDo.findOneAndUpdate(
      { userId: userId, name: CONSTANTS.CRYPTO_LIST, parentId: null },
      {},
      options,
    );
    const userTodo = await UserToDo.findOneAndUpdate(
      { userId: userId, name: action, parentId: parentTodo!.id, 'metadata.intent': intent },
      { metadata: { intent: intent, userInfo: userInfo } },
      options,
    );
    await UserAlert.create({
      userId: userId,
      tokenTicker: tokenTicker,
      targetPrice: +targetPrice,
      alertType: alertType,
      status: ALERT_STATUS.CREATED,
      todoId: userTodo!.id,
    });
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
};
