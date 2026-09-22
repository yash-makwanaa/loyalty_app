import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { TrendingToken } from 'src/app/core/interfaces/user';

@Component({
    selector: 'app-trending-token',
    imports: [CommonModule],
    templateUrl: './trending-token.component.html',
    styleUrl: './trending-token.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class TrendingTokenComponent {
  @Input() token?: TrendingToken;
  isExpanded = false;

  toggleTokenDetails() {
    this.isExpanded = !this.isExpanded; // Toggle expansion state
  }
}
