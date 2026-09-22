import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  NgZone,
  OnDestroy,
  OnInit,
  inject,
} from '@angular/core';
import { MatBottomSheet, MatBottomSheetModule } from '@angular/material/bottom-sheet';
import { Router } from '@angular/router';
import { ofType } from '@ngrx/effects';
import { ActionsSubject, Store } from '@ngrx/store';
import { Observable, Subscription, take } from 'rxjs';
import { Platform, PlatformDetails, PlatformItem } from 'src/app/core/interfaces/platform';
import { Point } from 'src/app/core/interfaces/reward';
import { DataService } from 'src/app/core/services/data.service';
import { AppState } from 'src/app/shared/+state/states/app.state';
import { ConnectionSuccessComponent } from 'src/app/shared/components/element/connection-success/connection-success.component';
import { ErrorComponent } from 'src/app/shared/components/element/error/error.component';
import { HeaderComponent } from 'src/app/shared/components/element/header/header.component';
import { AnalyticsService } from 'src/app/shared/services/analytics.service';
import {
  deactivateAccount,
  deactivateAccountSuccess,
  getPlatformDataSuccess,
  getPlatformDetails,
  setUpAccountSuccess,
  verifyCodeFailed,
  verifyCodeSuccess,
} from '../../../state/data.actions';
import { selectPlatformDetails } from '../../../state/data.selector';
import { ConnectionCardComponent } from '../../elements/connection-card/connection-card.component';
import { EmailCardComponent } from '../../elements/email-card/email-card.component';
import { HistorySummaryComponent } from '../../elements/history-summary/history-summary.component';
import { LinkedAccountsComponent } from '../../elements/linked-accounts/linked-accounts.component';
import { PointsCardComponent } from '../../elements/points-card/points-card.component';
import { RewardsContentCardComponent } from '../../elements/rewards-content-card/rewards-content-card.component';
import { SubPlatformsComponent } from '../../elements/sub-platforms/sub-platforms.component';
import { TimeRemainingComponent } from '../../elements/time-remaining/time-remaining.component';

@Component({
    selector: 'app-my-data',
    templateUrl: './my-data.component.html',
    styleUrls: ['./my-data.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        CommonModule,
        HeaderComponent,
        LinkedAccountsComponent,
        EmailCardComponent,
        PointsCardComponent,
        RewardsContentCardComponent,
        SubPlatformsComponent,
        TimeRemainingComponent,
        MatBottomSheetModule,
        ConnectionSuccessComponent,
        ErrorComponent,
        HistorySummaryComponent,
        PointsCardComponent,
        ConnectionCardComponent,
    ]
})
export class MyDataComponent implements OnInit, OnDestroy {
  showSlider: boolean = false;
  private _router = inject(Router);
  private _dataService = inject(DataService);
  private _bottomSheet = inject(MatBottomSheet);
  private _actionsSubject = inject(ActionsSubject);
  private _successSubscription?: Subscription;
  private _failureSubscription?: Subscription;
  private _getPlatformDataSubscription?: Subscription;
  private _analyticsService = inject(AnalyticsService);
  private _store = inject(Store<AppState>);
  private _ngZone = inject(NgZone);
  private _deactivateAccountSubscription?: Subscription;
  platformDetails$?: Observable<PlatformDetails>;
  platform?: Platform;
  private _ref = inject(ChangeDetectorRef);
  points?: Point;
  isRewardsProcessed: boolean = false;

