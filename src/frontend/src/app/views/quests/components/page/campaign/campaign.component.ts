import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnInit,
  inject,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { Campaign, Quest } from 'src/app/core/interfaces/quest';
import { AppState } from 'src/app/shared/+state/states/app.state';
import { HeaderComponent } from 'src/app/shared/components/element/header/header.component';
import { getCampaignDetails } from '../../../state/quests.actions';
import { selectCampaignById } from '../../../state/quests.selector';
import { QuestsCardComponent } from '../../elements/quests-card/quests-card.component';

@Component({
    selector: 'app-campaign',
    templateUrl: './campaign.component.html',
    styleUrls: ['./campaign.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [CommonModule, HeaderComponent, QuestsCardComponent]
})
export class CampaignComponent implements OnInit {
  private readonly _router = inject(Router);
  private readonly _ref = inject(ChangeDetectorRef);
  private readonly _route = inject(ActivatedRoute);
  private readonly _store = inject(Store<AppState>);

  protected campaign$?: Observable<Campaign | undefined>;
  protected campaignId?: string | null;

  ngOnInit(): void {
    this._route.queryParamMap.subscribe((params) => {
      this.campaignId = params.get('campaignId');
      if (this.campaignId) {
        this._store.dispatch(getCampaignDetails({ campaignId: this.campaignId }));
        this.campaign$ = this._store.select(selectCampaignById(this.campaignId));
      }
    });
  }

  openQuestDetails(quest: Quest): void {
    this._router.navigate(['quests/quests-details'], {
      state: {
        quest,
        campaignId: this.campaignId,
      },
    });
  }

  completedQuests(quests?: Quest[]): Quest[] | undefined {
    return quests?.filter((quest) => quest.completedTasks === quest.totalTasks);
  }

  pendingQuests(quests?: Quest[]): Quest[] | undefined {
    return quests?.filter((quest) => quest.completedTasks !== quest.totalTasks);
  }
}
