import { ChangeDetectionStrategy, ChangeDetectorRef, Component, inject } from '@angular/core';
import {
  PolymarketEvent,
  PolymarketMarket,
  PolymarketService,
} from '../../../services/polymarket.service';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormatValuesPipe } from '../../../../../shared/pipes/format-values.pipe';
import { HeaderComponent } from 'src/app/shared/components/element/header/header.component';
import { NormalizeValuePipe } from '../../../../../shared/pipes/normalize-value.pipe';

@Component({
  selector: 'app-polymarket',
  imports: [CommonModule, FormatValuesPipe, HeaderComponent, NormalizeValuePipe],
  templateUrl: './polymarket.component.html',
  styleUrl: './polymarket.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PolymarketComponent {
  event!: PolymarketEvent;
  loading = true;
  private _router = inject(Router);
  private _route = inject(ActivatedRoute);
  private _ref = inject(ChangeDetectorRef);
  private polymarketService = inject(PolymarketService);
  constructor() {}
  ngOnInit(): void {
    this._route.queryParamMap.subscribe((params) => {
      const eventId = params.get('id');
      if (!eventId) return;

      this.polymarketService.getEventById(eventId).subscribe({
        next: (res) => {
          this.event = res;

          this.event.markets?.forEach((market) => {
            if (typeof market.outcomes === 'string') {
              try {
                market.outcomes = JSON.parse(market.outcomes);
              } catch (e) {
                market.outcomes = [];
              }
            }
          });

          if (this.event.markets && this.event.markets.length > 0) {
            this.event.markets.sort((a, b) => Number(b.volume || 0) - Number(a.volume || 0));
          }

          this.loading = false;
          this._ref.markForCheck();
        },
        error: () => {
          this.loading = false;
        },
      });
    });
  }

  getTopMarkets(markets: PolymarketMarket[]): PolymarketMarket[] {
    if (!Array.isArray(markets)) {
      return [];
    }
    return markets.filter((m) => m.active === true).slice(0, 2);
  }

  openProfile() {
    this._router.navigate(['connection/profile']);
  }

  navigateToMarket(marketId: string | number): void {
    this._router.navigate(['ai/market-info'], {
      queryParams: { marketId: marketId },
    });
  }
}
