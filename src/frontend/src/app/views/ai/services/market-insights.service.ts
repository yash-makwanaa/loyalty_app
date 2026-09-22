import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

export interface MarketInsightRequest {
  title: string;
  description: string;
  volume?: string;
  liquidity?: string;
  currentChance?: string;
  startDate?: string; // YYYY-MM-DD
  endDate?: string;   // YYYY-MM-DD
}

export interface MarketInsightData {
  id: string;
  created_at: string;
  podcast: string;
  status: string;
  summary: string;
  audio_url: string;
  title: string;
}

@Injectable({ providedIn: 'root' })
export class MarketInsightsService {
  private _http = inject(HttpClient);

  createInsight(body: MarketInsightRequest): Observable<any> {
    return this._http.post(`${environment.baseUrl}/insight-hub/market-insights/`, body);
  }

  getInsights(): Observable<any> {
    return this._http.get(`${environment.baseUrl}/insight-hub/market-insights/?format=json`);
  }

  deleteInsight(id: string): Observable<any> {
    return this._http.delete(`${environment.baseUrl}/insight-hub/market-insights/${id}`);
  }
}


