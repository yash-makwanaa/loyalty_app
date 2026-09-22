import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, Inject } from '@angular/core';
import { MAT_BOTTOM_SHEET_DATA, MatBottomSheetRef } from '@angular/material/bottom-sheet';
import { AuthService } from 'src/app/core/services/auth.service';
import { PolymarketDataService } from '../../../services/polymarket-data.service';

@Component({
  selector: 'app-history-bottom-sheet',
  imports: [CommonModule],
  templateUrl: './history-bottom-sheet.component.html',
  styleUrl: './history-bottom-sheet.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HistoryBottomSheetComponent {
  private _polymarketService = inject(PolymarketDataService);
  private _authservice = inject(AuthService);
  constructor(
    @Inject(MAT_BOTTOM_SHEET_DATA) public data: any,
    private bottomSheetRef: MatBottomSheetRef<HistoryBottomSheetComponent>,
  ) {}

  closeSheet(): void {
    this.bottomSheetRef.dismiss();
  }

  claim(conditionId: string, outcomeIndex: number) {
    this._polymarketService.tokenClaim(conditionId, outcomeIndex).subscribe({
      next: (res) => {
        setTimeout(() => {
          this.bottomSheetRef.dismiss();
        }, 2000);
      },
      error: (err) => {
        this._authservice.handleError(err);
      },
    });
  }
}
