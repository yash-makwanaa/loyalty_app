import { CommonModule } from '@angular/common';
import {
  AfterViewInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  HostListener,
  inject,
  OnDestroy,
  OnInit,
} from '@angular/core';
import { Router } from '@angular/router';
import { ofType } from '@ngrx/effects';
import { ActionsSubject, Store } from '@ngrx/store';
import { InboundMessage, messageCallback } from 'ably';
import { Observable, Subscription, take } from 'rxjs';
import { AITaskCard, AssistantMessage } from 'src/app/core/interfaces/user';
import { CHAT_FEATURE_NAME } from 'src/app/core/services/chat-handler.service';
import { AppState } from 'src/app/shared/+state/states/app.state';
import { BottomNavigationComponent } from 'src/app/shared/components/element/bottom-navigation/bottom-navigation.component';
import { HeaderComponent } from 'src/app/shared/components/element/header/header.component';
import { AblyService } from 'src/app/shared/services/ably.service';
import { getUser } from 'src/app/views/onboarding/state/user.selector';
import { ChatService } from '../../../services/chat.service';
import { getHistory, getHistorySuccess } from '../../../state/chat.actions';
import {
  selectChatHistory,
  selectChatPagination,
  selectIsAssistantResponding,
} from '../../../state/chat.selector';
import { AssistantMessageComponent } from '../../elements/assistant-message/assistant-message.component';
import { ChatInputComponent } from '../../elements/chat-input/chat-input.component';
import { UserMessageComponent } from '../../elements/user-message/user-message.component';

@Component({
    selector: 'app-chat-page',
    templateUrl: './chat-page.component.html',
    styleUrl: './chat-page.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        CommonModule,
        HeaderComponent,
        UserMessageComponent,
        AssistantMessageComponent,
        ChatInputComponent,
        BottomNavigationComponent,
    ]
})
export class ChatPageComponent implements OnInit, OnDestroy, AfterViewInit {
  private _store = inject(Store<AppState>);
  private _messageSubscription?: Subscription;
  private _chatHistorySubscription?: Subscription;
  private _newMessageSubscription?: Subscription;
  private _paginationSubscription?: Subscription;
  private _router = inject(Router);
  private _ablyService = inject(AblyService);
  private _chatService = inject(ChatService);
  private _ref = inject(ChangeDetectorRef);
  private _actionsSubject = inject(ActionsSubject);

  serviceName: string;
  isTextareaFocused = false;
  messages$?: Observable<AssistantMessage[]>;
  isAssistantResponding$?: Observable<boolean>;
  ablyListener?: messageCallback<InboundMessage>;
  agentDetails?: AITaskCard;
  aiTasks: string[] = [
    'swap SOL',
    "Summarize today's emails",
    'Set reminder',
    'Add to do list',
    'check inbox',
  ];
  canLoadmoreChat: boolean = true;
  private isLoadingHistory: boolean = false;

  constructor() {
    this.serviceName = this._router.getCurrentNavigation()?.extras?.state?.['serviceName'];
    this.agentDetails = this._router.getCurrentNavigation()?.extras?.state?.['agentDetails'];

    this._chatHistorySubscription = this._actionsSubject
      .pipe(ofType(getHistorySuccess))
      .subscribe((response) => {
        if (response.messages.length === 0) {
          this.canLoadmoreChat = false;
        }
        this.isLoadingHistory = false;
      });

    this._newMessageSubscription = this._store
      .select(selectChatHistory(this.serviceName))
      .subscribe(() => {
        if (!this.isLoadingHistory) {
          this.scrollToBottom();
        }
      });
  }

  ngOnInit() {
    this.messages$ = this._store.select(selectChatHistory(this.serviceName));
    this.isAssistantResponding$ = this._store.select(selectIsAssistantResponding(this.serviceName));

    this.loadChatHistory();

    this._store.select(getUser).subscribe(async (x) => {
      if (x.user_id) {
        this.ablyListener = await this._ablyService.subscribe(x.user_id, CHAT_FEATURE_NAME);
      }
    });
  }

  ngAfterViewInit() {
    this.scrollToBottom();
  }

  loadChatHistory() {
    this.isLoadingHistory = true;
    this._paginationSubscription = this._store
      .select(selectChatPagination(this.serviceName))
      .pipe(take(1))
      .subscribe((res) => {
        const offset = res?.offset != undefined && res?.limit ? res.offset + res.limit : 0;
        const limit = res.limit ?? 20;

        this._store.dispatch(
          getHistory({
            serviceName: this.serviceName,
            offset: offset,
            limit: limit,
          }),
        );
      });
  }

  @HostListener('body:scroll', [])
  onScroll() {
    if (document.body.scrollTop === 0 && this.canLoadmoreChat) {
      this.loadChatHistory();
    }
  }

  scrollToBottom() {
    setTimeout(() => {
      document.body.scrollTo({
        top: document.body.scrollHeight,
        behavior: 'smooth',
      });
    }, 500);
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

  ngOnDestroy() {
    this._ablyService.disconnect(CHAT_FEATURE_NAME, this.ablyListener);
    this._messageSubscription?.unsubscribe();
    this._chatHistorySubscription?.unsubscribe();
    this._newMessageSubscription?.unsubscribe();
    this._paginationSubscription?.unsubscribe();
  }

  async onSendMessage(message: string) {
    this._ablyService.disconnect(CHAT_FEATURE_NAME, this.ablyListener);
    await this._chatService.onSendMessage(message, this.serviceName);
    this._store.select(getUser).subscribe(async (x) => {
      if (x.user_id) {
        this.ablyListener = await this._ablyService.subscribe(x.user_id, CHAT_FEATURE_NAME);
      }
    });
    this.scrollToBottom();
  }
}
