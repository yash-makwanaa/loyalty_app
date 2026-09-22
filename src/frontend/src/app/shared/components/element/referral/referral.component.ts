import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
    selector: 'app-referral',
    templateUrl: './referral.component.html',
    styleUrls: ['./referral.component.scss'],
    imports: [CommonModule],
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class ReferralComponent {
  @Input() showIcon1: boolean = false;
  @Input() coins?: number;
  @Output() onReferClicked = new EventEmitter<any>();

  onReferClick() {
    this.onReferClicked.emit();
  }
}
