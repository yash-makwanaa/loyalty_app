import { logger } from '@cashoco/shared';
import { UserWallet } from '../../models';
import { LLMResponse, CHAIN_SUPPORT } from '../../utils';
import { convertQuoteToRoute, executeRoute, getQuote, QuoteRequest } from '@lifi/sdk';
import { initializeLifiConfig, resolveTokenMint, toBigIntString } from './utils';

interface TransactionDetails {
  transactionIds: string[];
  fromChain: string;
  toChain: string;
  sellToken: string;
  sellTokenLogo?: string;
  buyToken: string;
  buyTokenLogo?: string;
  amount: string;
}
export interface ExchangeTokensParams {
  userId: string;
  fromChain: string;
  toChain: string;
  buyTokenTicker?: string;
  buyTokenAddress?: string;
  amount: string;
  sellTokenTicker?: string;
  sellTokenAddress?: string;
  walletType: string;
}

export async function exchangeTokensAction(
  params: ExchangeTokensParams,
): Promise<LLMResponse<TransactionDetails, ExchangeTokensParams>> {
  try {
    // ): Promise<LLMResponse<TransactionDetails, ExchangeTokensParams>[]> {
    // let response: LLMResponse<TransactionDetails, ExchangeTokensParams>[] = [];
    let {
      userId,
      buyTokenTicker,
      sellTokenTicker,
      buyTokenAddress,
      sellTokenAddress,
      amount,
      fromChain,
      toChain,
      walletType,
    } = params;
    const userWallet = await UserWallet.findOne({
      userId,
      walletType: walletType,
    });
    if (!userWallet) {
      // response.push({
      //   success: false,
      //   error: `User wallet not found for userId: ${userId}`,
      //   args: paramsArray[0],
      // });
      // return response;
      throw new Error(`User wallet not found for userId: ${userId}`);
    }
    fromChain = fromChain.toUpperCase();
    toChain = toChain.toUpperCase();
    initializeLifiConfig(userWallet.privateKey, userId, walletType);

    // for (const params of paramsArray) {

    if (!CHAIN_SUPPORT[fromChain]) {
      throw new Error(`From chain not supported: ${fromChain}`);
    }

    if (!CHAIN_SUPPORT[toChain]) {
      throw new Error(`To chain not supported: ${toChain}`);
    }
    const [sellToken, buyToken] = await Promise.all([
      resolveTokenMint(CHAIN_SUPPORT[fromChain].lifi, sellTokenTicker, sellTokenAddress),
      resolveTokenMint(CHAIN_SUPPORT[toChain].lifi, buyTokenTicker, buyTokenAddress),
    ]);
    amount = toBigIntString(amount, sellToken.decimals);
    logger.info(
      `Initiating token swap -
      Selling ${amount} '${sellToken.symbol}':'${sellToken.address}' on ${sellToken.chainId} 
      to buy '${buyToken.symbol}':'${buyToken.address}' on ${buyToken.chainId} 
      for user: ${userId}`,
    );
    const quoteRequest: QuoteRequest = {
      fromChain: CHAIN_SUPPORT[fromChain].lifi,
      toChain: CHAIN_SUPPORT[toChain].lifi,
      fromToken: sellToken.address,
      toToken: buyToken.address,
      fromAmount: amount,
      fromAddress: userWallet.publicAddress,
      slippage: 0.1,
      order: 'FASTEST',
      preferBridges: ['stargateV2'],
    };
    const quote = await getQuote(quoteRequest);
    const route = convertQuoteToRoute(quote);

    const executedRoute = await executeRoute(route);
    let transactionIds: string[] = [];
    executedRoute.steps[0].execution?.process.forEach((process) => {
      if (process.txHash) {
        transactionIds.push(process.txHash);
      }
    });
    // response.push({
    logger.info(
      `transaction successfull token swap - 
      Selling ${amount} '${sellToken.symbol}':'${sellToken.address}' on ${sellToken.chainId} 
      to buy '${buyToken.symbol}':'${buyToken.address}' on ${buyToken.chainId}`,
    );
    return {
      success: true,
      result: {
        transactionIds: transactionIds,
        sellToken: sellToken.symbol,
        buyToken: buyToken.symbol,
        amount,
        fromChain,
        toChain,
        sellTokenLogo: sellToken.logoURI,
        buyTokenLogo: buyToken.logoURI,
      },
      args: params,
    };
    // });
  } catch (error: any) {
    const errorMessage = error.message || String(error);
    logger.error(
      `Error in transaction for token swap - 
      Selling ${params.amount} '${params.sellTokenTicker}':'${params.sellTokenAddress}' on ${params.fromChain} 
      to buy '${params.buyTokenTicker}':'${params.buyTokenAddress}' on ${params.toChain} for user: ${params.userId} 
      with error: ${errorMessage}`,
    );
    // response.push({
    return {
      success: false,
      error: errorMessage.split('\n')[0],
      args: params,
    };
    // });
  }
  // }
}
