import { userFeature } from './user.reducer';
import { createSelector } from '@ngrx/store';

export const getUser = createSelector(userFeature.selectUserState, state => {
  return state ?? {};
});
