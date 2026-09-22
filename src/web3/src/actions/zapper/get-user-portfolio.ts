import { logger } from '@cashoco/shared';
import { UserWallet } from '../../models';
import { LLMResponse, CHAIN_SUPPORT } from '../../utils';
import axios from 'axios';

interface TokenInfo {
  address: string;
  balance: number;
  logo: string;
  chainId: string;
  name: string;
  symbol: string;
  valueUSD: number;
  priceUSD: number;
  network: {
    name: string;
    chainId: number;
  };
  account: string;
}
interface WalletBalance {
  totalUSD: number;
  tokens: TokenInfo[];
}
interface WalletBalanceParms {
  userId: string;
}

export async function getUserPortfolioAction(params: WalletBalanceParms) {
  let { userId } = params;
  try {
    logger.info(`Fetching Wallet balance for user ${userId}.`);
    const userWallets = await UserWallet.find({ userId });
    if (!userWallets || userWallets.length === 0) {
      throw new Error('no user Wallet found');
    }
    const addresses = userWallets.map((wallet) => wallet.publicAddress);
    const result = await getUserPortfolio(addresses);
    const response: LLMResponse<WalletBalance, WalletBalanceParms> = {
      success: true,
      result: result,
      args: params,
    };
    return response;
  } catch (error: any) {
    const errorMessage = error.message || String(error);
    logger.error(`Error fetching wallet balance: ${errorMessage}`);
    const response: LLMResponse<WalletBalance, WalletBalanceParms> = {
      success: false,
      error: errorMessage,
      args: params,
    };
    return response;
  }
}

export async function getUserPortfolio(addresses: string[]) {
  let offset = null;
  let hasNextPage = false;
  let portfolio: WalletBalance = {
    totalUSD: 0,
    tokens: [],
  };
  console.log('Fetching portfolio for addresses:', addresses);
  do {
    let requestData: string = JSON.stringify({
      query: `query TokenBalances($addresses: [Address!]!, $chainIds: [Int!], $limit: Int, $offset: String) {
      portfolioV2(addresses: $addresses, chainIds: $chainIds) {
        tokenBalances {
          totalBalanceUSD
          byToken(first: $limit, after: $offset) {
            edges {
              node {
                symbol
                tokenAddress
                balance
                balanceUSD
                price
                imgUrlV2
                name
                network {
                  name
                  chainId
                }
                accountBalances {
                  edges {
                    node {
                      accountAddress
                    }
                  }
                }
              }
            }
            pageInfo {
              hasNextPage
              endCursor
            }
          }
        }
      }
    }`,
      variables: {
        addresses: addresses,
        chainIds: Object.values(CHAIN_SUPPORT)
          .filter((x) => x.zapper)
          .map((x) => x.id),
        limit: 100,
        offset: offset,
      },
    });
    console.log('Zapper request data:', requestData);

    let config = {
      method: 'post',
      maxBodyLength: Infinity,
      url: 'https://public.zapper.xyz/graphql',
      headers: {
        'Content-Type': 'application/json',
        'x-zapper-api-key': process.env.ZAPPER_API_KEY!,
      },
      data: requestData,
    };

    const response = await axios.request(config);
    const json = response.data;

    if (json.errors) {
      throw new Error('Zapper GraphQL error: ' + json.errors[0].message);
    }

    hasNextPage = json.data.portfolioV2.tokenBalances.byToken.pageInfo.hasNextPage;
    offset = json.data.portfolioV2.tokenBalances.byToken.pageInfo.endCursor;
    const data = json.data.portfolioV2.tokenBalances.byToken.edges;

    const formattedToken: TokenInfo[] = data.map(({ node }: any) => {
      return {
        name: node.name,
        symbol: node.symbol,
        address: node.tokenAddress,
        balance: node.balance,
        valueUSD: node.balanceUSD,
        priceUSD: node.price,
        logo: node.imgUrlV2,
        network: node.network,
        account: node.accountBalances.edges[0]?.node.accountAddress || '',
      };
    });
    portfolio.totalUSD = json.data.portfolioV2.tokenBalances.totalBalanceUSD;
    portfolio.tokens.push(...formattedToken);
  } while (hasNextPage);
  return portfolio;
}
