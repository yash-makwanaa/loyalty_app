import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnInit,
  inject,
} from '@angular/core';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { AppState } from 'src/app/shared/+state/states/app.state';
import { BottomNavigationComponent } from 'src/app/shared/components/element/bottom-navigation/bottom-navigation.component';
import { HeaderComponent } from 'src/app/shared/components/element/header/header.component';
import { CampaignCardComponent } from './components/elements/campaign-card/campaign-card.component';
import { getCampaigns } from './state/quests.actions';
import { selectCampaigns } from './state/quests.selector';

@Component({
    selector: 'app-quests',
    templateUrl: './quests.component.html',
    styleUrls: ['./quests.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [CommonModule, HeaderComponent, CampaignCardComponent, BottomNavigationComponent]
})
export class QuestsComponent implements OnInit {
  private readonly _router = inject(Router);
  private readonly _ref = inject(ChangeDetectorRef);
  private readonly _store = inject(Store<AppState>);

  protected readonly campaigns$ = this._store.select(selectCampaigns);

  ngOnInit(): void {
    this._store.dispatch(getCampaigns());
  }

  openProfile(): void {
    this._router.navigate(['connection/profile']);
  }

  openCampaignDetails(campaignId: string): void {
    this._router.navigate(['quests/campaign'], {
      queryParams: { campaignId },
    });
  }
}
