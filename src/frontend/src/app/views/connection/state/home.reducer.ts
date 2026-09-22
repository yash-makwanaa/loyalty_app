import { createFeature, createReducer, on } from '@ngrx/store';
import {
  deactivateAccountSuccess,
  getPlatformsDataSuccess,
  setUpAccountInProcess,
  setUpAccountSuccess,
  verifyCodeSuccess,
} from './data.actions';
import { Category, Platform } from 'src/app/core/interfaces/platform';
import { getInsightsSuccess } from '../../ai/state/insights.actions';

export interface HomeState {
  labels: Category[];
}

const initialState: HomeState = {
  labels: [],
};

const homeReducer = createReducer(
  initialState,
  on(getPlatformsDataSuccess, (state, value) => {
    var cachedLabels = state.labels;
    var labels: Category[] = [];

    value.labels.forEach((labelValue, index) => {
      var cachedLabel = cachedLabels[index];
      var label: Category = {};
      label.display_name = labelValue.display_name;
      label.icon = labelValue.icon;
      label.order = labelValue.order;
      label.platforms = [];

      labelValue.platforms?.forEach((platformValue, i) => {
        var cachedPlatform = cachedLabel?.platforms?.[i];
        var platform: Platform = {
          background_color: platformValue.background_color,
          icon: platformValue.icon,
          bonus_points: platformValue.bonus_points,
          active_bonus: platformValue.active_bonus,
          connection_type: platformValue.connection_type,
          description: platformValue.description,
          data_page_description: platformValue.data_page_description,
          display_name: platformValue.display_name,
          order: platformValue.order,
          platform_key: platformValue.platform_key,
          template_variables: platformValue.template_variables,
          is_active: platformValue.is_active,
          states: platformValue.states,
          has_insights: platformValue.has_insights,
        };
        const platformState = value.user_info.connections?.[platformValue.platform_key];
        if (platformState) {
          if (cachedPlatform?.last_updated) {
            const cachedLastUpdatedDate = new Date(cachedPlatform.last_updated);
            const lastUpdateDate = platformState.last_updated
              ? new Date(platformState.last_updated)
              : new Date();
            if (cachedLastUpdatedDate > lastUpdateDate) {
              platform.last_updated = cachedLastUpdatedDate.toISOString();
              platform.connection_state = cachedPlatform.connection_state;
            } else {
              const displayName = platformValue.states?.[platformState.state];
              platform.last_updated = platformState.last_updated;
              if (displayName) {
                platform.connection_state = { key: platformState.state, value: displayName };
              }
            }
          } else {
            const displayName = platformValue.states?.[platformState.state];
            platform.last_updated = platformState.last_updated;
            if (displayName) {
              platform.connection_state = { key: platformState.state, value: displayName };
            }
          }
        }

        label.platforms?.push(platform);
      });

      labels.push(label);
    });
    return { ...state, labels };
  }),
  on(setUpAccountInProcess, (state, value) => {
    var labels: Category[] = [];
    const platformKey = value.platform.platform_key;

    state.labels.forEach((labelValue) => {
      var label: Category = {};
      label.display_name = labelValue.display_name;
      label.icon = labelValue.icon;
      label.order = labelValue.order;
      label.platforms = [];

      labelValue.platforms?.forEach((platformValue) => {
        var platform: Platform = {
          background_color: platformValue.background_color,
          icon: platformValue.icon,
          bonus_points: platformValue.bonus_points,
          active_bonus: platformValue.active_bonus,
          connection_type: platformValue.connection_type,
          description: platformValue.description,
          data_page_description: platformValue.data_page_description,
          display_name: platformValue.display_name,
          order: platformValue.order,
          platform_key: platformValue.platform_key,
          template_variables: platformValue.template_variables,
          connection_state: platformValue.connection_state,
          last_updated: platformValue.last_updated,
          is_active: platformValue.is_active,
          states: platformValue.states,
        };
        if (platformValue.platform_key == platformKey) {
          const stateKey = 'in_process';
          const displayName = platformValue.states?.[stateKey];
          const currentTime = new Date();
          platform.last_updated = currentTime.toISOString();
          if (displayName) {
            platform.connection_state = { key: stateKey, value: displayName };
          }
        }
        label.platforms?.push(platform);
      });

      labels.push(label);
    });
    return { ...state, labels };
  }),
  on(setUpAccountSuccess, (state, value) => {
    var labels: Category[] = [];
    const platformKey = value.platform.platform_key;

    state.labels.forEach((labelValue) => {
      var label: Category = {};
      label.display_name = labelValue.display_name;
      label.icon = labelValue.icon;
      label.order = labelValue.order;
      label.platforms = [];

      labelValue.platforms?.forEach((platformValue) => {
        var platform: Platform = {
          background_color: platformValue.background_color,
          icon: platformValue.icon,
          bonus_points: platformValue.bonus_points,
          active_bonus: platformValue.active_bonus,
          connection_type: platformValue.connection_type,
          description: platformValue.description,
          data_page_description: platformValue.data_page_description,
          display_name: platformValue.display_name,
          order: platformValue.order,
          platform_key: platformValue.platform_key,
          template_variables: platformValue.template_variables,
          connection_state: platformValue.connection_state,
          last_updated: platformValue.last_updated,
          is_active: platformValue.is_active,
          states: platformValue.states,
        };
        if (platformValue.platform_key == platformKey) {
          const stateKey = 'view';
          const displayName = platformValue.states?.[stateKey];
          const currentTime = new Date();
          platform.last_updated = currentTime.toISOString();
          if (displayName) {
            platform.connection_state = { key: stateKey, value: displayName };
          }
        }
        label.platforms?.push(platform);
      });

      labels.push(label);
    });
    return { ...state, labels };
  }),
  on(verifyCodeSuccess, (state, value) => {
    var labels: Category[] = [];
    const platformKey = value.platform.platform_key;

    state.labels.forEach((labelValue) => {
      var label: Category = {};
      label.display_name = labelValue.display_name;
      label.icon = labelValue.icon;
      label.order = labelValue.order;
      label.platforms = [];

      labelValue.platforms?.forEach((platformValue) => {
        var platform: Platform = {
          background_color: platformValue.background_color,
          icon: platformValue.icon,
          bonus_points: platformValue.bonus_points,
          active_bonus: platformValue.active_bonus,
          connection_type: platformValue.connection_type,
          description: platformValue.description,
          data_page_description: platformValue.data_page_description,
          display_name: platformValue.display_name,
          order: platformValue.order,
          platform_key: platformValue.platform_key,
          template_variables: platformValue.template_variables,
          connection_state: platformValue.connection_state,
          last_updated: platformValue.last_updated,
          is_active: platformValue.is_active,
          states: platformValue.states,
        };
        if (platformValue.platform_key == platformKey) {
          const stateKey = 'view';
          const displayName = platformValue.states?.[stateKey];
          const currentTime = new Date();
          platform.last_updated = currentTime.toISOString();
          if (displayName) {
            platform.connection_state = { key: stateKey, value: displayName };
          }
        }
        label.platforms?.push(platform);
      });

      labels.push(label);
    });
    return { ...state, labels };
  }),
  on(deactivateAccountSuccess, (state, value) => {
    var labels: Category[] = [];
    const platformKey = value.platform.platform_key;
    state.labels.forEach((labelValue) => {
      var label: Category = {};
      label.display_name = labelValue.display_name;
      label.icon = labelValue.icon;
      label.order = labelValue.order;
      label.platforms = [];

      labelValue.platforms?.forEach((platformValue) => {
        var platform: Platform = {
          background_color: platformValue.background_color,
          icon: platformValue.icon,
          bonus_points: platformValue.bonus_points,
          connection_type: platformValue.connection_type,
          description: platformValue.description,
          data_page_description: platformValue.data_page_description,
          display_name: platformValue.display_name,
          order: platformValue.order,
          platform_key: platformValue.platform_key,
          template_variables: platformValue.template_variables,
          connection_state: platformValue.connection_state,
          last_updated: platformValue.last_updated,
          is_active: platformValue.is_active,
          active_bonus: platformValue.active_bonus,
          states: platformValue.states,
        };
        if (platformValue.platform_key == platformKey) {
          const stateKey = 'action';
          const displayName = platformValue.states?.[stateKey];
          const currentTime = new Date();
          platform.last_updated = currentTime.toISOString();
          if (displayName) {
            platform.connection_state = { key: stateKey, value: displayName };
          }
        }
        label.platforms?.push(platform);
      });

      labels.push(label);
    });
    return { ...state, labels };
  }),
  on(getInsightsSuccess, (state, value) => {
    var labels: Category[] = [];

    state.labels.forEach((labelValue) => {
      var platforms: Platform[] = [];
      labelValue.platforms?.forEach((platformValue) => {
        var platform: Platform = { ...platformValue };
        if (platformValue.platform_key === value.platform) {
          platform.insights = value.insights;
        }

        platforms?.push(platform);
      });
      var label: Category = { ...labelValue, platforms: platforms };

      labels.push(label);
    });
    return { ...state, labels };
  }),
);

const homeFeatureName = 'labels';

export const homeFeature = createFeature({
  name: homeFeatureName,
  reducer: homeReducer,
});
