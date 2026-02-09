import { Component, OnInit, signal, inject, DestroyRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Subject, debounceTime } from 'rxjs';

import { NzTableModule } from 'ng-zorro-antd/table';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzDividerModule } from 'ng-zorro-antd/divider';
import { NzBadgeModule } from 'ng-zorro-antd/badge';
import { NzTooltipModule } from 'ng-zorro-antd/tooltip';
import { NzPopconfirmModule } from 'ng-zorro-antd/popconfirm';

import { RoleService } from '../../../core/services/role.service';
import type { Role } from '../../../core/models/role.model';

@Component({
  selector: 'app-role-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    FormsModule,
    NzTableModule,
    NzButtonModule,
    NzInputModule,
    NzIconModule,
    NzTagModule,
    NzCardModule,
    NzDividerModule,
    NzBadgeModule,
    NzTooltipModule,
    NzPopconfirmModule
  ],
  templateUrl: './role-list.component.html',
  styleUrls: ['./role-list.component.scss']
})
export class RoleListComponent implements OnInit {
  private readonly roleService = inject(RoleService);
  private readonly message = inject(NzMessageService);
  private readonly destroyRef = inject(DestroyRef);

  public readonly roles = signal<Role[]>([]);
  public readonly loading = signal(false);
  public readonly total = signal(0);
  public readonly pageIndex = signal(1);
  public readonly pageSize = signal(10);

  // Stats signals (stable, unfiltered counts)
  public readonly statsTotal = signal(0);
  public readonly statsActive = signal(0);
  public readonly statsInactive = signal(0);
  public readonly statsUsers = signal(0);
  public readonly statsPolicies = signal(0);

  public searchValue = '';
  public statusFilter: 0 | 1 | null = null; // 0 = Active, 1 = Inactive

  private searchSubject = new Subject<string>();

  ngOnInit(): void {
    this.waitForAuthData().then(() => {
      this.loadRoles();
      this.loadStats();
    });

    // Setup search debounce
    this.searchSubject
      .pipe(
        debounceTime(300),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(() => {
        this.pageIndex.set(1);
        this.loadRoles();
      });
  }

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
        setTimeout(checkAuthData, 100);
      };
      checkAuthData();
    });
  }

  private loadRoles(): void {
    this.loading.set(true);

    const params = {
      page: this.pageIndex(),
      pageSize: this.pageSize(),
      search: this.searchValue || undefined,
      status: this.statusFilter !== null ? this.statusFilter : undefined
    };

    this.roleService.listRoles(params).subscribe({
      next: (response) => {
        this.roles.set(response.items);
        this.total.set(response.totalCount);
        this.loading.set(false);
      },
      error: (error) => {
        console.error('Error loading roles:', error);
        this.message.error('Failed to load roles');
        this.loading.set(false);
      }
    });
  }

  public onSearch(value: string): void {
    this.searchValue = value;
    this.searchSubject.next(value);
  }

  public onStatusFilterChange(status: 0 | 1 | null): void {
    this.statusFilter = status;
    this.pageIndex.set(1);
    this.loadRoles();
  }

  public onStatCardClick(status: 0 | 1 | null): void {
    // If clicking same card, clear filter (toggle)
    if (this.statusFilter === status) {
      this.statusFilter = null;
    } else {
      this.statusFilter = status;
    }
    this.pageIndex.set(1);
    this.loadRoles();
  }

  public onPageIndexChange(pageIndex: number): void {
    this.pageIndex.set(pageIndex);
    this.loadRoles();
  }

  public onPageSizeChange(pageSize: number): void {
    this.pageSize.set(pageSize);
    this.pageIndex.set(1);
    this.loadRoles();
  }

  public getStatusColor(isActive: boolean): string {
    return isActive ? '#52c41a' : '#8c8c8c';
  }

  public formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  public getActiveCount(): number {
    return this.roles().filter(r => r.status === 0).length;
  }

  public getTotalUsers(): number {
    return this.roles().reduce((sum, r) => sum + (r.userCount || 0), 0);
  }

  /**
   * Load stable stats (all roles, no filters) for stat cards
   */
  private loadStats(): void {
    this.roleService.getRoleStats().subscribe({
      next: (stats) => {
        console.log('[Role Stats]:', stats);
        this.statsTotal.set(stats.total);
        this.statsActive.set(stats.active);
        this.statsInactive.set(stats.inactive);
        this.statsUsers.set(stats.totalUsers);
        this.statsPolicies.set(stats.totalPolicies);
      },
      error: (error) => {
        console.error('[Role Stats] Error loading stats:', error);
        this.message.error('Failed to load role statistics');
      }
    });
  }

  /**
   * Delete a role by ID
   */
  public deleteRole(roleId: string, roleName: string): void {
    this.roleService.deleteRole(roleId).subscribe({
      next: () => {
        this.message.success(`Role "${roleName}" deleted successfully`);
        this.loadRoles();
        this.loadStats();
      },
      error: (error) => {
        console.error('Error deleting role:', error);
        this.message.error('Failed to delete role');
      }
    });
  }

  /**
   * TrackBy function for *ngFor optimization
   */
  public trackByRoleId(index: number, role: Role): string {
    return role.id;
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
