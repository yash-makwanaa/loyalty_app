import { ChangeDetectionStrategy, Component, EventEmitter, inject, Output } from '@angular/core';
import { Router } from '@angular/router';

@Component({
    selector: 'app-agent-workflow-selector',
    imports: [],
    templateUrl: './agent-workflow-selector.component.html',
    styleUrl: './agent-workflow-selector.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class AgentWorkflowSelectorComponent {
  private _router = inject(Router);
  @Output() close = new EventEmitter<void>();

  onClose() {
    this.close.emit();
  }

  goToAgentPage() {
    this._router.navigate(['/connection/new-agent']);
  }

  goToWorkflowPage() {
    this._router.navigate(['/ai/workflow-action']);
  }
}
