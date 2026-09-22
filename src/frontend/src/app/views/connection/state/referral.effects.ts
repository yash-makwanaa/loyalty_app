import { Injectable, inject } from '@angular/core';
import { createEffect, ofType } from '@ngrx/effects';
import { ActionsSubject } from '@ngrx/store';
import { of } from 'rxjs';
import { catchError, map, switchMap } from 'rxjs/operators';
import { AuthService } from 'src/app/core/services/auth.service';
import { ReferralService } from 'src/app/core/services/referral.service';
import { getReferralData, getReferralDataFailed, getReferralDataSuccess } from './referral.actions';

@Injectable()
export class ReferralEffects {
  private _actions$ = inject(ActionsSubject);
  private _authService = inject(AuthService);
  private _referralService = inject(ReferralService);

  constructor() {}

  getReferralData$ = createEffect(() =>
    this._actions$.pipe(
      ofType(getReferralData),
      switchMap((d) => {
        return this._referralService.getReferralData().pipe(
          map((res) => getReferralDataSuccess({ referral: res })),
          catchError((err) => {
            this._authService.showError(err);
            return of(getReferralDataFailed(err));
          }),
        );
      }),
    ),
  );
}
