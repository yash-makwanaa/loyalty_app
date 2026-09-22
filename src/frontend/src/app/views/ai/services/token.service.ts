import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

export interface Token {
  address: string;
  decimals: number;
  liquidity: number;
  name: string;
  symbol: string;
  volume24hUSD: number;
  volume24hChangePercent: number | null;
  fdv: number;
  marketcap?: number;
  rank: number;
  price: number;
  price24hChangePercent: number;
  logo: string;
  description?: string;
  twitter?: string;
  telegram?: string;
  website?: string;
}
export interface TokenSignal {
  id: string;
  name: string;
  ticker: string;
  address: string;
  recommendation: string;
  headline: string;
  current_price: number;
  price_change24h: number;
  entry_price: number;
  target_price: number;
  stop_loss: number;
  thesis: Thesis[];
  duration: string;
  chain: string;
  confidence: number;
  created_at?: string;
  updated_at?: string;
  status?: string;
}

export interface Thesis {
  title: string;
  description: string;
  id: string;
}

@Injectable({
  providedIn: 'root',
})
export class TokenService {
  private _http = inject(HttpClient);

  getTrendingTokens(chain: string, limit: number = 10, offset: number = 0): Observable<Token[]> {
    const url = `${environment.baseUrl}/web3/token/trending/?chain=${chain}&limit=${limit}&offset=${offset}`;
    return this._http.get<Token[]>(url);
  }

  getTopVolume(chain: string, limit: number = 10, offset: number = 0): Observable<Token[]> {
    const url = `${environment.baseUrl}/web3/token/top-volume/?chain=${chain}&limit=${limit}&offset=${offset}`;
    return this._http.get<Token[]>(url);
  }

  getTopGainer(chain: string, limit: number = 10, offset: number = 0): Observable<Token[]> {
    const url = `${environment.baseUrl}/web3/token/top-gainer/?chain=${chain}&limit=${limit}&offset=${offset}`;
    return this._http.get<Token[]>(url);
  }

  getTokenSignals(limit: number, offset: number): Observable<TokenSignal[]> {
    const url = `${environment.baseUrl}/insight-hub/token-signals/?limit=${limit}&offset=${offset}`;
    return this._http.get<TokenSignal[]>(url);
  }
}
