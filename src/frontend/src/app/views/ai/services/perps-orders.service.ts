import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

export interface Orders {
  order_id: number;
  coin: string;
  side: string;
  size: number;
  limit_price: number;
  timestamp: number;
  order_type?: string;
  trigger_condition?: string;
  trigger_price?: number;
  status?: string;
}
[];

export interface OrderDetails {
  order_id: number;
  coin: string;
  side: string;
  price: string;
  size: string;
  original_size: string;
  type: string;
  reduce_only: boolean;
  status: string;
  timestamp: number;
}
[];

export interface BuySellOrders {
  order_id: number;
  status: string;
  size: string;
  avg_filled_price: string;
}

export interface Spot {
  coin: string;
  total: number;
  hold: number;
  entry_notional: number;
}

export interface Perps {
  positions: Positions[];
  marginSummary: {
    accountValue: string;
    totalMarginUsed: string;
    totalNtlPos: string;
    totalRawUsd: string;
  };
}

export interface Positions {
  coin: string;
  side: 'Long' | 'Short';
  size: number;
  entry_price: number;
  position_value: number;
  leverage: string;
  liquidation_price: number;
  margin_used: number;
  unrealized_pnl: number;
  return_on_equity: number;
  cumulative_funding: number;
}
[];

export interface PerpsPosition {
  spots: Spot[];
  perps: Perps;
}

@Injectable({
  providedIn: 'root',
})
export class PerpsOrdersService {
  private _http = inject(HttpClient);

  fetchOrders(): Observable<Orders[]> {
    const url = `${environment.baseUrl}/perps/order`;
    return this._http.get<Orders[]>(url);
  }

  fetchOrderHistory(): Observable<Orders[]> {
    const url = `${environment.baseUrl}/perps/order/history/`;
    return this._http.get<Orders[]>(url);
  }

  fetchOrderDetails(order_id: number): Observable<OrderDetails[]> {
    const url = `${environment.baseUrl}//perps/order/${order_id}`;
    return this._http.get<OrderDetails[]>(url);
  }

  fetchPositions(): Observable<PerpsPosition> {
    const url = `${environment.baseUrl}/perps/position`;
    return this._http.get<PerpsPosition>(url);
  }

  cancelOrder(buy_token: string, order_id: number) {
    const url = `${environment.baseUrl}/perps/order/${order_id}/`;
    const req_body = { buy_token };

    return this._http.post(url, req_body);
  }

  buySellPerps(
    is_buy: boolean,
    size: number,
    limit_price: number,
    buy_token: string,
    leverage: number,
  ): Observable<BuySellOrders> {
    const url = `${environment.baseUrl}/perps/`;
    const req_body = {
      is_buy,
      size,
      limit_price,
      buy_token,
      leverage,
    };
    return this._http.post<BuySellOrders>(url, req_body);
  }

  buySpots(
    is_buy: boolean,
    size: string,
    limit_price: string,
    buy_token: string,
  ): Observable<BuySellOrders> {
    const url = `${environment.baseUrl}/perps/spot`;
    const req_body = {
      is_buy,
      size,
      limit_price,
      buy_token,
    };
    return this._http.post<BuySellOrders>(url, req_body);
  }

  closePosition(token: string) {
    const url = `${environment.baseUrl}/perps/close/`;
    const req_body = { token };
    return this._http.post(url, req_body);
  }
}
