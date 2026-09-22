// import { PublicKey } from '@solana/web3.js';
// import { JupiterDex } from '../../jupiter';

// export async function getTokenAddressFromTicker(ticker: string) {
//   const jupiterClient = new JupiterDex();
//   const { tickerToAddresses } = await jupiterClient.getListedTokensMap();
//   const addresses = tickerToAddresses[ticker];

//   if (!addresses) {
//     throw new Error(`Ticker '${ticker}' not found`);
//   }

//   if (addresses.length === 1) {
//     return new PublicKey(addresses[0]);
//   }

//   throw new Error(
//     JSON.stringify({
//       message: `Multiple addresses found for '${ticker}'`,
//       availableAddresses: addresses,
//     }),
//   );
// }

// export async function resolveTokenMint(tokenTicker?: string, tokenAddress?: string): Promise<PublicKey> {
//   tokenTicker = tokenTicker?.toUpperCase()
//   const jupiterClient = new JupiterDex();
//   const { tickerToAddresses } = await jupiterClient.getListedTokensMap();
//   if (tokenTicker === 'SOL') {
//     return new PublicKey(tickerToAddresses[tokenTicker][0]);
//   }
//   if (tokenTicker && tokenAddress) {
//     const addresses = tickerToAddresses[tokenTicker];
//     if (addresses && !addresses.includes(tokenAddress)) {
//       throw new Error('Address Mismatch');
//     }
//     return new PublicKey(tokenAddress);
//   }
//   if (tokenAddress) {
//     return new PublicKey(tokenAddress);
//   }
//   if (tokenTicker) {
//     return await getTokenAddressFromTicker(tokenTicker);
//   }
//   throw new Error('Invalid token: Must be a valid address or a known ticker');
// }
