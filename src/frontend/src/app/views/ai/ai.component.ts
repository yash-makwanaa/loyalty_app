import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, OnDestroy, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { Router } from '@angular/router';
import { ofType } from '@ngrx/effects';
import { ActionsSubject, Store } from '@ngrx/store';
import { AITaskCard, LangEvent } from 'src/app/core/interfaces/user';
import { AppState } from 'src/app/shared/+state/states/app.state';
import { BottomNavigationComponent } from '../../shared/components/element/bottom-navigation/bottom-navigation.component';
import { HeaderComponent } from '../../shared/components/element/header/header.component';
import { SwapComponent } from './components/page/swap/swap.component';
import { ChatInputComponent } from './components/elements/chat-input/chat-input.component';
import { createThread, createThreadSuccess } from './state/thread.actions';
import { v4 as uuidv4 } from 'uuid';
import { Subscription } from 'rxjs';
export enum AITASKTYPE {
  GMAIL,
  PLATFORMINSIGHTS,
  AMAZONAGENT,
  SOLANAAGENT,
  TASK,
  CHAT,
  ZOMATOORDER,
  TRANSCRIBEMEETINGS,
  RECURRINGBUYAGENT,
  GOOGLECALENDAR,
  SMARTALPHASCANNAR,
  CRYPTOAGENT,
  DEGANMODE,
}

interface ServiceNameMap {
  [key: number]: string;
}

@Component({
    selector: 'app-ai',
    templateUrl: './ai.component.html',
    styleUrls: ['./ai.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        CommonModule,
        FormsModule,
        MatButtonModule,
        MatIconModule,
        MatMenuModule,
        HeaderComponent,
        SwapComponent,
        ChatInputComponent,
        BottomNavigationComponent,
    ]
})
export class AiComponent implements OnDestroy {
  private readonly _router = inject(Router);
  private readonly _store = inject(Store<AppState>);
  private readonly _actionsSubject = inject(ActionsSubject);
  private _createThreadSubscription?: Subscription;

  readonly AITASKTYPE = AITASKTYPE;

  readonly textareaContent = signal('');
  readonly isTextareaFocused = signal(false);

  readonly aiTasks = signal(['Swap SOL', 'Trending tokens', 'Wallet balance']);

  // Tabs: 'swap' (Swap & Bridge) | 'agentic' (Agentic Trading)
  // Default to 'swap' so AI Trade opens on Swap & Bridge by default
  readonly activeTab = signal<'swap' | 'agentic'>('swap');

  setActiveTab(tab: 'swap' | 'agentic') {
    this.activeTab.set(tab);
  }

  readonly aiTaskCards = signal<AITaskCard[]>([
    {
      imgSrcset: `assets/images/icons/crypto-agent.svg`,
      text: 'Transaction Agent',
      placeholderText:
        'Your personal crypto assistant to swap tokens, bridge assets, track market trends, and automate smart investing—securely and in real-time.',
      type: AITASKTYPE.CRYPTOAGENT,
      agentPrompts: ['Swap tokens', 'Bridge tokens', 'Track portfolio', 'Trending coins'],
    },
    {
      imgSrcset: `assets/images/icons/polymarket-icon.svg`,
      text: 'Predictions Agent',
      placeholderText: `Your AI companion for trading polymarket markets`,
      type: AITASKTYPE.SOLANAAGENT,
      agentPrompts: ['Swap SOL', 'Explore trending tokens', 'Buy top 3 tokens', 'Run rug check'],
    },
    {
      imgSrcset: `assets/images/icons/hyperliquid-icon.svg`,
      text: 'Perps Agent',
      placeholderText: `Your AI companion for trading Perps`,
      type: AITASKTYPE.GMAIL,
      agentPrompts: [
        'Summarize emails',
        'Send an email',
        "Summarize today's schedule",
        'Create a new event',
      ],
    },
  ]);

  private readonly serviceNameMap: ServiceNameMap = {
    [AITASKTYPE.SOLANAAGENT]: 'web3',
    [AITASKTYPE.GMAIL]: 'gmail',
    [AITASKTYPE.TASK]: 'task-hub',
  };

  constructor() {
    const text = this._router.getCurrentNavigation()?.extras.state?.['text'];
    if (text) {
      this.textareaContent.set(text);
    }
  }

  trackByType(index: number, item: AITaskCard): AITASKTYPE {
    return item.type;
  }

  onTextareaFocusChange(focus: boolean): void {
    setTimeout(() => {
      this.isTextareaFocused.set(focus);
    }, 100);
  }

  openProfile(): void {
    this._router.navigate(['connection/profile']);
  }

  openChats(): void {
    this._router.navigate(['ai/chats']);
  }

  onCreateThread(message: string, agentDetails?: AITaskCard): void {
    this._createThreadSubscription = this._actionsSubject
      .pipe(ofType(createThreadSuccess))
      .subscribe((x) => {
        this._router.navigate(['ai/chat-container'], {
          queryParams: { threadId: x.thread.thread_id, message: x.message.content },
          state: {
            message: x.message,
            agentDetails: agentDetails,
          },
        });
      });
    const langEvent: LangEvent = {
      id: uuidv4(),
      content: message,
    };
    this._store.dispatch(createThread({ message: langEvent }));
  }

  openAgentStore() {
    this._router.navigate(['connection/agent-store']);
  }

  ngOnDestroy() {
    this._createThreadSubscription?.unsubscribe();
  }
}
