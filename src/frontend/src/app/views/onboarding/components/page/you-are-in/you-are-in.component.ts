import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { SocialTradingService, GroupDetailsResponse, GroupMember } from 'src/app/core/services/social-trading.service';
import { HeaderComponent } from 'src/app/shared/components/element/header/header.component';
import { NotificationService } from 'src/app/shared/services/notification.service';

@Component({
  selector: 'app-you-are-in',
  templateUrl: './you-are-in.component.html',
  styleUrls: ['./you-are-in.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, HeaderComponent],
})
export class YouAreInComponent implements OnInit {
  private _route = inject(ActivatedRoute);
  private _router = inject(Router);
  private _socialTradingService = inject(SocialTradingService);
  private _notificationService = inject(NotificationService);

  group = signal<any>(null);
  members = signal<GroupMember[]>([]);
  isLoading = signal<boolean>(true);
  errorMessage = signal<string>('');

  ngOnInit() {
    const groupId = this._route.snapshot.queryParams['groupId'];
    if (groupId) {
      this.loadGroupDetails(groupId);
    } else {
      this.errorMessage.set('Group ID not provided');
      this.isLoading.set(false);
    }
  }

  loadGroupDetails(groupId: string) {
    this.isLoading.set(true);
    this._socialTradingService.getGroupById(groupId).subscribe({
      next: (response) => {
        this.group.set(response.group);
        this.members.set(response.members || []);
        // Ensure memberCount is set correctly
        if (response.group && !response.group.memberCount && this.members().length > 0) {
          this.group.set({ ...response.group, memberCount: this.members().length });
        }
        this.isLoading.set(false);
      },
      error: (error) => {
        this.errorMessage.set(error.message || 'Failed to load group details');
        this.isLoading.set(false);
      },
    });
  }

  onNext() {
    // Navigate to home after joining group
    this._notificationService.navigateBasedOnNotificationPermissions();
  }

  getGroupInitial(): string {
    const name = this.group()?.name || '';
    return name.charAt(0).toUpperCase();
  }

  getMemberInitial(member: GroupMember): string {
    if (member.firstName) {
      return member.firstName.charAt(0).toUpperCase();
    }
    return member.userId.charAt(0).toUpperCase();
  }

  getMemberDisplayName(member: GroupMember): string {
    if (member.firstName) {
      return member.firstName;
    }
    // Fallback to userId if no first name
    return `User ${member.userId.slice(0, 8)}`;
  }

  getAvatarColor(userId: string): string {
    // Generate a consistent color based on userId
    const colors = [
      'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
      'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
      'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
      'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
      'linear-gradient(135deg, #30cfd0 0%, #330867 100%)',
      'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
      'linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)',
    ];
    const index = userId.charCodeAt(0) % colors.length;
    return colors[index];
  }

  onImageError(event: any) {
    // Hide broken image and show placeholder
    event.target.style.display = 'none';
  }
}

