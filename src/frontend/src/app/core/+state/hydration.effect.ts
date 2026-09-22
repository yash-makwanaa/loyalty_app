import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType, OnInitEffects } from '@ngrx/effects';
import { Action, Store } from '@ngrx/store';
import { distinctUntilChanged, mergeMap, switchMap, tap } from 'rxjs/operators';
import * as HydrationActions from './hydration.actions';
import { AppState } from 'src/app/shared/+state/states/app.state';
import { StorageService } from '../services/storage.service';

@Injectable()
export class HydrationEffects implements OnInitEffects {
  private action$ = inject(Actions);
  private store = inject(Store<AppState>);
  private _storageService = inject(StorageService);
  constructor() { }
  hydrate$ = createEffect(() =>
    this.action$.pipe(
      ofType(HydrationActions.hydrate),
      mergeMap(async () => {
        const state = await this._storageService.getItem('state');
        if (state) {
          return HydrationActions.hydrateSuccess({ state });
        }
        return HydrationActions.hydrateFailure();
      }),
    ),
  );

  ngrxOnInitEffects(): Action {
    return HydrationActions.hydrate();
  }

  serialize$ = createEffect(
    () =>
      this.action$.pipe(
        ofType(HydrationActions.hydrateSuccess, HydrationActions.hydrateFailure),
        switchMap(() => this.store),
        distinctUntilChanged(),
        tap(async (state) => {
          const oldState = await this._storageService.getItem('state') as AppState | undefined;
          const mergedState = { ...oldState, ...state };
          await this._storageService.setItem('state', mergedState);
        }),
      ),
    { dispatch: false },
  );
}
