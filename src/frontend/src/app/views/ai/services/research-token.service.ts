import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

export interface ResearchData {
  username: string;
  id: string;
  userId: string;
  ticker: string;
  name: string;
  address: string;
  audio_url: string;
  summary: string;
  chain: string;
  extraInfo: string;
  status: string;
  created_at: string;
  // Additional fields for better report display
  recommendation?: string;
  headline?: string;
  current_price?: string; // Changed to string to handle currency symbols
  price_change24h?: string; // Changed to string to handle percentage symbols
  entry_price?: string; // Changed to string to handle currency symbols
  target_price?: string; // Changed to string to handle currency symbols
  stop_loss?: string; // Changed to string to handle currency symbols
  thesis?: Array<{title: string; description: string; id: string}>;
  duration?: string;
  confidence?: number;
}

@Injectable({
  providedIn: 'root',
})
export class ResearchTokenService {
  private _http = inject(HttpClient);

  generateResearch(researchData: any): Observable<any> {
    return this._http.post(`${environment.baseUrl}/insight-hub/token-insights/`, researchData);
  }

  getResearch(): Observable<any> {
    return this._http.get(`${environment.baseUrl}/insight-hub/token-insights/?format=json`);
  }

  deleteResearch(id: string): Observable<any> {
    return this._http.delete(`${environment.baseUrl}/insight-hub/token-insights/${id}`);
  }
}
