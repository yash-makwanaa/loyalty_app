import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, Inject, inject } from '@angular/core';
import {
  MAT_BOTTOM_SHEET_DATA,
  MatBottomSheetModule,
  MatBottomSheetRef,
} from '@angular/material/bottom-sheet';
import { Platform } from 'src/app/core/interfaces/platform';

@Component({
    selector: 'app-data-connection',
    templateUrl: './data-connection.component.html',
    styleUrls: ['./data-connection.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [CommonModule, MatBottomSheetModule]
})
export class DataConnectionComponent {
  terms: { title: string; contents: string[] }[] = [
    {
      title: `Connecting my ${this.data.platform.template_variables.app_name} Account`,
      contents: [
        `I acknowledge that Datalayer is an independent platform and is not affiliated with ${this.data.platform.template_variables.app_name}.`,
        `I authorize Datalayer to use secure, Google-approved authentication methods to integrate with my Gmail account on my behalf.`,
        `I confirm that Datalayer will not have access to or store my ${this.data.platform.template_variables.app_name} login credentials.`,
      ],
    },
    {
      title: `What happens to my ${this.data.platform.template_variables.app_name} data`,
      contents: [
        `I choose to securely enable this integration to unlock features such as sending emails, drafting messages, managing and summarizing calendar events, summarizing emails and meetings, and automating reminders within my Datalayer account.`,
        `This integration is used solely to provide these features and will not be shared or sold to third parties.`,
      ],
    },
    {
      title: 'My privacy and control',
      contents: [
        `I understand that I have the right to revoke this consent at any time. If I choose to disconnect, Datalayer will immediately stop all Gmail-related integration, and no further automation or actions will occur on my behalf.`,
      ],
    },
  ];

  private _bottomSheet = inject(MatBottomSheetRef<DataConnectionComponent>);
  constructor(
    @Inject(MAT_BOTTOM_SHEET_DATA)
    public data: { platform: Platform },
  ) {}

  toggle(index: number) {
    const icon = document.getElementById('term-icon-' + index);
    const content = document.getElementById('term-content-' + index);
    if (content && content.style.display !== 'none') content.style.display = 'none';
    else if (content && content.style.display == 'none') content.style.display = 'block';
    if (icon && icon.style.rotate !== '180deg') icon.style.rotate = '180deg';
    else if (icon && icon.style.rotate == '180deg') icon.style.rotate = '0deg';
  }

  closeBottomSheet(consent: boolean) {
    this._bottomSheet.dismiss(consent);
  }
}
