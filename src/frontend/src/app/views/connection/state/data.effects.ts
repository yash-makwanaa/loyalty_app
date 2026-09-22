import { Injectable, inject } from '@angular/core';
import { createEffect, ofType } from '@ngrx/effects';
import { ActionsSubject } from '@ngrx/store';
import { catchError, map, of, switchMap } from 'rxjs';
import { AuthService } from 'src/app/core/services/auth.service';
import { DataService } from 'src/app/core/services/data.service';
import {
  claimReward,
  claimRewardFailed,
  claimRewardSuccess,
  deactivateAccount,
  deactivateAccountFailed,
  deactivateAccountSuccess,
  deleteTask,
  deleteTaskFailure,
  deleteTaskSuccess,
  getPlatformDataFailed,
  getPlatformDataSuccess,
  getPlatformDetails,
  getPlatformsData,
  getPlatformsDataFailed,
  getPlatformsDataSuccess,
  getProfile,
  getProfileFailed,
  getProfileSuccess,
  getReminders,
  getRemindersFailed,
  getRemindersSuccess,
  getRewards,
  getRewardsFailed,
  getRewardsSuccess,
  getTodoItems,
  getTodoItemsFailed,
  getTodoItemsSuccess,
  getTodos,
  getTodosFailed,
  getTodosSuccess,
  loadTasks,
  loadTasksFailure,
  loadTasksSuccess,
  removeReminder,
  removeReminderFailed,
  removeReminderSuccess,
  removeTodo,
  removeTodoFailed,
  removeTodoSuccess,
  verifyCode,
  verifyCodeFailed,
  verifyCodeSuccess,
} from './data.actions';

@Injectable()
export class DataEffects {
  private _actions$ = inject(ActionsSubject);
  private _authService = inject(AuthService);
  private _dataService = inject(DataService);

  constructor() {}

  getPlatformsData$ = createEffect(() =>
    this._actions$.pipe(
      ofType(getPlatformsData),
      switchMap((d) => {
        return this._dataService.getPlatformsData().pipe(
          map((res) =>
            getPlatformsDataSuccess({
              categories: res.categories,
              labels: res.labels,
              user_info: res.user_info,
              login_bonus: res.login_bonus,
            }),
          ),
          catchError((err) => {
            this._authService.showError(err);
            return of(getPlatformsDataFailed(err));
          }),
        );
      }),
    ),
  );

  getRewards$ = createEffect(() =>
    this._actions$.pipe(
      ofType(getRewards),
      switchMap((d) => {
        return this._dataService.getRewards().pipe(
          map((res) =>
            getRewardsSuccess({
              reward: res,
            }),
          ),
          catchError((err) => {
            this._authService.showError(err);
            return of(getRewardsFailed(err));
          }),
        );
      }),
    ),
  );

  claimReward$ = createEffect(() =>
    this._actions$.pipe(
      ofType(claimReward),
      switchMap((d) => {
        return this._dataService.getDailyRewards().pipe(
          map((res) =>
            claimRewardSuccess({
              total_rewards: res,
            }),
          ),
          catchError((err) => {
            this._authService.showError(err);
            return of(claimRewardFailed(err));
          }),
        );
      }),
    ),
  );

  getPlatformDetails$ = createEffect(() =>
    this._actions$.pipe(
      ofType(getPlatformDetails),
      switchMap((d) => {
        return this._dataService.getPlatformData(d.platform).pipe(
          map((platformDetails) =>
            getPlatformDataSuccess({ platformKey: d.platform, platformDetails }),
          ),
          catchError((err) => {
            this._authService.showError(err);
            return of(getPlatformDataFailed(err));
          }),
        );
      }),
    ),
  );

  verifyCode$ = createEffect(() =>
    this._actions$.pipe(
      ofType(verifyCode),
      switchMap((d) => {
        return this._dataService.verifyCode(d.platform, d.queryParameters, d.extraParams).pipe(
          map((account) => verifyCodeSuccess({ account: account, platform: d.platform })),
          catchError((err) => {
            return of(verifyCodeFailed({ error: err }));
          }),
        );
      }),
    ),
  );

