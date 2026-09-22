import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { Brand } from 'src/app/core/interfaces/reward';

@Component({
    selector: 'app-gift-card',
    templateUrl: './gift-card.component.html',
    styleUrls: ['./gift-card.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [CommonModule]
})
export class GiftCardComponent {
  @Input({ required: true }) brand!: Brand;
}
