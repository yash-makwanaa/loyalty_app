import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, inject } from '@angular/core';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import { SellPosSheetComponent } from '../../elements/sell-pos-sheet/sell-pos-sheet.component';
import { Router } from '@angular/router';
import { AuthService } from 'src/app/core/services/auth.service';
import {
  PolymarketDataService,
  PolymarketPosition,
} from '../../../services/polymarket-data.service';
import { FormatValuesPipe } from '../../../../../shared/pipes/format-values.pipe';
import { PolymarketService } from '../../../services/polymarket.service';

@Component({
  selector: 'app-poly-positions',
  imports: [CommonModule, FormatValuesPipe],
  templateUrl: './poly-positions.component.html',
  styleUrl: './poly-positions.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PolyPositionsComponent {
  expanded = false;
  // Track expanded state per card to prevent all cards expanding at once
  expandedMap: Record<string, boolean> = {};
  positions: PolymarketPosition[] = [];
  limit: number = 10;
  offset = 0;
  isLoading = false;
  allLoaded = false;
  private _polymarketService = inject(PolymarketDataService);
  private _authService = inject(AuthService);
  private _ref = inject(ChangeDetectorRef);
  private _router = inject(Router);
  private _marketService = inject(PolymarketService);
  // conditionId -> marketId
  private marketIds: Record<string, string> = {};
  constructor(private bottomSheet: MatBottomSheet) {}

  toggleExpand(conditionId: string) {
    this.expandedMap[conditionId] = !this.expandedMap[conditionId];
  }

  openSellSheet(pos: PolymarketPosition) {
    this.bottomSheet.open(SellPosSheetComponent, {
      data: {
        ...pos,
      },
      panelClass: 'bottom-sheet-fit-content',
    });
  }

  ngOnInit(): void {
    this.fetchPositions();
  }
  fetchPositions(): void {
    this.isLoading = true;

    this._polymarketService.getPosition(this.limit, this.offset).subscribe({
      next: (data) => {
        if (data && data.length > 0) {
          console.log(data);
          this.positions = [...this.positions, ...data];
          this.offset += this.limit;
          // Resolve market ids for navigation similar to history page
          const conditionIds = data.map((p) => p.condition_id);
          this._marketService.getMarkets(conditionIds).subscribe({
            next: (markets) => {
              markets.forEach((m) => (this.marketIds[m.conditionId] = m.id));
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

  onScrollFetchMore(event: any): void {
    const scrollTop = event.target.scrollTop;
    const scrollHeight = event.target.scrollHeight;
    const clientHeight = event.target.clientHeight;

    const nearBottom = scrollHeight - scrollTop <= clientHeight + 200;

    if (nearBottom && !this.isLoading && !this.allLoaded) {
      this.fetchPositions();
    }
  }

  goToMarket() {
    this._router.navigate(['ai/polyevent']);
  }

  navigateToMarketByCondition(conditionId: string) {
    const marketId = this.marketIds[conditionId];
    if (marketId) {
      this._router.navigate(['ai/market-info'], { queryParams: { marketId } });
    }
  }
}