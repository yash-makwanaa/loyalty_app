import { DynamicStructuredTool } from 'langchain/tools';
import { z } from 'zod';
import { getTokenPriceAction } from '../../actions';

export class GetTokenPriceTool extends DynamicStructuredTool {
  constructor() {
    super({
      name: 'getTokenPrice',
      description: 'Get the price of a specific crypto currency.',
      schema: z.object({
        tokenTicker: z
          .string()
          .toUpperCase()
          .describe('The token ticker of the currency to get price for.'),
      }),
      func: async ({ tokenTicker }: { tokenTicker: string }, callbackManager: any, config: any) => {
        return JSON.stringify(await getTokenPriceAction({ tokenTicker }));
      },
    });
  }
}
