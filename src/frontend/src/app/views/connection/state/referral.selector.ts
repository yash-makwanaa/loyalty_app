import { createSelector } from '@ngrx/store';
import { referralFeature } from './referral.reducer';

export const selectReferralData = createSelector(
  referralFeature.selectReferral,
  (referral) => referral,
);
