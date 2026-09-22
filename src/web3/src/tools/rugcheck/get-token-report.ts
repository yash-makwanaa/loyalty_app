import { DynamicStructuredTool } from 'langchain/tools';
import { z } from 'zod';
import { getTokenReportAction } from '../../actions';

export class GetTokenReportTool extends DynamicStructuredTool {
  constructor() {
    super({
      name: 'getTokenReport',
      description: 'Get the report summary for a specific crypto currency.',
      schema: z.object({
        tokenAddress: z.string().describe('The token address of the currency to get report for.'),
      }),
      func: async (
        { tokenAddress }: { tokenAddress: string },
        callbackManager: any,
        config: any,
      ) => {
        return JSON.stringify(await getTokenReportAction({ tokenAddress }));
      },
    });
  }
}
