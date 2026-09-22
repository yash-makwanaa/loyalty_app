import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnInit,
  inject,
} from '@angular/core';
import { Orders, PerpsOrdersService } from '../../../services/perps-orders.service';
import { CommonModule } from '@angular/common';
import { AuthService } from 'src/app/core/services/auth.service';
import { OrderCardComponent } from '../../elements/order-card/order-card.component';

@Component({
  selector: 'app-orders',
  standalone: true,
  templateUrl: './orders.component.html',
  styleUrls: ['./orders.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, OrderCardComponent],
})
export class OrdersComponent implements OnInit {
  private _perpsOrdersService = inject(PerpsOrdersService);
  private _authService = inject(AuthService);
  private _ref = inject(ChangeDetectorRef);
  orders: Orders[] = [];
  isLoading = true;

  ngOnInit(): void {
    this.getOrders();
  }

  getOrders(): void {
    this.isLoading = true;
    this._perpsOrdersService.fetchOrders().subscribe({
      next: (data) => {
        this.orders = data;
        this.isLoading = false;
        this._ref.detectChanges();
      },
      error: (err) => {
        this.isLoading = false;
        this._authService.handleError(err);
        this._ref.detectChanges();
      },
    });
  }

  cancelOrder(buy_token: string, order_id: number): void {
    this._perpsOrdersService.cancelOrder(buy_token, order_id).subscribe({
      next: () => {
        this.orders = this.orders.filter((o) => o.order_id !== order_id);

        this._ref.detectChanges();
      },
    });
  }
}
