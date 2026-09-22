import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, inject, AfterViewInit } from '@angular/core';
import { TransferToken } from 'src/app/core/interfaces/user';
import {  TransferTxComponent } from '../transfer-tx/transfer-tx.component';
import { ToolComponent } from '../tool-component/tool.component';

@Component({
    selector: 'app-transfer-token-list',
    imports: [CommonModule, TransferTxComponent],
    templateUrl: './transfer-token-list.component.html',
    styleUrl: './transfer-token-list.component.scss'
})
export class TransferTokenListComponent extends ToolComponent<TransferToken> implements AfterViewInit {
  private _ref = inject(ChangeDetectorRef);

  overallStatus: 'Pending' | 'Failed' | 'Successful' | 'Partially Successful' = 'Pending';

  ngAfterViewInit() {
    this.overallStatus = this.getOverallStatus();
    this._ref.detectChanges();
  }

  getOverallStatus(): 'Pending' | 'Failed' | 'Successful' | 'Partially Successful' {
    const allSuccessful = this.items.every((tx) => tx.status === 'Successful');
    const allFailed = this.items.every(
      (tx) => tx.status === 'Failed' || tx.transactionId === undefined,
    );
    const hasSuccessful = this.items.some((tx) => tx.status === 'Successful');
    const hasFailed = this.items.some(
      (tx) => tx.status === 'Failed' || tx.transactionId === undefined,
    );

    if (allSuccessful) {
      return 'Successful';
    } else if (allFailed) {
      return 'Failed';
    } else if (hasSuccessful && hasFailed) {
      return 'Partially Successful';
    } else {
      return 'Pending';
    }
  }

  onStatusChange(tx?: TransferToken) {
    if (!tx) {
      return;
    }
    const index = this.items.findIndex((tx) => tx.id === tx.id);
    if (index !== -1) {
      this.items[index] = tx;
    }
    this.overallStatus = this.getOverallStatus();
    this._ref.detectChanges();
  }
}
