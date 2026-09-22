import { CommonModule, NgFor } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AITASKTYPE } from 'src/app/views/ai/ai.component';
import { Store } from '@ngrx/store';
import { ActionsSubject } from '@ngrx/store';
import { ofType } from '@ngrx/effects';
import { AppState } from 'src/app/shared/+state/states/app.state';
import { createThread, createThreadSuccess } from 'src/app/views/ai/state/thread.actions';
import { LangEvent } from 'src/app/core/interfaces/user';
import { v4 as uuidv4 } from 'uuid';
import { Subscription } from 'rxjs';

export interface WorkflowActions {
  lifi_icon: string;
  birdseye_icon: string;
  lifi_prompt: string;
  birdseye_prompt: string;
}
@Component({
    selector: 'app-popular-agents',
    templateUrl: './popular-agents.component.html',
    styleUrl: './popular-agents.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [CommonModule, NgFor]
})
export class PopularAgentsComponent {
  private _router = inject(Router);
  private _store = inject(Store<AppState>);
  private _actionsSubject = inject(ActionsSubject);
  private _createThreadSubscription?: Subscription;

  agents = [
    {
      imgSrcset: `assets/images/icons/crypto-agent.svg`,
      title: 'Transaction',
      content: 'Bridge, swap, trade',
      type: AITASKTYPE.CRYPTOAGENT,
    },
    {
      imgSrcset: `assets/images/icons/gmail-icon.png    1x,
        assets/images/icons/gmail-icon@2x.png 2x,
        assets/images/icons/gmail-icon@3x.png 3x`,
      title: 'Perps Agent',
      content: 'Summarize emails',
      type: AITASKTYPE.GMAIL,
      agentPrompts: [
        'Summarize emails',
        'Send an email',
        "Summarize today's schedule",
        'Create a new event',
      ],
    },
  ];

  workflows = [
    {
      imgSrcset: `assets/images/icons/degan-mode.svg`,
      title: 'Degen mode',
      content: `Rebalance your portfolio with trending memcoins`,
      type: AITASKTYPE.DEGANMODE,
      agentPrompts: [],
      actions: {
        lifi_icon: `assets/images/icons/lifi-icon.svg`,
        birdseye_icon: `assets/images/icons/birdseye-icon.svg`,
        lifi_prompt: 'Fetch top 5 trending tokens on solana',
        birdseye_prompt: 'Swap 50% of my SOL to trending tokens',
      } as WorkflowActions,
    },
  ];

  navigateToAgentStore() {
    this._router.navigate(['ai/agent-store']);
  }
}
