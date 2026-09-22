// import { logger } from '@cashoco/shared';
// import { UserWallet } from '../../models';
// import { SolanaAgentKit } from 'solana-agent-kit';
// import { LLMResponse, RPC_URL, SUPPORTED_CHAINS } from '../../utils';
// import { resolveTokenMint } from './utils';
// import { JupiterDex } from '../../jupiter';

// interface TransactionDetails {
//   transactionId: string;
//   sellToken: string;
//   sellTokenLogo: string;
//   buyToken: string;
//   buyTokenLogo: string;
//   amount: number;
// }
// interface SwapTokensParams {
//   userId: string;
//   buyTokenTicker?: string;
//   buyTokenAddress?: string;
//   amount: number;
//   sellTokenTicker?: string;
//   sellTokenAddress?: string;
// }

// export async function swapTokensAction(params: SwapTokensParams) {
//   let { userId, buyTokenTicker, sellTokenTicker, buyTokenAddress, sellTokenAddress, amount } =
//     params;
//   try {
//     const jupiter = new JupiterDex();
//     const { addressToInfo } = await jupiter.getListedTokensMap();
//     logger.info(
//       `Initiating token swap - Selling ${amount} '${sellTokenTicker}':'${sellTokenAddress}' to buy '${buyTokenTicker}':'${buyTokenAddress}' for user: ${userId}`,
//     );
//     const userWallet = await UserWallet.findOne({ userId, walletType: SUPPORTED_CHAINS.SOLANA });
//     if (!userWallet) {
//       throw new Error('No user Wallet found');
//     }
//     const solanaKit = new SolanaAgentKit(userWallet.privateKey, RPC_URL, {
//       OPENAI_API_KEY: process.env.OPENAI_API_KEY,
//     });

//     const [sellTokenMint, buyTokenMint] = await Promise.all([
//       resolveTokenMint(sellTokenTicker, sellTokenAddress),
//       resolveTokenMint(buyTokenTicker, buyTokenAddress),
//     ]);
//     amount = +amount.toFixed(addressToInfo[sellTokenMint.toBase58()]?.decimals ?? 6);
//     const signature = await solanaKit.trade(buyTokenMint, amount, sellTokenMint);
//     const response: LLMResponse<TransactionDetails, SwapTokensParams> = {
//       success: true,
//       result: {
//         transactionId: signature,
//         sellToken:
//           sellTokenTicker ||
//           (addressToInfo[sellTokenMint.toBase58()]
//             ? addressToInfo[sellTokenMint.toBase58()].ticker
//             : sellTokenAddress),
//         buyToken:
//           buyTokenTicker ||
//           (addressToInfo[buyTokenMint.toBase58()]
//             ? addressToInfo[buyTokenMint.toBase58()].ticker
//             : buyTokenAddress),
//         amount,
//         sellTokenLogo: addressToInfo[sellTokenMint.toBase58()]?.logo,
//         buyTokenLogo: addressToInfo[buyTokenMint.toBase58()]?.logo,
//       },
//       args: params,
//     };
//     return response;
//   } catch (error: any) {
//     const errorMessage = error.message || String(error);
//     logger.error(`Error in transaction: ${errorMessage}`);
//     const response: LLMResponse<TransactionDetails, SwapTokensParams> = {
//       success: false,
//       error: errorMessage,
//       args: params,
//     };
//     return response;
//   }
// }
