import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

export interface TokenSearchResponse {
  chainId: number;
  address: string;
  symbol: string;
  name: string;
  decimals: number;
  priceUSD: string;
  logoURI: string;
}

export interface TokenInfoResponse {
  address: string;
  chainId: number;
  symbol: string;
  decimals: number;
  name: string;
  logoURI: string;
  priceUSD: string;
  marketCapUSD: number;
  volumeUSD24H: number;
}

export interface QuoteRequest {
  fromChain: string;
  toChain: string;
  buyTokenTicker?: string;
  buyTokenAddress?: string;
  amount: string;
  sellTokenTicker: string;
  sellTokenAddress: string;
  walletType: 'EVM' | 'SVM';
}

export interface QuoteResponse {
  action: {
    fromToken: {
      address: string;
      chainId: number;
      symbol: string;
      decimals: number;
      name: string;
      coinKey: string;
      logoURI: string;
      priceUSD: string;
    };
    fromAmount: string;
    toToken: {
      address: string;
      chainId: number;
      symbol: string;
      decimals: number;
      name: string;
      logoURI: string;
      priceUSD: string;
    };
    fromChainId: number;
    toChainId: number;
    slippage: number;
    fromAddress: string;
    toAddress: string;
    destinationGasConsumption: string;
    destinationCallData: string;
  };
  estimate: {
    tool: string;
    approvalAddress: string;
    toAmountMin: string;
    toAmount: string;
    fromAmount: string;
    feeCosts: Array<{
      name: string;
      description: string;
      token: {
        address: string;
        chainId: number;
        symbol: string;
        decimals: number;
        name: string;
        coinKey: string;
        logoURI: string;
        priceUSD: string;
      };
      amount: string;
      amountUSD: string;
      percentage: string;
      included: boolean;
      feeSplit: {
        integratorFee: string;
        lifiFee: string;
      };
    }>;
    gasCosts: Array<{
      token: {
        address: string;
        chainId: number;
        symbol: string;
        decimals: number;
        name: string;
        coinKey: string;
        logoURI: string;
        priceUSD: string;
      };
      amount: string;
      amountUSD: string;
      estimate: string;
      limit: string;
      price: string;
      type: string;
    }>;
    executionDuration: number;
    fromAmountUSD: string;
    toAmountUSD: string;
  };
}

export interface ExchangeRequest {
  fromChain: string;
  toChain: string;
  buyTokenTicker?: string;
  buyTokenAddress?: string;
  amount: string;
  sellTokenTicker: string;
  sellTokenAddress: string;
  walletType: 'EVM' | 'SVM';
}

export interface ExchangeResponse {
  transactionIds: string[];
  sellToken: string;
  buyToken: string;
  amount: string;
  fromChain: string;
  toChain: string;
  sellTokenLogo: string;
  buyTokenLogo: string;
}

@Injectable({
  providedIn: 'root',
})
export class LifiService {
  private _http = inject(HttpClient);

  searchTokens(chain: string, query?: string, limit: number = 1000, offset: number = 0, sortBy?: 'volume' | 'marketCap' | 'name'): Observable<TokenSearchResponse[]> {
    let params = new HttpParams()
      .set('limit', limit.toString())
      .set('offset', offset.toString())
      .set('chain', chain);

    // Use 'search' parameter instead of 'q' to match LiFi API
    if (query && query.trim()) {
      params = params.set('search', query.trim());
    }

    // Add sorting parameter if provided - map to LiFi API format
    if (sortBy) {
      const sortMapping = {
        'volume': 'volumeUSD24H',
        'marketCap': 'marketCapUSD',
        'name': 'name'
      };
      params = params.set('sort', sortMapping[sortBy] || 'volumeUSD24H');
    } else {
      // Default to volume sorting like the widget
      params = params.set('sort', 'volumeUSD24H');
    }

    return this._http.get<TokenSearchResponse[]>(`${environment.baseUrl}/web3/token/lifi/search/`, { params });
  }

