import { DynamicStructuredTool } from 'langchain/tools';
import { z } from 'zod';
// import { transferAction } from '../../actions';

export class TransferTool extends DynamicStructuredTool {
  constructor() {
    super({
      name: 'transfer',
      description: 'Transfer crypto currency from user to a specified wallet address',
      schema: z.object({
        amount: z.number().positive().describe('The amount to transfer.'),
        recipientAddress: z.string().describe('The wallet address of reciepient.'),
        tokenTickerOrAddress: z
          .string()
          .optional()
          .describe(
            'The token address or ticker symbol of the currency to transfer. Eg.("SOL", "USDC") or the address for "SOL" it is "So11111111111111111111111111111111111111112".',
          ),
      }),
      func: async (
        {
          amount,
          recipientAddress,
          tokenTickerOrAddress,
        }: { amount: number; recipientAddress: string; tokenTickerOrAddress?: string },
        callbackManager: any,
        config: any,
      ) => {
        const userId = config?.metadata?.userId;
        // return JSON.stringify(
        //   await transferAction({ userId, amount, recipientAddress, tokenTickerOrAddress }),
        // );
      },
    });
  }
}
