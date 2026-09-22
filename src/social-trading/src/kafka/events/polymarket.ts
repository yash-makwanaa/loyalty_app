import { IEvent, logger, registerTopic } from '@cashoco/shared';
import TOPICS from '../config';
import { ActivityFeed, GroupMember } from '../../models';
import {
  fetchMarketDetailsFromTokenId,
  getOutcomeFromTokenId,
  getOutcomePriceFromTokenId,
  calculateValueInUSD,
  MarketDetails,
} from '../../utils/polymarket-api';

@registerTopic(TOPICS.SOCIAL_TRADING)
class Polymarket {
  static async consume_order_placed(message: IEvent) {
    try {
      const { user_id, order_id, token_id, market_id, action, amount, price, order_type } =
        message.data;

      // Fetch market details from Polymarket API
      let marketDetails: MarketDetails | null = null;
      let outcome: string | null = null;
      let outcomePrice: number | null = null;
      let valueInUSD: number | null = null;

      if (token_id || market_id) {
        try {
          logger.info(`Fetching market details for order_placed: token_id=${token_id}, market_id=${market_id}`);
          // Use token_id (CLOB token ID) to fetch market details
          marketDetails = await fetchMarketDetailsFromTokenId(token_id!);
          if (marketDetails) {
            // Determine outcome based on action: buy typically means "Yes" (index 0), sell means "No" (index 1)
            // But we'll try to get it from tokenId first
            outcome = getOutcomeFromTokenId(token_id!, marketDetails);
            
            // If we couldn't determine outcome from tokenId, use action to infer
            if (!outcome && marketDetails.outcomes && Array.isArray(marketDetails.outcomes)) {
              if (action === 'buy') {
                outcome = marketDetails.outcomes[0] || null;
              } else if (action === 'sell' && marketDetails.outcomes.length > 1) {
                outcome = marketDetails.outcomes[1] || null;
              }
            }
            
            // Get outcome price
            outcomePrice = getOutcomePriceFromTokenId(token_id!, marketDetails);
            
            // If we couldn't get price from tokenId, use action to infer
            if (outcomePrice === null && marketDetails.outcomePrices && Array.isArray(marketDetails.outcomePrices)) {
              if (action === 'buy') {
                outcomePrice = parseFloat(marketDetails.outcomePrices[0]) || null;
              } else if (action === 'sell' && marketDetails.outcomePrices.length > 1) {
                outcomePrice = parseFloat(marketDetails.outcomePrices[1]) || null;
              }
            }
            
            // Calculate value in USD
            if (amount && outcomePrice !== null) {
              valueInUSD = calculateValueInUSD(amount, outcomePrice);
            } else if (amount && price) {
              valueInUSD = calculateValueInUSD(amount, price);
            }
            
            logger.info(`Market details fetched: question=${marketDetails.question}, outcome=${outcome}, outcomePrice=${outcomePrice}, valueInUSD=${valueInUSD}`);
          } else {
            logger.warn(`No market details found for token_id: ${token_id}, market_id: ${market_id}`);
          }
        } catch (error) {
          logger.error(`Failed to fetch market details for token ${token_id}: ${error}`);
        }
      }

      // Get user's active groups
      const userGroups = await GroupMember.find({
        userId: user_id,
        isActive: true,
      }).select('groupId');

      const groupIds = userGroups.map((g) => g.groupId);

      // Create activity feed entry with enriched metadata
      await ActivityFeed.create({
        userId: user_id,
        activityType: 'order',
        source: 'polymarket',
        sourceId: order_id,
        marketId: market_id || marketDetails?.conditionId,
        tokenId: token_id,
        outcome: outcome || undefined,
        action: action,
        amount: amount,
        price: price || outcomePrice || undefined,
        visibility: 'group',
        sharedGroups: groupIds,
        metadata: {
          marketTitle: marketDetails?.question || undefined,
          marketDescription: marketDetails?.description || undefined,
          tokenSymbol: token_id,
          imageUrl: marketDetails?.image || marketDetails?.icon || undefined,
          conditionId: marketDetails?.conditionId || market_id,
          outcomePrice: outcomePrice || undefined,
          valueInUSD: valueInUSD || undefined,
          slug: marketDetails?.slug || undefined,
          labels: marketDetails?.labels || undefined,
        },
      });

      logger.info(`Activity feed entry created for order ${order_id} with market details`);
    } catch (error) {
      logger.error(`Error processing order_placed event: ${error}`);
    }
  }

