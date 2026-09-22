import { createSelector } from '@ngrx/store';
import { tokenFeature } from './token.reducer';

export const isAuthenticated = createSelector(tokenFeature.selectTokenState, (state) => {
  return state?.access_token ? true : false;
});

export const getAccessToken = createSelector(tokenFeature.selectTokenState, (state) => {
  return state?.access_token;
});

export const getRefreshToken = createSelector(tokenFeature.selectTokenState, (state) => {
  return state?.refresh_token;
});
