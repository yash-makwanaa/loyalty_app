import { Routes } from '@angular/router';
import { provideEffects } from '@ngrx/effects';
import { provideState } from '@ngrx/store';
import { CampaignComponent } from './components/page/campaign/campaign.component';
import { QuestsDetailsComponent } from './components/page/quests-details/quests-details.component';
import { QuestsComponent } from './quests.component';
import { QuestsEffects } from './state/quests.effects';
import { questsFeature } from './state/quests.reducer';

export const QUESTS_ROUTES: Routes = [
  {
    path: '',
    providers: [provideState(questsFeature), provideEffects(QuestsEffects)],
    children: [
      {
        path: '',
        component: QuestsComponent,
      },
      {
        path: 'campaign',
        component: CampaignComponent,
      },
      {
        path: 'details',
        component: QuestsDetailsComponent,
      },
    ],
  },
];
