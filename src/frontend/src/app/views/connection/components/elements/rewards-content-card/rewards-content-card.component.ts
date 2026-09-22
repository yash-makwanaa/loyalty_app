import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { Record } from 'src/app/core/interfaces/platform';
import { ContentCardComponent } from '../content-card/content-card.component';

@Component({
    selector: 'app-rewards-content-card',
    templateUrl: './rewards-content-card.component.html',
    styleUrls: ['./rewards-content-card.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [CommonModule, ContentCardComponent]
})
export class RewardsContentCardComponent {
  @Input() record?: Record;

  formatString(str: string = '') {
    return str.replace(/-/g, ' ').replace(/^\w/, (c) => c.toUpperCase());
  }
}
