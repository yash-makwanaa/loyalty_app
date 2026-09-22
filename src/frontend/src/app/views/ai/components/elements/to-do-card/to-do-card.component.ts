import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ToolComponent } from '../tool-component/tool.component';
import { ToDoCard } from 'src/app/core/interfaces/user';
import { NgFor, NgIf } from '@angular/common';

@Component({
    selector: 'app-to-do-card',
    imports: [NgFor, NgIf],
    templateUrl: './to-do-card.component.html',
    styleUrl: './to-do-card.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class ToDoCardComponent extends ToolComponent<ToDoCard> {}
