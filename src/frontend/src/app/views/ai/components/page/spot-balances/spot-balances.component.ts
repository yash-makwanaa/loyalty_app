import { ChangeDetectionStrategy, ChangeDetectorRef, Component, inject } from '@angular/core';
import { PerpsOrdersService, PerpsPosition, Spot } from '../../../services/perps-orders.service';
import { CommonModule } from '@angular/common';
import { AuthService } from 'src/app/core/services/auth.service';
import { SpotCardComponent } from '../../elements/spot-card/spot-card.component';

@Component({
  selector: 'app-spot-balances',
  imports: [CommonModule, SpotCardComponent],
  templateUrl: './spot-balances.component.html',
  styleUrl: './spot-balances.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SpotBalancesComponent {
  private _perpsOrdersService = inject(PerpsOrdersService);
  private _authService = inject(AuthService);
  private _ref = inject(ChangeDetectorRef);
  orders: Array<{ coin: string; total: number | string; hold?: number; kind?: 'Spot' | 'Perps'; usdcValue?: number }> = [];
  isLoading = true;

  ngOnInit(): void {
    this.getOrders();
  }

  getOrders(): void {
    this._perpsOrdersService.fetchPositions().subscribe({
      next: (data: PerpsPosition) => {
        const spotCards = (data.spots || []).map((s) => {
          const isUSDC = String(s.coin).toUpperCase() === 'USDC';
          const usdcValue = isUSDC ? Number(s.total) : undefined;
          return {
            coin: s.coin,
            total: `${s.total} ${s.coin}`,
            hold: s.hold,
            kind: 'Spot' as const,
            usdcValue,
          };
        });

        const perpsSummary = data.perps?.marginSummary;
        const perpsCards = perpsSummary
          ? [{
              coin: 'USDC',
              total: `${Number(perpsSummary.totalRawUsd)} USDC`,
              usdcValue: Number(perpsSummary.totalRawUsd),
              kind: 'Perps' as const,
            }]
          : [];

        this.orders = [...spotCards, ...perpsCards];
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
}
