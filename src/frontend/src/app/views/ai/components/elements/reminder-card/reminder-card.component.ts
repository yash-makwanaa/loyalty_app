import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ToolComponent } from '../tool-component/tool.component';
import { ReminderCard } from 'src/app/core/interfaces/user';
import { DatePipe, NgFor, NgIf } from '@angular/common';

@Component({
    selector: 'app-reminder-card',
    imports: [NgFor, NgIf, DatePipe],
    templateUrl: './reminder-card.component.html',
    styleUrl: './reminder-card.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class ReminderCardComponent extends ToolComponent<ReminderCard> {}
