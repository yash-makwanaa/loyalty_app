import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { take } from 'rxjs';
import { SocialTradingService } from 'src/app/core/services/social-trading.service';
import { HeaderComponent } from 'src/app/shared/components/element/header/header.component';
import { selectUser } from 'src/app/shared/+state/selector/app.selector';

@Component({
  selector: 'app-join-group',
  templateUrl: './join-group.component.html',
  styleUrls: ['./join-group.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, ReactiveFormsModule, MatFormFieldModule, MatInputModule, HeaderComponent],
})
export class JoinGroupComponent {
  private _router = inject(Router);
  private _socialTradingService = inject(SocialTradingService);
  private _formBuilder = inject(FormBuilder);
  private _store = inject(Store);

  inviteCodeForm: FormGroup;
  errorMessage = signal<string>('');
  isLoading = signal<boolean>(false);

  constructor() {
    this.inviteCodeForm = this._formBuilder.group({
      code: ['', [Validators.required, Validators.pattern(/^[A-Z0-9]{6}$/)]],
    });
  }

  get codeControl(): FormControl {
    return this.inviteCodeForm.get('code') as FormControl;
  }

  async onSubmit() {
    const code: string = this.codeControl.value;

    if (!code || code.length !== 6) {
      this.errorMessage.set('Please enter a 6-digit code');
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set('');

    // Get first_name from user store
    let first_name: string | undefined;
    this._store.select(selectUser).pipe(take(1)).subscribe((user) => {
      first_name = user?.first_name;
    });

    this._socialTradingService.joinGroupByInviteCode(code, first_name).subscribe({
      next: (response) => {
        this.isLoading.set(false);
        this._router.navigate(['/auth/you-are-in'], {
          queryParams: { groupId: response.group.id },
          replaceUrl: true,
        });
      },
      error: (error) => {
        this.isLoading.set(false);
        this.errorMessage.set(error.message || 'Invalid invite code. Please try again.');
      },
    });
  }

  joinExistingGroup() {
    this._router.navigate(['/auth/join-existing-group'], { replaceUrl: true });
  }

  get isNextEnabled(): boolean {
    return this.inviteCodeForm.valid && !this.isLoading();
  }
}

