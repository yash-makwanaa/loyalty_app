import { Injectable, inject } from '@angular/core';
import { createEffect, ofType } from '@ngrx/effects';
import { ActionsSubject } from '@ngrx/store';
import { catchError, map, of, switchMap } from 'rxjs';
import { AuthService } from 'src/app/core/services/auth.service';
import { dummyAction } from '../../connection/state/data.actions';
import { QuestsService } from '../services/quests.service';
import {
  getCampaignDetails,
  getCampaignDetailsFailed,
  getCampaignDetailsSuccess,
  getCampaigns,
  getCampaignsFailed,
  getCampaignsSuccess,
  getQuestDetails,
  getQuestDetailsFailed,
  getQuestDetailsSuccess,
  questAction,
  questActionFailed,
} from './quests.actions';

@Injectable()
export class QuestsEffects {
  private _actions$ = inject(ActionsSubject);
  private _authService = inject(AuthService);
  private _questsService = inject(QuestsService);

  constructor() {}

  getCampaigns$ = createEffect(() =>
    this._actions$.pipe(
      ofType(getCampaigns),
      switchMap((d) => {
        return this._questsService.getCampaigns().pipe(
          map((res) => getCampaignsSuccess({ campaigns: res })),
          catchError((err) => {
            this._authService.showError(err);
            return of(getCampaignsFailed(err));
          }),
        );
      }),
    ),
  );

  getCampaignDetails$ = createEffect(() =>
    this._actions$.pipe(
      ofType(getCampaignDetails),
      switchMap((d) => {
        return this._questsService.getCampaignDetails(d.campaignId).pipe(
          map((res) => getCampaignDetailsSuccess({ campaignId: d.campaignId, campaign: res })),
          catchError((err) => {
            this._authService.showError(err);
            return of(getCampaignDetailsFailed(err));
          }),
        );
      }),
    ),
  );

  getQuestDetails$ = createEffect(() =>
    this._actions$.pipe(
      ofType(getQuestDetails),
      switchMap((d) => {
        return this._questsService.getQuestDetails(d.questId).pipe(
          map((res) =>
            getQuestDetailsSuccess({ campaignId: d.campaignId, questId: d.questId, quest: res }),
          ),
          catchError((err) => {
            this._authService.showError(err);
            return of(getQuestDetailsFailed(err));
          }),
        );
      }),
    ),
  );

  questAction$ = createEffect(() =>
    this._actions$.pipe(
      ofType(questAction),
      switchMap((d) => {
        return this._questsService.questAction(d.questActionId).pipe(
          map((res) => dummyAction()),
          catchError((err) => {
            this._authService.showError(err);
            return of(
              questActionFailed({
                campaignId: d.campaignId,
                questId: d.questId,
                questActionId: d.questActionId,
              }),
            );
          }),
        );
      }),
    ),
  );
}
