import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { catchError, map, Observable } from 'rxjs';
import {
  Brand,
  BrandsApiResponse,
  ClaimedVoucher,
  Voucher,
  VoucherDetails,
  VoucherDto,
} from 'src/app/core/interfaces/reward';
import { AuthService } from 'src/app/core/services/auth.service';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root',
})
export class RewardService {
  constructor(private _http: HttpClient, private _authService: AuthService) {}

  getBrands(): Observable<BrandsApiResponse> {
    return this._http
      .get<BrandsApiResponse>(`${environment.baseUrl}/reward/vouchers/`)
      .pipe(catchError(this._authService.handleError));
  }

  getVouchers(id: string): Observable<Voucher[]> {
    return this._http
      .get<Voucher[]>(`${environment.baseUrl}/reward/vouchers/${id}/`)
      .pipe(catchError(this._authService.handleError));
  }

  claimVoucher(voucherDto: VoucherDto): Observable<ClaimedVoucher> {
    return this._http
      .post<ClaimedVoucher>(`${environment.baseUrl}/reward/withdrawls/`, voucherDto)
      .pipe(catchError(this._authService.handleError));
  }

  getVoucherDetails(): Observable<VoucherDetails> {
    return this._http
      .get<VoucherDetails>(`${environment.baseUrl}/reward/withdrawls/`)
      .pipe(catchError(this._authService.handleError));
  }
}
