import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

export interface ExecuteExchangeRequest {
  fromChain: 'SOLANA' | 'POLYGON' | 'ETHEREUM' | 'BSC' | 'ARBITRUM' | 'BASE';
  toChain: 'SOLANA' | 'POLYGON' | 'ETHEREUM' | 'BSC' | 'ARBITRUM' | 'BASE';
  buyTokenTicker?: string;
  buyTokenAddress?: string;
  amount: string;
  sellTokenTicker: string;
  sellTokenAddress: string;
  walletType: 'EVM' | 'SVM';
}

export interface ExecuteExchangeResponse {
  transactionIds?: string[];
  sellToken?: string;
  buyToken?: string;
  amount?: string;
  fromChain?: string;
  toChain?: string;
  sellTokenLogo?: string;
  buyTokenLogo?: string;
  status?: string;
}

@Injectable({ providedIn: 'root' })
export class ExchangeService {
  private _http = inject(HttpClient);

  execute(body: ExecuteExchangeRequest): Observable<ExecuteExchangeResponse> {
    return this._http.post<ExecuteExchangeResponse>(
      `${environment.baseUrl}/web3/exchange/execute/`,
      body,
    );
  }
}


