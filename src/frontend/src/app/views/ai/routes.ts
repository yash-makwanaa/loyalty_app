import { Routes } from '@angular/router';
import { AiComponent } from './ai.component';

export const AI_ROUTES: Routes = [
  {
    path: '',
    component: AiComponent,
  },
  {
    path: 'insights',
    loadComponent: () =>
      import('./components/page/insights/insights.component').then((m) => m.InsightsComponent),
  },
  {
    path: 'ai-chat',
    loadComponent: () =>
      import('./components/page/ai-chat/ai-chat.component').then((m) => m.AiChatComponent),
  },
  {
    path: 'agent-wallet',
    loadComponent: () =>
      import('./components/page/agent-wallet/agent-wallet.component').then(
        (m) => m.AgentWalletComponent,
      ),
  },
  {
    path: 'swap',
    loadComponent: () =>
      import('./components/page/swap/swap.component').then((m) => m.SwapComponent),
  },
  {
    path: 'public-address',
    loadComponent: () =>
      import('./components/page/public-address/public-address.component').then(
        (m) => m.PublicAddressComponent,
      ),
  },
  {
    path: 'chat-page',
    loadComponent: () =>
      import('./components/page/chat-page/chat-page.component').then((m) => m.ChatPageComponent),
  },
  {
    path: 'chats',
    loadComponent: () =>
      import('./components/page/chats/chats.component').then((m) => m.ChatsComponent),
  },
  {
    path: 'chat-container',
    loadComponent: () =>
      import('./components/page/chat-container/chat-container.component').then(
        (m) => m.ChatContainerComponent,
      ),
  },
  {
    path: 'tasks',
    loadComponent: () =>
      import('./components/page/tasks/tasks.component').then((m) => m.TasksComponent),
  },
  {
    path: 'voice-assistant',
    loadComponent: () =>
      import('./components/page/voice-assistant/voice-assistant.component').then(
        (m) => m.VoiceAssistantComponent,
      ),
  },
  {
    path: 'system-thread',
    loadComponent: () =>
      import('./components/page/system-thread/system-thread.component').then(
        (m) => m.SystemThreadComponent,
      ),
  },
  {
    path: 'agent-store',
    loadComponent: () =>
      import('../connection/components/page/agent-store/agent-store.component').then(
        (m) => m.AgentStoreComponent,
      ),
  },
  {
    path: 'workflow-action',
    loadComponent: () =>
      import('./components/elements/workflow-action/workflow-action.component').then(
        (m) => m.WorkflowActionComponent,
      ),
  },
  {
    path: 'research-token',
    loadComponent: () =>
      import('./components/page/research-token/research-token.component').then(
        (m) => m.ResearchTokenComponent,
      ),
  },
  {
    path: 'report-detail',
    loadComponent: () =>
      import('./components/page/report-detail/report-detail.component').then(
        (m) => m.ReportDetailComponent,
      ),
  },
  {
    path: 'create-research',
    loadComponent: () =>
      import('./components/page/create-research/create-research.component').then(
        (m) => m.CreateResearchComponent,
      ),
  },
  {
    path: 'whale-alerts',
    loadComponent: () =>
      import('./components/page/whale-alerts/whale-alerts.component').then(
        (m) => m.WhaleAlertsComponent,
      ),
  },
  {
    path: 'tokens-page',
    loadComponent: () =>
      import('./components/page/tokens-page/tokens-page.component').then(
        (m) => m.TokensPageComponent,
      ),
  },
  {
    path: 'token-description',
    loadComponent: () =>
      import('./components/page/token-description/token-description.component').then(
        (m) => m.TokenDescriptionComponent,
      ),
  },
  {
    path: 'market-page',
    loadComponent: () =>
      import('./components/page/market-page/market-page.component').then(
        (m) => m.MarketPageComponent,
      ),
  },

  {
    path: 'perps',
    loadComponent: () =>
      import('./components/page/perps/perps.component').then((m) => m.PerpsComponent),
  },

  {
    path: 'signals',
    loadComponent: () =>
      import('./components/page/alpha-signals/alpha-signals.component').then(
        (m) => m.AlphaSignalsComponent,
      ),
  },
  {
    path: 'signals-report',
    loadComponent: () =>
      import('./components/page/signals-report/signals-report.component').then(
        (m) => m.SignalsReportComponent,
      ),
  },
  {
    path: 'token-info',
    loadComponent: () =>
      import('./components/page/token-info/token-info.component').then((m) => m.TokenInfoComponent),
  },
  {
    path: 'perps-orders',
    loadComponent: () =>
      import('./components/page/perps-orders/perps-orders.component').then(
        (m) => m.PerpsOrdersComponent,
      ),
  },
  {
    path: 'polyevent',
    loadComponent: () =>
      import('./components/page/polyevent/polyevent.component').then((m) => m.PolyeventComponent),
  },
  {
    path: 'polymarket',
    loadComponent: () =>
      import('./components/page/polymarket/polymarket.component').then(
        (m) => m.PolymarketComponent,
      ),
  },
  {
    path: 'market-info',
    loadComponent: () =>
      import('./components/page/market-info/market-info.component').then(
        (m) => m.MarketInfoComponent,
      ),
  },
  {
    path: 'polymarket-orders',
    loadComponent: () =>
      import('./components/page/polymarket-orders/polymarket-orders.component').then(
        (m) => m.PolymarketOrdersComponent,
      ),
  },
  {
    path: 'news-feed',
    loadComponent: () =>
      import('./components/page/news-feed/news-feed.component').then((m) => m.NewsFeedComponent),
  },
  {
    path: 'market-search',
    loadComponent: () =>
      import('./components/page/market-search/market-search.component').then(
        (m) => m.MarketSearchComponent,
      ),
  },
  {
    path: 'feeds',
    loadComponent: () =>
      import('./components/page/feeds/feeds.component').then((m) => m.FeedsComponent),
  },
];
