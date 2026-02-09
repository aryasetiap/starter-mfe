import { Component, OnInit, inject, signal, computed, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { NzTableModule } from 'ng-zorro-antd/table';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { NzBadgeModule } from 'ng-zorro-antd/badge';
import { NzTooltipModule } from 'ng-zorro-antd/tooltip';
import { NzPopconfirmModule } from 'ng-zorro-antd/popconfirm';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzDividerModule } from 'ng-zorro-antd/divider';
import { NzSpaceModule } from 'ng-zorro-antd/space';
import { debounceTime, Subject } from 'rxjs';
import { UserService } from '../../../core/services/user.service';
import { PortfolioContextService } from '../../../core/services/portfolio-context.service';
import { UserWithRoles, UserListParams } from '../../../core/models/user.model';
import { BulkOperationsModalComponent, BulkOperationType } from '../bulk-operations-modal/bulk-operations-modal.component';

/**
 * User List Component
 * 
 * Displays paginated table of users with:
 * - Search by name/NIP/email
 * - Filter by status (active/inactive)
 * - Portfolio context filtering (from global tenant switcher)
 */
@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    FormsModule,
    NzTableModule,
    NzButtonModule,
    NzIconModule,
    NzInputModule,
    NzTagModule,
    NzBadgeModule,
    NzTooltipModule,
    NzPopconfirmModule,
    NzDividerModule,
    NzSpaceModule,
    BulkOperationsModalComponent
  ],
  templateUrl: './user-list.component.html',
  styleUrls: ['./user-list.component.scss']
})
export class UserListComponent implements OnInit {
  private readonly userService = inject(UserService);
  private readonly message = inject(NzMessageService);
  public readonly portfolioContextService = inject(PortfolioContextService);

  // Signals
  public readonly users = signal<UserWithRoles[]>([]);
  public readonly loading = signal(false);
  public readonly currentPage = signal(1);
  public readonly pageSize = signal(10);
  public readonly totalCount = signal(0);
  public readonly selectedUserIds = signal<string[]>([]);

  // Stats signals (stable, unfiltered counts)
  public readonly statsTotal = signal(0);
  public readonly statsActive = signal(0);
  public readonly statsInactive = signal(0);
  public readonly statsInternal = signal(0);
  public readonly statsExternal = signal(0);

  public searchTerm = '';
  public readonly statusFilter = signal<string | null>(null);
  public bulkModalVisible = false;
  public bulkOperationType: BulkOperationType = 'assign-app-access';

  // Computed
  public readonly isAllSelected = computed(() => {
    return this.users().length > 0 && 
           this.selectedUserIds().length === this.users().length;
  });

  public readonly isSomeSelected = computed(() => {
    const selected = this.selectedUserIds().length;
    return selected > 0 && selected < this.users().length;
  });

  // Search debounce
  private readonly searchSubject = new Subject<string>();

  constructor() {
    // Watch for portfolio context changes
    effect(() => {
      const portfolioId = this.portfolioContextService.portfolioId();
      this.waitForAuthData().then(() => {
        this.loadUsers();
      });
    });

    // Setup search debounce
    this.searchSubject.pipe(debounceTime(300)).subscribe(() => {
      this.currentPage.set(1);
      this.waitForAuthData().then(() => {
        this.loadUsers();
      });
    });
  }

  ngOnInit(): void {
    // Wait for authentication data to be available
    // Note: loadUsers() is already called by effect() in constructor
    this.waitForAuthData().then(() => {
      this.loadStats();
    });
  }

  /**
   * Wait for authentication data to be available in localStorage
   */
  private async waitForAuthData(): Promise<void> {
    return new Promise((resolve) => {
      const checkAuthData = () => {
        const authzData = localStorage.getItem('authzData');
        if (authzData) {
          try {
            const parsed = JSON.parse(authzData);
            if (parsed.accessToken) {
              resolve();
              return;
            }
          } catch (e) {
            // Continue checking
          }
        }
        // Check again in 100ms
        setTimeout(checkAuthData, 100);
      };
      checkAuthData();
    });
  }

  /**
   * Load users from API with current filters
   */
  loadUsers(): void {
    this.loading.set(true);

    const params: UserListParams = {
      page: this.currentPage(),
      pageSize: this.pageSize(),
      search: this.searchTerm || undefined,
      status: this.statusFilter() as 'Active' | 'Inactive' | undefined,
      portfolioId: this.portfolioContextService.portfolioId() || undefined
    };

    this.userService.listUsers(params).subscribe({
      next: (response) => {
        this.users.set(response.items);
        this.totalCount.set(response.totalCount);
        this.loading.set(false);
      },
      error: (error) => {
        this.loading.set(false);
        this.message.error('Failed to load users');
        console.error('Load users error:', error);
      }
    });
  }

  onSearchChange(searchTerm: string): void {
    this.searchSubject.next(searchTerm);
  }

  public onFilterChange(value: string | null): void {
    this.statusFilter.set(value);
    this.currentPage.set(1);
    this.waitForAuthData().then(() => {
      this.loadUsers();
    });
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.statusFilter.set(null);
    this.currentPage.set(1);
    this.waitForAuthData().then(() => {
      this.loadUsers();
    });
  }

  onPageChange(page: number): void {
    this.currentPage.set(page);
    this.waitForAuthData().then(() => {
      this.loadUsers();
    });
  }

  onPageSizeChange(size: number): void {
    this.pageSize.set(size);
    this.currentPage.set(1);
    this.waitForAuthData().then(() => {
      this.loadUsers();
    });
  }

  onSelectAll(checked: boolean): void {
    if (checked) {
      this.selectedUserIds.set(this.users().map(u => u.id));
    } else {
      this.selectedUserIds.set([]);
    }
  }

  onSelectUser(userId: string, checked: boolean): void {
    const current = this.selectedUserIds();
    if (checked) {
      this.selectedUserIds.set([...current, userId]);
    } else {
      this.selectedUserIds.set(current.filter(id => id !== userId));
    }
  }

  isUserSelected(userId: string): boolean {
    return this.selectedUserIds().includes(userId);
  }

  openBulkModal(operationType: BulkOperationType): void {
    this.bulkOperationType = operationType;
    this.bulkModalVisible = true;
  }

  onBulkOperationComplete(): void {
    this.selectedUserIds.set([]);
    this.loadUsers();
    this.loadStats();
  }

  /**
   * Load stable stats (all users, no filters) for stat cards
   */
  private loadStats(): void {
    this.userService.getUserStats().subscribe({
      next: (stats) => {
        this.statsTotal.set(stats.total);
        this.statsActive.set(stats.active);
        this.statsInactive.set(stats.inactive);
        this.statsInternal.set(stats.internal);
        this.statsExternal.set(stats.external);
      },
      error: (error) => {
        console.error('Error loading user stats:', error);
      }
    });
  }

  /**
   * Handle stat card click to filter by status
   */
  public onStatCardClick(status: string | null): void {
    if (this.statusFilter() === status) {
      this.statusFilter.set(null);
    } else {
      this.statusFilter.set(status);
    }
    this.currentPage.set(1);
    this.waitForAuthData().then(() => {
      this.loadUsers();
    });
  }

  // Force hide all tooltips - called on mouse leave
  public forceHideTooltips(): void {
    setTimeout(() => {
      const tooltips = document.querySelectorAll('.ant-tooltip');
      tooltips.forEach(tooltip => {
        const el = tooltip as HTMLElement;
        el.style.display = 'none';
        setTimeout(() => el.remove(), 100);
      });
    }, 50);
  }
}
