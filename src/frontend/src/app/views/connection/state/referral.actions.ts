import { createAction, props } from '@ngrx/store';
import { Referral } from 'src/app/core/interfaces/referral';

export const getReferralData = createAction('[GET_REFERRAL_DATA] Get Referral Data');
export const getReferralDataSuccess = createAction(
  '[GET_REFERRAL_DATA_SUCCESS] Get Referral Data Success',
  props<{ referral: Referral }>(),
);
export const getReferralDataFailed = createAction(
  '[GET_REFERRAL_DATA_FAILED] Get Referral Data Failed',
  props<{ error: Error }>(),
);
