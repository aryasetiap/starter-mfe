import { Component, OnInit, signal, inject, DestroyRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Subject, debounceTime } from 'rxjs';

import { NzTableModule } from 'ng-zorro-antd/table';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzSpinModule } from 'ng-zorro-antd/spin';
import { NzPopconfirmModule } from 'ng-zorro-antd/popconfirm';
import { NzTooltipModule } from 'ng-zorro-antd/tooltip';
import { NzSwitchModule } from 'ng-zorro-antd/switch';

import { ModuleService } from '../../../core/services/module.service';
import { AppService } from '../../../core/services/app.service';
import type { FrontendModuleItem, ModuleTreeNode } from '../../../core/models/module.model';
import type { App } from '../../../core/models/app.model';

@Component({
  selector: 'app-module-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    NzTableModule,
    NzButtonModule,
    NzInputModule,
    NzIconModule,
    NzTagModule,
    NzCardModule,
    NzSpinModule,
    NzPopconfirmModule,
    NzTooltipModule,
    NzSwitchModule
  ],
  templateUrl: './module-list.component.html',
  styleUrls: ['./module-list.component.scss']
})
export class ModuleListComponent implements OnInit {
  private readonly moduleService = inject(ModuleService);
  private readonly appService = inject(AppService);
  private readonly message = inject(NzMessageService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);

  public readonly app = signal<App | null>(null);
  public readonly modules = signal<FrontendModuleItem[]>([]);
  public readonly treeNodes = signal<ModuleTreeNode[]>([]);
  public readonly displayNodes = signal<ModuleTreeNode[]>([]);
  public readonly loading = signal(false);
  public readonly total = signal(0);
  public readonly pageIndex = signal(1);
  public readonly pageSize = signal(10);

  public appId: string | null = null;
  public searchValue = '';
  public visibleFilter: 'all' | 'visible' | 'hidden' = 'all';
  public sortBy: string = 'order';
  public sortOrder: 'Ascending' | 'Descending' = 'Ascending';

  private searchSubject = new Subject<string>();
  private expandedIds = new Set<string>();

  ngOnInit(): void {
    this.appId = this.route.snapshot.paramMap.get('id');
    if (this.appId) {
      this.loadApp(this.appId);
      this.loadModules();

      // Setup search debounce
      this.searchSubject
        .pipe(
          debounceTime(300),
          takeUntilDestroyed(this.destroyRef)
        )
        .subscribe(() => {
          this.pageIndex.set(1);
          this.loadModules();
        });
    } else {
      this.message.error('Invalid application ID');
      this.router.navigate(['/iam/apps']);
    }
  }

  private loadApp(id: string): void {
    this.appService.getApp(id).subscribe({
      next: (app) => {
        if (app.type !== 'Frontend') {
          this.message.error('This application is not a Frontend application');
          this.router.navigate(['/iam/apps', id]);
        } else {
          this.app.set(app);
        }
      },
      error: (error) => {
        console.error('Error loading app:', error);
        this.message.error('Failed to load application');
        this.router.navigate(['/iam/apps']);
      }
    });
  }

  private loadModules(): void {
    if (!this.appId) return;

    this.loading.set(true);

    // Load root modules first
    const params = {
      app_id: this.appId,
      page: this.pageIndex(),
      page_size: this.pageSize(),
      q: this.searchValue || undefined,
      show_root: true, // Only root modules
      sort_by: this.sortBy,
      sort_order: this.sortOrder
    };

    this.moduleService.listModules(params).subscribe({
      next: (response) => {
        // Convert to tree nodes and apply visible filter
        let items = response.items;
        if (this.visibleFilter !== 'all') {
          items = items.filter(item => 
            this.visibleFilter === 'visible' ? item.visible : !item.visible
          );
        }

        const treeNodes: ModuleTreeNode[] = items.map(item => ({
          ...item,
          children: undefined, // Will be loaded on expand
          expanded: false,
          level: 0,
          loading: false
        }));

        this.treeNodes.set(treeNodes);
        this.displayNodes.set(treeNodes);
        this.total.set(response.totalRecords);
        
        this.loading.set(false);

        // Auto-expand root modules that have children
        this.autoExpandRootModules(treeNodes);
      },
      error: (error) => {
        console.error('Error loading modules:', error);
        this.message.error('Failed to load modules');
        this.loading.set(false);
      }
    });
  }

  private autoExpandRootModules(nodes: ModuleTreeNode[]): void {
    // Auto-expand all root modules that have children
    nodes.forEach(node => {
      if (node.hasChildren) {
        this.loadChildren(node);
      }
    });
  }

