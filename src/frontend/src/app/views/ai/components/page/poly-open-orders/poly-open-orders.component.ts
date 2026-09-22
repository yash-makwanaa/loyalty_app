import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, inject } from '@angular/core';
import { AuthService } from 'src/app/core/services/auth.service';
import { PolymarketDataService, PolymarketOrder, PolymarketPosition } from '../../../services/polymarket-data.service';
import { PolymarketService } from '../../../services/polymarket.service';

@Component({
  selector: 'app-poly-open-orders',
  imports: [CommonModule],
  templateUrl: './poly-open-orders.component.html',
  styleUrl: './poly-open-orders.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PolyOpenOrdersComponent {
  // Repurpose component to show redeemable current positions
  orders: PolymarketPosition[] = [];
  conditionIds: string[] = [];
  titlesMap: Record<string, string> = {};
  private _polymarketService = inject(PolymarketDataService);
  private _marketService = inject(PolymarketService);
  private _authService = inject(AuthService);
  private _ref = inject(ChangeDetectorRef);

  ngOnInit(): void {
    this.fetchRedeemable();
  }

  fetchRedeemable(): void {
    this._polymarketService.getRedeemableCurrent(10, 0).subscribe({
      next: (data) => {
        this.orders = data;
        this.conditionIds = data.map((p) => p.condition_id);

        this._marketService.getMarkets(this.conditionIds).subscribe({
          next: (markets) => {
            this.titlesMap = markets.reduce((acc, m) => {
              acc[m.conditionId] = m.question;
              return acc;
            }, {} as Record<string, string>);
            this._ref.markForCheck();
          },
          error: (err) => this._authService.handleError(err),
        });

        this._ref.markForCheck();
      },
      error: (err) => this._authService.handleError(err),
    });
  }

  getTitle(conditionId: string): string {
    return this.titlesMap[conditionId] || '';
  }
}
