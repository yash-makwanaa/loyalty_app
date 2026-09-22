import { CommonModule } from '@angular/common';
import {
  AfterViewInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  inject,
  OnDestroy,
  OnInit,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { Observable, Subscription } from 'rxjs';
import { AITaskCard, ChatMessage, LangEvent } from 'src/app/core/interfaces/user';
import { AppState } from 'src/app/shared/+state/states/app.state';
import { BottomNavigationComponent } from 'src/app/shared/components/element/bottom-navigation/bottom-navigation.component';
import { HeaderComponent } from 'src/app/shared/components/element/header/header.component';
import { ChatService } from '../../../services/chat.service';
import { addChatMessage, getThreadHistory, upsertMessage } from '../../../state/thread.actions';
import { selectThread, selectThreadHistory } from '../../../state/thread.selector';
import { AssistantMessageComponent } from '../../elements/assistant-message/assistant-message.component';
import { ChatInputComponent } from '../../elements/chat-input/chat-input.component';
import { UserMessageComponent } from '../../elements/user-message/user-message.component';
import { v4 as uuidv4 } from 'uuid';
import { HostContainerComponent } from '../../elements/host-container/host-container.component';
import { LangThread } from '../../../state/thread.reducer';
@Component({
  selector: 'app-chat-container',
  templateUrl: './chat-container.component.html',
  styleUrls: ['./chat-container.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    HeaderComponent,
    BottomNavigationComponent,
    AssistantMessageComponent,
    UserMessageComponent,
    ChatInputComponent,
    HostContainerComponent,
  ],
})
export class ChatContainerComponent implements OnInit, OnDestroy, AfterViewInit {
  private _router = inject(Router);
  private _chatService = inject(ChatService);
  private _route = inject(ActivatedRoute);
  private _ref = inject(ChangeDetectorRef);
  private _store = inject(Store<AppState>);
  private _threadSubscription?: Subscription;
  isTextareaFocused = false;
  messages$?: Observable<ChatMessage[]>;
  thread?: LangThread | undefined;
  threadId?: string;
  message: LangEvent;
  assistantResponse: string = '';
  isAssistantResponding: boolean = false;
  context: string;
  agentDetails?: AITaskCard;
  workflowDetails?: AITaskCard;
  prompt: string | null = null;
  tradeMessage: string = '';
  showWorkflowDetails = false;
  showtokenDetails = false;
  tokenDetails?: AITaskCard;
  private hasSentTradeMessage = false;
  aiTasks: string[] = ['Check emails', 'Swap SOL', 'Add To-do'];

  constructor() {
    this.message = this._router.getCurrentNavigation()?.extras?.state?.['message'];
    this.context = this._router.getCurrentNavigation()?.extras?.state?.['context'];
    this.agentDetails = this._router.getCurrentNavigation()?.extras?.state?.['agentDetails'];
    this.workflowDetails = this._router.getCurrentNavigation()?.extras?.state?.['workflowDetails'];
    this.prompt = this.workflowDetails?.prompt ?? null;
  }

  ngOnInit() {
    this._route.queryParams.subscribe(async (params) => {
      this.tradeMessage = params['tradeMessage'];
      this.threadId = params['threadId'];
      const message = params['message'];
      if (this.tradeMessage && !this.hasSentTradeMessage) {
        this.hasSentTradeMessage = true;
        this.onSendMessage(this.tradeMessage);

        this._router.navigate([], {
          queryParams: { tradeMessage: null },
          queryParamsHandling: 'merge',
          replaceUrl: true,
        });
      } else if (message) {
        this.onSendMessage(message);
        this._router.navigate([], {
          queryParams: {
            message: null,
          },
          queryParamsHandling: 'merge',
          replaceUrl: true,
        });
      }
      if (this.threadId) {
        this.messages$ = this._store.select(selectThreadHistory(this.threadId));

        if (this.context === 'LoadHistory') {
          this._store.dispatch(getThreadHistory({ threadId: this.threadId }));
        }

        this._store.select(selectThread(this.threadId)).subscribe((thread) => {
          this.thread = thread;
        });
      }
    });
  }

  ngOnDestroy(): void {
    this._threadSubscription?.unsubscribe();
  }

  ngAfterViewInit() {
    this.scrollToBottom();
  }

  onTextareaFocusChange(focus: boolean): void {
    setTimeout(() => {
      this.isTextareaFocused = focus;
      this._ref.detectChanges();
    }, 100);
  }

  openProfile() {
    this._router.navigate(['connection/profile']);
  }

  scrollToBottom() {
    setTimeout(() => {
      document.body.scrollTo({
        top: document.body.scrollHeight,
        behavior: 'smooth',
      });
    }, 500);
  }

  async onSendMessage(message: string, refresh?: boolean) {
    if (!this.threadId) return;

    if (!refresh) {
      const chatMessage: ChatMessage = {
        id: uuidv4(),
        type: 'human',
        content: message,
      };
      this._store.dispatch(addChatMessage({ threadId: this.threadId!, message: chatMessage }));
    }
    this.isAssistantResponding = true;

    this.scrollToBottom();
    this._threadSubscription = (
      await this._chatService.runThread(this.threadId, message)
    ).subscribe((x) => {
      if (!this._threadSubscription) {
        return;
      }
      this.scrollToBottom();
      this.isAssistantResponding = !x.hasStreamEnded;
      if (x.message) {
        this._store.dispatch(upsertMessage({ threadId: this.threadId!, message: x.message }));
      }
      this._ref.detectChanges();
    });
  }

  async stopStreaming() {
    if (this.threadId) {
      await this._chatService
        .cancelThread(this.threadId)
        .then(() => {
          this.isAssistantResponding = false;
          this._ref.detectChanges();
        })
        .catch((err) => console.error('Error while cancelling thread run', err));
    }
  }

  get workflowPromptList(): string {
    const actions = this.workflowDetails?.actions ?? [];
    return actions
      .map((action) => action?.prompt?.trim())
      .filter(Boolean)
      .join(', ');
  }
  get tradeMessageText() {
    return this.tokenDetails?.tradeMessage;
  }
}
