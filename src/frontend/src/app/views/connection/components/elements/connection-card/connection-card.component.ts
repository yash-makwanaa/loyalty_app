import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { Platform } from 'src/app/core/interfaces/platform';

@Component({
    selector: 'app-connection-card',
    templateUrl: './connection-card.component.html',
    styleUrls: ['./connection-card.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [CommonModule]
})
export class ConnectionCardComponent {
  @Input() platform?: Platform;
}
