import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatBottomSheetModule, MatBottomSheetRef } from '@angular/material/bottom-sheet';

@Component({
    selector: 'app-delete-account',
    templateUrl: './delete-account.component.html',
    styleUrls: ['./delete-account.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [CommonModule, MatBottomSheetModule]
})
export class DeleteAccountComponent {
  private _bottomsheet = inject(MatBottomSheetRef<DeleteAccountComponent>);
  constructor() {}
  closeBottomSheet(consent?: boolean) {
    this._bottomsheet.dismiss(consent);
  }
}
