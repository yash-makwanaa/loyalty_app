import { CdkDragDrop, DragDropModule, moveItemInArray } from '@angular/cdk/drag-drop';
import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  inject,
  Input,
  Output,
} from '@angular/core';
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { HeaderComponent } from '../../../../../shared/components/element/header/header.component';
import { AuthService } from 'src/app/core/services/auth.service';
import { Router } from '@angular/router';
import { AgentStoreService } from 'src/app/views/connection/services/agent-store.service';

@Component({
    selector: 'app-workflow-action',
    imports: [
        CommonModule,
        MatFormFieldModule,
        MatInputModule,
        ReactiveFormsModule,
        MatCheckboxModule,
        MatButtonModule,
        DragDropModule,
        HeaderComponent,
    ],
    templateUrl: './workflow-action.component.html',
    styleUrl: './workflow-action.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class WorkflowActionComponent {
  workflowForm: FormGroup;
  userId!: string;
  private _authService = inject(AuthService);
  private _agentStoreService = inject(AgentStoreService);
  private _route = inject(Router);

  constructor(private fb: FormBuilder) {
    this.workflowForm = this.fb.group({
      name: ['', Validators.required],
      description: ['', Validators.required],
      trigger: [{ value: '', disabled: true }],
      actions: this.fb.array([]),
    });

    this._authService.isAuthenticated().then((token) => {
      this.userId = token?.user_id ?? '';
    });
  }

  tools = [
    { name: 'Gmail', icon: 'assets/images/icons/gmail-icon.svg' },
    { name: 'Calendar', icon: 'assets/images/icons/calendar-icon.svg' },
    { name: 'Li.Fi ( Swap, bridge )', icon: 'assets/images/icons/lifi-icon.svg' },
    { name: 'To-do', icon: 'assets/images/icons/to-do-icon.svg' },
    { name: 'Amazon', icon: 'assets/images/icons/amazon-icon.svg' },
    { name: 'Search', icon: 'assets/images/icons/search.svg' },
    { name: 'Reminders', icon: 'assets/images/icons/reminders-icon.svg' },
    { name: 'Trending tokens', icon: 'assets/images/icons/trending-tokens.svg' },
    { name: 'News', icon: 'assets/images/icons/news-icon.svg' },
    { name: 'Whale alerts', icon: 'assets/images/icons/whale-alerts.svg' },
    { name: 'Automated tasks', icon: 'assets/images/icons/automated-tasks.svg' },
  ];

  get actions(): FormArray {
    return this.workflowForm.get('actions') as FormArray;
  }

  createAction(): FormGroup {
    return this.fb.group({
      prompt: [''],
      tool: [null],
      showTools: [true],
    });
  }

  addAction(): void {
    this.actions.push(this.createAction());
  }

  removeAction(index: number): void {
    if (this.actions.length > 1) {
      this.actions.removeAt(index);
    }
  }

  toggleToolMenu(index: number): void {
    const action = this.actions.at(index);
    const currentState = action.get('showTools')?.value;
    action.patchValue({ showTools: !currentState });
  }

  selectTool(index: number, tool: any): void {
    const action = this.actions.at(index);
    action.patchValue({ tool, showTools: false });
  }

  drop(event: CdkDragDrop<any[]>): void {
    const formValues = this.actions.getRawValue();
    moveItemInArray(formValues, event.previousIndex, event.currentIndex);

    this.actions.clear();
    formValues.forEach((value: { tool: any; prompt: string[]; showTools: boolean[] }) => {
      this.actions.push(
        this.fb.group({
          tool: [value.tool],
          prompt: [value.prompt],
          showTools: [value.showTools],
        }),
      );
    });
  }

  getActionGroup(index: number): FormGroup {
    return this.actions.at(index) as FormGroup;
  }

  trackByFn(index: number, _item: any): number {
    return index;
  }

  onSubmit(): void {
    if (this.workflowForm.valid) {
      const formValue = this.workflowForm.value;

      const actions = formValue.actions
        .filter((a: any) => a.tool && a.prompt?.trim())
        .map((a: any, index: number) => ({
          order: index + 1,
          prompt: a.prompt.trim(),
          tool_name: a.tool?.name || '',
          tool_icon: a.tool?.icon || '',
        }));

      const workflowData = {
        name: formValue.name,
        description: formValue.description,
        actions: actions,
      };

      this._agentStoreService.createWorkflow(workflowData, this.userId).subscribe({
        next: () => {
          this._route.navigate(['/connection/agent-store']);
        },
      });
    }
  }
}
