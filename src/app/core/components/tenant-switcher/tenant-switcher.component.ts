import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzBadgeModule } from 'ng-zorro-antd/badge';
import { NzTooltipModule } from 'ng-zorro-antd/tooltip';
import { PortfolioContextService } from '../../services/portfolio-context.service';
import { PortfolioService } from '../../services/portfolio.service';
import { Portfolio } from '../../models/portfolio.model';

/**
 * Tenant Switcher Component
 * 
 * Global portfolio selector for multi-tenancy filtering
 * Displayed in header/navbar for easy access
 */
@Component({
  selector: 'app-tenant-switcher',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    NzSelectModule,
    NzIconModule,
    NzBadgeModule,
    NzTooltipModule
  ],
  template: `
    <div class="tenant-switcher">
      <nz-select
        class="tenant-select"
        [ngModel]="selectedPortfolioId()"
        (ngModelChange)="onPortfolioChange($event)"
        nzShowSearch
        nzAllowClear
        [nzPlaceHolder]="'Select Organization'"
        [nzLoading]="loading()"
        [nzSuffixIcon]="iconTemplate">
        
        <nz-option
          nzValue=""
          nzLabel="All Organizations"
          [nzCustomContent]="true">
          <div class="portfolio-option all-portfolios">
            <nz-icon nzType="global" nzTheme="outline" />
            <span class="label">All Organizations</span>
            <nz-badge 
              [nzCount]="totalCount()" 
              [nzOverflowCount]="999"
              nzSize="small">
            </nz-badge>
          </div>
        </nz-option>

        <nz-option
          *ngFor="let portfolio of portfolios()"
          [nzValue]="portfolio.id"
          [nzLabel]="portfolio.name"
          [nzCustomContent]="true">
          <div class="portfolio-option" [style.paddingLeft.px]="portfolio.level * 20">
            <nz-icon 
              [nzType]="portfolio.level === 0 ? 'apartment' : 'fork'" 
              nzTheme="outline" />
            <span class="label">{{ portfolio.name }}</span>
            <span class="key" *ngIf="portfolio.key">{{ portfolio.key }}</span>
          </div>
        </nz-option>
      </nz-select>

      <ng-template #iconTemplate>
        <nz-icon 
          nzType="apartment" 
          nzTheme="outline"
          class="prefix-icon" />
      </ng-template>
    </div>
  `,
  styles: [`
    .tenant-switcher {
      display: flex;
      align-items: center;
      min-width: 280px;

      .tenant-select {
        width: 100%;
        
        ::ng-deep {
          .ant-select-selector {
            border-radius: 8px !important;
            border: 1px solid #e5e7eb !important;
            background: white !important;
            transition: all 0.3s ease;
            
            &:hover {
              border-color: #0c63ad !important;
              box-shadow: 0 0 0 2px rgba(12, 99, 173, 0.1);
            }
          }

          .ant-select-focused .ant-select-selector {
            border-color: #0c63ad !important;
            box-shadow: 0 0 0 2px rgba(12, 99, 173, 0.1) !important;
          }

          .ant-select-arrow {
            color: #6b7280;
          }
        }
      }

      .prefix-icon {
        color: #0c63ad;
        font-size: 16px;
      }
    }

    .portfolio-option {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 8px 0;
      transition: all 0.2s ease;

      &.all-portfolios {
        font-weight: 600;
        color: #0c63ad;
        border-bottom: 1px solid #f3f4f6;
        margin-bottom: 4px;
        padding-bottom: 12px;
      }

      nz-icon {
        color: #6b7280;
        font-size: 14px;
        flex-shrink: 0;
      }

      .label {
        flex: 1;
        font-size: 14px;
        color: #1f2937;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .key {
        font-size: 12px;
        color: #9ca3af;
        background: #f3f4f6;
        padding: 2px 8px;
        border-radius: 4px;
        font-family: 'JetBrains Mono', monospace;
      }

      nz-badge {
        ::ng-deep .ant-badge-count {
          background: #0c63ad;
        }
      }
    }

    // Hierarchical indentation styling
    .portfolio-option[style*="paddingLeft"] {
      nz-icon {
        color: #9ca3af;
      }

      .label {
        color: #4b5563;
      }
    }
  `]
})
export class TenantSwitcherComponent implements OnInit {
  private readonly portfolioContext = inject(PortfolioContextService);
  private readonly portfolioService = inject(PortfolioService);

  protected readonly loading = signal(false);
  protected readonly portfolios = signal<Portfolio[]>([]);
  protected readonly totalCount = computed(() => this.portfolios().length);
  
  protected readonly selectedPortfolioId = computed(() => 
    this.portfolioContext.portfolioId() ?? ''
  );

  ngOnInit(): void {
    this.waitForAuthData().then(() => {
      this.loadPortfolios();
    });
  }

  private waitForAuthData(): Promise<void> {
    return new Promise((resolve) => {
      const checkAuth = () => {
        const authzData = localStorage.getItem('authzData');
        if (authzData) {
          try {
            const parsed = JSON.parse(authzData);
            if (parsed.access_token) {
              resolve();
              return;
            }
          } catch (e) {
            // Invalid JSON, continue checking
          }
        }
        setTimeout(checkAuth, 100);
      };
      checkAuth();
    });
  }

  private loadPortfolios(): void {
    this.loading.set(true);
    
    this.portfolioService.getMyPortfolios().subscribe({
      next: (portfolios) => {
        // Build tree and flatten for display with proper levels
        const tree = this.buildTree(portfolios);
        const flattened = this.flattenTree(tree);
        this.portfolios.set(flattened);
        this.loading.set(false);
      },
      error: (error) => {
        console.error('[TenantSwitcher] Failed to load portfolios:', error);
        this.loading.set(false);
      }
    });
  }

  protected onPortfolioChange(portfolioId: string): void {
    if (!portfolioId) {
      this.portfolioContext.clearFilter();
      return;
    }

    const selected = this.portfolios().find(p => p.id === portfolioId);
    if (selected) {
      this.portfolioContext.setPortfolio(selected);
    }
  }

  /**
   * Build hierarchical tree from flat list
   */
  private buildTree(portfolios: Portfolio[]): Portfolio[] {
    const map = new Map<string, Portfolio>();
    const roots: Portfolio[] = [];

    // First pass: create map
    portfolios.forEach(p => {
      map.set(p.id, { ...p, subPortfolios: [], level: 0 });
    });

    // Second pass: build tree
    portfolios.forEach(p => {
      const node = map.get(p.id)!;
      if (p.parentPortfolioId) {
        const parent = map.get(p.parentPortfolioId);
        if (parent) {
          parent.subPortfolios = parent.subPortfolios || [];
          parent.subPortfolios.push(node);
          node.level = parent.level + 1;
        }
      } else {
        roots.push(node);
      }
    });

    return roots;
  }

  /**
   * Flatten tree for select display
   */
  private flattenTree(tree: Portfolio[], level = 0): Portfolio[] {
    const result: Portfolio[] = [];
    
    tree.forEach(node => {
      result.push({ ...node, level });
      if (node.subPortfolios && node.subPortfolios.length > 0) {
        result.push(...this.flattenTree(node.subPortfolios, level + 1));
      }
    });

    return result;
  }
}
