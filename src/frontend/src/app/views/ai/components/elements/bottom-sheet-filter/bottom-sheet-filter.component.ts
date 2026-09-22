import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, Inject } from '@angular/core';
import { MAT_BOTTOM_SHEET_DATA, MatBottomSheetRef } from '@angular/material/bottom-sheet';

@Component({
  selector: 'app-bottom-sheet-filter',
  imports: [CommonModule],
  templateUrl: './bottom-sheet-filter.component.html',
  styleUrl: './bottom-sheet-filter.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BottomSheetFilterComponent {
  constructor(
    @Inject(MAT_BOTTOM_SHEET_DATA)
    public data: {
      title: string;
      options: { label: string; subLabel?: string; value: any; icon?: string }[];
      selected: any;
    },
    private bottomSheetRef: MatBottomSheetRef,
  ) {}

  select(value: any) {
    this.bottomSheetRef.dismiss(value);
  }

  close() {
    this.bottomSheetRef.dismiss();
  }
}