  static async consume_order_filled(message: IEvent) {
    try {
      const { user_id, order_id, token_id, market_id, action, amount, price } = message.data;

      // Fetch market details from Polymarket API
      let marketDetails: MarketDetails | null = null;
      let outcome: string | null = null;
      let outcomePrice: number | null = null;
      let valueInUSD: number | null = null;

      if (token_id || market_id) {
        try {
          logger.info(`Fetching market details for order_placed: token_id=${token_id}, market_id=${market_id}`);
          // Use token_id (CLOB token ID) to fetch market details
          marketDetails = await fetchMarketDetailsFromTokenId(token_id!);
          if (marketDetails) {
            // Determine outcome based on action: buy typically means "Yes" (index 0), sell means "No" (index 1)
            // But we'll try to get it from tokenId first
            outcome = getOutcomeFromTokenId(token_id!, marketDetails);
            
            // If we couldn't determine outcome from tokenId, use action to infer
            if (!outcome && marketDetails.outcomes && Array.isArray(marketDetails.outcomes)) {
              if (action === 'buy') {
                outcome = marketDetails.outcomes[0] || null;
              } else if (action === 'sell' && marketDetails.outcomes.length > 1) {
                outcome = marketDetails.outcomes[1] || null;
              }
            }
            
            // Get outcome price
            outcomePrice = getOutcomePriceFromTokenId(token_id!, marketDetails);
            
            // If we couldn't get price from tokenId, use action to infer
            if (outcomePrice === null && marketDetails.outcomePrices && Array.isArray(marketDetails.outcomePrices)) {
              if (action === 'buy') {
                outcomePrice = parseFloat(marketDetails.outcomePrices[0]) || null;
              } else if (action === 'sell' && marketDetails.outcomePrices.length > 1) {
                outcomePrice = parseFloat(marketDetails.outcomePrices[1]) || null;
              }
            }
            
            // Calculate value in USD
            if (amount && outcomePrice !== null) {
              valueInUSD = calculateValueInUSD(amount, outcomePrice);
            } else if (amount && price) {
              valueInUSD = calculateValueInUSD(amount, price);
            }
            
            logger.info(`Market details fetched: question=${marketDetails.question}, outcome=${outcome}, outcomePrice=${outcomePrice}, valueInUSD=${valueInUSD}`);
          } else {
            logger.warn(`No market details found for token_id: ${token_id}, market_id: ${market_id}`);
          }
        } catch (error) {
          logger.error(`Failed to fetch market details for token ${token_id}: ${error}`);
        }
      }

      // Get user's active groups
      const userGroups = await GroupMember.find({
        userId: user_id,
        isActive: true,
      }).select('groupId');

      const groupIds = userGroups.map((g) => g.groupId);

      // Create activity feed entry with enriched metadata
      await ActivityFeed.create({
        userId: user_id,
        activityType: 'trade',
        source: 'polymarket',
        sourceId: order_id,
        marketId: market_id || marketDetails?.conditionId,
        tokenId: token_id,
        outcome: outcome || undefined,
        action: action,
        amount: amount,
        price: price || outcomePrice || undefined,
        visibility: 'group',
        sharedGroups: groupIds,
        metadata: {
          marketTitle: marketDetails?.question || undefined,
          marketDescription: marketDetails?.description || undefined,
          tokenSymbol: token_id,
          imageUrl: marketDetails?.image || marketDetails?.icon || undefined,
          conditionId: marketDetails?.conditionId || market_id,
          outcomePrice: outcomePrice || undefined,
          valueInUSD: valueInUSD || undefined,
          slug: marketDetails?.slug || undefined,
          labels: marketDetails?.labels || undefined,
        },
      });

      logger.info(`Activity feed entry created for filled order ${order_id} with market details`);
    } catch (error) {
      logger.error(`Error processing order_filled event: ${error}`);
    }
  }

  static async consume_position_closed(message: IEvent) {
    try {
      const { user_id, position_id, market_id, token_id, pnl, pnl_percentage } = message.data;

      // Get user's active groups
      const userGroups = await GroupMember.find({
        userId: user_id,
        isActive: true,
      }).select('groupId');

      const groupIds = userGroups.map((g) => g.groupId);

      // Create activity feed entry
      await ActivityFeed.create({
        userId: user_id,
        activityType: 'position_closed',
        source: 'polymarket',
        sourceId: position_id,
        marketId: market_id,
        tokenId: token_id,
        pnl: pnl,
        visibility: 'group',
        sharedGroups: groupIds,
        metadata: {
          tokenSymbol: token_id, // TODO: Fetch actual symbol from Polymarket
        },
      });

      logger.info(`Activity feed entry created for closed position ${position_id}`);
    } catch (error) {
      logger.error(`Error processing position_closed event: ${error}`);
    }
  }
}

export default Polymarket;