  deactivateAccount$ = createEffect(() =>
    this._actions$.pipe(
      ofType(deactivateAccount),
      switchMap((d) => {
        return this._dataService.deactivateAccount(d.platform.platform_key, d.email).pipe(
          map((account) => deactivateAccountSuccess({ platform: d.platform, account: account })),
          catchError((err) => {
            this._authService.showError(err);
            return of(deactivateAccountFailed(err));
          }),
        );
      }),
    ),
  );

  getProfile$ = createEffect(() =>
    this._actions$.pipe(
      ofType(getProfile),
      switchMap((d) => {
        return this._dataService.getProfile(d.userId).pipe(
          map((user) => {
            return getProfileSuccess({
              user: user,
            });
          }),
          catchError((err) => {
            this._authService.showError(err);
            return of(getProfileFailed(err));
          }),
        );
      }),
    ),
  );

  getReminders$ = createEffect(() =>
    this._actions$.pipe(
      ofType(getReminders),
      switchMap((d) => {
        return this._dataService.getReminders().pipe(
          map((reminders) => {
            return getRemindersSuccess({
              reminders: reminders,
            });
          }),
          catchError((err) => {
            this._authService.showError(err);
            return of(getRemindersFailed(err));
          }),
        );
      }),
    ),
  );

  removeReminder$ = createEffect(() =>
    this._actions$.pipe(
      ofType(removeReminder),
      switchMap((d) => {
        return this._dataService.removeReminder(d.reminder.id).pipe(
          map((_) => {
            return removeReminderSuccess({
              reminder: d.reminder,
            });
          }),
          catchError((err) => {
            this._authService.showError(err);
            return of(removeReminderFailed(err));
          }),
        );
      }),
    ),
  );

  getTodos$ = createEffect(() =>
    this._actions$.pipe(
      ofType(getTodos),
      switchMap((d) => {
        return this._dataService.getTodos().pipe(
          map((todos) => {
            return getTodosSuccess({
              todos: todos,
            });
          }),
          catchError((err) => {
            this._authService.showError(err);
            return of(getTodosFailed(err));
          }),
        );
      }),
    ),
  );

  getTodoItems$ = createEffect(() =>
    this._actions$.pipe(
      ofType(getTodoItems),
      switchMap((d) => {
        return this._dataService.getTodoItems(d.id).pipe(
          map((items) => {
            return getTodoItemsSuccess({
              id: d.id,
              items: items,
            });
          }),
          catchError((err) => {
            this._authService.showError(err);
            return of(getTodoItemsFailed(err));
          }),
        );
      }),
    ),
  );

  removeTodo$ = createEffect(() =>
    this._actions$.pipe(
      ofType(removeTodo),
      switchMap((d) => {
        return this._dataService.removeTodo(d.item.id).pipe(
          map((_) => {
            return removeTodoSuccess({
              todo: d.todo,
              item: d.item,
            });
          }),
          catchError((err) => {
            this._authService.showError(err);
            return of(removeTodoFailed(err));
          }),
        );
      }),
    ),
  );

  loadTasks$ = createEffect(() =>
    this._actions$.pipe(
      ofType(loadTasks),
      switchMap((d) => {
        return this._dataService.getTask().pipe(
          map((tasks) => {
            return loadTasksSuccess({ tasks: tasks });
          }),
          catchError((err) => {
            this._authService.showError(err);
            return of(loadTasksFailure({ error: err }));
          }),
        );
      }),
    ),
  );

  deleteTask$ = createEffect(() =>
    this._actions$.pipe(
      ofType(deleteTask),
      switchMap(({ taskId }) => {
        return this._dataService.deleteTask(taskId).pipe(
          map(() => deleteTaskSuccess({ taskId })),
          catchError((err) => {
            this._authService.showError(err);
            return of(deleteTaskFailure({ error: err }));
          }),
        );
      }),
    ),
  );
}
