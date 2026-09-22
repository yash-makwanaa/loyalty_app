import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, inject } from '@angular/core';
import { AuthService } from 'src/app/core/services/auth.service';
import {
  PolymarketDataService,
  PolymarketPosition,
} from '../../../services/polymarket-data.service';
import { FormatValuesPipe } from '../../../../../shared/pipes/format-values.pipe';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import { HistoryBottomSheetComponent } from '../../elements/history-bottom-sheet/history-bottom-sheet.component';
import { Router } from '@angular/router';
import { PolymarketService } from '../../../services/polymarket.service';

@Component({
  selector: 'app-poly-history',
  imports: [CommonModule, FormatValuesPipe],
  templateUrl: './poly-history.component.html',
  styleUrl: './poly-history.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PolyHistoryComponent {
  expanded = false;
  history: PolymarketPosition[] = [];
  limit: number = 10;
  offset = 0;
  isLoading = false;
  allLoaded = false;
  conditionIds: string[] = [];
  private _polymarketService = inject(PolymarketDataService);
  private _marketService = inject(PolymarketService);
  private _router = inject(Router);
  private _authService = inject(AuthService);
  private _ref = inject(ChangeDetectorRef);
  marketIds: Record<string, string> = {};
  constructor(private bottomSheet: MatBottomSheet) {}

  openBottomSheet(item: PolymarketPosition): void {
    this.bottomSheet.open(HistoryBottomSheetComponent, {
      data: item,
      panelClass: 'bottom-sheet-fit-content',
    });
  }

  ngOnInit(): void {
    this.fetchPositions();
  }

  fetchPositions(): void {
    this.isLoading = true;

    this._polymarketService.getHistory(this.limit, this.offset).subscribe({
      next: (data) => {
        if (data && data.length > 0) {
          this.history = [...this.history, ...data];
          this.offset += this.limit;

          this.conditionIds = data.map((h) => h.condition_id);

          this._marketService.getMarkets(this.conditionIds).subscribe({
            next: (markets) => {
              this.marketIds = markets.reduce((acc, m) => {
                acc[m.conditionId] = m.id;
                return acc;
              }, {} as Record<string, string>);
              this._ref.markForCheck();
            },
            error: (err) => this._authService.handleError(err),
          });

          this._ref.markForCheck();
        } else {
          this.allLoaded = true;
        }
        this.isLoading = false;
      },
      error: (err) => {
        this.isLoading = false;
        this._authService.handleError(err);
      },
    });
  }

  toggleExpand() {
    this.expanded = !this.expanded;
  }

  navigateToMarket(marketId: string | number): void {
    this._router.navigate(['ai/market-info'], {
      queryParams: { marketId: marketId },
    });
  }

  getId(conditionId: string): string {
    return this.marketIds[conditionId] || '';
  }
}