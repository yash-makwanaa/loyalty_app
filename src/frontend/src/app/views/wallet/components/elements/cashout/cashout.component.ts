import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatBottomSheetModule, MatBottomSheetRef } from '@angular/material/bottom-sheet';
import { Router } from '@angular/router';

@Component({
    selector: 'app-cashout',
    templateUrl: './cashout.component.html',
    styleUrls: ['./cashout.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [CommonModule, MatBottomSheetModule]
})
export class CashoutComponent {
  private readonly _bottomsheet = inject(MatBottomSheetRef<CashoutComponent>);
  private readonly _router = inject(Router);

  goToGiftPage(): void {
    this._bottomsheet.dismiss();
    this._router.navigate(['wallet/gift-cards']);
  }
}
