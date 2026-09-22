import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { Account } from 'src/app/core/interfaces/platform';

@Component({
    selector: 'app-email-card',
    templateUrl: './email-card.component.html',
    styleUrls: ['./email-card.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [CommonModule]
})
export class EmailCardComponent {
  @Input() editMode: boolean = false;
  @Input() account!: Account;
  @Output() setUpClicked = new EventEmitter<any>();
  @Output() disconnectClicked = new EventEmitter<any>();

  formattedTime(time: string): string {
    const lastSync = new Date(time);
    const hours = lastSync.getHours();
    const minutes = lastSync.getMinutes();
    const ampm = hours >= 12 ? 'pm' : 'am';
    const formattedHours = hours % 12 === 0 ? 12 : hours % 12;
    const formattedMinutes = minutes < 10 ? `0${minutes}` : minutes;
    const currentDate = new Date();
    const difference = currentDate.getTime() - lastSync.getTime();
    const daysDifference = Math.floor(difference / (1000 * 60 * 60 * 24));
    let result: string;

    if (daysDifference === 0) {
      result = `Today, ${formattedHours}:${formattedMinutes} ${ampm}`;
    } else if (daysDifference === 1) {
      result = `Yesterday, ${formattedHours}:${formattedMinutes} ${ampm}`;
    } else {
      result = `${daysDifference} days ago`;
    }
    return result;
  }

  setUpAccount() {
    this.editMode = false;
    this.setUpClicked.emit();
  }

  disconnectAccount(email: string) {
    this.editMode = false;
    this.disconnectClicked.emit(email);
  }
}
