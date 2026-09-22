import { createAction, props } from '@ngrx/store';
import { Campaign, Quest } from 'src/app/core/interfaces/quest';

export const getCampaigns = createAction('[GET_CAMPAIGNS] Get Campaigns');
export const getCampaignsSuccess = createAction(
  '[GET_CAMPAIGNS_SUCCESS] Get Campaigns Success',
  props<{ campaigns: Campaign[] }>(),
);
export const getCampaignsFailed = createAction(
  '[GET_CAMPAIGNS_FAILED] Get Campaigns Failed',
  props<{ error: Error }>(),
);

export const getCampaignDetails = createAction(
  '[GET_CAMPAIGN_DETAILS] Get Campaign Details',
  props<{ campaignId: string }>(),
);
export const getCampaignDetailsSuccess = createAction(
  '[GET_CAMPAIGN_DETAILS_SUCCESS] Get Campaign Details Success',
  props<{ campaignId: string; campaign: Campaign }>(),
);
export const getCampaignDetailsFailed = createAction(
  '[GET_CAMPAIGN_DETAILS_FAILED] Get Campaign Details Failed',
  props<{ error: Error }>(),
);

export const getQuestDetails = createAction(
  '[GET_QUEST_DETAILS] Get Quest Details',
  props<{ campaignId: string; questId: string }>(),
);
export const getQuestDetailsSuccess = createAction(
  '[GET_QUEST_DETAILS_SUCCESS] Get Quest Details Success',
  props<{ campaignId: string; questId: string; quest: Quest }>(),
);
export const getQuestDetailsFailed = createAction(
  '[GET_QUEST_DETAILS_FAILED] Get Quest Details Failed',
  props<{ error: Error }>(),
);

export const questAction = createAction(
  '[QUEST_ACTION] Quest Action',
  props<{ campaignId: string; questId: string; questActionId: string }>(),
);
export const questActionSuccess = createAction(
  '[QUEST_ACTION_SUCCESS] Quest Action Success',
  props<{ campaignId: string; questId: string; questActionId: string }>(),
);
export const questActionFailed = createAction(
  '[QUEST_ACTION_FAILED] Quest Action Failed',
  props<{ campaignId: string; questId: string; questActionId: string }>(),
);