  private loadChildren(parentNode: ModuleTreeNode): void {
    if (!this.appId) return;

    // If already loaded, just toggle
    if (parentNode.children !== undefined) {
      this.toggleExpand(parentNode);
      return;
    }

    // Set loading state
    parentNode.loading = true;
    this.treeNodes.set([...this.treeNodes()]);

    // Load children from server
    const params = {
      app_id: this.appId,
      parent_id: parentNode.moduleId,
      page: 1,
      page_size: 100,
      show_root: false,
      sort_by: this.sortBy,
      sort_order: this.sortOrder
    };

    this.moduleService.listModules(params).subscribe({
      next: (response) => {
        // Convert to tree nodes
        const children: ModuleTreeNode[] = response.items.map(item => ({
          ...item,
          children: undefined,
          expanded: false,
          level: (parentNode.level || 0) + 1,
          loading: false
        }));

        parentNode.children = children.length > 0 ? children : [];
        parentNode.expanded = true;
        parentNode.loading = false;
        this.expandedIds.add(parentNode.moduleId);
        
        // Update tree and display
        this.treeNodes.set([...this.treeNodes()]);
        this.updateDisplayNodes();
      },
      error: (error) => {
        console.error('Error loading children:', error);
        this.message.error('Failed to load submodules');
        parentNode.loading = false;
        this.treeNodes.set([...this.treeNodes()]);
      }
    });
  }

  private updateDisplayNodes(): void {
    const flatList = this.flattenTree(this.treeNodes());
    this.displayNodes.set(flatList);
  }

  private flattenTree(nodes: ModuleTreeNode[], result: ModuleTreeNode[] = []): ModuleTreeNode[] {
    nodes.forEach(node => {
      result.push(node);
      if (node.expanded && node.children && node.children.length > 0) {
        this.flattenTree(node.children, result);
      }
    });
    return result;
  }

  public toggleExpand(node: ModuleTreeNode): void {
    // If children not loaded yet, load them
    if (node.children === undefined) {
      this.loadChildren(node);
      return;
    }
    
    // If no children, do nothing
    if (node.children.length === 0) return;
    
    // Toggle expanded state
    node.expanded = !node.expanded;
    
    if (node.expanded) {
      this.expandedIds.add(node.moduleId);
    } else {
      this.expandedIds.delete(node.moduleId);
    }
    
    this.updateDisplayNodes();
  }

  public hasChildren(node: ModuleTreeNode): boolean {
    // Show expand icon only if backend says it has children
    return node.hasChildren;
  }

  public getChildrenCount(node: ModuleTreeNode): number {
    return node.children?.length || 0;
  }

  public showChildrenBadge(node: ModuleTreeNode): boolean {
    // Only show badge if children are loaded and exist
    return node.children !== undefined && node.children.length > 0;
  }

  public onSearch(value: string): void {
    this.searchValue = value;
    this.searchSubject.next(value);
  }

  public onVisibleFilterChange(filter: 'all' | 'visible' | 'hidden'): void {
    // Use setTimeout to ensure dropdown closes before state update
    setTimeout(() => {
      this.visibleFilter = filter;
      this.pageIndex.set(1);
      this.loadModules();
    }, 0);
  }

  public onSortChange(): void {
    // Use setTimeout to ensure dropdown closes before state update
    setTimeout(() => {
      this.pageIndex.set(1);
      this.loadModules();
    }, 0);
  }

  public onPageIndexChange(pageIndex: number): void {
    this.pageIndex.set(pageIndex);
    this.loadModules();
  }

  public onPageSizeChange(pageSize: number): void {
    this.pageSize.set(pageSize);
    this.pageIndex.set(1);
    this.loadModules();
  }

  public onCreateModule(): void {
    this.router.navigate(['/iam/apps', this.appId, 'modules', 'create']);
  }

  public onEditModule(moduleId: string): void {
    this.router.navigate(['/iam/apps', this.appId, 'modules', moduleId, 'edit']);
  }

  public onDeleteModule(moduleId: string, moduleName: string): void {
    this.moduleService.deleteModule(moduleId).subscribe({
      next: () => {
        this.message.success(`Module "${moduleName}" deleted successfully`);
        this.loadModules();
      },
      error: (error) => {
        console.error('Error deleting module:', error);
        this.message.error(error.error?.message || 'Failed to delete module');
      }
    });
  }

  public onBackToApp(): void {
    this.router.navigate(['/iam/apps', this.appId]);
  }

  public trackByModuleId(index: number, node: ModuleTreeNode): string {
    return node.moduleId;
  }
}
