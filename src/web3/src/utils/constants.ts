import { clusterApiUrl } from '@solana/web3.js';
import { WEB3AUTH_NETWORK } from '@web3auth/base';

const SERVICE_NAMESPACE = 'web3';

const EVM_CHAIN_CONFIG = {
  logo: 'https://images.toruswallet.io/eth.svg',
  chainNamespace: 'eip155',
  chainId: '0x1',
  rpcTarget:
    'https://api.web3auth.io/infura-service/v1/1/BPVUeUuDyDam5NnUHZ8Z7WIrYmKuYY8ToeAqmxJzY3HX9ltPrmLHpmXkwtD6sVaHLpnOuBltn_SL1I3S4BEGy2E',
  displayName: 'Ethereum Mainnet',
  blockExplorerUrl: 'https://etherscan.io/',
  ticker: 'ETH',
  tickerName: 'Ethereum',
  decimals: 18,
};
const DEVNET_SOLANA_URL = clusterApiUrl('devnet');

const MAINNET_SOLANA_URL = clusterApiUrl('mainnet-beta');

const RPC_URL = process.env.SOLANA_SERVER === 'mainnet' ? MAINNET_SOLANA_URL : DEVNET_SOLANA_URL;

const WEB3_AUTH_NETWORK =
  process.env.SOLANA_SERVER === 'mainnet' ? WEB3AUTH_NETWORK.SAPPHIRE_MAINNET : WEB3AUTH_NETWORK.SAPPHIRE_DEVNET;

const OHLCV_TYPES = ['1m', '3m', '5m', '15m', '30m', '1H', '2H', '4H', '6H', '8H', '12H', '1D', '3D', '1W', '1M'];

const CG_BASE_URL = 'https://api.coingecko.com';
enum ALERT_TYPES {
  DROP = 'drop',
  RISE = 'rise',
}
const SOL_TOKEN_ADDRESS = 'So11111111111111111111111111111111111111112';

enum WALLET_SUPPORT {
  EVM = 'EVM',
  SVM = 'SVM',
}
enum JOB_TYPES {
  BEGIN_TOKEN_EXTRACTION = 'BEGIN_TOKEN_EXTRACTION',
}
const CHAIN_SUPPORT: Record<
  string,
  {
    id: number;
    displayName: string;
    explorer: string;
    lifi: number;
    birdeye?: string;
    icon: string;
    rpcUrls: string[];
    zapper: boolean;
    chainType: 'EVM' | 'SVM';
  }
> = {
  SOLANA: {
    id: 1151111081,
    displayName: 'Solana',
    explorer: 'https://solscan.io/tx/',
    lifi: 1151111081099710,
    birdeye: 'solana',
    zapper: true,
    icon: 'assets/images/icons/solana-icon.svg',
    chainType: 'SVM',
    rpcUrls: [`https://mainnet.helius-rpc.com/?api-key=${process.env.HELIUS_API_KEY}`],
  },
  ARBITRUM: {
    id: 42161,
    displayName: 'Arbitrum',
    explorer: 'https://arbiscan.io/tx/',
    lifi: 42161,
    birdeye: 'arbitrum',
    zapper: true,
    chainType: 'EVM',
    icon: 'assets/images/icons/arbitrum-icon.svg',
    rpcUrls: [`https://arb-mainnet.g.alchemy.com/v2/${process.env.ALCHEMY_API_KEY}`],
  },
  BASE: {
    id: 8453,
    explorer: 'https://basescan.org/tx/',
    displayName: 'Base',
    lifi: 8453,
    birdeye: 'base',
    zapper: true,
    chainType: 'EVM',
    icon: 'assets/images/icons/base-icon.svg',
    rpcUrls: [`https://base-mainnet.g.alchemy.com/v2/${process.env.ALCHEMY_API_KEY}`],
  },
  BSC: {
    id: 56,
    explorer: 'https://bscscan.com/tx/',
    displayName: 'BSC Chain',
    lifi: 56,
    birdeye: 'bsc',
    zapper: true,
    chainType: 'EVM',
    icon: 'assets/images/icons/bnb-icon.svg',
    rpcUrls: [`https://bnb-mainnet.g.alchemy.com/v2/${process.env.ALCHEMY_API_KEY}`],
  },
  POLYGON: {
    id: 137,
    explorer: 'https://polygonscan.com/tx/',
    displayName: 'Polygon',
    lifi: 137,
    birdeye: 'polygon',
    zapper: true,
    chainType: 'EVM',
    icon: 'assets/images/icons/polygon-icon.svg',
    rpcUrls: [`https://polygon-mainnet.g.alchemy.com/v2/${process.env.ALCHEMY_API_KEY}`],
  },
  ETHEREUM: {
    id: 1,
    explorer: 'https://etherscan.io/tx/',
    displayName: 'Ethereum',
    lifi: 1,
    birdeye: 'ethereum',
    zapper: true,
    chainType: 'EVM',
    icon: 'assets/images/icons/ethereum-icon.svg',
    rpcUrls: [`https://eth-mainnet.g.alchemy.com/v2/${process.env.ALCHEMY_API_KEY}`],
  },
  HYPERLIQUID: {
    id: 1337,
    explorer: 'https://app.hyperliquid.xyz/explorer/',
    displayName: 'Hyperliquid',
    lifi: 1337,
    zapper: false,
    chainType: 'EVM',
    icon: 'assets/images/icons/hyperliquid-icon.svg',
    rpcUrls: [`https://hyperliquid-mainnet.g.alchemy.com/v/${process.env.ALCHEMY_API_KEY}`],
  },
};
export {
  JOB_TYPES,
  CHAIN_SUPPORT,
  WALLET_SUPPORT,
  SERVICE_NAMESPACE,
  EVM_CHAIN_CONFIG,
  RPC_URL,
  WEB3_AUTH_NETWORK,
  OHLCV_TYPES,
  CG_BASE_URL,
  ALERT_TYPES,
  SOL_TOKEN_ADDRESS,
};
