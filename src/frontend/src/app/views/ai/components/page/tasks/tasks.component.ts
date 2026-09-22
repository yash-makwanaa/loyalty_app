import { Component, OnInit, ChangeDetectionStrategy, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { Task } from 'src/app/core/interfaces/user';
import { deleteTask, loadTasks } from 'src/app/views/connection/state/data.actions';
import {
  selectActiveTasks,
  selectAllTasks,
  selectCompletedTasks,
  selectFailedTasks,
} from 'src/app/views/connection/state/data.selector';
import { AppState } from 'src/app/shared/+state/states/app.state';
import { TaskCardComponent } from '../../elements/task-card/task-card.component';
import { AsyncPipe, NgFor, NgIf } from '@angular/common';
import { HeaderComponent } from 'src/app/shared/components/element/header/header.component';

@Component({
    selector: 'app-tasks',
    templateUrl: './tasks.component.html',
    imports: [HeaderComponent, TaskCardComponent, NgFor, NgIf, AsyncPipe],
    styleUrl: './tasks.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class TasksComponent implements OnInit {
  expandedTaskId: string | null = null;
  private store = inject(Store<AppState>);
  tasks$: Observable<Task[]> = this.store.select(selectAllTasks);
  scheduledTasks$: Observable<Task[]> = this.store.select(selectActiveTasks);
  completedTasks$: Observable<Task[]> = this.store.select(selectCompletedTasks);
  failedTasks$: Observable<Task[]> = this.store.select(selectFailedTasks);
  activeTab: string = 'scheduled';
  constructor() {}

  ngOnInit() {
    this.store.dispatch(loadTasks());
  }

  deleteTask(taskId: string): void {
    this.store.dispatch(deleteTask({ taskId }));
  }
  toggleExpand(taskId: string): void {
    this.expandedTaskId = this.expandedTaskId === taskId ? null : taskId;
  }
}
