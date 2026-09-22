import { ChangeDetectionStrategy, ChangeDetectorRef, Component, inject } from '@angular/core';
import {
  PerpsOrdersService,
  PerpsPosition,
  Positions,
} from '../../../services/perps-orders.service';
import { CommonModule } from '@angular/common';
import { AuthService } from 'src/app/core/services/auth.service';
import { PositionCardComponent } from '../../elements/position-card/position-card.component';

@Component({
  selector: 'app-perps-position',
  imports: [CommonModule, PositionCardComponent],
  templateUrl: './perps-position.component.html',
  styleUrl: './perps-position.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PerpsPositionComponent {
  private _perpsOrdersService = inject(PerpsOrdersService);
  private _authService = inject(AuthService);
  private _ref = inject(ChangeDetectorRef);
  orders: Positions[] = [];
  isLoading = true;

  ngOnInit(): void {
    this.getOrders();
  }

  getOrders(): void {
    this.isLoading = true;
    this._perpsOrdersService.fetchPositions().subscribe({
      next: (data: PerpsPosition) => {
        this.orders = data.perps.positions;
        this.isLoading = false;
        this._ref.markForCheck();
      },
      error: (err) => {
        this.isLoading = false;
        this._authService.handleError(err);
        this._ref.markForCheck();
      },
    });
  }

  closePosition(coin: string): void {
    this._perpsOrdersService.closePosition(coin).subscribe({
      next: () => {
        this.orders = this.orders.filter((o) => o.coin !== coin);

        this._ref.detectChanges();
      },
    });
  }
}
