import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { AppState } from 'src/app/shared/+state/states/app.state';
import { HeaderComponent } from 'src/app/shared/components/element/header/header.component';
import { getReminders, removeReminder } from '../../../state/data.actions';
import { selectReminders } from '../../../state/data.selector';
import { Observable } from 'rxjs';
import { Reminder } from 'src/app/core/interfaces/user';
import { AsyncPipe, formatDate, NgFor, NgIf } from '@angular/common';

@Component({
    selector: 'app-reminder-list',
    imports: [HeaderComponent, NgFor, NgIf, AsyncPipe],
    templateUrl: './reminder-list.component.html',
    styleUrl: './reminder-list.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class ReminderListComponent implements OnInit {
  private _router = inject(Router);
  private _store = inject(Store<AppState>);
  reminders$: Observable<Reminder[]> = this._store.select(selectReminders);

  ngOnInit(): void {
    this._store.dispatch(getReminders());
  }

  createReminder() {
    const text = 'Hey Datalayer, can you remind me to';
    this._router.navigate(['ai'], { state: { text } });
  }

  removeReminder(reminder: Reminder) {
    this._store.dispatch(removeReminder({ reminder: reminder }));
  }

  formatTimeString(time: string): string {
    if (time === undefined) return '';
    let date = '';
    const now = new Date();
    const scheduleTime = new Date(time);

    const previousDay =
      now.getFullYear() === scheduleTime.getFullYear() &&
      now.getMonth() === scheduleTime.getMonth() &&
      now.getDate() - scheduleTime.getDate() == 1;

    if (now.toDateString() === scheduleTime.toDateString()) {
      date = 'Today' + formatDate(scheduleTime, " 'at' h.mm a", 'en-US');
    } else if (previousDay) {
      date = 'Yesterday' + formatDate(scheduleTime, " 'at' h.mm a", 'en-US');
    } else {
      date = formatDate(scheduleTime, "MMM d, y 'at' h.mm a", 'en-US');
    }
    return date;
  }
}
