import { DynamicStructuredTool } from 'langchain/tools';
import { z } from 'zod';
import { getWalletInfoAction } from '../../actions';

export class GetWalletInfoTool extends DynamicStructuredTool {
  constructor() {
    super({
      name: 'getWalletInfo',
      description: "Get the user's crypto wallet",
      schema: z.object({}),
      func: async (input:any, callbackManager: any, config: any) => {
        const userId = config?.metadata?.userId;
        return JSON.stringify(await getWalletInfoAction({ userId }));
      },
    });
  }
}
