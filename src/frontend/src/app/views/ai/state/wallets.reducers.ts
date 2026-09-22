import { createFeature, createReducer, on } from '@ngrx/store';
import { Wallet } from 'src/app/core/interfaces/user';
import { getWalletsSuccess } from './wallets.actions';

export interface WalletsState {
  wallets: Wallet[];
  total: number;
}

const initialState: WalletsState = {
  wallets: [],
  total: 0,
};

const walletsReducer = createReducer(
  initialState,
  on(getWalletsSuccess, (state, value) => {
    return { ...state, wallets: value.wallets, total: value.total };
  }),
);

const walletsFeatureName = 'wallets';

export const walletsFeature = createFeature({
  name: walletsFeatureName,
  reducer: walletsReducer,
});
