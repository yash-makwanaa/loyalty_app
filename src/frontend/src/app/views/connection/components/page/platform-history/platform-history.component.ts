import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { Platform, Record } from 'src/app/core/interfaces/platform';
import { DataService } from 'src/app/core/services/data.service';
import { HeaderComponent } from 'src/app/shared/components/element/header/header.component';
import { HistoryComponent } from '../../elements/history/history.component';

@Component({
    selector: 'app-platform-history',
    templateUrl: './platform-history.component.html',
    styleUrls: ['./platform-history.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [CommonModule, HeaderComponent, HistoryComponent]
})
export class PlatformHistoryComponent {
  private _ref = inject(ChangeDetectorRef);
  private _dataService = inject(DataService);
  private _dataSubscription?: Subscription;
  private _router = inject(Router);
  platform?: Platform;
  records?: Record[];
  moreDataAvailable: boolean = true;
  page = 1;
  pageLength = 20;

  constructor() {
    this.platform = this._router.getCurrentNavigation()?.extras?.state?.['platform'];
    if (this.platform) this.loadData(this.platform.platform_key, this.page);
  }

  ngOnDestroy(): void {
    this._dataSubscription?.unsubscribe();
  }

  loadData(platform: string, page: number) {
    this._dataSubscription = this._dataService
      .getPlatformHistory(platform, page)
      .subscribe((res) => {
        if (res.length < this.pageLength) this.moreDataAvailable = false;
        this.records = this.records ? [...this.records, ...res] : res;
        this._ref.detectChanges();
      });
  }

  loadMore() {
    if (this.platform && this.moreDataAvailable)
      this.loadData(this.platform.platform_key, ++this.page);
  }
}
