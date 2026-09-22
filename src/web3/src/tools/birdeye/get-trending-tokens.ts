import { DynamicStructuredTool } from 'langchain/tools';
import { z } from 'zod';
import { getTrendingTokensAction } from '../../actions';

export class GetTrendingTokensTool extends DynamicStructuredTool {
  constructor() {
    super({
      name: 'getTrendingTokens',
      description: 'Get the trending tokens.',
      schema: z.object({
        sortBy: z
          .string()
          .describe(
            `Sort the tokens by. Available options ['rank','volume24hUSD','liquidity']. Defaults to 'rank'.`,
          ),
        sortType: z.string().describe(`Sort order: 'asc' or 'desc'. Defaults to 'asc'.`),
        offset: z.number().describe('Offset for the response list. Defaults to 0.'),
        limit: z.number().describe('Max number of results in a single response. Defaults to 20.'),
      }),
      func: async (
        {
          sortBy,
          sortType,
          offset,
          limit,
        }: {
          sortBy: string;
          sortType: string;
          offset: number;
          limit: number;
        },
        callbackManager: any,
        config: any,
      ) => {
        return JSON.stringify(await getTrendingTokensAction({ sortBy, sortType, offset, limit }));
      },
    });
  }
}
