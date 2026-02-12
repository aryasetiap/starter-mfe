import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzTypographyModule } from 'ng-zorro-antd/typography';
import { NzDividerModule } from 'ng-zorro-antd/divider';
import { NzAlertModule } from 'ng-zorro-antd/alert';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { NzStepsModule } from 'ng-zorro-antd/steps';
import { NzTableModule } from 'ng-zorro-antd/table';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzAnchorModule } from 'ng-zorro-antd/anchor';

@Component({
  selector: 'app-usage-guide-permission',
  standalone: true,
  imports: [
    CommonModule,
    NzCardModule,
    NzTypographyModule,
    NzDividerModule,
    NzAlertModule,
    NzTagModule,
    NzStepsModule,
    NzTableModule,
    NzIconModule,
    NzAnchorModule,
  ],
  templateUrl: './usage-guide-permission.component.html',
  styleUrls: ['./usage-guide-permission.component.scss']
})
export class UsageGuidePermissionComponent {

  // Code snippets for template binding
  usageImportCode = `import {
  PermissionService,
  HasPermissionDirective,
  HasAnyPermissionDirective,
  HasPermissionPipe,
  HasAnyPermissionPipe,
  permissionGuard,
} from '../core/permissions';`;

  usageServiceCode = `@Component({ ... })
export class MyComponent {
  private readonly permissions = inject(PermissionService);

  // Check single permission
  canCreate = this.permissions.hasPermission('moduley:items:create');

  // Check any permission (OR)
  canManage = this.permissions.hasAnyPermission([
    'moduley:items:update',
    'moduley:items:delete',
  ]);

  // Check all permissions (AND)
  isAdmin = this.permissions.hasAllPermissions([
    'moduley:admin:view',
    'moduley:admin:manage',
  ]);

  // Reactive: get permissions signal
  allPerms = this.permissions.permissions; // Signal<Set<string>>

  // Programmatic load (e.g., after login)
  onLogin(perms: string[]): void {
    this.permissions.loadPermissions(perms);
  }

  // Clear on logout
  onLogout(): void {
    this.permissions.flushPermissions();
  }
}`;

  usageDirectiveSingleCode = `<!-- Show button only if user has permission -->
<button *hasPermission="'moduley:items:create'" nz-button nzType="primary">
  <span nz-icon nzType="plus"></span> Create Item
</button>

<!-- With else template for fallback UI -->
<div *hasPermission="'moduley:items:edit'; else readOnly">
  <input nz-input [(ngModel)]="itemName" />
</div>
<ng-template #readOnly>
  <span>{{ itemName }}</span>
</ng-template>`;

  usageDirectiveAnyCode = `<!-- Show if user has ANY of these permissions (OR logic) -->
<div *hasAnyPermission="['moduley:items:update', 'moduley:items:delete']">
  <button nz-button nzType="default">Edit</button>
  <button nz-button nzDanger>Delete</button>
</div>

<!-- With else template -->
<nz-card *hasAnyPermission="['moduley:admin:view', 'moduley:superadmin:view']; else noAdmin">
  <h3>Admin Panel</h3>
</nz-card>
<ng-template #noAdmin>
  <nz-result nzStatus="403" nzTitle="No Admin Access"></nz-result>
</ng-template>`;

  usagePipeCode = `<!-- Disable button if no permission (using pipe) -->
<button nz-button
  [disabled]="!('moduley:items:create' | hasPermission)">
  Create Item
</button>

<!-- Use with *ngIf -->
<button *ngIf="'moduley:items:delete' | hasPermission"
  nz-button nzDanger>
  Delete
</button>

<!-- hasAnyPermission pipe (OR logic) -->
<div *ngIf="['moduley:items:update', 'moduley:items:delete'] | hasAnyPermission">
  <p>You can manage items</p>
</div>`;

  usageGuardCode = `import { permissionGuard } from '../core/permissions';

export const routes: Routes = [
  // Single permission
  {
    path: 'items/create',
    component: CreateItemComponent,
    canActivate: [permissionGuard('moduley:items:create')],
  },

  // Multiple permissions (OR — any one is sufficient)
  {
    path: 'admin',
    component: AdminComponent,
    canActivate: [permissionGuard(['moduley:admin:view', 'moduley:superadmin:view'])],
  },

  // Custom redirect on denied
  {
    path: 'settings',
    component: SettingsComponent,
    canActivate: [permissionGuard('moduley:settings:view', '/access-denied')],
  },
];`;

  usageComponentImportCode = `@Component({
  selector: 'app-my-feature',
  standalone: true,
  imports: [
    CommonModule,
    // Import directives & pipes directly in standalone components
    HasPermissionDirective,
    HasAnyPermissionDirective,
    HasPermissionPipe,
    HasAnyPermissionPipe,
  ],
  template: \`
    <button *hasPermission="'moduley:items:create'" nz-button>
      Create
    </button>
  \`,
})
export class MyFeatureComponent { }`;

  usageStorageCode = `// Permission data is stored in localStorage as:
// Key: 'authzData'
// Value: { "permissions": ["moduley:items:view", "moduley:items:create", ...] }

// The PermissionService auto-loads from localStorage on init.
// Shell app saves permissions after fetching from IAM Menu/tree API.

// Flow:
// 1. User logs in → Shell fetches /api/Menu/tree
// 2. Shell extracts grantedPermissions from menu tree
// 3. Shell saves to localStorage: { permissions: [...] }
// 4. PermissionService.loadFromStorage() picks them up
// 5. Directives/pipes/guards reactively update UI`;

  permissionFiles = [
    { file: 'permission.service.ts', description: 'Core service — check, load, flush permissions', usage: 'inject(PermissionService)' },
    { file: 'has-permission.directive.ts', description: 'Structural directive — single permission check', usage: '*hasPermission="\'perm\'"' },
    { file: 'has-any-permission.directive.ts', description: 'Structural directive — OR logic for multiple perms', usage: '*hasAnyPermission="[...]"' },
    { file: 'permission.pipe.ts', description: 'Pipes for template binding', usage: '\'perm\' | hasPermission' },
    { file: 'permission.guard.ts', description: 'Route guard factory function', usage: 'permissionGuard(\'perm\')' },
    { file: 'index.ts', description: 'Barrel export for clean imports', usage: 'import { ... } from \'../core/permissions\'' },
  ];
}
