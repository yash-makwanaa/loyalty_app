import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AppState } from '@capacitor/app';
import { Store } from '@ngrx/store';
import { take } from 'rxjs';
import { HeaderComponent } from 'src/app/shared/components/element/header/header.component';
import { AnalyticsService } from 'src/app/shared/services/analytics.service';
import { NotificationService } from 'src/app/shared/services/notification.service';
import { getUser } from '../../../state/user.selector';

@Component({
    selector: 'app-notification',
    templateUrl: './notification.component.html',
    styleUrls: ['./notification.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [CommonModule, HeaderComponent]
})
export class NotificationComponent {
  private _router = inject(Router);
  private _store = inject(Store<AppState>);
  private _analyticsService = inject(AnalyticsService);
  private _notificationService = inject(NotificationService);

  allowNotifications() {
    this._notificationService.registerNotifications().then(() => {
      this.goToHome();
    });
  }

  goToHome() {
    this._store
      .select(getUser)
      .pipe(take(1))
      .subscribe((user) => {
        this._analyticsService.setUserProperties({
          user_id: user.user_id,
          display_name: user.display_name,
          phone_number: user.phone_number,
          country_code: user.country?.code,
          first_name: user.first_name,
          last_name: user.last_name,
        });
        if (user.user_id) {
          this._analyticsService.setUserID(user.user_id);
        }
      });
    this._router.navigate(['connection/home'], { replaceUrl: true });
  }
}
