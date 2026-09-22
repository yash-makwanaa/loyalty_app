import { createSelector } from '@ngrx/store';
import { homeFeature } from './home.reducer';

export const getLabels = createSelector(
  homeFeature.selectLabelsState,
  (state) => state.labels ?? [],
);
