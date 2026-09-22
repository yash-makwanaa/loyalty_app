import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

@Component({
    selector: 'app-time-remaining',
    templateUrl: './time-remaining.component.html',
    styleUrls: ['./time-remaining.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [CommonModule]
})
export class TimeRemainingComponent {
  @Input() remainingDays?: number;
}
