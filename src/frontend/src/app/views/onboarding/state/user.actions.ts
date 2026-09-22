import { createAction, props } from '@ngrx/store';
import { UserDto } from 'src/app/core/dto/user-dto';
import { Country, Token, User } from 'src/app/core/interfaces/user';

export const registerSuccess = createAction(
  '[ON_REGISTER_SUCCESS] Register Success',
  props<{ token: Token; phoneNumber?: string; country: Country }>(),
);

export const updateUserCountry = createAction(
  '[UPDATE_USER_COUNTRY] Update User Country',
  props<{ country: Country }>(),
);
export const createAccount = createAction(
  '[CREATE_ACCOUNT] Create Account',
  props<{ userId: string; userDto: UserDto }>(),
);
export const createAccountSuccess = createAction(
  '[ON_CREATE_ACCOUNT_SUCCESS] Create Account Success',
  props<{ user: User }>(),
);
export const createAccountFailed = createAction(
  '[ON_CREATE_ACCOUNT_FAILED] Create Account Failed',
  props<{ error: Error }>(),
);
