import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

export interface NewsFeedItem {
  id: string;
  title: string;
  link: string;
  keywords: string[];
}

@Injectable({
  providedIn: 'root',
})
export class NewsFeedService {
  private _http = inject(HttpClient);

  getCryptoFeed(limit: number = 10, offset: number = 0): Observable<NewsFeedItem[]> {
    const url = `${environment.baseUrl}/insight-hub/crypto-feed/?limit=${limit}&offset=${offset}`;
    return this._http.get<NewsFeedItem[]>(url);
  }
}
