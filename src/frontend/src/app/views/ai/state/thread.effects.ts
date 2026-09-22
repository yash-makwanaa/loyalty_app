import { inject, Injectable } from '@angular/core';
import { createEffect, ofType } from '@ngrx/effects';
import { ActionsSubject } from '@ngrx/store';
import { catchError, from, map, of, switchMap, take } from 'rxjs';
import { AuthService } from 'src/app/core/services/auth.service';
import { ChatService } from '../services/chat.service';
import {
  createThread,
  createThreadFailed,
  createThreadSuccess,
  deleteThread,
  deleteThreadFailure,
  deleteThreadSuccess,
  getThreadHistory,
  getThreadHistoryFailed,
  getThreadHistorySuccess,
  getThreads,
  getThreadsFailed,
  getThreadsSuccess,
} from './thread.actions';

@Injectable()
export class ThreadEffects {
  private _actions$ = inject(ActionsSubject);
  private _authService = inject(AuthService);
  private _chatService = inject(ChatService);

  constructor() {}

  createThread$ = createEffect(() =>
    this._actions$.pipe(
      ofType(createThread),
      switchMap((d) =>
        this._chatService.createThread().pipe(
          map((res) =>
            createThreadSuccess({
              thread: res,
              message: d.message,
              agentDetails: d.agentDetails,
            }),
          ),
          catchError((err) => {
            this._authService.showError(err);
            return of(createThreadFailed({ error: err }));
          }),
        ),
      ),
    ),
  );

  getThreads$ = createEffect(() =>
    this._actions$.pipe(
      ofType(getThreads),
      switchMap((d) =>
        from(this._chatService.getThreads(d.userId)).pipe(
          switchMap((res$) =>
            res$.pipe(
              map((res) => {
                const threads = res.map((r) => r.thread);
                return getThreadsSuccess({ threads, userId: d.userId });
              }),
              catchError((err) => {
                this._authService.showError(err);
                return of(getThreadsFailed({ error: err }));
              }),
            ),
          ),
        ),
      ),
    ),
  );

  getThreadHistory$ = createEffect(() =>
    this._actions$.pipe(
      ofType(getThreadHistory),
      switchMap((d) =>
        from(this._chatService.getThreadHistory(d.threadId)).pipe(
          switchMap((messages$) =>
            messages$.pipe(
              map((res) => getThreadHistorySuccess({ threadId: d.threadId, messages: res })),
              catchError((err) => {
                this._authService.showError(err);
                return of(getThreadHistoryFailed({ error: err }));
              }),
            ),
          ),
        ),
      ),
    ),
  );

  deleteThread$ = createEffect(() =>
    this._actions$.pipe(
      ofType(deleteThread),
      switchMap((d) =>
        from(this._chatService.deleteThread(d.threadId)).pipe(
          switchMap((result$) =>
            result$.pipe(
              map(() => deleteThreadSuccess({ threadId: d.threadId })),
              catchError((err) => {
                this._authService.showError(err);
                return of(deleteThreadFailure({ error: err }));
              }),
            ),
          ),
        ),
      ),
    ),
  );
}
