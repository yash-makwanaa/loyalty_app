import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, filter, Observable, tap } from 'rxjs';
import { environment } from 'src/environments/environment';

export interface ChainConfig {
  id: number;
  displayName: string;
  explorer: string;
  lifi: string;
  birdeye?: string;
  icon: string;
}

export type ChainMap = Record<string, ChainConfig>;

@Injectable({
  providedIn: 'root',
})
export class ChainRegistryService {
  private chainMapSubject = new BehaviorSubject<ChainMap | null>(null);
  readonly chainMap$ = this.chainMapSubject.asObservable();

  constructor(private _http: HttpClient) {}

  loadChainMap(): Observable<ChainMap> {
    if (this.chainMapSubject.value) {
      return this.chainMap$.pipe(filter((map): map is ChainMap => map !== null));
    }

    return this._http
      .get<ChainMap>(`${environment.baseUrl}/web3/chains/`)
      .pipe(tap((map) => this.chainMapSubject.next(map)));
  }

  getChainMap(): ChainMap | null {
    return this.chainMapSubject.value;
  }
}
