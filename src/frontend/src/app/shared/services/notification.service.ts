import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { Capacitor } from '@capacitor/core';
import {
  ActionPerformed as LocalActionPerformed,
  LocalNotifications,
  ScheduleOptions,
} from '@capacitor/local-notifications';
import {
  ActionPerformed as PushActionPerformed,
  PushNotifications,
  PushNotificationSchema,
  Token,
} from '@capacitor/push-notifications';
import { Store } from '@ngrx/store';
import { take } from 'rxjs';
import { AuthService } from 'src/app/core/services/auth.service';
import { StorageService } from 'src/app/core/services/storage.service';
import { getPlatformByKey } from 'src/app/views/connection/state/data.selector';

@Injectable({
  providedIn: 'root',
})
export class NotificationService {
  private _storageService = inject(StorageService);
  private _authService = inject(AuthService);
  private _router = inject(Router);
  private _store = inject(Store);
  private audio: HTMLAudioElement;
  constructor() {
    this.audio = new Audio('assets/sounds/mic-click.wav');
  }

  playSound(): void {
    this.audio.currentTime = 0;
    this.audio.play().catch((error) => {});
  }

  navigateBasedOnNotificationPermissions() {
    if (Capacitor.getPlatform() !== 'web') {
      PushNotifications.checkPermissions().then((permission) => {
        if (permission.receive === 'granted') {
          this.registerNotifications().then(() => {
            this._router.navigate(['connection/home'], { replaceUrl: true });
          });
        } else if (permission.receive === 'denied') {
          this._router.navigate(['connection/home'], { replaceUrl: true });
        } else {
          this._router.navigate(['/auth/notification'], { replaceUrl: true });
        }
      });
    } else {
      this._router.navigate(['connection/home'], { replaceUrl: true });
    }
  }

  registerNotifications(): Promise<void> {
    return new Promise((resolve) => {
      const isPushNotificationsAvailable = Capacitor.isPluginAvailable('PushNotifications');
      if (isPushNotificationsAvailable) {
        // Request permission to use push notifications
        // iOS will prompt user and return if they granted permission or not
        // Android will just grant without prompting
        PushNotifications.requestPermissions().then(async (result) => {
          await this._storageService.setItem('cashoNotificationState', result.receive);
          if (result.receive === 'granted') {
            await this.addNotificationListeners();
            // Register with Apple / Google to receive push via APNS/FCM
            await PushNotifications.register();
            resolve();
          } else {
            // Show some error
            resolve();
          }
        });
      } else {
        resolve();
      }
    });
  }

  async addNotificationListeners() {
    const isPushNotificationsAvailable = Capacitor.isPluginAvailable('PushNotifications');

    if (isPushNotificationsAvailable) {
      // On success, we should be able to receive notifications
      PushNotifications.addListener('registration', async (token: Token) => {
        const tokenValue = await this._authService.isAuthenticated();
        if (tokenValue?.user_id) {
          this._authService.sendFCMToken(tokenValue.user_id, token.value).subscribe();
        }
      });

      // Some issue with our setup and push will not work
      PushNotifications.addListener('registrationError', (error: any) => {
        alert('Error on registration: ' + JSON.stringify(error));
      });
    }

    // Show us the notification payload if the app is open on our device
    await PushNotifications.addListener(
      'pushNotificationReceived',
      (notification: PushNotificationSchema) => {
        var options: ScheduleOptions = {
          notifications: [
            {
              title: notification.title ?? '',
              body: notification.body ?? '',
              id: 1,
              extra: notification.data,
            },
          ],
        };

        LocalNotifications.schedule(options);
      },
    );

    await LocalNotifications.addListener(
      'localNotificationActionPerformed',
      async (notification: LocalActionPerformed) => {
        const action = notification.notification.extra.action;
        const actionType = notification.notification.extra.actionType;
        const platformKey = notification.notification.extra.platformKey;
        await this.handlePush(action, actionType, platformKey);
      },
    );

    // Method called when tapping on a notification
    await PushNotifications.addListener(
      'pushNotificationActionPerformed',
      async (notification: PushActionPerformed) => {
        const action = notification.notification.data.action;
        const actionType = notification.notification.data.actionType;
        const platformKey = notification.notification.data.platformKey;
        await this.handlePush(action, actionType, platformKey);
      },
    );
  }

  async checkNotificationPermission() {
    const result = await PushNotifications.checkPermissions();

    const cashoNotificationState = await this._storageService.getItem<string>(
      'cashoNotificationState',
    );
    if (result.receive === 'granted' && cashoNotificationState !== result.receive) {
      await this.registerNotifications();
    } else if (result.receive === 'denied') {
      await this.removeListeners();
    }
    await this._storageService.setItem('cashoNotificationState', result.receive);
    return result.receive === 'granted';
  }

  async handlePush(action: string, actionType: string, platformKey: string) {
    if (action === 'MY_DATA' && actionType === 'REDIRECT')
      this._store
        .select(getPlatformByKey(platformKey))
        .pipe(take(1))
        .subscribe((platform) => {
          this._router.navigate(['connection/my-data'], {
            state: { platform: platform },
          });
        });
  }

  async removeListeners() {
    await PushNotifications.unregister();
    await LocalNotifications.removeAllListeners();
    await PushNotifications.removeAllListeners();
  }
}
