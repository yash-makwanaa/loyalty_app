import { Injectable, inject } from '@angular/core';
import { createEffect, ofType } from '@ngrx/effects';
import { ActionsSubject } from '@ngrx/store';
import { catchError, map, of, switchMap } from 'rxjs';
import { User } from 'src/app/core/interfaces/user';
import { AuthService } from 'src/app/core/services/auth.service';
import { createAccount, createAccountFailed, createAccountSuccess } from './user.actions';

@Injectable()
export class UserEffects {
  private _actions$ = inject(ActionsSubject);
  private _authService = inject(AuthService);

  constructor() {}

  createAccount$ = createEffect(() =>
    this._actions$.pipe(
      ofType(createAccount),
      switchMap((d) => {
        return this._authService.updateProfile(d.userId, d.userDto).pipe(
          map((res) => {
            const user: User = {
              ...d.userDto,
              user_id: res.user_id,
              is_profile_created: res.is_profile_created,
              first_name: res.first_name || d.userDto.first_name, // Include first_name from response
            };
            return createAccountSuccess({
              user: user,
            });
          }),
          catchError((err) => {
            this._authService.showError(err);
            return of(createAccountFailed(err));
          }),
        );
      }),
    ),
  );
}
