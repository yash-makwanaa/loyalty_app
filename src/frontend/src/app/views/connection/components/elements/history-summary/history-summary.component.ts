import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { Record } from 'src/app/core/interfaces/platform';
import { ContentCardComponent } from '../content-card/content-card.component';

@Component({
    selector: 'app-history-summary',
    templateUrl: './history-summary.component.html',
    styleUrls: ['./history-summary.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [CommonModule, ContentCardComponent]
})
export class HistorySummaryComponent {
  @Input() records?: Record[];
  monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  dateToCompare?: Date;

  dateToDisplay(data: any) {
    const date = new Date(data);
    const year1 = date.getFullYear();
    const month1 = date.getMonth();
    const day1 = date.getDate();
    const year2 = this.dateToCompare?.getFullYear();
    const month2 = this.dateToCompare?.getMonth();
    const day2 = this.dateToCompare?.getDate();
    if (year1 === year2 && month1 === month2 && day1 === day2) {
      return false;
    }
    this.dateToCompare = date;
    return true;
  }

  formattedDate(dateStr: string) {
    const date = new Date(dateStr);
    const monthIndex = date.getMonth();
    const monthName = this.monthNames[monthIndex];
    return `${date.getDate()} ${monthName}, ${date.getFullYear()}`;
  }
}
