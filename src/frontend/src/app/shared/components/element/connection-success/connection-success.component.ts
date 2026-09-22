import { CommonModule } from '@angular/common';
import { Component, Inject, inject } from '@angular/core';
import {
  MAT_BOTTOM_SHEET_DATA,
  MatBottomSheetModule,
  MatBottomSheetRef,
} from '@angular/material/bottom-sheet';

@Component({
    selector: 'app-success',
    templateUrl: './connection-success.component.html',
    styleUrls: ['./connection-success.component.scss'],
    imports: [CommonModule, MatBottomSheetModule]
})
export class ConnectionSuccessComponent {
  private _bottomsheet = inject(MatBottomSheetRef<ConnectionSuccessComponent>);
  constructor(
    @Inject(MAT_BOTTOM_SHEET_DATA)
    public data: {
      points: number;
    },
  ) {}
  closeBottomSheet() {
    this._bottomsheet.dismiss();
  }
}