  constructor() {
    this.platform = this._router.getCurrentNavigation()?.extras.state?.['platform'];
    if (this.platform?.platform_key) {
      this._store.dispatch(getPlatformDetails({ platform: this.platform.platform_key }));
      this.platformDetails$ = this._store.select(selectPlatformDetails(this.platform.platform_key));
    }

    this._successSubscription = this._actionsSubject
      .pipe(ofType(...[setUpAccountSuccess, verifyCodeSuccess]))
      .subscribe((x) => {
        setTimeout(() => {
          if (this._successSubscription) {
            this.openSuccessBottomSheet(x.platform);
          }
        }, 1000);
      });

    this._getPlatformDataSubscription = this._actionsSubject
      .pipe(ofType(getPlatformDataSuccess))
      .subscribe((data) => {
        if (this._getPlatformDataSubscription && this.platform) {
          this._getRewardPoints(data.platformDetails, this.platform);
        }
      });

    this._deactivateAccountSubscription = this._actionsSubject
      .pipe(ofType(deactivateAccountSuccess))
      .subscribe((_) => {
        if (this._deactivateAccountSubscription && this.platform?.platform_key) {
          this._store.dispatch(getPlatformDetails({ platform: this.platform.platform_key }));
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
    this._deactivateAccountSubscription?.unsubscribe();
    this._successSubscription?.unsubscribe();
    this._failureSubscription?.unsubscribe();
    this._getPlatformDataSubscription?.unsubscribe();
  }
  ngOnInit(): void {}

  openSuccessBottomSheet(platform: Platform) {
    const dataBottomSheetRef = this._bottomSheet.open(ConnectionSuccessComponent, {
      data: { points: platform.active_bonus },
    });
    dataBottomSheetRef
      .afterDismissed()
      .pipe(take(1))
      .subscribe((_) => {
        this._store.dispatch(getPlatformDetails({ platform: platform.platform_key }));
      });
    this._ref.detectChanges();
  }

  openFailureBottomSheet(err: any) {
    this._bottomSheet.open(ErrorComponent, {
      data: { error1: true, message: err },
    });
  }

  getRemainingDays(platformDetails: PlatformDetails) {
    const currentDate = new Date();
    const nextSync = new Date(platformDetails?.timer?.next_sync ?? '');
    const diffTime = nextSync.getTime() - currentDate.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  }

  openHistory(platformItem: PlatformItem) {
    this._router.navigate(['connection/sub-platform-history'], {
      state: {
        platform: this.platform,
        platformItem: platformItem,
      },
    });
  }

  goToHistory() {
    this._router.navigate(['connection/platform-history'], {
      state: {
        platform: this.platform,
      },
    });
  }

  setUpAccount(resync: boolean = false, is_consent?: boolean) {
    if (resync)
      this._analyticsService.log('my_data_page_resync', {
        platform_name: this.platform?.display_name,
      });
    else
      this._analyticsService.log('my_data_page_add_account', {
        platform_name: this.platform?.display_name,
      });
    if (this.platform) this._dataService.setUpDataConnection(this.platform, is_consent);
  }

  deactivateAccount(email: string) {
    this._analyticsService.log('my_data_page_remove_account', {
      platform_name: this.platform?.display_name,
    });
    const dataBottomSheetRef = this._bottomSheet.open(ErrorComponent, {
      data: {
        disconnectAccount: true,
        dataType: this.platform?.template_variables.data_type,
        accountType: this.platform?.display_name,
        imgSrc: this.platform?.icon,
      },
    });
    dataBottomSheetRef.afterDismissed().subscribe((consent) => {
      if (consent === true && this.platform) {
        this._store.dispatch(deactivateAccount({ platform: this.platform, email: email }));
      }
    });
  }

  private _getRewardPoints(platformDetails: PlatformDetails, platform: Platform) {
    this._dataService
      .getPlatformRewards(platform.platform_key)
      .pipe(take(1))
      .subscribe((data) => {
        platformDetails.accounts?.connected_accounts?.forEach((account) => {
          const lastRewardsUpdated = new Date(account.last_rewards_updated ?? '');
          const lastUpdate = new Date(data.last_updated ?? '');
          if (lastRewardsUpdated <= lastUpdate) {
            this.isRewardsProcessed = true;
            return;
          }
        });
        this.points = data;
        this._ref.detectChanges();
      });
    this._ref.detectChanges();
  }
}
