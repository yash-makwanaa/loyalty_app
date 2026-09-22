import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { SocialTradingService, Group } from 'src/app/core/services/social-trading.service';

@Component({
  selector: 'app-groups-home',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './groups-home.component.html',
  styleUrl: './groups-home.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GroupsHomeComponent implements OnInit {
  private readonly _socialTradingService = inject(SocialTradingService);
  private readonly _router = inject(Router);

  groups = signal<Group[]>([]);
  isLoading = signal<boolean>(false);
  error: string | null = null;

  ngOnInit(): void {
    this.loadGroups();
  }

  private loadGroups(): void {
    this.isLoading.set(true);
    this.error = null;

    // Get public groups sorted by member count, limit to 2
    this._socialTradingService.getGroups('public', undefined, 'memberCount', 2, 0).subscribe({
      next: (response) => {
        if (response.groups && response.groups.length > 0) {
          this.groups.set(response.groups.slice(0, 2));
        } else {
          // If no public groups, try to get default group (Super OGs)
          this._socialTradingService.getGroups('public', 'Super OGs', 'memberCount', 2, 0).subscribe({
            next: (defaultResponse) => {
              this.groups.set(defaultResponse.groups.slice(0, 2));
              this.isLoading.set(false);
            },
            error: (err) => {
              console.error('Error loading default groups:', err);
              this.error = 'Failed to load groups';
              this.isLoading.set(false);
            },
          });
          return;
        }
        this.isLoading.set(false);
      },
      error: (error) => {
        console.error('Error fetching groups:', error);
        this.isLoading.set(false);
        this.error = 'Failed to load groups';
      },
    });
  }

  openGroups(): void {
    // Navigate to groups list page (can be implemented later)
    this._router.navigate(['connection/groups']);
  }

  openGroup(group: Group): void {
    this._router.navigate(['connection/group', group.id]);
  }

  trackByGroup(index: number, group: Group): string {
    return group.id || index.toString();
  }
}

