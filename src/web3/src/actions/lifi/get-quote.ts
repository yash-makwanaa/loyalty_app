import { UserWallet } from '../../models';
import { CHAIN_SUPPORT } from '../../utils';
import { getQuote, QuoteRequest } from '@lifi/sdk';
import { resolveTokenMint, toBigIntString } from './utils';

export interface GetQuoteParams {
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

export async function getLifiQuote(params: GetQuoteParams) {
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
    throw new Error(`User wallet not found for userId: ${userId}`);
  }

  fromChain = fromChain.toUpperCase();
  toChain = toChain.toUpperCase();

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
  const { action, estimate, ...other } = await getQuote(quoteRequest);
  return { action, estimate };
}
