import {
  Component,
  OnInit,
  ChangeDetectionStrategy,
  inject,
  ChangeDetectorRef,
  OnDestroy,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';
import { HeaderComponent } from 'src/app/shared/components/element/header/header.component';
import { ProgressBarComponent } from '../../elements/progress-bar/progress-bar.component';
import { MarketSearchService, MarketSearchEvent, MarketSearchMarket } from '../../../services/market-search.service';
import { NormalizeValuePipe } from 'src/app/shared/pipes/normalize-value.pipe';
import { FormatValuesPipe } from 'src/app/shared/pipes/format-values.pipe';
import { AuthService } from 'src/app/core/services/auth.service';

@Component({
  selector: 'app-market-search',
  standalone: true,
  imports: [CommonModule, HeaderComponent, ProgressBarComponent, FormatValuesPipe],
  templateUrl: './market-search.component.html',
  styleUrl: './market-search.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MarketSearchComponent implements OnInit, OnDestroy {
  private _route = inject(ActivatedRoute);
  private _router = inject(Router);
  private _ref = inject(ChangeDetectorRef);
  private _marketSearchService = inject(MarketSearchService);
  private _authService = inject(AuthService);
  private _normalizeValue = new NormalizeValuePipe();

  events: MarketSearchEvent[] = [];
  markets: MarketSearchMarket[] = [];
  isLoading = false;
  searchQuery = '';
  hasMore = false;
  totalResults = 0;
  private _subscription?: Subscription;

  ngOnInit(): void {
    this._route.queryParamMap.subscribe((params) => {
      const query = params.get('q');
      if (query) {
        this.searchQuery = query;
        this.searchMarkets(query);
      }
    });
  }

  ngOnDestroy(): void {
    if (this._subscription) {
      this._subscription.unsubscribe();
    }
  }

  private searchMarkets(query: string): void {
    this.isLoading = true;
    this.events = [];
    this.markets = [];
    this._ref.markForCheck();

    this._subscription = this._marketSearchService.searchMarkets(query, { keepClosedMarkets: 0, optimized: true }).subscribe({
      next: (response) => {
        this.events = response.events || [];
        this.hasMore = response.pagination?.hasMore || false;
        this.totalResults = response.pagination?.totalResults || 0;
        
        // Extract markets from events
        this.markets = this.events.reduce((acc, event) => {
          if (event.markets && event.markets.length > 0) {
            acc.push(...event.markets);
          }
          return acc;
        }, [] as MarketSearchMarket[]);

        this.isLoading = false;
        this._ref.markForCheck();
      },
      error: (err) => {
        this._authService.handleError(err);
        this.isLoading = false;
        this._ref.markForCheck();
      },
    });
  }

  openProfile(): void {
    this._router.navigate(['connection/profile']);
  }

  navigateToEvent(event: MarketSearchEvent): void {
    // If event has only one market, navigate directly to that market
    if (event.markets && event.markets.length === 1) {
      this.navigateToMarket(event.markets[0]);
    } else {
      // Otherwise, navigate to the event page
      this._router.navigate(['ai/polymarket'], { queryParams: { id: event.id } });
    }
  }

  navigateToMarket(market: MarketSearchMarket): void {
    this._router.navigate(['ai/market-info'], { queryParams: { marketId: market.id } });
  }

  getOutcomeData(market: MarketSearchMarket): { price: string; label: string }[] {
    const outcomes = this._normalizeValue.transform<string>(market.outcomes);
    const prices = this._normalizeValue.transform<number>(market.outcomePrices);

    // Validate data integrity
    if (!outcomes.length || !prices.length || outcomes.length !== prices.length) {
      return [{ label: 'N/A', price: '0.0%' }];
    }

    return outcomes.map((label, index) => ({
      label,
      price: `${(prices[index] * 100).toFixed(2)}%`,
    }));
  }

  getPriceValue(event: MarketSearchEvent): number {
    if (event.markets && event.markets.length > 0) {
      const market = event.markets[0];
      const prices = this._normalizeValue.transform<number>(market.outcomePrices);
      const firstPrice = prices[0] ?? 0;
      return Math.round(firstPrice * 100);
    }
    return 0;
  }

  getProgressBarColor(value: number): string {
    if (value >= 70) return '#ff4444';
    if (value >= 30) return '#ffaa00';
    return '#00aa44';
  }

  getTopMarkets(markets: MarketSearchMarket[]): MarketSearchMarket[] {
    return markets.slice(0, 3);
  }

  hasMarkets(event: MarketSearchEvent): boolean {
    return event.markets && event.markets.length > 0;
  }

  getMarketVolume(market: MarketSearchMarket): number {
    return market.volumeNum || market.volume24hr || market.volume1wk || market.volume1mo || 0;
  }

  getEventVolume(event: MarketSearchEvent): number {
    return event.volume1mo || event.volume1wk || event.volume24hr || event.volume || 0;
  }
}
