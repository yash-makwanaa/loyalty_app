import { AsyncPipe, CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnInit,
  inject,
} from '@angular/core';
import { RouterModule } from '@angular/router';
import { Store } from '@ngrx/store';
import { Observable, combineLatest, interval, map } from 'rxjs';
import { User } from 'src/app/core/interfaces/user';
import { AppState } from 'src/app/shared/+state/states/app.state';
import { getUser } from 'src/app/views/onboarding/state/user.selector';
import { DailyBriefingComponent } from "../daily-briefing/daily-briefing.component";

@Component({
    selector: 'app-rewards-progress',
    templateUrl: './rewards-progress.component.html',
    styleUrls: ['./rewards-progress.component.scss'],
    imports: [CommonModule, AsyncPipe, RouterModule, DailyBriefingComponent],
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class RewardsProgressComponent implements OnInit {
  private _store = inject(Store<AppState>);
  private _ref = inject(ChangeDetectorRef);
  radius = 83.5;
  circumference: number = 2 * Math.PI * this.radius;
  progressValue: number = 0;
  user$: Observable<User> = this._store.select(getUser);
  totalPoints$?: Observable<string | undefined>;
  text: string = 'Tap to speak with your AI';
  displayedText: string = '';
  showOnlyCard: boolean = false;

  private currentIndex: number = 0;

  ngOnInit(): void {
    this.typeText();
    this.totalPoints$ = combineLatest([this.user$, interval(1000)]).pipe(
      map(([user]) => {
        return this._getTotalRewards(user);
      }),
    );
  }

  private typeText(): void {
    if (this.currentIndex < this.text.length) {
      this.displayedText += this.text.charAt(this.currentIndex);
      this.currentIndex++;
      this._ref.detectChanges();
      setTimeout(() => this.typeText(), 100);
    }
  }

  private _getTotalRewards(user: User) {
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

  getDashOffset(points: string) {
    // const progress = +points / 10000;
    // return progress < 1 ? this.circumference * (1 - progress) : 0;
    return 0;
  }
}
