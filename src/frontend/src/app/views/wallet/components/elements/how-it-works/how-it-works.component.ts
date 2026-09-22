import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatBottomSheetModule, MatBottomSheetRef } from '@angular/material/bottom-sheet';

@Component({
    selector: 'app-how-it-works',
    templateUrl: './how-it-works.component.html',
    styleUrls: ['./how-it-works.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [CommonModule, MatBottomSheetModule]
})
export class HowItWorksComponent {
  private readonly _bottomsheet = inject(MatBottomSheetRef<HowItWorksComponent>);

  closeBottomSheet(): void {
    this._bottomsheet.dismiss();
  }
}
