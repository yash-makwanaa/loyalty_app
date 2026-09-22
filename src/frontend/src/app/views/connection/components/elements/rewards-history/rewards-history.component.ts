import { CommonModule, Location } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  Output,
  inject,
} from '@angular/core';
import { Record } from 'src/app/core/interfaces/platform';
import { HeaderComponent } from 'src/app/shared/components/element/header/header.component';
import { RewardsContentCardComponent } from '../rewards-content-card/rewards-content-card.component';

@Component({
    selector: 'app-rewards-history',
    templateUrl: './rewards-history.component.html',
    styleUrls: ['./rewards-history.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [CommonModule, HeaderComponent, RewardsContentCardComponent]
})
export class RewardsHistoryComponent {
  private _location = inject(Location);

  @Input() count: number = 0;
  @Input() pageTitle: string = '';
  @Input() records?: Record[];
  @Input() filters?: string[];
  @Input() moreDataAvailable: boolean = true;
  activeFilter: string = '';
  @Output() onLoadMoreClicked = new EventEmitter<any>();
  @Output() onFilterApplied = new EventEmitter<any>();

  dateToCompare?: Date;
  monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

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

  selectFilter(filter: string) {
    this.dateToCompare = undefined;
    this.activeFilter = filter;
    this.onFilterApplied.emit(filter);
  }

  formatString(str: string = '') {
    return str.replace(/-/g, ' ').replace(/^\w/, (c) => c.toUpperCase());
  }
  constructor() {}

  loadMore() {
    this.onLoadMoreClicked.emit();
  }

  back() {
    this._location.back();
  }
}
