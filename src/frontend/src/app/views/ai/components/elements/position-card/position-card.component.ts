import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { Positions } from '../../../services/perps-orders.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-position-card',
  imports: [CommonModule],
  templateUrl: './position-card.component.html',
  styleUrl: './position-card.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PositionCardComponent {
  @Input() order!: Positions;
  @Output() closePosition = new EventEmitter<{ coin: string }>();

  expanded = false;

  toggleExpand() {
    this.expanded = !this.expanded;
  }

  onClosePosition() {
    this.closePosition.emit({ coin: this.order.coin });
  }
}
