import { createSelector } from '@ngrx/store';
import { LangEvent } from 'src/app/core/interfaces/user';
import { threadFeature } from './thread.reducer';

export const selectThreadHistory = (threadId: string) =>
  createSelector(threadFeature.selectThreadState, (state) => {
    return state?.[threadId].messages;
  });

export const selectThreads = () =>
  createSelector(threadFeature.selectThreadState, (state) =>
    Object.values(state)
      .map((threadData) => ({
        ...threadData.thread,
        values: threadData.messages as LangEvent[],
      }))
      .sort((a, b) => {
        if (a.isSystemThread && !b.isSystemThread) return -1;
        if (!a.isSystemThread && b.isSystemThread) return 1;
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      }),
  );

export const selectThread = (thread_id: string) =>
  createSelector(threadFeature.selectThreadState, (state) => {
    const filteredThreads = Object.values(state).filter((t) => t.thread.thread_id === thread_id);
    if (filteredThreads.length > 0) {
      return filteredThreads[0].thread;
    }
    return undefined;
  });
