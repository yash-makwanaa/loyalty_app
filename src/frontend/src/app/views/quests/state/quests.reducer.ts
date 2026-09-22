import { createFeature, createReducer, on } from '@ngrx/store';
import {
  getCampaignsSuccess,
  getCampaignDetailsSuccess,
  getQuestDetailsSuccess,
  questActionSuccess,
  questActionFailed,
} from './quests.actions';
import { Campaign } from 'src/app/core/interfaces/quest';

export interface QuestsState {
  campaigns: Campaign[];
}

const initialState: QuestsState = {
  campaigns: [],
};

const questsReducer = createReducer(
  initialState,
  on(getCampaignsSuccess, (state, value) => {
    return { campaigns: value.campaigns };
  }),
  on(getCampaignDetailsSuccess, (state, value) => {
    const campaigns = state.campaigns.map((c) => {
      if (c.id == value.campaignId) {
        const campaign: Campaign = {
          id: c.id,
          about: value.campaign.about,
          links: value.campaign.links,
          quests: value.campaign.quests,
          totalPoints: value.campaign.totalPoints,
          earnedPoints: value.campaign.earnedPoints,
          name: value.campaign.name,
          logo: value.campaign.logo,
        };
        return campaign;
      }
      return c;
    });
    return { campaigns: campaigns };
  }),
  on(getQuestDetailsSuccess, (state, value) => {
    const campaigns = state.campaigns.map((c) => {
      if (c.id == value.campaignId) {
        const quests = c.quests?.map((q) => {
          if (q.id == value.questId)
            return {
              ...q,
              info: value.quest.info,
              bannerSrc: value.quest.bannerSrc,
              actions: value.quest.actions,
              platform: value.quest.platform,
            };
          return q;
        });
        const campaign: Campaign = {
          id: c.id,
          name: c.name,
          logo: c.logo,
          about: c.about,
          links: c.links,
          quests: quests,
          totalPoints: c.totalPoints,
          earnedPoints: c.earnedPoints,
        };
        return campaign;
      }
      return c;
    });
    return { campaigns: campaigns };
  }),
  on(questActionSuccess, (state, value) => {
    const campaigns = state.campaigns.map((c) => {
      if (c.id == value.campaignId) {
        const quests = c.quests?.map((q) => {
          if (q.id == value.questId) {
            const actions = q.actions?.map((a) => {
              if (a.quest_action_id == value.questActionId) return { ...a, completed: true };
              return a;
            });
            return { ...q, actions: actions };
          }
          return q;
        });
        const campaign: Campaign = {
          id: c.id,
          name: c.name,
          logo: c.logo,
          about: c.about,
          links: c.links,
          quests: quests,
          totalPoints: c.totalPoints,
          earnedPoints: c.earnedPoints,
        };
        return campaign;
      }
      return c;
    });
    return { campaigns: campaigns };
  }),
  on(questActionFailed, (state, value) => {
    const campaigns = state.campaigns.map((c) => {
      if (c.id == value.campaignId) {
        const quests = c.quests?.map((q) => {
          if (q.id == value.questId) {
            const actions = q.actions?.map((a) => {
              if (a.quest_action_id == value.questActionId) return { ...a, completed: false };
              return a;
            });
            return { ...q, actions: actions };
          }
          return q;
        });
        const campaign: Campaign = {
          id: c.id,
          name: c.name,
          logo: c.logo,
          about: c.about,
          links: c.links,
          quests: quests,
          totalPoints: c.totalPoints,
          earnedPoints: c.earnedPoints,
        };
        return campaign;
      }
      return c;
    });
    return { campaigns: campaigns };
  }),
);

const questsFeatureName = 'quests';

export const questsFeature = createFeature({
  name: questsFeatureName,
  reducer: questsReducer,
});
