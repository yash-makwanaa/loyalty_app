import { HttpBackend, HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { HttpParams } from '@angular/common/http';
export interface ApiResponse {
  data: PolymarketEvent[];
  pagination: any;
}

export interface PolymarketEvent {
  id: string;
  ticker: string;
  slug: string;
  title: string;
  description: string;
  startDate: string;
  creationDate: string;
  endDate: string;
  image: string | null;
  icon: string | null;
  active: boolean;
  closed: boolean;
  archived: boolean;
  new: boolean;
  featured: boolean;
  restricted: boolean;
  volume: number;
  createdAt: string;
  updatedAt: string;
  competitive: number;
  volume24hr: number;
  volume1wk: number;
  volume1mo: number;
  volume1yr: number;
  markets: PolymarketMarket[];
}

export interface PolymarketMarket {
  id: string;
  liquidity: number;
  question: string;
  conditionId: string;
  slug: string;
  endDate: string;
  startDate: string;
  image: string | null;
  icon: string | null;
  description: string;
  outcomes: string[] | string;
  outcomePrices: string[] | string;
  volume: number | string;
  active: boolean;
  closed: boolean;
  createdAt: string;
  updatedAt: string;
  new: boolean;
  featured: boolean;
  archived: boolean;
  restricted: boolean;
  volume1mo: number;
  clobTokenIds?: string[] | string;
}
@Injectable({ providedIn: 'root' })
export class PolymarketService {
  private _http: HttpClient;
  constructor(private httpBackend: HttpBackend) {
    this._http = new HttpClient(httpBackend);
  }

  getEvents(limit = 10, offset = 0): Observable<ApiResponse> {
    return this._http.get<ApiResponse>(
      `${environment.polyMarketUrl}/events/pagination?limit=${limit}&offset=${offset}&active=true&archived=false&closed=false&order=volume&ascending=false`,
    );
  }

  getEventById(eventId: string): Observable<PolymarketEvent> {
    return this._http.get<PolymarketEvent>(`${environment.polyMarketUrl}/events/${eventId}`);
  }

  getMarketById(marketId: string): Observable<PolymarketMarket> {
    return this._http.get<PolymarketMarket>(`${environment.polyMarketUrl}/markets/${marketId}`);
  }

  getMarkets(conditionIds: string[]) {
    let params = new HttpParams();
    conditionIds.forEach((id) => {
      params = params.append('condition_ids', id);
    });

    return this._http.get<PolymarketMarket[]>(`${environment.polyMarketUrl}/markets`, { params });
  }
}
