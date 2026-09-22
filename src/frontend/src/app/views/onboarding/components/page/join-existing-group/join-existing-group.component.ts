import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { take } from 'rxjs';
import { SocialTradingService, Group } from 'src/app/core/services/social-trading.service';
import { HeaderComponent } from 'src/app/shared/components/element/header/header.component';
import { selectUser } from 'src/app/shared/+state/selector/app.selector';

@Component({
  selector: 'app-join-existing-group',
  templateUrl: './join-existing-group.component.html',
  styleUrls: ['./join-existing-group.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, HeaderComponent],
})
export class JoinExistingGroupComponent implements OnInit {
  private _router = inject(Router);
  private _socialTradingService = inject(SocialTradingService);
  private _store = inject(Store);

  groups = signal<Group[]>([]);
  isLoading = signal<boolean>(true);
  errorMessage = signal<string>('');

  ngOnInit() {
    this.loadPublicGroups();
  }

  loadPublicGroups() {
    this.isLoading.set(true);
    this._socialTradingService.getGroups('public').subscribe({
      next: (response) => {
        this.groups.set(response.groups);
        this.isLoading.set(false);
      },
      error: (error) => {
        this.errorMessage.set(error.message || 'Failed to load groups');
        this.isLoading.set(false);
      },
    });
  }

  async joinGroup(group: Group) {
    this.isLoading.set(true);

    // Get first_name from user store
    let first_name: string | undefined;
    this._store.select(selectUser).pipe(take(1)).subscribe((user) => {
      first_name = user?.first_name;
    });

    this._socialTradingService.joinGroup(group.id, undefined, first_name).subscribe({
      next: (response) => {
        this.isLoading.set(false);
        this._router.navigate(['/auth/you-are-in'], {
          queryParams: { groupId: group.id },
          replaceUrl: true,
        });
      },
      error: (error) => {
        this.isLoading.set(false);
        this.errorMessage.set(error.message || 'Failed to join group');
      },
    });
  }

  goBack() {
    this._router.navigate(['/auth/join-group'], { replaceUrl: true });
  }
}

