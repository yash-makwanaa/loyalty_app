import { inject, Injectable } from '@angular/core';
import { createEffect, ofType } from '@ngrx/effects';
import { ActionsSubject } from '@ngrx/store';
import { catchError, map, of, pipe, switchMap, tap } from 'rxjs';
import { AuthService } from 'src/app/core/services/auth.service';
import { dummyAction } from '../../connection/state/data.actions';
import { ChatService } from '../services/chat.service';
import {
  getHistory,
  getHistoryFailure,
  getHistorySuccess,
  sendMessage,
  sendMessageFailed,
} from './chat.actions';

@Injectable()
export class ChatEffects {
  private _actions$ = inject(ActionsSubject);
  private _authService = inject(AuthService);
  private _chatService = inject(ChatService);

  constructor() {}

  sendMessage$ = createEffect(() =>
    this._actions$.pipe(
      ofType(sendMessage),
      switchMap((d) => {
        return this._chatService.sendMessage(d.serviceName, d.message, d.showLoader).pipe(
          map((res) => dummyAction()),
          catchError((err) => {
            this._authService.showError(err);
            return of(sendMessageFailed({ serviceName: d.serviceName, error: err }));
          }),
        );
      }),
    ),
  );
  
  // Get Chat History
  getHistory$ = createEffect(() =>
    this._actions$.pipe(
      ofType(getHistory),
      switchMap((d) =>
        this._chatService.getChatHistory(d.serviceName, d.offset, d.limit).pipe( 
          map((res) =>
            getHistorySuccess({
              serviceName: d.serviceName,
              offset: d.offset,
              limit: d.limit,
              messages: res,
            }),
          ),
          catchError((err) => {
            this._authService.showError(err);
            return of(getHistoryFailure({ serviceName: d.serviceName, error: err.message }));
          }),
        ),
      ),
    ),
  );
}