  // New method using LiFi API approach directly
  searchTokensLiFi(query?: string, limit: number = 100, sortBy?: 'volume' | 'marketCap' | 'name', chainId?: number): Observable<any> {
    // Determine chain type based on chainId
    const chainType = chainId ? this.getWalletType(chainId) : 'EVM';
    
    let params = new HttpParams()
      .set('limit', limit.toString())
      .set('chainTypes', chainType) // Use specific chain type based on selected chain
      .set('extended', 'true');

    // Add specific chain ID if provided (convert to LiFi chain ID)
    if (chainId) {
      const lifiChainId = this.getLifiChainId(chainId);
      params = params.set('chainId', lifiChainId.toString());
    }

    // Add search parameter if provided
    if (query && query.trim()) {
      params = params.set('search', query.trim());
    }

    // Add sorting parameter - map to LiFi API format
    if (sortBy) {
      const sortMapping = {
        'volume': 'volumeUSD24H',
        'marketCap': 'marketCapUSD',
        'name': 'name'
      };
      params = params.set('orderBy', sortMapping[sortBy] || 'volumeUSD24H');
    } else {
      // Default to volume sorting like the widget
      params = params.set('orderBy', 'volumeUSD24H');
    }

    // Try LiFi API directly first
    return this._http.get<any>(`https://li.quest/v1/tokens`, { params });
  }

  getTokenInfo(chain: string, tokenAddress: string): Observable<TokenInfoResponse> {
    const params = new HttpParams()
      .set('chain', chain)
      .set('tokenAddress', tokenAddress);

    return this._http.get<TokenInfoResponse>(`${environment.baseUrl}/web3/token/lifi/info/`, { params });
  }

  getQuote(request: QuoteRequest): Observable<QuoteResponse> {
    // Backend route is '/get-quote/'
    return this._http.post<QuoteResponse>(`${environment.baseUrl}/web3/exchange/get-quote/`, request);
  }

  executeExchange(request: ExchangeRequest): Observable<ExchangeResponse> {
    return this._http.post<ExchangeResponse>(`${environment.baseUrl}/web3/exchange/execute/`, request);
  }

  getWalletTokenBalance(chain: string, tokenAddress: string): Observable<any> {
    const params = new HttpParams()
      .set('chain', chain)
      .set('tokenAddress', tokenAddress);

    return this._http.get<any>(`${environment.baseUrl}/web3/token/balance/`, { params });
  }

  // Helper method to convert chain ID to chain name
  getChainName(chainId: number): string {
    const chainMap: { [key: number]: string } = {
      1: 'ETHEREUM',
      // Use backend chain id for Solana when talking to our APIs
      1151111081: 'SOLANA',
      137: 'POLYGON',
      56: 'BSC',
      42161: 'ARBITRUM',
      8453: 'BASE',
      1337: 'HYPERLIQUID'
    };
    return chainMap[chainId] || 'ETHEREUM';
  }

  // Helper method to determine wallet type based on chain
  getWalletType(chainId: number): 'EVM' | 'SVM' {
    return chainId === 1151111081 ? 'SVM' : 'EVM'; // use backend chain ID
  }

  // Helper method to map backend chain ID to LiFi chain ID
  getLifiChainId(backendChainId: number): number {
    const lifiMapping: { [key: number]: number } = {
      1: 1, // Ethereum
      1151111081: 1151111081099710, // Solana
      137: 137, // Polygon
      56: 56, // BSC
      42161: 42161, // Arbitrum
      8453: 8453, // Base
      1337: 1337 // Hyperliquid
    };
    return lifiMapping[backendChainId] || backendChainId;
  }

  // Method for getting transaction status (used by existing swap-tx component)
  getTransactionStatus(txId: string): Observable<any> {
    return this._http.get<any>(`${environment.baseUrl}/web3/transaction/status/${txId}`);
  }
}