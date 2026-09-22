import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { take } from 'rxjs';
import { SocialTradingService, Group, GroupMember, GroupDetailsResponse } from 'src/app/core/services/social-trading.service';
import { HeaderComponent } from 'src/app/shared/components/element/header/header.component';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import { selectUser } from 'src/app/shared/+state/selector/app.selector';

@Component({
  selector: 'app-group-detail',
  templateUrl: './group-detail.component.html',
  styleUrls: ['./group-detail.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, HeaderComponent],
})
export class GroupDetailComponent implements OnInit {
  private _router = inject(Router);
  private _activatedRoute = inject(ActivatedRoute);
  private _socialTradingService = inject(SocialTradingService);
  private _bottomSheet = inject(MatBottomSheet);
  private _store = inject(Store);

  group = signal<Group | null>(null);
  members = signal<GroupMember[]>([]);
  isMember = signal<boolean>(false);
  isLoading = signal<boolean>(true);
  errorMessage = signal<string>('');
  showLeaveOption = signal<boolean>(false);

  ngOnInit() {
    this._activatedRoute.params.subscribe((params) => {
      const groupId = params['id'];
      if (groupId) {
        this.loadGroupDetails(groupId);
      } else {
        this.errorMessage.set('Group ID not provided');
        this.isLoading.set(false);
      }
    });
  }

  loadGroupDetails(groupId: string) {
    this.isLoading.set(true);
    this.errorMessage.set('');

    this._socialTradingService.getGroupById(groupId).subscribe({
      next: (response: GroupDetailsResponse) => {
        console.log('Group details response:', response);
        console.log('Group memberCount:', response.group.memberCount);
        console.log('Members array:', response.members);
        console.log('Members length:', response.members?.length);
        this.group.set(response.group);
        this.members.set(response.members || []);
        this.isMember.set(response.isMember);
        this.isLoading.set(false);
      },
      error: (error) => {
        console.error('Error loading group details:', error);
        this.errorMessage.set(error.message || 'Failed to load group details');
        this.isLoading.set(false);
      },
    });
  }

  joinGroup() {
    if (!this.group()) return;

    this.isLoading.set(true);

    // Get first_name from user store
    let first_name: string | undefined;
    this._store.select(selectUser).pipe(take(1)).subscribe((user) => {
      first_name = user?.first_name;
    });

    this._socialTradingService.joinGroup(this.group()!.id, undefined, first_name).subscribe({
      next: (response) => {
        this.isMember.set(true);
        this.members.set(response.members);
        // Update group with latest memberCount
        if (response.group) {
          this.group.set({ ...this.group()!, memberCount: response.group.memberCount });
        }
        this.isLoading.set(false);
      },
      error: (error) => {
        this.errorMessage.set(error.message || 'Failed to join group');
        this.isLoading.set(false);
      },
    });
  }

  toggleSettings() {
    this.showLeaveOption.set(!this.showLeaveOption());
  }

  toggleLeaveOption() {
    this.showLeaveOption.set(!this.showLeaveOption());
  }

  leaveGroup() {
    if (!this.group()) return;

    if (confirm('Are you sure you want to leave this group?')) {
      this.isLoading.set(true);
      this._socialTradingService.leaveGroup(this.group()!.id).subscribe({
        next: () => {
          this.isMember.set(false);
          this.showLeaveOption.set(false);
          this.isLoading.set(false);
          // Optionally navigate back or reload
          this.loadGroupDetails(this.group()!.id);
        },
        error: (error) => {
          this.errorMessage.set(error.message || 'Failed to leave group');
          this.isLoading.set(false);
        },
      });
    }
  }

  goBack() {
    this._router.navigate(['connection/home']);
  }

  isAdmin(): boolean {
    return this.members().some((m) => m.role === 'admin');
  }

  getGroupInitial(): string {
    const name = this.group()?.name;
    return name && name.length > 0 ? name.charAt(0).toUpperCase() : '?';
  }
}

