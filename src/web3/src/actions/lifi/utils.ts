import {
  config,
  createConfig,
  getToken,
  KeypairWalletAdapter,
  Solana,
  EVM,
  Token,
} from '@lifi/sdk';
import { Chain, createWalletClient, Hex, http } from 'viem';
import { privateKeyToAccount } from 'viem/accounts';
import { base, bsc, mainnet, arbitrum, polygon } from 'viem/chains';
import { CHAIN_SUPPORT,  WALLET_SUPPORT } from '../../utils';

createConfig({
  integrator: process.env.LIFI_INTEGRATOR!,
  apiKey: process.env.LIFI_API_KEY!,
  rpcUrls: Object.values(CHAIN_SUPPORT).reduce((acc: any, x) => {
    acc[x.lifi] = x.rpcUrls;
    return acc;
  }, {}),
});

export async function resolveTokenMint(
  chain: number,
  tokenTicker?: string,
  tokenAddress?: string,
): Promise<Token> {
  try {
    tokenTicker = tokenTicker?.toUpperCase();
    if (tokenTicker == 'SOL') {
      return await getToken(chain, 'SOL');
    }
    if (tokenAddress) {
      return await getToken(chain, tokenAddress);
    }
    if (tokenTicker) {
      return await getToken(chain, tokenTicker);
    }
    throw new Error(`Invalid token: Token not Found ${tokenTicker} or ${tokenAddress}`);
  } catch (error: any) {
    throw new Error(`Error while fetching token: ${error.message}`);
  }
}

export function initializeLifiConfig(privateKey: string, userId: string, walletType: string): void {
  let providers = [];
  if (walletType == WALLET_SUPPORT.EVM) {
    const account = privateKeyToAccount(privateKey as Hex);
    const chains = [mainnet, bsc, base, arbitrum, polygon];
    const client = createWalletClient({
      account,
      chain: mainnet,
      transport: http(CHAIN_SUPPORT['ETHEREUM'].rpcUrls[0], {
        batch: true,
      }),
    });
    providers = [
      EVM({
        getWalletClient: async () => client,
        switchChain: async (chainId) => {
          return createWalletClient({
            account,
            chain: chains.find((chain) => chain.id === chainId) as Chain,
            transport: http(
              Object.values(CHAIN_SUPPORT).find((x) => x.lifi === chainId)?.rpcUrls[0],
              {
                batch: true,
              },
            ),
          });
        },
      }),
    ];
  } else if (walletType == WALLET_SUPPORT.SVM) {
    const walletAdapter = new KeypairWalletAdapter(privateKey);
    providers = [
      Solana({
        getWalletAdapter: async () => walletAdapter,
      }),
    ];
  } else {
    throw new Error(`WalletType : ${walletType} not supported`);
  }
  config.set({
    integrator: process.env.LIFI_INTEGRATOR!,
    apiKey: process.env.LIFI_API_KEY!,
    userId: userId,
    providers: providers,
  });
}

export function toBigIntString(value: string, decimals: number): string {
  const [whole, fraction = ''] = value.split('.');

  const multiplier = BigInt('1' + '0'.repeat(decimals));
  const wholePart = BigInt(whole) * multiplier;

  const paddedFraction = (fraction + '0'.repeat(decimals)).slice(0, decimals);
  const fracPart = BigInt(paddedFraction);

  return (wholePart + fracPart).toString();
}
