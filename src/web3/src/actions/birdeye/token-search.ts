interface Token {
  address: string;
  decimals: number;
  liquidity: number;
  logo: string;
  name: string;
  symbol: string;
  network: string;
  volume24hUSD: number;
  volume24hChangePercent: number;
  fdv: number;
  marketcap: number;
  price: number;
  price24hChangePercent: number;
}

interface TokenListParams {
  token: string;
  chain: string;
}

export async function tokenSearch(params: TokenListParams): Promise<Token[]> {
  const { chain, token } = params;
  const options = {
    method: 'GET',
    headers: {
      accept: 'application/json',
      'X-API-KEY': process.env.BIRDEYE_API_KEY!,
    },
  };
  let url = `https://public-api.birdeye.so/defi/v3/search?chain=${chain}&keyword=${token}&target=token&search_mode=exact&search_by=symbol&sort_by=volume_24h_usd&sort_type=desc&offset=0&limit=20`;
  const response = await fetch(url, options);
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  const responseData = await response.json();
  return responseData.data.items[0].result.map((item: any) => ({
    address: item.address,
    decimals: item.decimals,
    liquidity: item.liquidity,
    logo: item.logo_uri,
    name: item.name,
    symbol: item.symbol,
    network: item.network,
    volume24hUSD: item.volume_24h_usd,
    volume24hChangePercent: item.volume_24h_change_percent,
    fdv: item.fdv,
    marketcap: item.market,
    price: item.price,
    price24hChangePercent: item.price_change_24h_percent,
  }));
}
