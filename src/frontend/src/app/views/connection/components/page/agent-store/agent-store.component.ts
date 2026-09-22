import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  inject,
  OnDestroy,
} from '@angular/core';
import { HeaderComponent } from '../../../../../shared/components/element/header/header.component';
import { CommonModule, NgFor, NgIf } from '@angular/common';
import { PopularAgentsComponent } from '../../../../../shared/components/element/popular-agents/popular-agents.component';
import { Router } from '@angular/router';
import { Agents, WorkFlow, AgentStoreService } from '../../../services/agent-store.service';
import { AuthService } from 'src/app/core/services/auth.service';
import { Store } from '@ngrx/store';
import { ActionsSubject } from '@ngrx/store';
import { ofType } from '@ngrx/effects';
import { AppState } from 'src/app/shared/+state/states/app.state';
import { createThread, createThreadSuccess } from 'src/app/views/ai/state/thread.actions';
import { LangEvent } from 'src/app/core/interfaces/user';
import { v4 as uuidv4 } from 'uuid';
import { Subscription } from 'rxjs';
import { AgentWorkflowSelectorComponent } from '../../../../ai/components/elements/agent-workflow-selector/agent-workflow-selector.component';
import { TopAgentWorkflowComponent } from '../top-agent-workflow/top-agent-workflow.component';

@Component({
    selector: 'app-agent-store',
    imports: [
        HeaderComponent,
        CommonModule,
        PopularAgentsComponent,
        NgFor,
        AgentWorkflowSelectorComponent,
        TopAgentWorkflowComponent,
    ],
    templateUrl: './agent-store.component.html',
    styleUrl: './agent-store.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class AgentStoreComponent implements OnDestroy {
  private _router = inject(Router);
  private _agentStoreService = inject(AgentStoreService);
  private _ref = inject(ChangeDetectorRef);
  private _store = inject(Store<AppState>);
  private _actionsSubject = inject(ActionsSubject);
  private _createThreadSubscription?: Subscription;
  selectedTab: string = 'top';
  myAgents: Agents[] = [];
  allAgents: Agents[] = [];
  myWorkflows: WorkFlow[] = [];
  allWorkflows: WorkFlow[] = [];
  totalAgentsCount: number = 0;
  private _authService = inject(AuthService);
  userId!: string;
  showModal = false;

  async ngOnInit() {
    const token = await this._authService.isAuthenticated();
    this.userId = token?.user_id ?? '';
  }

  selectTab(tab: string) {
    this.selectedTab = tab;
    if (tab === 'myAgents') {
      this.fetchMyAgents();
    } else if (tab === 'allAgents') {
      this.fetchAllAgents();
    } else if (tab === 'allWorkflows') {
      this.fetchAllWorkflows();
    } else if (tab === 'myWorkflows') {
      this.fetchMyWorkflow();
    }
  }

  openPage() {
    this._router.navigate(['/connection/new-agent']);
  }

  fetchMyAgents() {
    this._agentStoreService.getMyAgents(this.userId).subscribe({
      next: (data) => {
        this.myAgents = Array.isArray(data.agents) ? data.agents : [];
        this._ref.detectChanges();
      },
    });
  }

  fetchAllAgents() {
    this._agentStoreService.getAllAgents().subscribe({
      next: (data) => {
        this.allAgents = Array.isArray(data.agents) ? data.agents : [];
        this._ref.detectChanges();
      },
    });
  }

  fetchMyWorkflow() {
    this._agentStoreService.getMyWorkflows(this.userId).subscribe({
      next: (data) => {
        this.myWorkflows = Array.isArray(data.workflows) ? data.workflows : [];
        this._ref.detectChanges();
      },
    });
  }

  fetchAllWorkflows() {
    this._agentStoreService.getAllWorkflows().subscribe({
      next: (data) => {
        this.allWorkflows = Array.isArray(data.workflows) ? data.workflows : [];
        this._ref.detectChanges();
      },
    });
  }

  onAgentSelect(agent: Agents) {
    const agentDetails = {
      text: agent.name,
      placeholderText: agent.description,
      imgSrcset: `assets/images/icons/new-agent.png 1x, assets/images/icons/new-agent@2x.png 2x, assets/images/icons/new-agent@3x.png 3x`,
      agentPrompts: [],
    };

    this._createThreadSubscription = this._actionsSubject
      .pipe(ofType(createThreadSuccess))
      .subscribe((x) => {
        this._router.navigate(['ai/chat-container'], {
          queryParams: { threadId: x.thread.thread_id },
          state: {
            message: x.message,
            agentDetails: {
              ...agentDetails,
            },
          },
        });
      });

    const langEvent: LangEvent = {
      id: uuidv4(),
      content: '',
    };

    this._store.dispatch(createThread({ message: langEvent }));
  }

  onWorkflowSelect(workflow: WorkFlow) {
    const prompts = this.getPrompt(workflow);
    const workflowDetails = {
      text: workflow.name,
      placeholderText: workflow.description,
      imgSrcset: `assets/images/icons/workflow-icon.svg`,

      agentPrompts: [],
      prompts,
      actions: workflow.actions || [],
    };

    this._createThreadSubscription = this._actionsSubject
      .pipe(ofType(createThreadSuccess))
      .subscribe((x) => {
        this._router.navigate(['ai/chat-container'], {
          queryParams: { threadId: x.thread.thread_id },
          state: {
            message: x.message,
            workflowDetails: {
              ...workflowDetails,
              prompt: prompts,
            },
          },
        });
      });

    const langEvent: LangEvent = {
      id: uuidv4(),
      content: prompts,
    };

    this._store.dispatch(createThread({ message: langEvent }));
  }

  getPrompt(workflow: WorkFlow): string {
    const sortedSteps = [...(workflow.actions ?? [])].sort((a, b) => a.order - b.order);

    const prompts = sortedSteps.map((step) => step.prompt).filter(Boolean);

    return [...prompts].filter(Boolean).join(' and ');
  }

  ngOnDestroy() {
    this._createThreadSubscription?.unsubscribe();
  }
}
