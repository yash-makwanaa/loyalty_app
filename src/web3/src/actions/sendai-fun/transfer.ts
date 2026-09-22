// import { logger } from '@cashoco/shared';
// import { UserWallet } from '../../models';
// import { SolanaAgentKit } from 'solana-agent-kit';
// import { PublicKey } from '@solana/web3.js';
// import { LLMResponse, RPC_URL, SOL_TOKEN_ADDRESS, SUPPORTED_CHAINS } from '../../utils';
// import { resolveTokenMint } from './utils';
// import { JupiterDex } from '../../jupiter';

// interface TransferDetails {
//   transactionId: string;
//   amount: number;
//   token: string;
//   tokenLogo: string;
// }
// interface TransferParams {
//   userId: string;
//   amount: number;
//   recipientAddress: string;
//   tokenTicker?: string;
//   tokenAddress?: string;
// }

// export async function transferAction(params: TransferParams) {
//   let { userId, amount, recipientAddress, tokenTicker, tokenAddress } = params;
//   logger.info(`Balance transfer from user's wallet userId: ${userId}`);

//   try {
//     const jupiter = new JupiterDex();
//     const { addressToInfo } = await jupiter.getListedTokensMap();
//     const userWallet = await UserWallet.findOne({ userId, walletType: SUPPORTED_CHAINS.SOLANA });
//     if (!userWallet) {
//       throw new Error('No user wallet found');
//     }

//     const solanaKit = new SolanaAgentKit(userWallet.privateKey, RPC_URL, {
//       OPENAI_API_KEY: process.env.OPENAI_API_KEY,
//     });
//     let mint: PublicKey = await resolveTokenMint(tokenTicker, tokenAddress);
//     amount = +amount.toFixed(addressToInfo[mint.toBase58()]?.decimals ?? 6);

//     const mintAddress = mint.toBase58();
//     const txHash =
//       mintAddress === SOL_TOKEN_ADDRESS
//         ? await solanaKit.transfer(new PublicKey(recipientAddress), amount)
//         : await solanaKit.transfer(new PublicKey(recipientAddress), amount, mint);
//     const response: LLMResponse<TransferDetails, TransferParams> = {
//       success: true,
//       result: {
//         transactionId: txHash,
//         amount,
//         tokenLogo: addressToInfo[mintAddress]?.logo,
//         token: addressToInfo[mintAddress] ? addressToInfo[mintAddress].ticker : tokenAddress,
//       },
//       args: params,
//     };
//     return response;
//   } catch (error: any) {
//     const errorMessage = error.message || String(error);
//     logger.error(`Failed to transfer wallet balance ${errorMessage}`);
//     const response: LLMResponse<TransferDetails, TransferParams> = {
//       success: false,
//       error: errorMessage,
//       args: params,
//     };
//     return response;
//   }
// }
