interface Token {
  address: string;
  decimals: number;
  liquidity: number;
  logo: string;
  name: string;
  symbol: string;
  volume24hUSD: number;
  volume24hChangePercent: number;
  fdv: number;
  marketcap: number;
  price: number;
  price24hChangePercent: number;
  description?: string;
  twitter?: string;
  website?: string;
  telegram?: string;
}

interface TokenListParams {
  sortBy?: string;
  sortType?: string;
  offset?: number;
  limit?: number;
  minLiquidity?: number;
  chain: string;
}

export async function getTokenList(params: TokenListParams): Promise<Token[]> {
  const {
    limit = 0,
    chain,
    offset = 50,
    sortBy = 'liquidity',
    sortType = 'desc',
    minLiquidity,
  } = params;
  const options = {
    method: 'GET',
    headers: {
      accept: 'application/json',
      'x-chain': chain,
      'X-API-KEY': process.env.BIRDEYE_API_KEY!,
    },
  };
  let url = `https://public-api.birdeye.so/defi/v3/token/list?sort_by=${sortBy}&sort_type=${sortType}&offset=${offset}&limit=${limit}`;
  if (minLiquidity) {
    url += `&min_liquidity=${minLiquidity}`;
  }
  const response = await fetch(url, options);
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  const responseData = await response.json();
  return responseData.data.items.map((item: any) => ({
    address: item.address,
    decimals: item.decimals,
    liquidity: item.liquidity,
    logo: item.logo_uri,
    name: item.name,
    symbol: item.symbol,
    volume24hUSD: item.volume_24h_usd,
    volume24hChangePercent: item.volume_24h_change_percent,
    fdv: item.fdv,
    marketcap: item.market,
    price: item.price,
    price24hChangePercent: item.price_change_24h_percent,
    description: item.extensions?.description,
    twitter: item.extensions?.twitter,
    website: item.extensions?.website,
    telegram: item.extensions?.telegram,
  }));
}
