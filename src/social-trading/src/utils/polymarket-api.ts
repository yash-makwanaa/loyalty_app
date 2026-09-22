import axios from 'axios';
import { logger } from '@cashoco/shared';

const POLYMARKET_DATA_HOST = process.env.POLYMARKET_DATA_HOST || 'https://data-poly.staging.casho.co';
const POLYMARKET_API_KEY = process.env.POLYMARKET_API_KEY;

export interface MarketDetails {
  id?: string;
  question?: string;
  description?: string;
  conditionId?: string;
  outcomes?: string[];
  outcomePrices?: string[];
  image?: string | null;
  icon?: string | null;
  slug?: string;
  labels?: string[]; // Market tags/labels
}

/**
 * Fetch market labels/tags from Polymarket API using slug
 */
async function fetchMarketLabels(slug: string): Promise<string[] | null> {
  try {
    if (!POLYMARKET_API_KEY || !slug) {
      return null;
    }

    const response = await axios.get(`${POLYMARKET_API_KEY}/markets/slug/${slug}`, {
      params: {
        include_tag: true,
      },
      timeout: 10000,
    });

    if (response.data && response.data.tags) {
      const tags = Array.isArray(response.data.tags) 
        ? response.data.tags 
        : [];
      
      // Extract label/slug from tags
      const labels = tags
        .map((tag: any) => tag.label || tag.slug || tag)
        .filter((label: string) => label && typeof label === 'string');
      
      logger.info(`Fetched ${labels.length} labels for market slug: ${slug}`);
      return labels.length > 0 ? labels : null;
    }

    return null;
  } catch (error: any) {
    logger.warn(`Failed to fetch labels for market slug ${slug}: ${error.message}`);
    return null;
  }
}

/**
 * Fetch market details from Polymarket API using tokenId
 * TokenId can be either:
 * 1. Just conditionId (e.g., "112744882674787019048577842008042029962234998947364561417955402912669471494485")
 * 2. conditionId-outcomeIndex format (e.g., "112744882674787019048577842008042029962234998947364561417955402912669471494485-0")
 */
