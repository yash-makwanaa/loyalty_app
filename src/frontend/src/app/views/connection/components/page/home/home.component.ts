import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnDestroy,
  OnInit,
  inject,
} from '@angular/core';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import { Router } from '@angular/router';
import { ofType } from '@ngrx/effects';
import { ActionsSubject, Store } from '@ngrx/store';
import confetti from 'canvas-confetti';
import { Subscription, take } from 'rxjs';
import { Platform } from 'src/app/core/interfaces/platform';
import { DataService } from 'src/app/core/services/data.service';
import { AppState } from 'src/app/shared/+state/states/app.state';
import { BottomNavigationComponent } from 'src/app/shared/components/element/bottom-navigation/bottom-navigation.component';
import { ConnectionSuccessComponent } from 'src/app/shared/components/element/connection-success/connection-success.component';
import { ErrorComponent } from 'src/app/shared/components/element/error/error.component';
import { HeaderComponent } from 'src/app/shared/components/element/header/header.component';
import { PopularAgentsComponent } from 'src/app/shared/components/element/popular-agents/popular-agents.component';
import { ReferralComponent } from 'src/app/shared/components/element/referral/referral.component';
import { AnalyticsService } from 'src/app/shared/services/analytics.service';
import {
  claimRewardSuccess,
  getPlatformsData,
  getRewards,
  setUpAccountSuccess,
  verifyCodeFailed,
  verifyCodeSuccess,
} from '../../../state/data.actions';
import { getLabels } from '../../../state/home.selector';
import { DailyLoginCardComponent } from '../../elements/daily-login-card/daily-login-card.component';
import { FeaturedCardComponent } from '../../elements/featured-card/featured-card.component';
import { PlatformCardComponent } from '../../elements/platform-card/platform-card.component';
import { RewardsProgressComponent } from '../../elements/rewards-progress/rewards-progress.component';
import { AgentWorkflowSelectorComponent } from '../../../../ai/components/elements/agent-workflow-selector/agent-workflow-selector.component';
import { ChainConfig, ChainRegistryService } from '../../../services/chain-registry.service';
import { TrendingHomeComponent } from '../../elements/trending-home/trending-home.component';
import { PredictionsHomeComponent } from '../../elements/predictions-home/predictions-home.component';
import { GroupsHomeComponent } from '../../elements/groups-home/groups-home.component';
@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    ConnectionSuccessComponent,
    ErrorComponent,
    HeaderComponent,
    RewardsProgressComponent,
    PopularAgentsComponent,
    DailyLoginCardComponent,
    TrendingHomeComponent,
    PredictionsHomeComponent,
    GroupsHomeComponent,
    BottomNavigationComponent,
    ReferralComponent,
    PlatformCardComponent,
    FeaturedCardComponent,
    AgentWorkflowSelectorComponent,
  ],
})
export class HomeComponent implements OnInit, OnDestroy {
  private _analyticsService = inject(AnalyticsService);
  private _dataService = inject(DataService);
  private _bottomSheet = inject(MatBottomSheet);
  private _router = inject(Router);
  private _actionsSubject = inject(ActionsSubject);
  private _successSubscription?: Subscription;
  private _failureSubscription?: Subscription;
  private _claimDailyRewardsSubscription?: Subscription;
  private _store = inject(Store<AppState>);
  private _ref = inject(ChangeDetectorRef);
  private _chainRegistryService = inject(ChainRegistryService);
  showModal = false;
  chains: (ChainConfig & { symbol: string })[] = [];
  labels$ = this._store.select(getLabels);

  constructor() {
    this._successSubscription = this._actionsSubject
      .pipe(ofType(...[verifyCodeSuccess, setUpAccountSuccess]), take(1))
      .subscribe((x) => {
        if (this._successSubscription) {
          this.openSuccessBottomSheet(x.platform);
        }
      });

    this._claimDailyRewardsSubscription = this._actionsSubject
      .pipe(ofType(claimRewardSuccess))
      .subscribe((x) => {
        if (this._claimDailyRewardsSubscription) {
          confetti({
            particleCount: 100,
            spread: 70,
            origin: { y: 0.6 },
          });
        }
      });

    this._failureSubscription = this._actionsSubject
      .pipe(ofType(verifyCodeFailed), take(1))
      .subscribe((x) => {
        if (this._failureSubscription) {
          this.openFailureBottomSheet(x.error);
        }
      });
  }
  ngOnDestroy(): void {
    this._claimDailyRewardsSubscription?.unsubscribe();
    this._successSubscription?.unsubscribe();
    this._failureSubscription?.unsubscribe();
  }

  ngOnInit() {
    this._store.dispatch(getPlatformsData());
    this._store.dispatch(getRewards());
    this._chainRegistryService.loadChainMap().subscribe();
  }

  openSuccessBottomSheet(platform: Platform) {
    const dataBottomSheetRef = this._bottomSheet.open(ConnectionSuccessComponent, {
      data: { points: platform.active_bonus },
    });
    dataBottomSheetRef
      .afterDismissed()
      .pipe(take(1))
      .subscribe((_) => {
        this.viewData(platform);
      });
    this._ref.detectChanges();
  }

  openFailureBottomSheet(err: any) {
    this._bottomSheet.open(ErrorComponent, {
      data: { error1: true, message: err },
    });
  }

  openSetup(platform: Platform) {
    this._analyticsService.log('home_page_data_setup', {
      platform_name: platform.display_name,
    });
    this._dataService.setUpDataConnection(platform);
  }

  viewData(platform: Platform) {
    this._router.navigate(['connection/my-data'], {
      state: { platform: platform },
    });
  }

  openProfile() {
    this._router.navigate(['connection/profile']);
  }

  goToReferralPage() {
    this._router.navigate(['connection/referral']);
  }

  goToDataPage() {
    this._router.navigate(['/connection/data']);
  }
}
