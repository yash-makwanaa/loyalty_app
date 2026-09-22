import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { Brand, ClaimedVoucher } from 'src/app/core/interfaces/reward';

@Component({
    selector: 'app-voucher-card',
    templateUrl: './voucher-card.component.html',
    styleUrls: ['./voucher-card.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [CommonModule]
})
export class VoucherCardComponent {
  @Input() claimed = false;
  @Input() brand?: Brand;
  @Input() voucher?: ClaimedVoucher;
}
