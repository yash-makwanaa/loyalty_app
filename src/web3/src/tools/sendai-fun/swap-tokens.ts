import { DynamicStructuredTool } from 'langchain/tools';
import { z } from 'zod';
// import { swapTokensAction } from '../../actions';

export class SwapTokensTool extends DynamicStructuredTool {
  constructor() {
    super({
      name: 'swapTokens',
      description: 'Trade a crypto currency for another crypto currency for the user.',
      schema: z.object({
        amount: z.number().positive().describe('The amount to trade.'),
        sellTokenTickerOrAddress: z
          .string()
          .describe(
            'The token address or ticker symbol of the currency to trade from. Eg.("SOL", "USDC") or the address for "SOL" it is "So11111111111111111111111111111111111111112".',
          ),
        buyTokenTickerOrAddress: z
          .string()
          .describe(
            'The token address or ticker symbol of the currency to trade with. Eg.("SOL", "USDC") or the address for "SOL" it is "So11111111111111111111111111111111111111112".',
          ),
      }),
      func: async (
        {
          amount,
          buyTokenTickerOrAddress,
          sellTokenTickerOrAddress,
        }: {
          amount: number;
          buyTokenTickerOrAddress: string;
          sellTokenTickerOrAddress: string;
        },
        callbackManager: any,
        config: any,
      ) => {
        const userId = config?.metadata?.userId;
        // return JSON.stringify(
        //   await swapTokensAction({
        //     userId,
        //     amount,
        //     buyTokenTickerOrAddress,
        //     sellTokenTickerOrAddress,
        //   }),
        // );
      },
    });
  }
}
