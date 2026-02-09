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
import { NzPopconfirmModule } from 'ng-zorro-antd/popconfirm';
import { NzTooltipModule } from 'ng-zorro-antd/tooltip';

import { AppService } from '../../../core/services/app.service';
import type { App } from '../../../core/models/app.model';

@Component({
  selector: 'app-app-list',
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
    NzPopconfirmModule,
    NzTooltipModule
  ],
  templateUrl: './app-list.component.html',
  styleUrls: ['./app-list.component.scss']
})
export class AppListComponent implements OnInit {
  private readonly appService = inject(AppService);
  private readonly message = inject(NzMessageService);
  private readonly destroyRef = inject(DestroyRef);

  public readonly apps = signal<App[]>([]);
  public readonly loading = signal(false);
  public readonly total = signal(0);
  public readonly pageIndex = signal(1);
  public readonly pageSize = signal(10);

  // Stats counters (loaded once, independent of filters)
  public readonly statsTotal = signal(0);
  public readonly statsActive = signal(0);
  public readonly statsInactive = signal(0);
  public readonly statsFrontend = signal(0);
  public readonly statsBackend = signal(0);

  public searchValue = '';
  public statusFilter: 'Active' | 'Inactive' | null = null;
  public typeFilter: 'Frontend' | 'Backend' | null = null;

  private searchSubject = new Subject<string>();

  ngOnInit(): void {
    this.loadStats();
    this.loadApps();

    // Setup search debounce
    this.searchSubject
      .pipe(
        debounceTime(300),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(() => {
        this.pageIndex.set(1);
        this.loadApps();
      });
  }

  private loadStats(): void {
    this.appService.getAppStats().subscribe({
      next: (stats) => {
        this.statsTotal.set(stats.total);
        this.statsActive.set(stats.active);
        this.statsInactive.set(stats.inactive);
        this.statsFrontend.set(stats.frontend);
        this.statsBackend.set(stats.backend);
      },
      error: (error) => {
        console.error('Error loading stats:', error);
      }
    });
  }

  private loadApps(): void {
    this.loading.set(true);

    const params = {
      page: this.pageIndex(),
      pageSize: this.pageSize(),
      search: this.searchValue || undefined,
      status: this.statusFilter || undefined,
      type: this.typeFilter || undefined
    };

    this.appService.listApps(params).subscribe({
      next: (response) => {
        this.apps.set(response.items);
        this.total.set(response.totalRecords);
        this.loading.set(false);
      },
      error: (error) => {
        console.error('Error loading apps:', error);
        this.message.error('Failed to load applications');
        this.loading.set(false);
      }
    });
  }

  public onSearch(value: string): void {
    this.searchValue = value;
    this.searchSubject.next(value);
  }

  public onStatusFilterChange(status: 'Active' | 'Inactive' | null): void {
    this.statusFilter = status;
    this.pageIndex.set(1);
    this.loadApps();
  }

  public onTypeFilterChange(type: 'Frontend' | 'Backend' | null): void {
    this.typeFilter = type;
    this.pageIndex.set(1);
    this.loadApps();
  }

  public onPageIndexChange(pageIndex: number): void {
    this.pageIndex.set(pageIndex);
    this.loadApps();
  }

  public onPageSizeChange(pageSize: number): void {
    this.pageSize.set(pageSize);
    this.pageIndex.set(1);
    this.loadApps();
  }

  public getStatusColor(status: string): string {
    return status === 'Active' ? '#52c41a' : '#8c8c8c';
  }

  public getTypeColor(type: string): string {
    return type === 'Frontend' ? '#1890ff' : '#722ed1';
  }

  public formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  public getActiveCount(): number {
    return this.statsActive();
  }

  public getInactiveCount(): number {
    return this.statsInactive();
  }

  public getFrontendCount(): number {
    return this.statsFrontend();
  }

  public getBackendCount(): number {
    return this.statsBackend();
  }

  public onTotalCardClick(): void {
    this.statusFilter = null;
    this.typeFilter = null;
    this.pageIndex.set(1);
    this.loadApps();
  }

  public onActiveCardClick(): void {
    this.statusFilter = 'Active';
    this.typeFilter = null;
    this.pageIndex.set(1);
    this.loadApps();
  }

  public onInactiveCardClick(): void {
    this.statusFilter = 'Inactive';
    this.typeFilter = null;
    this.pageIndex.set(1);
    this.loadApps();
  }

  public onFrontendCardClick(): void {
    this.typeFilter = 'Frontend';
    this.statusFilter = null;
    this.pageIndex.set(1);
    this.loadApps();
  }

  public onBackendCardClick(): void {
    this.typeFilter = 'Backend';
    this.statusFilter = null;
    this.pageIndex.set(1);
    this.loadApps();
  }

  public deleteApp(appId: string, appName: string): void {
    this.appService.deleteApp(appId).subscribe({
      next: () => {
        this.message.success(`Application "${appName}" has been deleted`);
        this.loadApps();
      },
      error: (error) => {
        console.error('Error deleting app:', error);
        this.message.error('Failed to delete application');
      }
    });
  }

  /**
   * TrackBy function for *ngFor optimization
   * Prevents re-rendering of unchanged items and tooltip accumulation
   */
  public trackByAppId(index: number, app: App): string {
    return app.appId;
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
