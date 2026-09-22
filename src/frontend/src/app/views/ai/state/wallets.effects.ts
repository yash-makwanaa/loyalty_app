import { inject, Injectable } from '@angular/core';
import { createEffect, ofType } from '@ngrx/effects';
import { ActionsSubject } from '@ngrx/store';
import { catchError, map, of, switchMap } from 'rxjs';
import { AuthService } from 'src/app/core/services/auth.service';
import { DataService } from 'src/app/core/services/data.service';
import { getWallets, getWalletsFailed, getWalletsSuccess } from './wallets.actions';

@Injectable()
export class WalletsEffects {
  private _actions$ = inject(ActionsSubject);
  private _authService = inject(AuthService);
  private _dataService = inject(DataService);

  constructor() {}

  getWallets$ = createEffect(() =>
    this._actions$.pipe(
      ofType(getWallets),
      switchMap((d) => {
        return this._dataService.getWallets().pipe(
          map((res) => getWalletsSuccess({ wallets: res.wallets, total: res.total })),
          catchError((err) => {
            this._authService.showError(err);
            return of(getWalletsFailed(err));
          }),
        );
      }),
    ),
  );
}
