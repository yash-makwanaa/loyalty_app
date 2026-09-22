import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TrendingToken } from 'src/app/core/interfaces/user';
import { ToolComponent } from '../tool-component/tool.component';
import { TrendingTokenComponent } from '../trending-token/trending-token.component';

@Component({
    selector: 'app-trending-token-list',
    imports: [CommonModule, TrendingTokenComponent],
    templateUrl: './trending-token-list.component.html',
    styleUrl: './trending-token-list.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class TrendingTokenListComponent extends ToolComponent<TrendingToken> {
  toggleTokenDetails(token: TrendingToken) {
    token.isExpanded = !token.isExpanded; // Toggle expansion state
  }
}
