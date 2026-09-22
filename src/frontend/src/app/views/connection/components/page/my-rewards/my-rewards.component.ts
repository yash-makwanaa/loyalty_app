import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnInit,
  inject,
} from '@angular/core';
import { Subscription } from 'rxjs';
import { Record } from 'src/app/core/interfaces/platform';
import { DataService } from 'src/app/core/services/data.service';
import { HeaderComponent } from 'src/app/shared/components/element/header/header.component';
import { RewardsHistoryComponent } from '../../elements/rewards-history/rewards-history.component';

@Component({
    selector: 'app-my-rewards',
    templateUrl: './my-rewards.component.html',
    styleUrls: ['./my-rewards.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [CommonModule, HeaderComponent, RewardsHistoryComponent]
})
export class MyRewardsComponent implements OnInit {
  records?: Record[];
  filters?: string[];
  moreDataAvailable: boolean = true;
  recordsCount: number = 0;
  page: number = 1;
  filter?: string;
  pageLength = 10;
  private _ref = inject(ChangeDetectorRef);
  private _dataService = inject(DataService);
  private _dataSubscription?: Subscription;

  ngOnInit(): void {
    this.loadData(this.page);
  }

  loadData(page: number, filter?: string) {
    this._dataSubscription = this._dataService.getMyRewards(page, filter).subscribe((res) => {
      if (res.history.length < this.pageLength) this.moreDataAvailable = false;
      this.recordsCount = res.total_records;
      this.records = this.records ? [...this.records, ...res.history] : res.history;
      this.filters = res.filters;
      this._ref.detectChanges();
    });
  }

  loadMore() {
    this.loadData(++this.page, this.filter);
  }

  applyFilter(filter: string) {
    this.filter = filter;
    this.records = [];
    this.loadData(1, filter);
  }
}
