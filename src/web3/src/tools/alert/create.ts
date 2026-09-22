import { DynamicStructuredTool } from 'langchain/tools';
import { z } from 'zod';
import { ALERT_TYPES } from '../../utils';
import { createAlertAction } from '../../actions';

export class CreateAlertTool extends DynamicStructuredTool {
  constructor() {
    super({
      name: 'createAlert',
      description:
        'Create a new alert for user which will trigger an action when the price of the token reaches the target price.',
      schema: z.object({
        targetPrice: z.number().describe('The target price of the alert.'),
        alertType: z
          .string()
          .describe(`The type of the alert. Choose from ${Object.values(ALERT_TYPES).join(', ')}`),
        currentPrice: z
          .number()
          .describe(
            'The current price of the token. Always fetch the latest price. If the user provides a value, compare it for accuracy and return the correct price.',
          ),
        tokenTicker: z
          .string()
          .toUpperCase()
          .describe('The token ticker of the currency for target price.'),
        action: z
          .string()
          .describe('The action to perform mentioned by user when the alert is triggered.'),
      }),
      func: async (
        {
          tokenTicker,
          targetPrice,
          currentPrice,
          alertType,
          action,
        }: {
          tokenTicker: string;
          alertType: string;
          targetPrice: number;
          currentPrice: number;
          action: string;
        },
        callbackManager: any,
        config: any,
      ) => {
        const userId = config?.metadata?.userId;
        return JSON.stringify(
          await createAlertAction({
            userId,
            tokenTicker,
            targetPrice,
            currentPrice,
            alertType,
            action,
          }),
        );
      },
    });
  }
}
