import { createSelector } from '@ngrx/store';
import { walletsFeature } from './wallets.reducers';

export const selectWallets = createSelector(walletsFeature.selectWallets, (wallets) => {
  return wallets;
});

export const selectTotal = createSelector(walletsFeature.selectTotal, (total) => {
  return total;
});
