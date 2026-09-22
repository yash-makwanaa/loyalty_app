import { createFeature, createReducer, on } from '@ngrx/store';
import { Referral } from 'src/app/core/interfaces/referral';
import { getReferralDataSuccess } from './referral.actions';

export interface ReferralState {
  referral: Referral;
}

const initialState: ReferralState = {
  referral: {},
};

const referralReducer = createReducer(
  initialState,
  on(getReferralDataSuccess, (state, value) => {
    return { referral: value.referral };
  }),
);

const referralFeatureName = 'referral';

export const referralFeature = createFeature({
  name: referralFeatureName,
  reducer: referralReducer,
});
