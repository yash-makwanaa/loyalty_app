import { CommonModule, NgIf } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AppState } from '@capacitor/app';
import { ofType } from '@ngrx/effects';
import { Store, ActionsSubject } from '@ngrx/store';
import { Subscription } from 'rxjs';
import { LangEvent } from 'src/app/core/interfaces/user';
import { WorkflowActions } from 'src/app/shared/components/element/popular-agents/popular-agents.component';
import { AITASKTYPE } from 'src/app/views/ai/ai.component';
import { createThreadSuccess, createThread } from 'src/app/views/ai/state/thread.actions';
import { v4 as uuidv4 } from 'uuid';

@Component({
    selector: 'app-top-agent-workflow',
    imports: [CommonModule],
    templateUrl: './top-agent-workflow.component.html',
    styleUrl: './top-agent-workflow.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class TopAgentWorkflowComponent {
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
    {
      imgSrcset: `assets/images/icons/web3-agent.png    1x,
            assets/images/icons/web3-agent@2x.png 2x,
            assets/images/icons/web3-agent@3x.png 3x`,
      title: 'Predictions',
      content: 'Your AI companion for trading polymarket markets',
      type: AITASKTYPE.SOLANAAGENT,
      agentPrompts: ['Swap SOL', 'Explore trending tokens', 'Buy top 3 tokens', 'Run rug check'],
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

  navigateToAI(text: string, type: number) {
    const agent = this.agents.find((agent) => agent.type === type);
    const agentDetails = {
      text: agent?.title || '',
      placeholderText: text,
      imgSrcset: agent?.imgSrcset || '',
      type: type,
      agentPrompts: agent?.agentPrompts || [],
    };

    this._createThreadSubscription = this._actionsSubject
      .pipe(ofType(createThreadSuccess))
      .subscribe((x) => {
        this._router.navigate(['ai/chat-container'], {
          queryParams: { threadId: x.thread.thread_id },
          state: {
            message: x.message,
            agentDetails: agentDetails,
          },
        });
      });

    const langEvent: LangEvent = {
      id: uuidv4(),
      content: '',
    };

    this._store.dispatch(createThread({ message: langEvent }));
  }

  navigate(text: string, type: number) {
    const workflows = this.workflows.find((workflow) => workflow.type === type);
    const rawActions = workflows?.actions as WorkflowActions;

    const actions = [
      {
        prompt: rawActions.lifi_prompt,
        tool_icon: rawActions.lifi_icon,
        tool_name: 'get_trending_tokens',
      },
      {
        prompt: rawActions.birdseye_prompt,
        tool_icon: rawActions.birdseye_icon,
        tool_name: 'exchange_tokens',
      },
    ];

    const combinedPrompt = actions.map((a) => a.prompt).join(' and ');

    const workflowDetails = {
      text: workflows?.title || '',
      placeholderText: text,
      imgSrcset: workflows?.imgSrcset || '',
      type: type,
      agentPrompts: workflows?.agentPrompts || [],
      actions: actions,
      prompt: combinedPrompt,
    };

    this._createThreadSubscription = this._actionsSubject
      .pipe(ofType(createThreadSuccess))
      .subscribe((x) => {
        this._router.navigate(['ai/chat-container'], {
          queryParams: { threadId: x.thread.thread_id },
          state: {
            message: x.message,
            workflowDetails: workflowDetails,
          },
        });
      });

    const langEvent: LangEvent = {
      id: uuidv4(),
      content: combinedPrompt,
    };

    this._store.dispatch(createThread({ message: langEvent }));
  }
}
