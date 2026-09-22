import { createSelector } from '@ngrx/store';
import { whaleTxFeature } from './whale-tx.reducer';

export const selectWhaleAlerts = createSelector(whaleTxFeature.selectWhaleAlerts, (alerts) => {
  return alerts;
});
