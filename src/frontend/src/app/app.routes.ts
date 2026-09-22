import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'auth',
    loadChildren: () => import('./views/onboarding/routes').then((m) => m.ONBOARDING_ROUTES),
  },
  {
    path: 'connection',
    loadChildren: () => import('./views/connection/routes').then((m) => m.CONNECTION_ROUTES),
  },
  {
    path: 'wallet',
    loadChildren: () => import('./views/wallet/routes').then((m) => m.WALLET_ROUTES),
  },
  {
    path: 'quests',
    loadChildren: () => import('./views/quests/routes').then((m) => m.QUESTS_ROUTES),
  },
  {
    path: 'ai',
    loadChildren: () => import('./views/ai/routes').then((m) => m.AI_ROUTES),
  },
  {
    path: '',
    redirectTo: 'auth',
    pathMatch: 'full',
  },
];
