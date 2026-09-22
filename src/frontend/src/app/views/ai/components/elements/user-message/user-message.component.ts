import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  EventEmitter,
  inject,
  Input,
  Output,
  SimpleChanges,
} from '@angular/core';
import { MessageComponent } from '../message-component/message.component';

@Component({
    selector: 'app-user-message',
    imports: [CommonModule],
    templateUrl: './user-message.component.html',
    styleUrl: './user-message.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class UserMessageComponent extends MessageComponent {
  @Input() override message?: string;
  @Input() override showCopyIcon: boolean = false;
  @Input() override showRefreshIcon: boolean = false;
  @Output() override onRefresh: EventEmitter<string> = new EventEmitter<string>();
  private _ref = inject(ChangeDetectorRef);

  constructor() {
    super();
    this.changeDetectorRef = this._ref;
  }

  formatUserMessage(message?: string) {
    if (!message) {
      return '';
    }
    const formatted = message.replace(/\\n/g, '\n');
    return formatted;
  }

  onRefreshClick(message?: string) {
    if (!message) {
      return;
    }
    this.onRefresh.emit(message);
  }
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['showRefreshIcon']) {
      this.showRefreshIcon = changes['showRefreshIcon'].currentValue;
      this._ref.markForCheck();
    }
    this._ref.detectChanges();
  }

  onCopyClick() {
    throw new Error('Method not implemented.');
  }
}
