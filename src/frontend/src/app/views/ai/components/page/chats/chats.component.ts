import { AsyncPipe, CommonModule, DatePipe, NgFor, NgIf } from '@angular/common';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  inject,
  OnInit,
} from '@angular/core';
import { Router } from '@angular/router';
import { Thread } from '@langchain/langgraph-sdk';
import { Store } from '@ngrx/store';
import { LangEvent } from 'src/app/core/interfaces/user';
import { AppState } from 'src/app/shared/+state/states/app.state';
import { HeaderComponent } from 'src/app/shared/components/element/header/header.component';
import { deleteThread, getThreads } from '../../../state/thread.actions';
import { selectThreads } from '../../../state/thread.selector';
import { AuthService } from 'src/app/core/services/auth.service';

@Component({
    selector: 'app-chats',
    imports: [HeaderComponent, NgFor, AsyncPipe, NgIf, DatePipe, CommonModule],
    templateUrl: './chats.component.html',
    styleUrl: './chats.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class ChatsComponent implements OnInit {
  private _router = inject(Router);
  private _store = inject(Store<AppState>);
  private _cdr = inject(ChangeDetectorRef);
  threads$ = this._store.select(selectThreads());
  private _authService = inject(AuthService);

  async ngOnInit(): Promise<void> {
    const token = await this._authService.isAuthenticated();
    const _userId = token?.user_id;
    this._store.dispatch(getThreads({ userId: _userId ?? '' }));
    this._cdr.detectChanges();
  }

  openChatPage(thread: Thread<LangEvent[]>) {
    if ((thread as any).isSystemThread && thread.values[0]?.content === 'Scheduled tasks') {
      this._router.navigate(['ai/system-thread']);
    } else {
      this._router.navigate(['ai/chat-container'], {
        queryParams: { threadId: thread.thread_id },
        state: {
          context: 'LoadHistory',
        },
      });
    }
  }
  openMenuId: string | null = null;

  toggleMenu(threadId: string): void {
    this.openMenuId = this.openMenuId === threadId ? null : threadId;
  }

  onDeleteThread(thread: Thread<LangEvent[]>): void {
    this._store.dispatch(deleteThread({ threadId: thread.thread_id }));
    this.openMenuId = null;
  }

  isToday(date: string | Date): boolean {
    const inputDate = new Date(date);
    const today = new Date();

    return (
      inputDate.getDate() === today.getDate() &&
      inputDate.getMonth() === today.getMonth() &&
      inputDate.getFullYear() === today.getFullYear()
    );
  }

  openAIPage() {
    this._router.navigate(['ai']);
  }
}
