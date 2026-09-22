import { AsyncPipe, CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, Input, OnInit } from '@angular/core';
import { Store } from '@ngrx/store';
import { combineLatest, interval, map, Observable } from 'rxjs';
import { Platform } from 'src/app/core/interfaces/platform';
import { Point } from 'src/app/core/interfaces/reward';
import { User } from 'src/app/core/interfaces/user';
import { AppState } from 'src/app/shared/+state/states/app.state';
import { getUser } from 'src/app/views/onboarding/state/user.selector';

@Component({
    selector: 'app-points-card',
    templateUrl: './points-card.component.html',
    styleUrls: ['./points-card.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [CommonModule, AsyncPipe]
})
export class PointsCardComponent implements OnInit {
  private _store = inject(Store<AppState>);

  @Input() platform?: Platform;
  @Input() points?: Point;
  @Input() isRewardsProcessed?: boolean;
  totalPoints$?: Observable<string | undefined>;
  user$: Observable<User> = this._store.select(getUser);

  ngOnInit(): void {
    this.totalPoints$ = combineLatest([this.user$, interval(1000)]).pipe(
      map(([user]) => {
        return this._getTotalRewards(user);
      }),
    );
  }

  private _getTotalRewards(user: User) {
    let totalRewards = this.points?.value || 0;
    if (user.connections && this.platform) {
      const connection = user.connections[this.platform.platform_key];
      if (connection.accounts && connection.active_bonus) {
        const rewardsPerSec = connection.active_bonus / (24 * 60 * 60);
        const currentDate = new Date();
        const cutoffTime = new Date();
        cutoffTime.setUTCHours(0, 0, 0, 0);

        for (const account of connection.accounts) {
          if (account.state === 'view') {
            const connectionTime = new Date(account.last_activated || '');
            const referenceTime = connectionTime > cutoffTime ? connectionTime : cutoffTime;
            const differenceInMillis = Math.max(currentDate.getTime() - referenceTime.getTime(), 0);
            const totalSeconds = Math.floor(differenceInMillis / 1000);
            const rewardsCollected = rewardsPerSec * totalSeconds;
            totalRewards += rewardsCollected;
          }
        }
      }
    }
    return totalRewards.toFixed(2);
  }
}
