import { DynamicStructuredTool } from 'langchain/tools';
import { z } from 'zod';
import { getTokenOHLCVAction } from '../../actions';
import { OHLCV_TYPES } from '../../utils';

export class GetTokenOHLCVTool extends DynamicStructuredTool {
  constructor() {
    super({
      name: 'getTokenOHLCV',
      description:
        'Get historical Open, High, Low, Close and Volume (OHLCV) price data for a token over a specified time period.',
      schema: z.object({
        tokenTicker: z
          .string()
          .toUpperCase()
          .describe('The ticker symbol of the token to get price data for (e.g. SOL, USDC)'),
        intervalType: z
          .string()
          .describe(`The time interval for the OHLCV data. Choose from: ${OHLCV_TYPES.join(', ')}`),
        currency: z
          .string()
          .describe(
            'The currency to return prices in. Must be either "usd" or "native". Defaults to "usd"',
          ),
        timeFrom: z.number().describe('Start time as Unix timestamp in seconds.'),
        timeTo: z
          .number()
          .describe('The end time to get data until, as a Unix timestamp in seconds.'),
      }),
      func: async (
        {
          tokenTicker,
          intervalType,
          currency,
          timeFrom,
          timeTo,
        }: {
          tokenTicker: string;
          intervalType: string;
          currency: string;
          timeFrom: number;
          timeTo: number;
        },
        callbackManager: any,
        config: any,
      ) => {
        // return JSON.stringify(
        //   await getTokenOHLCVAction({
        //     tokenTicker,
        //     intervalType,
        //     currency,
        //     timeFrom,
        //     timeTo,
        //   }),
        // );
      },
    });
  }
}
