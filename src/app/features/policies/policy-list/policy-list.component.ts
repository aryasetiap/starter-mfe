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

import { PolicyService } from '../../../core/services/policy.service';
import type { Policy } from '../../../core/models/policy.model';
import { PolicyTarget } from '../../../core/models/policy.model';

@Component({
  selector: 'app-policy-list',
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
  templateUrl: './policy-list.component.html',
  styleUrls: ['./policy-list.component.scss']
})
export class PolicyListComponent implements OnInit {
  private readonly policyService = inject(PolicyService);
  private readonly message = inject(NzMessageService);
  private readonly destroyRef = inject(DestroyRef);

  public readonly policies = signal<Policy[]>([]);
  public readonly loading = signal(false);
  public readonly total = signal(0);
  public readonly totalPolicies = signal(0); // Unfiltered total count
  public readonly pageIndex = signal(1);
  public readonly pageSize = signal(10);

  // Stats counts
  public readonly frontendCount = signal(0);
  public readonly backendCount = signal(0);
  public readonly sieveCount = signal(0);
  public readonly patternCount = signal(0);
  public readonly presetCount = signal(0);

  public searchValue = '';
  public targetFilter: PolicyTarget | null = null;
  public typeFilter: 'pattern' | 'preset' | null = null;

  public readonly PolicyTarget = PolicyTarget;

  private searchSubject = new Subject<string>();

  ngOnInit(): void {
    this.waitForAuthData().then(() => {
      this.loadStats();
      this.loadPolicies();
    });

    // Setup search debounce
    this.searchSubject
      .pipe(
        debounceTime(300),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(() => {
        this.pageIndex.set(1);
        this.loadPolicies();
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

  /**
   * Load policy statistics from dedicated endpoint
   */
  private loadStats(): void {
    this.policyService.getPolicyStats().subscribe({
      next: (stats) => {
        console.log('[Policy Stats]:', stats);
        this.totalPolicies.set(stats.total);
        this.frontendCount.set(stats.frontend);
        this.backendCount.set(stats.backend);
        this.sieveCount.set(stats.sieve);
        this.patternCount.set(stats.pattern);
        this.presetCount.set(stats.preset);
      },
      error: (error) => {
        console.error('[Policy Stats] Error loading stats:', error);
        this.message.error('Failed to load policy statistics');
      }
    });
  }

  private loadPolicies(): void {
    this.loading.set(true);

    const params = {
      page: this.pageIndex(),
      pageSize: this.pageSize(),
      search: this.searchValue || undefined,
      target: this.targetFilter !== null ? this.targetFilter : undefined,
      policyType: this.typeFilter || undefined
    };

    this.policyService.listPolicies(params).subscribe({
      next: (response) => {
        console.log('Policy list response:', response);
        console.log('Total count:', response.totalCount);
        console.log('Items length:', response.items.length);
        console.log('Page:', response.page, 'PageSize:', response.pageSize);
        this.policies.set(response.items);
        this.total.set(response.totalCount);
        console.log('Signal total():', this.total());
        console.log('Signal pageIndex():', this.pageIndex());
        console.log('Signal pageSize():', this.pageSize());
        // Update totalPolicies only when no filters are applied
        if (!this.searchValue && this.targetFilter === null && this.typeFilter === null) {
          this.totalPolicies.set(response.totalCount);
        }
        this.loading.set(false);
      },
      error: (error) => {
        console.error('Error loading policies:', error);
        this.message.error('Failed to load policies');
        this.loading.set(false);
      }
    });
  }

  /**
   * Helper to match target enum or string from API
   */
  private matchesTarget(target: PolicyTarget | string, expectedTarget: PolicyTarget): boolean {
    if (typeof target === 'string') {
      const targetMap: { [key: string]: PolicyTarget } = {
        'Backend': PolicyTarget.Backend,
        'Frontend': PolicyTarget.Frontend,
        'Sieve': PolicyTarget.Sieve
      };
      return targetMap[target] === expectedTarget;
    }
    return target === expectedTarget;
  }

  public onSearch(value: string): void {
    this.searchValue = value;
    this.searchSubject.next(value);
  }

  public onTargetFilterChange(target: PolicyTarget | null): void {
    // Convert string from native select to number
    this.targetFilter = target === null ? null : +target as PolicyTarget;
    this.pageIndex.set(1);
    this.loadPolicies();
  }

  public onTypeFilterChange(type: 'pattern' | 'preset' | null): void {
    this.typeFilter = type;
    this.pageIndex.set(1);
    this.loadPolicies();
  }

  public onStatCardClick(target: PolicyTarget | null, type: 'pattern' | 'preset' | null): void {
    // If clicking same stat card, clear the filter
    if (this.targetFilter === target && this.typeFilter === type) {
      this.targetFilter = null;
      this.typeFilter = null;
    } else {
      this.targetFilter = target;
      this.typeFilter = type;
    }
    this.pageIndex.set(1);
    this.loadPolicies();
  }

  public onPageIndexChange(pageIndex: number): void {
    this.pageIndex.set(pageIndex);
    this.loadPolicies();
  }

  public onPageSizeChange(pageSize: number): void {
    this.pageSize.set(pageSize);
    this.pageIndex.set(1);
    this.loadPolicies();
  }

  public deletePolicy(policyId: string, policyName: string): void {
    this.policyService.deletePolicy(policyId).subscribe({
      next: () => {
        this.message.success(`Policy "${policyName}" deleted successfully`);
        this.loadStats(); // Reload stats
        this.loadPolicies();
      },
      error: (error) => {
        console.error('Error deleting policy:', error);
        this.message.error('Failed to delete policy');
      }
    });
  }

  public getTargetColor(target: PolicyTarget | string): string {
    // Handle both enum number and string from API
    let targetEnum: PolicyTarget;
    
    if (typeof target === 'string') {
      // Convert string to enum number
      const targetMap: { [key: string]: PolicyTarget } = {
        'Backend': PolicyTarget.Backend,
        'Frontend': PolicyTarget.Frontend,
        'Sieve': PolicyTarget.Sieve
      };
      targetEnum = targetMap[target] ?? PolicyTarget.Backend;
    } else {
      targetEnum = target;
    }
    
    switch (targetEnum) {
      case PolicyTarget.Frontend:
        return '#1890ff'; // Blue for Frontend (same as app-list)
      case PolicyTarget.Backend:
        return '#722ed1'; // Purple for Backend (same as app-list)
      case PolicyTarget.Sieve:
        return '#fa8c16'; // Orange for Sieve
      default:
        return '#8c8c8c';
    }
  }

  public getTypeColor(type: string): string {
    return type === 'Pattern' ? '#13c2c2' : '#52c41a'; // Cyan for Pattern, Green for Preset
  }

  public formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  public getFrontendCount(): number {
    return this.frontendCount();
  }

  public getBackendCount(): number {
    return this.backendCount();
  }

  public getSieveCount(): number {
    return this.sieveCount();
  }

  public getPatternCount(): number {
    return this.patternCount();
  }

  public getPresetCount(): number {
    return this.presetCount();
  }

  /**
   * TrackBy function for *ngFor optimization
   */
  public trackByPolicyId(index: number, policy: Policy): string {
    return policy.id;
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
