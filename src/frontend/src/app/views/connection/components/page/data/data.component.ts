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
import { Observable, Subscription, take } from 'rxjs';
import { Category, Platform } from 'src/app/core/interfaces/platform';
import { DataService } from 'src/app/core/services/data.service';
import { AppState } from 'src/app/shared/+state/states/app.state';
import { BottomNavigationComponent } from 'src/app/shared/components/element/bottom-navigation/bottom-navigation.component';
import { ConnectionSuccessComponent } from 'src/app/shared/components/element/connection-success/connection-success.component';
import { ErrorComponent } from 'src/app/shared/components/element/error/error.component';
import { HeaderComponent } from 'src/app/shared/components/element/header/header.component';

import { AnalyticsService } from 'src/app/shared/services/analytics.service';
import {
  setUpAccountSuccess,
  verifyCodeFailed,
  verifyCodeSuccess,
} from '../../../state/data.actions';
import { getCategories } from '../../../state/data.selector';
import { PlatformCardComponent } from '../../elements/platform-card/platform-card.component';

@Component({
    selector: 'app-data',
    templateUrl: './data.component.html',
    styleUrls: ['./data.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        CommonModule,
        HeaderComponent,
        PlatformCardComponent,
        BottomNavigationComponent,
        ConnectionSuccessComponent,
        ErrorComponent,
    ]
})
export class DataComponent implements OnInit, OnDestroy {
  activeFilter?: string;

  private _analyticsService = inject(AnalyticsService);
  private _dataService = inject(DataService);
  private _bottomSheet = inject(MatBottomSheet);
  private _router = inject(Router);
  private _actionsSubject = inject(ActionsSubject);
  private _successSubscription?: Subscription;
  private _failureSubscription?: Subscription;
  private _store = inject(Store<AppState>);
  private _ref = inject(ChangeDetectorRef);
  categories$: Observable<Category[]> = this._store.select(getCategories);

  constructor() {
    this._successSubscription = this._actionsSubject
      .pipe(ofType(...[verifyCodeSuccess, setUpAccountSuccess]), take(1))
      .subscribe((x) => {
        setTimeout(() => {
          if (this._successSubscription) {
            this.openSuccessBottomSheet(x.platform);
          }
        }, 1000);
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
    this._successSubscription?.unsubscribe();
    this._failureSubscription?.unsubscribe();
  }

  ngOnInit() {}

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
    this._analyticsService.log('data_page_data_setup', {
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
}
