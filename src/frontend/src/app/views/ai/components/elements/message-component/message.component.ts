import { EventEmitter, ChangeDetectorRef } from '@angular/core';

export abstract class MessageComponent {
  message?: string;
  showCopyIcon: boolean = false;
  showRefreshIcon: boolean = false;
  onRefresh?: EventEmitter<string>;
  changeDetectorRef!: ChangeDetectorRef;
}
