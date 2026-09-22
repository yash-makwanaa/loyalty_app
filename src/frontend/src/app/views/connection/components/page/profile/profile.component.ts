import { AsyncPipe, CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ElementRef,
  OnInit,
  ViewChild,
  inject,
} from '@angular/core';
import { MatBottomSheet, MatBottomSheetModule } from '@angular/material/bottom-sheet';
import { Router, RouterModule } from '@angular/router';
import { Capacitor } from '@capacitor/core';
import { Store } from '@ngrx/store';
import { AndroidSettings, IOSSettings, NativeSettings } from 'capacitor-native-settings';
import { Observable, take } from 'rxjs';
import { User } from 'src/app/core/interfaces/user';
import { AuthService } from 'src/app/core/services/auth.service';
import { DataService } from 'src/app/core/services/data.service';
import { AppState } from 'src/app/shared/+state/states/app.state';
import { HeaderComponent } from 'src/app/shared/components/element/header/header.component';
import { AnalyticsService } from 'src/app/shared/services/analytics.service';
import { NotificationService } from 'src/app/shared/services/notification.service';
import { getUser } from 'src/app/views/onboarding/state/user.selector';
import { LogoutPlugin } from 'src/plugins/nativePlugins';
import { getProfile } from '../../../state/data.actions';
import { DeleteAccountComponent } from '../../elements/delete-account/delete-account.component';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    HeaderComponent,
    MatBottomSheetModule,
    AsyncPipe,
    DeleteAccountComponent,
    RouterModule,
  ],
})
export class ProfileComponent implements OnInit {
  private _authService = inject(AuthService);
  private _dataService = inject(DataService);
  private _notificationService = inject(NotificationService);
  private _store = inject(Store<AppState>);
  private _router = inject(Router);
  private _analyticsService = inject(AnalyticsService);
  private _bottomSheet = inject(MatBottomSheet);
  private _ref = inject(ChangeDetectorRef);
  user$?: Observable<User> = this._store.select(getUser);
  private _userId?: string;
  @ViewChild('notificationToggle', { static: false }) notificationToggle!: ElementRef;
  notificationsEnabled: boolean = false;

  async ngOnInit(): Promise<void> {
    const token = await this._authService.isAuthenticated();
    this._userId = token?.user_id;
    if (token?.user_id) this._store.dispatch(getProfile({ userId: token.user_id }));
    await this.checkNotificationPermission();
  }

  async logout() {
    this._analyticsService.setUserProperties({
      user_id: undefined,
      display_name: undefined,
      phone_number: undefined,
      country_code: undefined,
      first_name: undefined,
      last_name: undefined,
    });
    this._analyticsService.setUserID(null);

    this._analyticsService.log('logout', {
      user_id: this._userId,
    });

    LogoutPlugin.logout();
    await this._authService.logout();
    await this._notificationService.removeListeners();
  }

  openPersonalDetails() {
    this._router.navigate(['/connection/personal-details']);
  }

  openReferral() {
    this._router.navigate(['/connection/referral']);
  }

  openDeleteAccount() {
    const deleteAccountBottomSheetRef = this._bottomSheet.open(DeleteAccountComponent, {
      panelClass: 'delete-account-container',
    });
    deleteAccountBottomSheetRef
      .afterDismissed()
      .pipe(take(1))
      .subscribe((consent) => {
        if (consent) this.deleteAccount();
      });
  }

  async deleteAccount() {
    const token = await this._authService.isAuthenticated();
    if (token?.user_id) {
      this._dataService.deleteAccount(token.user_id).subscribe(async () => {
        LogoutPlugin.logout();
        await this._authService.forceLogout();
        await this._notificationService.removeListeners();
      });
    }
  }

  async toggleNotifications(event: Event) {
    const target = event.target as HTMLInputElement;
    this.goToSettings(target);
  }

  goToSettings(target: HTMLInputElement) {
    if (Capacitor.getPlatform() === 'android') {
      NativeSettings.openAndroid({
        option: AndroidSettings.AppNotification,
      }).then(async (x: any) => {
        await this.updateNotificationPermission(target);
      });
    } else if (Capacitor.getPlatform() === 'ios') {
      NativeSettings.openIOS({
        option: IOSSettings.Notifications,
      }).then(async (x: any) => {
        await this.updateNotificationPermission(target);
      });
    }
  }

  async updateNotificationPermission(target: HTMLInputElement) {
    await this.checkNotificationPermission();
    target.checked = this.notificationsEnabled;
    return;
  }

  async checkNotificationPermission() {
    this.notificationsEnabled = await this._notificationService.checkNotificationPermission();
    this._ref.detectChanges();
  }


  openWallet() {
    this._router.navigate(['/ai/agent-wallet']);
  }


  openAgentStore() {
    this._router.navigate(['connection/agent-store']);
  }

  openConnections() {
    this._router.navigate(['connection/data']);
  }

  openSignals() {
    this._router.navigate(['ai/signals']);
  }

  openNewsFeed() {
    this._router.navigate(['ai/news-feed']);
  }

  openPerpsorders() {
    this._router.navigate(['/ai/perps-orders']);
  }

  openAIResearch() {
    this._router.navigate(['/ai/research-token']);
  }

  openPolyMarket() {
    this._router.navigate(['/ai/polymarket-orders']);
  }
}
