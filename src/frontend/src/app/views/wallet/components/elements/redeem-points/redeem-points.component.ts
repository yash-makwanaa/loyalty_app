import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, Inject, inject } from '@angular/core';
import {
  MAT_BOTTOM_SHEET_DATA,
  MatBottomSheetModule,
  MatBottomSheetRef,
} from '@angular/material/bottom-sheet';

interface RedeemPointsData {
  points: number;
}

@Component({
    selector: 'app-redeem-points',
    templateUrl: './redeem-points.component.html',
    styleUrls: ['./redeem-points.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [CommonModule, MatBottomSheetModule]
})
export class RedeemPointsComponent {
  private readonly _bottomsheet = inject(MatBottomSheetRef<RedeemPointsComponent>);

  constructor(
    @Inject(MAT_BOTTOM_SHEET_DATA)
    public readonly data: RedeemPointsData,
  ) {}

  closeBottomSheet(consent?: boolean): void {
    this._bottomsheet.dismiss(consent);
  }

  redeem(): void {
    this.closeBottomSheet(true);
  }
}
