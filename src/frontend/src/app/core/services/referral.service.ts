import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, forkJoin, map } from 'rxjs';
import { environment } from 'src/environments/environment';
import { AuthService } from './auth.service';
import { Referral } from '../interfaces/referral';

@Injectable({
  providedIn: 'root',
})
export class ReferralService {
  private _http = inject(HttpClient);
  private _authService = inject(AuthService);

  constructor() {}

  getReferralData(): Observable<Referral> {
    return forkJoin([
      this._http.get<any>(`${environment.baseUrl}/user/referral/`),
      this._http.get<any>(`${environment.baseUrl}/reward/referral-bonus/`),
    ]).pipe(
      map(([referralData, referralRewards]) => ({
        referral_link: referralData.referral_link,
        referral_used_count: referralData.referral_used_count,
        points_per_referral: referralData.points_per_referral,
        total_referral_points: referralRewards.points.value,
      })),
      catchError(this._authService.handleError),
    );
  }
}
