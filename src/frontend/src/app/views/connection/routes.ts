import { Routes } from '@angular/router';
import { provideEffects } from '@ngrx/effects';
import { provideState } from '@ngrx/store';
import { ChatEffects } from '../ai/state/chat.effects';
import { chatFeature } from '../ai/state/chat.reducers';
import { InsightsEffects } from '../ai/state/insights.effects';
import { ThreadEffects } from '../ai/state/thread.effects';
import { threadFeature } from '../ai/state/thread.reducer';
import { WalletsEffects } from '../ai/state/wallets.effects';
import { walletsFeature } from '../ai/state/wallets.reducers';
import { userFeature } from '../onboarding/state/user.reducer';
import { DataEffects } from './state/data.effects';
import { dataFeature } from './state/data.reducer';
import { homeFeature } from './state/home.reducer';
import { ReferralEffects } from './state/referral.effects';
import { referralFeature } from './state/referral.reducer';
import { whaleTxFeature } from '../ai/state/whale-tx.reducer';

export const CONNECTION_ROUTES: Routes = [
  {
    path: '',
    providers: [
      provideState(referralFeature),
      provideState(homeFeature),
      provideState(dataFeature),
      provideState(userFeature),
      provideState(chatFeature),
      provideState(threadFeature),
      provideState(walletsFeature),
      provideState(whaleTxFeature),
      provideEffects([
        DataEffects,
        ReferralEffects,
        ChatEffects,
        ThreadEffects,
        WalletsEffects,
        InsightsEffects,
      ]),
    ],
    children: [
      {
        path: 'home',
        loadComponent: () =>
          import('./components/page/home/home.component').then((m) => m.HomeComponent),
      },
      {
        path: 'activity',
        loadComponent: () =>
          import('./components/page/activity/activity.component').then((m) => m.ActivityComponent),
      },
      {
        path: 'group/:id',
        loadComponent: () =>
          import('./components/page/group-detail/group-detail.component').then((m) => m.GroupDetailComponent),
      },
      {
        path: 'data',
        loadComponent: () =>
          import('./components/page/data/data.component').then((m) => m.DataComponent),
      },
      {
        path: 'platform-history',
        loadComponent: () =>
          import('./components/page/platform-history/platform-history.component').then(
            (m) => m.PlatformHistoryComponent,
          ),
      },
      {
        path: 'sub-platform-history',
        loadComponent: () =>
          import('./components/page/sub-platform-history/sub-platform-history.component').then(
            (m) => m.SubPlatformHistoryComponent,
          ),
      },
      {
        path: 'my-data',
        loadComponent: () =>
          import('./components/page/my-data/my-data.component').then((m) => m.MyDataComponent),
      },
      {
        path: 'my-rewards',
        loadComponent: () =>
          import('./components/page/my-rewards/my-rewards.component').then(
            (m) => m.MyRewardsComponent,
          ),
      },
      {
        path: 'referral',
        loadComponent: () =>
          import('./components/page/referral-page/referral-page.component').then(
            (m) => m.ReferralPageComponent,
          ),
      },
      {
        path: 'profile',
        loadComponent: () =>
          import('./components/page/profile/profile.component').then((m) => m.ProfileComponent),
      },
      {
        path: 'personal-details',
        loadComponent: () =>
          import('./components/page/personal-details/personal-details.component').then(
            (m) => m.PersonalDetailsComponent,
          ),
      },
      {
        path: 'reminder-list',
        loadComponent: () =>
          import('./components/page/reminder-list/reminder-list.component').then(
            (m) => m.ReminderListComponent,
          ),
      },
      {
        path: 'todo-list',
        loadComponent: () =>
          import('./components/page/todo-list/todo-list.component').then(
            (m) => m.TodoListComponent,
          ),
      },
      {
        path: 'todo-items',
        loadComponent: () =>
          import('./components/page/todo-items/todo-items.component').then(
            (m) => m.TodoItemsComponent,
          ),
      },
      {
        path: 'agent-store',
        loadComponent: () =>
          import('./components/page/agent-store/agent-store.component').then(
            (m) => m.AgentStoreComponent,
          ),
      },
      {
        path: 'new-agent',
        loadComponent: () =>
          import('./components/page/new-agent/new-agent.component').then(
            (m) => m.NewAgentComponent,
          ),
      },
      {
        path: 'daily-briefing',
        loadComponent: () =>
          import('./components/elements/daily-briefing/daily-briefing.component').then(
            (m) => m.DailyBriefingComponent,
          ),
      },
      {
        path: 'top-agent-workflow',
        loadComponent: () =>
          import('./components/page/top-agent-workflow/top-agent-workflow.component').then(
            (m) => m.TopAgentWorkflowComponent,
          ),
      },
    ],
  },
];
