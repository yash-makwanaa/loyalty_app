import { CommonModule, NgIf } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  inject,
  Input,
  Output,
} from '@angular/core';
import { Store } from '@ngrx/store';
import { Task } from 'src/app/core/interfaces/user';
import { AppState } from 'src/app/shared/+state/states/app.state';
import { deleteTask } from 'src/app/views/connection/state/data.actions';

@Component({
    selector: 'app-task-card',
    imports: [NgIf, CommonModule],
    templateUrl: './task-card.component.html',
    styleUrl: './task-card.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class TaskCardComponent {
  @Input() task!: Task;
  @Input() isCompleted: boolean = true;
  @Input() isExpanded: boolean = true;
  @Input() isFailed: boolean = true;
  private store = inject(Store<AppState>);

  @Output() toggleExpandTask = new EventEmitter<void>();

  deleteTask(taskId: string): void {
    this.store.dispatch(deleteTask({ taskId }));
  }

  toggleExpand(): void {
    this.isExpanded = !this.isExpanded;
    this.toggleExpandTask.emit();
  }
}
