import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

export interface WhaleAlert {
  id: string;
  wallet_address: string;
  wallet_label: string;
  tx_hash: string;
  tx_type: string;
  chain: string;
  action: string;
  from_token: {
    address: string;
    amount: number;
    amount_usd: number;
    price_usd: number;
    name: string;
    ticker: string;
    logo: string;
    prediction_outcome?: string;
  };
  to_token: {
    address: string;
    amount: number;
    amount_usd: number;
    price_usd: number;
    name: string;
    ticker: string;
    logo: string;
    prediction_outcome?: string;
  };
  created_at: string;
}
[];

export interface TokenInfo {
  address: string;
  chain: string;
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

@Injectable({
  providedIn: 'root',
})
export class WhaleAlertsService {
  private _http = inject(HttpClient);

  getWhaleAlerts(limit: number = 10, offset: number = 0, chain?: string): Observable<WhaleAlert[]> {
    let params = `limit=${limit}&offset=${offset}`;
    if (chain && chain !== 'All chains') {
      params += `&chain=${chain}`;
    }
    return this._http.get<WhaleAlert[]>(
      `${environment.baseUrl}/insight-hub/wallet-txs?${params}`,
    );
  }

  getTokenInfo(chain: string, tokenTicker: string, tokenAddress: string): Observable<TokenInfo> {
    return this._http.get<TokenInfo>(
      `${environment.baseUrl}/web3/token/info/?chain=${chain}&tokenTicker=${tokenTicker}&tokenAddress=${tokenAddress}`,
    );
  }

  getPrediciton(limit: number = 10, offset: number = 0): Observable<WhaleAlert[]> {
    return this._http.get<WhaleAlert[]>(
      `${environment.baseUrl}/polymarket/whale-txs/?limit=${limit}&offset=${offset}`,
    );
  }
}
