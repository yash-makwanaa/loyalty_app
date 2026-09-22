import { createSelector } from '@ngrx/store';
import { chatFeature } from './chat.reducers';

export const selectChatHistory = (serviceName: string) =>
  createSelector(chatFeature.selectChatState, (state) => {
    return state?.[serviceName]?.messages ?? [];
  });

export const selectIsAssistantResponding = (serviceName: string) =>
  createSelector(chatFeature.selectChatState, (state) => {
    return state?.[serviceName]?.isAssistantResponding;
  });

export const selectChatPagination = (serviceName: string) =>
  createSelector(chatFeature.selectChatState, (state) => {
    const chatState = state?.[serviceName];
    return {
      offset: chatState?.offset,
      limit: chatState?.limit,
    };
  });
