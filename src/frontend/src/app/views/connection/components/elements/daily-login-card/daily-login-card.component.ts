import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnInit,
  inject,
} from '@angular/core';
import { Store } from '@ngrx/store';
import { Observable, combineLatest, interval, map } from 'rxjs';
import { User } from 'src/app/core/interfaces/user';
import { AppState } from 'src/app/shared/+state/states/app.state';
import { AnalyticsService } from 'src/app/shared/services/analytics.service';
import { getUser } from 'src/app/views/onboarding/state/user.selector';
import { claimReward } from '../../../state/data.actions';

@Component({
    selector: 'app-daily-login-card',
    templateUrl: './daily-login-card.component.html',
    styleUrls: ['./daily-login-card.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [CommonModule]
})
export class DailyLoginCardComponent implements OnInit {
  private _store = inject(Store<AppState>);
  private _ref = inject(ChangeDetectorRef);
  private _analyticsService = inject(AnalyticsService);
  user$: Observable<User> = this._store.select(getUser);
  remainingTime$?: Observable<number>;
  claimed?: boolean;
  remainingTime?: string;

  ngOnInit(): void {
    this.remainingTime$ = combineLatest([this.user$, interval(1000)]).pipe(
      map(([user]) => {
        if (!user.dailyRewardClaimedAt) return 0;
        const currentTime = new Date().getTime();
        const nextClaimTime = user.dailyRewardClaimedAt + 24 * 60 * 60 * 1000;
        return Math.max(0, nextClaimTime - currentTime);
      }),
    );

    this.remainingTime$.subscribe((time) => {
      this.claimed = time > 0;
      this.remainingTime = this.getTimeRemaining(time);
      this._ref.detectChanges();
    });
  }

  getTimeRemaining(timeDifference: number) {
    const totalSeconds = Math.floor(timeDifference / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    const formattedHours = String(hours).padStart(2, '0');
    const formattedMinutes = String(minutes).padStart(2, '0');
    const formattedSeconds = String(seconds).padStart(2, '0');

    return `${formattedHours}:${formattedMinutes}:${formattedSeconds}`;
  }

  onClaim() {
    this._analyticsService.log('claim_daily_reward');
    this._store.dispatch(claimReward());
  }
}
