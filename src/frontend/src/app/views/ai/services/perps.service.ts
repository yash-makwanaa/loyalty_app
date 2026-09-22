import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

export interface PerpsData {
  name: string;
  ticker: string;
  price: number;
  volume_24h: string;
  change_24h: string;
  is_canonical?: boolean;
  leverage?: string;
  open_interest?: number;
  funding_rate?: number;
}

export interface PerpsChartData {
  t: number;
  T: number;
  s: string;
  i: string;
  o: number;
  c: number;
  h: number;
  l: number;
  v: number;
  n: number;
}

@Injectable({
  providedIn: 'root',
})
export class PerpsService {
  private _http = inject(HttpClient);

  constructor() {}

  fetchSpotMarkets(offset: number, limit: number): Observable<PerpsData[]> {
    const url = `${environment.baseUrl}/perps/spot?offset=${offset}&limit=${limit}`;
    return this._http.get<PerpsData[]>(url);
  }

  fetchPerpMarkets(offset: number, limit: number): Observable<PerpsData[]> {
    const url = `${environment.baseUrl}/perps/?offset=${offset}&limit=${limit}`;
    return this._http.get<PerpsData[]>(url);
  }

  fetchPerpsChart(name: string, interval: string): Observable<PerpsChartData[]> {
    const url = `${environment.baseUrl}/perps/chart/`;
    return this._http.post<PerpsChartData[]>(url, { name, interval });
  }
}
