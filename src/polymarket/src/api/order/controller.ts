import { BadRequestError, logger, IEvent, topicsRegistry } from '@cashoco/shared';
import { Request, Response } from 'express';
import { cancelOrder, getOpenOrders, getOrderStatus, placeLimitOrder, placeMarketOrder } from '../../actions';
import TOPICS from '../../kafka/config';

export const cancelOrderApi = async (req: Request, res: Response) => {
  logger.info(`request ID ${req.header('x-request-id')}`);
  const trackerId = req.header('x-request-id');
  const userId = req.currentUser?.user_id;
  const orderId = req.params.id;
  try {
    const result = await cancelOrder(userId!, orderId);
    res.json(result).status(200);
  } catch (error) {
    throw new BadRequestError(String(error));
  }
};

export const placeOrderApi = async (req: Request, res: Response) => {
  logger.info(`request ID ${req.header('x-request-id')}`);
  const trackerId = req.header('x-request-id') || 'system';
  const userId = req.currentUser?.user_id;
  const orderType = req.query.orderType;
  const producer = req.app.locals.kafkaProducer;

  try {
    if (orderType == 'limit') {
      const { tokenId, isBuy, size, price } = req.body;
      if (!tokenId || isBuy == undefined || !size || !price) {
        throw new BadRequestError('Missing parameters');
      }
      const result = await placeLimitOrder(userId!, tokenId, isBuy, size, price);
      
      // Publish ORDER_PLACED event
      if (producer && result.orderId) {
        const kafkaEvent: IEvent = {
          event_type: topicsRegistry[TOPICS.SOCIAL_TRADING]?.produce_order_placed() || 'ORDER_PLACED',
          data: {
            user_id: userId,
            order_id: result.orderId,
            token_id: tokenId,
            market_id: tokenId.split('-')[0] || tokenId, // Extract market ID from tokenId if possible
            action: isBuy ? 'buy' : 'sell',
            amount: size,
            price: price,
            order_type: 'limit',
            tracker_id: trackerId,
          },
        };
        producer.sendMessage(TOPICS.SOCIAL_TRADING, kafkaEvent);
      }

      res.json(result).status(200);
    } else if (orderType == 'market') {
      const { tokenId, isBuy, amount } = req.body;
      if (!tokenId || isBuy == undefined || !amount) {
        throw new BadRequestError('Missing parameters');
      }
      const result = await placeMarketOrder(userId!, tokenId, isBuy, amount);
      
      // Publish ORDER_PLACED event
      if (producer && result.orderId) {
        const kafkaEvent: IEvent = {
          event_type: topicsRegistry[TOPICS.SOCIAL_TRADING]?.produce_order_placed() || 'ORDER_PLACED',
          data: {
            user_id: userId,
            order_id: result.orderId,
            token_id: tokenId,
            market_id: tokenId.split('-')[0] || tokenId, // Extract market ID from tokenId if possible
            action: isBuy ? 'buy' : 'sell',
            amount: amount,
            price: 0, // Market orders don't have a fixed price
            order_type: 'market',
            tracker_id: trackerId,
          },
        };
        producer.sendMessage(TOPICS.SOCIAL_TRADING, kafkaEvent);
      }

      res.json(result).status(200);
    } else {
      throw new BadRequestError('Invalid order type');
    }
  } catch (error) {
    throw new BadRequestError(String(error));
  }
};

export const getOpenOrdersApi = async (req: Request, res: Response) => {
  logger.info(`request ID ${req.header('x-request-id')}`);
  const status = req.query.status;
  if (status != 'open') {
    throw new BadRequestError('Invalid status');
  }
  const userId = req.currentUser?.user_id;
  try {
    const result = await getOpenOrders(userId!);
    res.json(result).status(200);
  } catch (error) {
    throw new BadRequestError(String(error));
  }
};

export const orderStatusApi = async (req: Request, res: Response) => {
  logger.info(`request ID ${req.header('x-request-id')}`);
  const orderId = req.params.id;
  const userId = req.currentUser?.user_id;
  const trackerId = req.header('x-request-id') || 'system';
  const producer = req.app.locals.kafkaProducer;
  
  try {
    const result = await getOrderStatus(userId!, orderId);
    
    // If order is filled, publish ORDER_FILLED event
    // Check if status indicates filled (could be 'filled', 'closed', or size_matched equals original_size)
    const isFilled = result.status === 'filled' || 
                     result.status === 'closed' ||
                     (result.size_matched && result.original_size && 
                      parseFloat(result.size_matched) >= parseFloat(result.original_size));
    
    if (producer && isFilled && result.id) {
      const kafkaEvent: IEvent = {
        event_type: topicsRegistry[TOPICS.SOCIAL_TRADING]?.produce_order_filled() || 'ORDER_FILLED',
        data: {
          user_id: userId,
          order_id: result.id || orderId,
          token_id: result.asset_id || '',
          market_id: result.market || '',
          action: result.side === 'yes' || result.side === 'buy' ? 'buy' : 'sell',
          amount: parseFloat(result.size_matched || result.original_size || '0'),
          price: parseFloat(result.price || '0'),
          tracker_id: trackerId,
        },
      };
      producer.sendMessage(TOPICS.SOCIAL_TRADING, kafkaEvent);
      logger.info(`Published ORDER_FILLED event for order ${orderId}`);
    }
    
    res.json(result).status(200);
  } catch (error) {
    throw new BadRequestError(String(error));
  }
};
