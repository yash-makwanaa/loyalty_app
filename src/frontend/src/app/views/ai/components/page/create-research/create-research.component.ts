import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { HeaderComponent } from '../../../../../shared/components/element/header/header.component';
import { ActivatedRoute, Router } from '@angular/router';
import {
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatButtonModule } from '@angular/material/button';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { AuthService } from 'src/app/core/services/auth.service';
import { ResearchTokenService } from '../../../services/research-token.service';
import { CommonModule } from '@angular/common';
import {
  ChainConfig,
  ChainRegistryService,
} from 'src/app/views/connection/services/chain-registry.service';

@Component({
  selector: 'app-create-research',
  imports: [
    HeaderComponent,
    MatFormFieldModule,
    MatInputModule,
    ReactiveFormsModule,
    MatCheckboxModule,
    MatButtonModule,
    DragDropModule,
    CommonModule,
  ],
  templateUrl: './create-research.component.html',
  styleUrl: './create-research.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CreateResearchComponent {
  researchForm!: FormGroup;
  userId!: string;
  chains: ChainConfig[] = [];
  private _authService = inject(AuthService);
  private _route = inject(Router);
  private _router = inject(ActivatedRoute);
  private _researchTokenService = inject(ResearchTokenService);
  private _chainRegistryService = inject(ChainRegistryService);
  dropdownOpen = false;
  selectedChain = '';

  constructor(private fb: FormBuilder) {
    this.researchForm = this.fb.group({
      ticker: ['', Validators.required],
      name: ['', Validators.required],
      address: [''],
      chain: ['', Validators.required],
    });

    this._router.queryParams.subscribe((params) => {
      if (params['retry']) {
        this.researchForm.patchValue({
          name: params['name'] || '',
          ticker: params['ticker'] || '',
          address: params['address'] || '',
          chain: params['chain'] || '',
        });

        const selected = this.chains.find(
          (c) => c.birdeye?.toLowerCase() === params['chain']?.toLowerCase(),
        );
        this.selectedChain = selected?.displayName || '';
      }
    });
  }

  onSubmit(): void {
    if (this.researchForm.valid) {
      const formValue = this.researchForm.value;

      const researchData = {
        tokenTicker: formValue.ticker.trim(),
        tokenName: formValue.name.trim(),
        tokenAddress: formValue.address,
        chain: formValue.chain,
      };

      this._researchTokenService.generateResearch(researchData).subscribe({
        next: () => {
          this._route.navigate(['/ai/research-token']);
        },
      });
    }
  }

  toggleDropdown() {
    this.dropdownOpen = !this.dropdownOpen;
  }

  selectChain(chain: ChainConfig) {
    this.selectedChain = chain.displayName;
    this.researchForm.get('chain')?.setValue(chain.birdeye);
    this.dropdownOpen = false;
  }

  ngOnInit() {
    const map = this._chainRegistryService.getChainMap();
    if (!map) return;

    this.chains = Object.values(map);
  }
}
