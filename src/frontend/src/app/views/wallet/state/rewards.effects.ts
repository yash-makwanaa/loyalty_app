import { inject, Injectable } from '@angular/core';
import { createEffect, ofType } from '@ngrx/effects';
import { ActionsSubject } from '@ngrx/store';
import { catchError, map, of, switchMap } from 'rxjs';
import { AuthService } from 'src/app/core/services/auth.service';
import { RewardService } from '../services/reward.service';
import {
  claimVoucher,
  claimVoucherFailed,
  claimVoucherSuccess,
  getBrands,
  getBrandsFailed,
  getBrandsSuccess,
  getVoucherDetails,
  getVoucherDetailsFailed,
  getVoucherDetailsSuccess,
  getVouchers,
  getVouchersFailed,
  getVouchersSuccess,
} from './rewards.action';

@Injectable()
export class RewardsEffects {
  private _actions$ = inject(ActionsSubject);
  private _authService = inject(AuthService);
  private _rewardService = inject(RewardService);

  constructor() {}

  getBrands$ = createEffect(() =>
    this._actions$.pipe(
      ofType(getBrands),
      switchMap((d) => {
        return this._rewardService.getBrands().pipe(
          map((res) =>
            getBrandsSuccess({
              brands: res.brands,
              claimedVoucherCount: res.claimed_voucher_count,
            }),
          ),
          catchError((err) => {
            this._authService.showError(err);
            return of(getBrandsFailed(err));
          }),
        );
      }),
    ),
  );

  getVouchers$ = createEffect(() =>
    this._actions$.pipe(
      ofType(getVouchers),
      switchMap((d) => {
        return this._rewardService.getVouchers(d.brand_id).pipe(
          map((res) => getVouchersSuccess({ brand_id: d.brand_id, vouchers: res })),
          catchError((err) => {
            this._authService.showError(err);
            return of(getVouchersFailed(err));
          }),
        );
      }),
    ),
  );

  claimVoucher$ = createEffect(() =>
    this._actions$.pipe(
      ofType(claimVoucher),
      switchMap((d) => {
        return this._rewardService.claimVoucher(d.voucherDto).pipe(
          map((res) => claimVoucherSuccess({ claimedVoucher: res })),
          catchError((err) => {
            this._authService.showError(err);
            return of(claimVoucherFailed(err));
          }),
        );
      }),
    ),
  );

  getVoucherDetails$ = createEffect(() =>
    this._actions$.pipe(
      ofType(getVoucherDetails),
      switchMap((d) => {
        return this._rewardService.getVoucherDetails().pipe(
          map((res) => getVoucherDetailsSuccess({ voucherDetails: res })),
          catchError((err) => {
            this._authService.showError(err);
            return of(getVoucherDetailsFailed(err));
          }),
        );
      }),
    ),
  );
}
