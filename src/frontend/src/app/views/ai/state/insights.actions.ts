import { createAction, props } from '@ngrx/store';
import { Insight } from 'src/app/core/interfaces/platform';

export const getInsights = createAction(
  '[GET_INSIGHTS] Get Insights',
  props<{ platform: string }>(),
);
export const getInsightsSuccess = createAction(
  '[GET_INSIGHTS_SUCCESS] Get Insights Success',
  props<{ platform: string; insights: Insight[] }>(),
);
export const getInsightsFailed = createAction(
  '[GET_INSIGHTS_FAILED] Get Insights Failed',
  props<{ error: Error }>(),
);
