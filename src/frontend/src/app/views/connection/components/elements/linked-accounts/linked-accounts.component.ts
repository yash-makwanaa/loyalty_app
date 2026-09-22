import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { Account } from 'src/app/core/interfaces/platform';
import { EmailCardComponent } from '../email-card/email-card.component';

@Component({
    selector: 'app-linked-accounts',
    templateUrl: './linked-accounts.component.html',
    styleUrls: ['./linked-accounts.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [CommonModule, EmailCardComponent]
})
export class LinkedAccountsComponent {
  editMode: boolean = false;
  @Input() maxAccounts: number = 1;
  @Input() connectedAccounts?: Account[];
  @Output() setUpClicked = new EventEmitter<any>();
  @Output() disconnectClicked = new EventEmitter<any>();
  @Input() canAddAccount?: boolean;

  get activeAccountsAvailable() {
    return this.connectedAccounts?.filter((x) => x.is_active).length !== 0;
  }

  setUpAccount() {
    this.editMode = false;
    this.setUpClicked.emit();
  }

  disconnectAccount(email: string) {
    this.editMode = false;
    this.disconnectClicked.emit(email);
  }
}
