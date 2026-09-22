import { CommonModule } from '@angular/common';
import { Component, EventEmitter, inject, OnInit, Output } from '@angular/core';
import { Store } from '@ngrx/store';
import { combineLatest, interval, map, Observable } from 'rxjs';
import { User } from 'src/app/core/interfaces/user';
import { AppState } from 'src/app/shared/+state/states/app.state';
import { getUser } from 'src/app/views/onboarding/state/user.selector';

@Component({
    selector: 'app-coins-card',
    templateUrl: './coins-card.component.html',
    styleUrls: ['./coins-card.component.scss'],
    imports: [CommonModule]
})
export class CoinsCardComponent implements OnInit {
  @Output() onCashOutClicked = new EventEmitter<void>();

  private readonly _store = inject(Store<AppState>);

  protected readonly user$ = this._store.select(getUser);
  protected totalPoints$?: Observable<string>;

  ngOnInit(): void {
    this.totalPoints$ = combineLatest([this.user$, interval(1000)]).pipe(
      map(([user]) => this._getTotalRewards(user)),
    );
  }

  private _getTotalRewards(user: User): string {
    let totalRewards = user.total_rewards || 0;

    if (user.connections) {
      for (const connection of Object.values(user.connections)) {
        if (connection.accounts && connection.active_bonus) {
          const rewardsPerSec = connection.active_bonus / (24 * 60 * 60);
          const currentDate = new Date();
          const cutoffTime = new Date();
          cutoffTime.setUTCHours(0, 0, 0, 0);

          for (const account of connection.accounts) {
            if (account.state === 'view') {
              const connectionTime = new Date(account.last_activated || '');
              const referenceTime = connectionTime > cutoffTime ? connectionTime : cutoffTime;
              const differenceInMillis = Math.max(
                currentDate.getTime() - referenceTime.getTime(),
                0,
              );
              const totalSeconds = Math.floor(differenceInMillis / 1000);
              const rewardsCollected = rewardsPerSec * totalSeconds;
              totalRewards += rewardsCollected;
            }
          }
        }
      }
    }
    return totalRewards.toFixed(2);
  }

  onCashOut(): void {
    this.onCashOutClicked.emit();
  }
}
