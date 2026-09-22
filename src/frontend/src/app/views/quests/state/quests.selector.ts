import { createSelector } from '@ngrx/store';
import { questsFeature } from './quests.reducer';

export const selectCampaigns = createSelector(
  questsFeature.selectCampaigns,
  (state) => state ?? [],
);

export const selectCampaignById = (campaignId: string) =>
  createSelector(selectCampaigns, (campaigns) => {
    return campaigns.find((campaign) => campaign.id == campaignId);
  });

export const selectQuestById = (campaignId: string, questId: string) =>
  createSelector(selectCampaigns, (campaigns) => {
    const campaign = campaigns.find((campaign) => campaign.id == campaignId);
    return campaign?.quests?.find((quest) => quest.id === questId);
  });
