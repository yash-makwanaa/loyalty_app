import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import {
  ApiResponse,
  PolymarketEvent,
  PolymarketMarket,
  PolymarketService,
} from '../../../services/polymarket.service';
import { HeaderComponent } from 'src/app/shared/components/element/header/header.component';
import { Router } from '@angular/router';
import { FormatValuesPipe } from '../../../../../shared/pipes/format-values.pipe';
import { ProgressBarComponent } from '../../elements/progress-bar/progress-bar.component';
import { BottomNavigationComponent } from 'src/app/shared/components/element/bottom-navigation/bottom-navigation.component';
import { NormalizeValuePipe } from 'src/app/shared/pipes/normalize-value.pipe';

@Component({
  selector: 'app-polyevent',
  standalone: true,
  imports: [
    CommonModule,
    HeaderComponent,
    FormatValuesPipe,
    ProgressBarComponent,
    BottomNavigationComponent,
  ],
  templateUrl: './polyevent.component.html',
  styleUrls: ['./polyevent.component.scss'],
})
export class PolyeventComponent implements OnInit {
  events: PolymarketEvent[] = [];
  loading = true;
  isLoading = false;
  allLoaded = false;
  limit = 10;
  offset = 0;
  searchText = '';
  private _normalizeValue = new NormalizeValuePipe();
  private _router = inject(Router);
  private _ref = inject(ChangeDetectorRef);
  private _polymarketService = inject(PolymarketService);

  ngOnInit(): void {
    this.loadEvents();
  }

  loadEvents(): void {
    this.isLoading = true;
    this._polymarketService.getEvents(this.limit, this.offset).subscribe({
      next: (res) => {
        const newEvents = res.data || [];

        if (newEvents.length < this.limit) {
          this.allLoaded = true;
        }

        this.events = [...this.events, ...newEvents];
        this.offset += this.limit;
        this.isLoading = false;
        this.loading = false;
        this._ref.markForCheck();
      },
      error: () => {
        this.isLoading = false;
        this.loading = false;
      },
    });
  }

  onSearch(): void {
    const query = (this.searchText || '').trim();
    if (!query) {
      return;
    }
    this._router.navigate(['ai/market-search'], { queryParams: { q: query } });
  }

  clearSearch(): void {
    this.searchText = '';
    this._ref.markForCheck();
  }

  getTopMarkets(markets: PolymarketMarket[]): PolymarketMarket[] {
    if (!Array.isArray(markets)) return [];
    return markets.filter((m) => m.active === true).slice(0, 2);
  }

  openProfile() {
    this._router.navigate(['connection/profile']);
  }

  getOutcomeData(market: any): { label: string; price: string }[] {
    const outcomes = this._normalizeValue.transform<string>(market.outcomes);
    const prices = this._normalizeValue.transform<number>(market.outcomePrices);

    return outcomes.map((label, index) => ({
      label,
      price: `${((prices[index] ?? 0) * 100).toFixed(2)}%`,
    }));
  }

  goToEvent(eventId: string) {
    this._router.navigate(['ai/polymarket'], { queryParams: { id: eventId } });
  }

  onScrollFetchMore(event: any): void {
    const scrollTop = event.target.scrollTop;
    const scrollHeight = event.target.scrollHeight;
    const clientHeight = event.target.clientHeight;

    const nearBottom = scrollHeight - scrollTop <= clientHeight + 200;

    if (nearBottom && !this.isLoading && !this.allLoaded) {
      this.loadEvents();
    }
  }

  getPriceValue(event: any): number {
    const val = this.getOutcomeData(event.markets[0])[0]?.price;
    return val ? parseFloat(val) : 0;
  }

  getProgressBarColor(value: number): string {
    return value > 50 ? '#28a745' : '#e74c3c';
  }

  navigateToMarket(marketId: string | number): void {
    this._router.navigate(['ai/market-info'], {
      queryParams: { marketId: marketId },
    });
  }

  handleEventClick(event: any): void {
    if (event.markets && event.markets.length === 1) {
      this.navigateToMarket(event.markets[0].id);
    } else {
      this.goToEvent(event.id);
    }
  }
}
