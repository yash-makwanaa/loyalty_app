import { createFeature, createReducer, on } from '@ngrx/store';
import { createAccountSuccess, registerSuccess, updateUserCountry } from './user.actions';
import { initialState } from 'src/app/shared/+state/states/app.state';
import {
  claimRewardSuccess,
  getPlatformsDataSuccess,
  getProfileSuccess,
  getRewardsSuccess,
} from '../../connection/state/data.actions';

const userReducer = createReducer(
  initialState.user,
  on(getPlatformsDataSuccess, (state, value) => {
    return {
      ...state,
      display_name: value.user_info.display_name,
      connections: value.user_info.connections,
      login_bonus: value.login_bonus,
    };
  }),

  on(getRewardsSuccess, (state, value) => {
    return {
      ...state,
      total_rewards: value.reward.points?.value,
      dailyRewardClaimedAt: new Date(value.reward.last_daily_reward ?? '').getTime(),
    };
  }),

  on(claimRewardSuccess, (state, value) => {
    return {
      ...state,
      total_rewards: value.total_rewards,
      dailyRewardClaimedAt: new Date().getTime(),
    };
  }),

  on(updateUserCountry, (state, value) => {
    return {
      ...state,
      country: value.country,
    };
  }),

  on(registerSuccess, (state, value) => {
    return {
      ...state,
      phone_number: value.phoneNumber,
      country: value.country,
      user_id: value.token.user_id,
      is_profile_created: value.token.is_profile_created,
    };
  }),

  on(createAccountSuccess, (state, value) => {
    return {
      ...state,
      user_id: value.user.user_id,
      is_profile_created: value.user.is_profile_created,
      first_name: value.user.first_name,
      display_name: value.user.first_name,
      last_name: value.user.last_name,
      gender: value.user.gender,
      date_of_birth: value.user.date_of_birth,
      iso_code: value.user.iso_code,
      postal_code: value.user.postal_code,
    };
  }),

  on(getProfileSuccess, (state, value) => {
    return {
      ...state,
      first_name: value.user.first_name,
      last_name: value.user.last_name,
      gender: value.user.gender,
      date_of_birth: value.user.date_of_birth,
      iso_code: value.user.iso_code,
      postal_code: value.user.postal_code,
      phone_number: value.user.phone_number,
    };
  }),
);

const userFeatureName = 'user';
export const userFeature = createFeature({
  name: userFeatureName,
  reducer: userReducer,
});
