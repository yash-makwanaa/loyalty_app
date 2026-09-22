import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  inject,
  AfterViewInit,
} from '@angular/core';
import { SwapCard } from 'src/app/core/interfaces/user';

import { CommonModule } from '@angular/common';
import { SwapTxComponent } from '../swap-tx/swap-tx.component';
import { ToolComponent } from '../tool-component/tool.component';

@Component({
    selector: 'app-swap-list',
    imports: [CommonModule, SwapTxComponent],
    templateUrl: './swap-list.component.html',
    styleUrl: './swap-list.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class SwapListComponent extends ToolComponent<SwapCard> implements AfterViewInit {
  private _ref = inject(ChangeDetectorRef);
  overallStatus: 'Pending' | 'Failed' | 'Done' = 'Pending';

  ngAfterViewInit() {
    this.overallStatus = this.getOverallStatus();
    this._ref.detectChanges();
  }

  getOverallStatus(): 'Pending' | 'Failed' | 'Done' {
    if (!this.items || this.items.length === 0) {
      return 'Pending';
    }
    const allSuccessful = this.items.every((tx) => tx.status === 'Done');
    const allFailed = this.items.every(
      (tx) => tx.status === 'Failed' || !tx.transactionIds || tx.transactionIds.length === 0,
    );
    const hasSuccessful = this.items.some((tx) => tx.status === 'Done');
    const hasFailed = this.items.some(
      (tx) => tx.status === 'Failed' || !tx.transactionIds || tx.transactionIds.length === 0,
    );

    if (allSuccessful) {
      return 'Done';
    } else if (allFailed) {
      return 'Failed';
    } else {
      return 'Pending';
    }
  }

  onStatusChange(swap?: SwapCard) {
    if (!swap) {
      return;
    }
    const index = this.items.findIndex((tx) => tx.id === swap.id);
    if (index !== -1) {
      this.items[index] = swap;
    }
    this.overallStatus = this.getOverallStatus();
    this._ref.detectChanges();
  }
}
