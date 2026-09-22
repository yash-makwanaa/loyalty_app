import { inject, Injectable } from '@angular/core';
import { createEffect, ofType } from '@ngrx/effects';
import { ActionsSubject } from '@ngrx/store';
import { catchError, map, of, switchMap } from 'rxjs';
import { AuthService } from 'src/app/core/services/auth.service';
import { InsightsService } from '../services/insights.service';
import { getInsights, getInsightsFailed, getInsightsSuccess } from './insights.actions';

@Injectable()
export class InsightsEffects {
  private _actions$ = inject(ActionsSubject);
  private _authService = inject(AuthService);
  private _insightsService = inject(InsightsService);

  constructor() {}

  getInsights$ = createEffect(() =>
    this._actions$.pipe(
      ofType(getInsights),
      switchMap((d) => {
        return this._insightsService.getInsights(d.platform).pipe(
          map((res) =>
            getInsightsSuccess({
              platform: d.platform,
              insights: res,
            }),
          ),
          catchError((err) => {
            this._authService.showError(err);
            return of(getInsightsFailed(err));
          }),
        );
      }),
    ),
  );
}
