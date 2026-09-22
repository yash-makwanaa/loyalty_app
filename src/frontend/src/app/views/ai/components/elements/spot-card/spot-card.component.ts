import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-spot-card',
  imports: [CommonModule],
  templateUrl: './spot-card.component.html',
  styleUrl: './spot-card.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SpotCardComponent {
  @Input() order!: { coin: string; total: number | string; hold?: number; kind?: 'Spot' | 'Perps'; usdcValue?: number };
  expanded = false;

  toggleExpand() {
    this.expanded = !this.expanded;
  }
}
