import { AsyncPipe, NgFor, NgIf } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { Todo } from 'src/app/core/interfaces/user';
import { AppState } from 'src/app/shared/+state/states/app.state';
import { HeaderComponent } from 'src/app/shared/components/element/header/header.component';
import { getTodos } from '../../../state/data.actions';
import { selectTodos } from '../../../state/data.selector';

@Component({
    selector: 'app-todo-list',
    imports: [HeaderComponent, NgFor, NgIf, AsyncPipe],
    templateUrl: './todo-list.component.html',
    styleUrl: './todo-list.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class TodoListComponent {
  private _router = inject(Router);
  private _store = inject(Store<AppState>);
  todos$: Observable<Todo[]> = this._store.select(selectTodos);
  ngOnInit(): void {
    this._store.dispatch(getTodos());
  }
  createTodo() {
    const text = 'Hey Datalayer AI, can you add a todo for';
    this._router.navigate(['ai'], { state: { text } });
  }
  openItemList(todo: Todo) {
    this._router.navigate(['connection/todo-items'], { state: { todo: todo } });
  }
}