export async function fetchMarketDetailsFromTokenId(tokenId: string): Promise<MarketDetails | null> {
  try {
    // Extract conditionId from tokenId
    // TokenId might be just conditionId or conditionId-outcomeIndex
    let conditionId = tokenId;
    const parts = tokenId.split('-');
    
    // If tokenId contains dashes, check if it's conditionId-outcomeIndex format
    // Condition IDs are very long numbers, so if the first part is very long, it's likely the conditionId
    if (parts.length > 1 && parts[0].length > 50) {
      conditionId = parts[0];
    } else {
      // Otherwise, use the whole tokenId as conditionId
      conditionId = tokenId;
    }

    if (!conditionId) {
      logger.warn(`Invalid tokenId format: ${tokenId}`);
      return null;
    }

    logger.info(`Fetching market details for tokenId: ${tokenId} (treating as CLOB token ID)`);

    // Try fetching from Polymarket API using clob_token_ids parameter first (tokenId is a CLOB token ID)
    if (POLYMARKET_API_KEY) {
      try {
        const response = await axios.get(`${POLYMARKET_API_KEY}/markets`, {
          params: {
            clob_token_ids: tokenId,
          },
          timeout: 10000,
        });

        if (response.data && Array.isArray(response.data) && response.data.length > 0) {
          const market = response.data[0];
          logger.info(`Successfully fetched market via clob_token_ids: ${market.question || market.id}`);
          const marketDetails: MarketDetails = {
            id: market.id,
            question: market.question,
            description: market.description,
            conditionId: market.conditionId || conditionId,
            outcomes: Array.isArray(market.outcomes) 
              ? market.outcomes 
              : (typeof market.outcomes === 'string' ? JSON.parse(market.outcomes || '[]') : []),
            outcomePrices: Array.isArray(market.outcomePrices)
              ? market.outcomePrices
              : (typeof market.outcomePrices === 'string' ? JSON.parse(market.outcomePrices || '[]') : []),
            image: market.image,
            icon: market.icon,
            slug: market.slug,
          };
          
          // Fetch labels if slug is available
          if (market.slug) {
            const labels = await fetchMarketLabels(market.slug);
            if (labels && labels.length > 0) {
              marketDetails.labels = labels;
            }
          }
          
          return marketDetails;
        }
      } catch (error: any) {
        logger.warn(`Failed to fetch market from Polymarket API using clob_token_ids: ${error.message}`);
      }
      
      // Fallback: Try using condition_ids if tokenId might be a condition ID
      try {
        const response = await axios.get(`${POLYMARKET_API_KEY}/markets`, {
          params: {
            condition_ids: conditionId,
          },
          timeout: 10000,
        });

        if (response.data && Array.isArray(response.data) && response.data.length > 0) {
          const market = response.data[0];
          logger.info(`Successfully fetched market via condition_ids: ${market.question || market.id}`);
          const marketDetails: MarketDetails = {
            id: market.id,
            question: market.question,
            description: market.description,
            conditionId: market.conditionId || conditionId,
            outcomes: Array.isArray(market.outcomes) 
              ? market.outcomes 
              : (typeof market.outcomes === 'string' ? JSON.parse(market.outcomes || '[]') : []),
            outcomePrices: Array.isArray(market.outcomePrices)
              ? market.outcomePrices
              : (typeof market.outcomePrices === 'string' ? JSON.parse(market.outcomePrices || '[]') : []),
            image: market.image,
            icon: market.icon,
            slug: market.slug,
          };
          
          // Fetch labels if slug is available
          if (market.slug) {
            const labels = await fetchMarketLabels(market.slug);
            if (labels && labels.length > 0) {
              marketDetails.labels = labels;
            }
          }
          
          return marketDetails;
        }
      } catch (error2: any) {
        logger.warn(`Failed to fetch market from Polymarket API with condition_ids: ${error2.message}`);
      }
      
      // Last fallback: Try direct endpoint
      try {
        const response = await axios.get(`${POLYMARKET_API_KEY}/markets/${conditionId}`, {
          timeout: 10000,
        });

        if (response.data) {
          const market = response.data;
          logger.info(`Successfully fetched market via direct endpoint: ${market.question || market.id}`);
          const marketDetails: MarketDetails = {
            id: market.id,
            question: market.question,
            description: market.description,
            conditionId: market.conditionId || conditionId,
            outcomes: Array.isArray(market.outcomes) 
              ? market.outcomes 
              : (typeof market.outcomes === 'string' ? JSON.parse(market.outcomes || '[]') : []),
            outcomePrices: Array.isArray(market.outcomePrices)
              ? market.outcomePrices
              : (typeof market.outcomePrices === 'string' ? JSON.parse(market.outcomePrices || '[]') : []),
            image: market.image,
            icon: market.icon,
            slug: market.slug,
          };
          
          // Fetch labels if slug is available
          if (market.slug) {
            const labels = await fetchMarketLabels(market.slug);
            if (labels && labels.length > 0) {
              marketDetails.labels = labels;
            }
          }
          
          return marketDetails;
        }
      } catch (error3: any) {
        logger.warn(`Failed to fetch market from Polymarket API direct endpoint: ${error3.message}`);
      }
    }

    // Fallback: Try to get from data host if available
    try {
      const response = await axios.get(`${POLYMARKET_DATA_HOST}/markets/${conditionId}`, {
        timeout: 10000,
      });

      if (response.data) {
        const market = response.data;
        logger.info(`Successfully fetched market from data host: ${market.question || market.id}`);
        const marketDetails: MarketDetails = {
          id: market.id,
          question: market.question,
          description: market.description,
          conditionId: market.conditionId || conditionId,
          outcomes: Array.isArray(market.outcomes) 
            ? market.outcomes 
            : (typeof market.outcomes === 'string' ? JSON.parse(market.outcomes || '[]') : []),
          outcomePrices: Array.isArray(market.outcomePrices)
            ? market.outcomePrices
            : (typeof market.outcomePrices === 'string' ? JSON.parse(market.outcomePrices || '[]') : []),
          image: market.image,
          icon: market.icon,
          slug: market.slug,
        };
        
        // Fetch labels if slug is available
        if (market.slug) {
          const labels = await fetchMarketLabels(market.slug);
          if (labels && labels.length > 0) {
            marketDetails.labels = labels;
          }
        }
        
        return marketDetails;
      }
    } catch (error: any) {
      logger.warn(`Failed to fetch market from data host ${POLYMARKET_DATA_HOST}/markets/${conditionId}: ${error.message}`);
    }

    logger.warn(`Could not fetch market details for tokenId: ${tokenId}, conditionId: ${conditionId}`);
    return null;
  } catch (error: any) {
    logger.error(`Error fetching market details for tokenId ${tokenId}: ${error.message}`);
    return null;
  }
}

/**
 * Calculate total value in USD from amount and price
 */
export function calculateValueInUSD(amount: number, price: number): number {
  return amount * price;
}

/**
 * Get outcome name from tokenId and market details
 * TokenId format: {conditionId}-{outcomeIndex}
 */
export function getOutcomeFromTokenId(tokenId: string, market: MarketDetails | null): string | null {
  if (!market || !market.outcomes) {
    return null;
  }

  const parts = tokenId.split('-');
  const outcomeIndex = parseInt(parts[1] || '0', 10);

  if (Array.isArray(market.outcomes) && market.outcomes[outcomeIndex]) {
    return market.outcomes[outcomeIndex];
  }

  return null;
}

/**
 * Get outcome price from tokenId and market details
 */
export function getOutcomePriceFromTokenId(tokenId: string, market: MarketDetails | null): number | null {
  if (!market || !market.outcomePrices) {
    return null;
  }

  const parts = tokenId.split('-');
  const outcomeIndex = parseInt(parts[1] || '0', 10);

  if (Array.isArray(market.outcomePrices) && market.outcomePrices[outcomeIndex]) {
    return parseFloat(market.outcomePrices[outcomeIndex]);
  }

  return null;
}
