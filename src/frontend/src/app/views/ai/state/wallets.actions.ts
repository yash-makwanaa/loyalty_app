import { createAction, props } from '@ngrx/store';
import { Wallet } from 'src/app/core/interfaces/user';

export const getWallets = createAction('[GET_WALLETS] Get Wallets');
export const getWalletsSuccess = createAction(
  '[GET_WALLETS_SUCCESS] Get Wallets Success',
  props<{ wallets: Wallet[]; total: number }>(),
);
export const getWalletsFailed = createAction(
  '[GET_WALLETS_FAILED] Get Wallets Failed',
  props<{ error: Error }>(),
);
