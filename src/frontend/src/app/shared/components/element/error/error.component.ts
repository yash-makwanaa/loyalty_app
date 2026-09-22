import { CommonModule } from '@angular/common';
import { Component, Inject, inject } from '@angular/core';
import {
  MAT_BOTTOM_SHEET_DATA,
  MatBottomSheetModule,
  MatBottomSheetRef,
} from '@angular/material/bottom-sheet';

@Component({
    selector: 'app-error',
    templateUrl: './error.component.html',
    styleUrls: ['./error.component.scss'],
    imports: [CommonModule, MatBottomSheetModule]
})
export class ErrorComponent {
  connectionError: boolean = true;
  private _errorBottomSheet = inject(MatBottomSheetRef<ErrorComponent>);
  constructor(
    @Inject(MAT_BOTTOM_SHEET_DATA)
    public data: {
      error1: boolean;
      error2: boolean;
      disconnectAccount: boolean;
      dataType: string;
      accountType: string;
      imgSrc: string;
      message: string;
    },
  ) {}
  closeBottomSheet(consent: boolean) {
    this._errorBottomSheet.dismiss(consent);
  }
}
