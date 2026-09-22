import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { Orders } from '../../../services/perps-orders.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-order-card',
  imports: [CommonModule],
  templateUrl: './order-card.component.html',
  styleUrl: './order-card.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrderCardComponent {
  @Input() order!: Orders;
  @Output() cancelOrder = new EventEmitter<{ coin: string; orderId: number }>();
  expanded = false;

  toggleExpand() {
    this.expanded = !this.expanded;
  }

  onCancelOrder() {
    this.cancelOrder.emit({ coin: this.order.coin, orderId: this.order.order_id });
  }
}
