import { ChangeDetectionStrategy, ChangeDetectorRef, Component, inject } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { HeaderComponent } from 'src/app/shared/components/element/header/header.component';
import { PolymarketMarket, PolymarketService } from '../../../services/polymarket.service';
import { CommonModule } from '@angular/common';
import { NormalizeValuePipe } from '../../../../../shared/pipes/normalize-value.pipe';
import { AppState } from '@capacitor/app';
import { ofType } from '@ngrx/effects';
import { ActionsSubject, Store } from '@ngrx/store';
import { Subscription } from 'rxjs';
import { LangEvent } from 'src/app/core/interfaces/user';
import { createThreadSuccess, createThread } from '../../../state/thread.actions';
import { v4 as uuidv4 } from 'uuid';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import { TradeBottomSheetComponent } from '../../elements/trade-bottom-sheet/trade-bottom-sheet.component';
import { MarketInsightsService } from '../../../services/market-insights.service';
@Component({
  selector: 'app-market-info',
  imports: [HeaderComponent, CommonModule, NormalizeValuePipe],
  templateUrl: './market-info.component.html',
  styleUrl: './market-info.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MarketInfoComponent {
  market!: PolymarketMarket;
  isLoading = true;
  private _route = inject(ActivatedRoute);
  private _ref = inject(ChangeDetectorRef);
  private polymarketService = inject(PolymarketService);
  private _normalizeValue = new NormalizeValuePipe();
  showFullDescription: boolean = false;
  private _createThreadSubscription?: Subscription;
  private _actionsSubject = inject(ActionsSubject);
  private _store = inject(Store<AppState>);
  private _router = inject(Router);
  ngOnInit(): void {
    this._route.queryParamMap.subscribe((params) => {
      const marketId = params.get('marketId');
      if (!marketId) return;

      this.polymarketService.getMarketById(marketId).subscribe({
        next: (res) => {
          this.market = res;

          if (typeof this.market.outcomes === 'string') {
            try {
              this.market.outcomes = JSON.parse(this.market.outcomes);
            } catch (e) {
              this.market.outcomes = [];
            }
          }

          this.isLoading = false;
          this._ref.markForCheck();
        },
        error: () => {
          this.isLoading = false;
        },
      });
    });
  }

  toggleDescription(): void {
    this.showFullDescription = !this.showFullDescription;
  }

  get shouldShowReadMore(): boolean {
    return !!this.market?.description && this.market.description.length > 40;
  }

  getOutcomeData(market: any): string {
    const prices = this._normalizeValue.transform<number>(market.outcomePrices);
    const firstPrice = prices[0] ?? 0;

    return `${(firstPrice * 100).toFixed(1)}%`;
  }

  constructor(private bottomSheet: MatBottomSheet) {}

  tradeToken(market: PolymarketMarket, action: string, outcome?: string) {
    this.bottomSheet.open(TradeBottomSheetComponent, {
      data: { market, action, outcome },
      panelClass: 'bottom-sheet-fit-content',
    });
  }

  private _insights = inject(MarketInsightsService);
  createMarketInsight(): void {
    if (!this.market) return;
    const title = this.market.question || 'Market insight';
    const description = this.market.description || '';
    const volume = String(this.market.volume ?? '');
    const liquidity = String(this.market.liquidity ?? '');
    const currentChance = this.getOutcomeData(this.market);
    const startDate = this.market.startDate ? new Date(this.market.startDate).toISOString().slice(0,10) : undefined;
    const endDate = this.market.endDate ? new Date(this.market.endDate).toISOString().slice(0,10) : undefined;

    this._insights
      .createInsight({ title, description, volume, liquidity, currentChance, startDate, endDate })
      .subscribe({
        next: () => {
          // Reuse the token research page to show list/progress UX
          this._router.navigate(['/ai/research-token']);
        },
      });
  }
}
