import { AsyncPipe, NgFor, NgIf } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { Item, Todo } from 'src/app/core/interfaces/user';
import { AppState } from 'src/app/shared/+state/states/app.state';
import { HeaderComponent } from 'src/app/shared/components/element/header/header.component';
import { getTodoItems, removeTodo } from '../../../state/data.actions';
import { Observable } from 'rxjs';
import { selectTodoItems } from '../../../state/data.selector';

@Component({
    selector: 'app-todo-items',
    imports: [HeaderComponent, NgFor, NgIf, AsyncPipe],
    templateUrl: './todo-items.component.html',
    styleUrl: './todo-items.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class TodoItemsComponent implements OnInit {
  private _router = inject(Router);
  private _store = inject(Store<AppState>);
  items$?: Observable<Item[]>;

  todo?: Todo;

  constructor() {
    this.todo = this._router.getCurrentNavigation()?.extras?.state?.['todo'];
  }

  ngOnInit(): void {
    if (this.todo) {
      this._store.dispatch(getTodoItems({ id: this.todo.id }));
      this.items$ = this._store.select(selectTodoItems(this.todo.id));
    }
  }

  createTodo() {
    const text = 'Hey Datalayer, can you add a todo for';
    this._router.navigate(['ai'], { state: { text } });
  }

  removeTodo(todo: Todo, item: Item) {
    this._store.dispatch(removeTodo({ todo: todo, item: item }));
  }
}
