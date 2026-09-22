import { logger } from '@cashoco/shared';
import { LLMResponse } from '../../utils';

interface TokenReport {
  mint: string;
  tokenProgram: string;
  tokenType: string;
  risks: [
    {
      name: string;
      value: string;
      description: string;
      score: number;
      level: string;
    },
  ];
  score: number;
  score_normalised: number;
}

interface TokenReportParams {
  tokenAddress: string;
}

export async function getTokenReportAction(params: TokenReportParams) {
  const { tokenAddress } = params;
  logger.info(`Fetching token report for token: ${tokenAddress}`);
  try {
    const response = await fetch(
      `https://api.rugcheck.xyz/v1/tokens/${tokenAddress}/report/summary`,
    );
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const data = await response.json();
    const result: LLMResponse<TokenReport, TokenReportParams> = {
      success: true,
      result: {
        mint: data.mint,
        tokenProgram: data.tokenProgram,
        tokenType: data.tokenType,
        risks: data.risks,
        score: data.score,
        score_normalised: data.score_normalised,
      },
      args: params,
    };
    return result;
  } catch (error: any) {
    const errorMessage = error.message || String(error);
    logger.error(`Failed to fetch token report: ${errorMessage}`);
    const response: LLMResponse<TokenReport, TokenReportParams> = {
      success: false,
      error: errorMessage,
      args: params,
    };
    return response;
  }
}
