import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, NgZone, OnInit } from '@angular/core';
import { NavigationEnd, NavigationStart, Router, RouterModule } from '@angular/router';
import { App, URLOpenListenerEvent } from '@capacitor/app';
import { Device as CapacitorDevice } from '@capacitor/device';
import { BranchDeepLinks, BranchInitEvent } from 'capacitor-branch-deep-links';
import { Device } from 'src/plugins/nativePlugins';
import { AuthService } from './core/services/auth.service';
import { LoaderService } from './core/services/loader.service';
import { AnalyticsService } from './shared/services/analytics.service';
import { NotificationService } from './shared/services/notification.service';
import { AblyService } from './shared/services/ably.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
  imports: [CommonModule, RouterModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent implements OnInit {
  title = 'Datalayer AI';
  branchParams?: string;

  private _authService = inject(AuthService);
  private _router = inject(Router);
  public loader = inject(LoaderService);
  private _analyticsService = inject(AnalyticsService);
  private _notificationService = inject(NotificationService);
  private _ablyService = inject(AblyService);

  constructor(private router: Router, private zone: NgZone) {
    App.addListener('backButton', ({ canGoBack }) => {
      if (canGoBack && this._router.url !== '/connection/home' && this._router.url !== '/auth') {
        window.history.back();
      } else {
        App.exitApp();
      }
    });
    this.initializeApp();
    this._notificationService.checkNotificationPermission();
  }

  initializeApp() {
    console.log('Version: 1.0.0');

    App.addListener('appUrlOpen', (event: URLOpenListenerEvent) => {
      this.zone.run(() => {
        const slug = event.url.split('.app').pop();
        if (slug) {
          this.router.navigateByUrl(slug);
        } else {
          this._router.navigate(['auth'], { replaceUrl: true });
        }
      });
    });

    BranchDeepLinks.addListener('init', async (event: BranchInitEvent) => {
      const isAuthenticated = await this._authService.isAuthenticated();
      // User is logged in.
      if (isAuthenticated) {
      } else {
      }

      // Retrieve deeplink keys from 'referringParams' and evaluate the values to determine where to route the user
      // Check '+clicked_branch_link' before deciding whether to use your Branch routing logic
      if (event.referringParams['+clicked_branch_link'] && event.referringParams['referral_code']) {
        const referralCode = event.referringParams['referral_code'];
        await this._authService.setReferralCode(referralCode);
      }
      this.branchParams = JSON.stringify(event.referringParams);
    });

    BranchDeepLinks.addListener('initError', (error: any) => {
      console.error(error);
    });
  }

  async ngOnInit() {
    const isAuthenticated = await this._authService.isAuthenticated();
    const isProfileCreated = await this._authService.isProfileCreated();
    if (isAuthenticated && isProfileCreated) {
      this._router.navigate(['connection/home'], { replaceUrl: true });
    } else if (isAuthenticated) {
      this._router.navigate(['auth/create-account'], { replaceUrl: true });
    } else {
      this._router.navigate(['auth'], { replaceUrl: true });
    }
    const deviceInfo = await CapacitorDevice.getId();
    this._authService.setDeviceId(deviceInfo.identifier);

    this._router.events.subscribe((event) => {
      if (event instanceof NavigationStart) {
        const routeUrl = `from${this._router.url.replaceAll('/', '_')}_to${event.url.replaceAll(
          '/',
          '_',
        )}`;
        this._analyticsService.log('navigation', {
          routeUrl,
        });
      }
      if (!(event instanceof NavigationEnd)) {
        return;
      }
      document.body.scrollTo({
        top: 0,
        behavior: 'smooth',
      });
    });

    Device.getDeviceInfo().then((carrier: { carrier: string }) => {
      this._authService.setCarrier(carrier.carrier);
    });

    await this._authService.setDevice();
  }
}
