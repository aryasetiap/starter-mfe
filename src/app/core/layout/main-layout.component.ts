import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { NzLayoutModule } from 'ng-zorro-antd/layout';
import { NzBreadCrumbModule } from 'ng-zorro-antd/breadcrumb';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { TenantSwitcherComponent } from '../components/tenant-switcher/tenant-switcher.component';
import { PortfolioContextService } from '../services/portfolio-context.service';
import { SidebarComponent } from './sidebar/sidebar.component';

/**
 * Main Layout Component
 * 
 * Root layout for IAM application with:
 * - Header with tenant switcher
 * - Sidebar navigation
 * - Main content area
 * - Breadcrumb
 */
@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    NzLayoutModule,
    NzBreadCrumbModule,
    NzIconModule,
    TenantSwitcherComponent,
    SidebarComponent
  ],
  templateUrl: './main-layout.component.html',
  styleUrl: './main-layout.component.scss'
})
export class MainLayoutComponent {
  protected readonly portfolioContext = inject(PortfolioContextService);
}
