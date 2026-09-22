import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormArray,
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { HeaderComponent } from '../../../../../shared/components/element/header/header.component';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatButtonModule } from '@angular/material/button';
import { AgentStoreService } from '../../../services/agent-store.service';
import { Router } from '@angular/router';
import { AuthService } from 'src/app/core/services/auth.service';

@Component({
    selector: 'app-new-agent',
    imports: [
        CommonModule,
        FormsModule,
        ReactiveFormsModule,
        HeaderComponent,
        MatFormFieldModule,
        MatInputModule,
        MatCheckboxModule,
        MatButtonModule,
    ],
    templateUrl: './new-agent.component.html',
    styleUrls: ['./new-agent.component.scss']
})
export class NewAgentComponent {
  private _agentStoreService = inject(AgentStoreService);
  private _route = inject(Router);
  private _authService = inject(AuthService);
  agentForm: FormGroup;
  tokenLaunchEnabled = false;
  userId!: string;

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

  constructor(private fb: FormBuilder) {
    this.agentForm = this.fb.group({
      name: ['', Validators.required],
      description: ['', Validators.required],
      system_prompt: ['', Validators.required],
      multichain: [{ value: true, disabled: true }, []],
      gmail: [{ value: true, disabled: true }, []],
      webSearch: [{ value: true, disabled: true }, []],
      amazon: [{ value: true, disabled: true }, []],
      voiceMode: [{ value: true, disabled: true }, []],
      tokenSwaps: [{ value: true, disabled: true }, []],
    });

    this._authService.isAuthenticated().then((token) => {
      this.userId = token?.user_id ?? '';
    });
  }

  get actions(): FormArray {
    return this.agentForm.get('actions') as FormArray;
  }

  onToggle(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.tokenLaunchEnabled = input.checked;
  }

  onSubmit() {
    if (this.agentForm.valid && this.userId) {
      const formValue = this.agentForm.getRawValue();

      const capabilities = [
        formValue.multichain && 'multichain',
        formValue.gmail && 'gmail',
        formValue.webSearch && 'webSearch',
        formValue.amazon && 'amazon',
        formValue.voiceMode && 'voiceMode',
        formValue.tokenSwaps && 'tokenSwaps',
      ].filter(Boolean);

      const formData = {
        name: formValue.name,
        description: formValue.description,
        system_prompt: formValue.system_prompt,
        capabilities: capabilities,
      };

      this._agentStoreService.createAgent(formData, this.userId).subscribe({
        next: () => {
          this._route.navigate(['/connection/agent-store']);
        },
      });
    }
  }
}
