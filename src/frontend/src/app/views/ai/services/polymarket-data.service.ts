import { HttpClient, HttpBackend } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

export interface PolymarketPosition {
  proxyWallet: string;
  asset: string;
  condition_id: string;
  size: number;
  avg_price: number;
  initial_value: number;
  current_value: number;
  cash_pnl: number;
  percent_pnl: number;
  total_bought: number;
  realized_pnl: number;
  percent_realized_pnl: number;
  cur_price: number;
  redeemable: boolean;
  mergeable: boolean;
  title: string;
  slug: string;
  icon: string;
  event_slug: string;
  outcome: string;
  outcome_index: number;
  opposite_outcome: string;
  opposite_asset: string;
  end_date: string;
  negative_risk: boolean;
}

export interface PolymarketOrder {
  id: string;
  status: string;
  owner: string;
  maker_address: string;
  market: string;
  asset_id: string;
  side: string;
  original_size: string;
  size_matched: string;
  price: string;
  associate_trades: string[];
  outcome: string;
  created_at: number;
  expiration: string;
  order_type: string;
}

@Injectable({ providedIn: 'root' })
export class PolymarketDataService {
  private _http = inject(HttpClient);
  getPosition(limit: number, offset: number): Observable<PolymarketPosition[]> {
    return this._http.get<PolymarketPosition[]>(
      `${environment.baseUrl}/polymarket/holding/?limit=${limit}&offset=${offset}&positionType=current&isReedemable=false`,
    );
  }

  getHistory(limit: number, offset: number): Observable<PolymarketPosition[]> {
    return this._http.get<PolymarketPosition[]>(
      `${environment.baseUrl}/polymarket/holding/?limit=${limit}&offset=${offset}&positionType=closed`,
    );
  }

  getRedeemableCurrent(limit: number, offset: number): Observable<PolymarketPosition[]> {
    return this._http.get<PolymarketPosition[]>(
      `${environment.baseUrl}/polymarket/holding/?limit=${limit}&offset=${offset}&positionType=current&isReedemable=true`,
    );
  }

  getOpenOrder(): Observable<PolymarketOrder[]> {
    return this._http.get<PolymarketOrder[]>(
      `${environment.baseUrl}/polymarket/order/?status=open`,
    );
  }

  cancelOrder(orderId: string) {
    return this._http.delete(`${environment.baseUrl}/polymarket/order/${orderId}`);
  }

  tradeOrder(tokenId: string, isBuy: boolean, size: number, price: number) {
    return this._http.post(`${environment.baseUrl}/polymarket/order/?orderType= limit`, {
      tokenId,
      isBuy,
      size,
      price,
    });
  }

  tradeMarket(tokenId: string, isBuy: boolean, amount: number) {
    return this._http.post(`${environment.baseUrl}/polymarket/order/?orderType=market`, {
      tokenId,
      isBuy,
      amount,
    });
  }

  tokenClaim(conditionId: string, outcomeIndex: number) {
    return this._http.post(`${environment.baseUrl}/polymarket/token/claim`, {
      conditionId,
      outcomeIndex,
    });
  }
}
