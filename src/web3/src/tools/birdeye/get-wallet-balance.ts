import { DynamicStructuredTool } from 'langchain/tools';
import { z } from 'zod';
import { getWalletBalanceAction } from '../../actions';

export class GetWalletBalanceTool extends DynamicStructuredTool {
  constructor() {
    super({
      name: 'getWalletBalance',
      description: "Get the balance info for user's crypto wallet",
      schema: z.object({}),
      func: async (input:any, callbackManager: any, config: any) => {
        const userId = config?.metadata?.userId;
        return JSON.stringify(await getWalletBalanceAction({ userId }));
      },
    });
  }
}
