import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'mod-x',
    children: [
      {
        path: '',
        redirectTo: 'setup-guide',
        pathMatch: 'full'
      },
      {
        path: 'setup-guide',
        loadComponent: () => import('./features/setup-guide/setup-guide.component').then(m => m.SetupGuideComponent)
      },
      {
        path: 'dashboard',
        loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent)
      },
      {
        path: 'users',
        loadComponent: () => import('./features/user/user-list/user-list.component').then(m => m.UserListComponent)
      },
      {
        path: 'users/create',
        loadComponent: () => import('./features/user/user-form/user-form.component').then(m => m.UserFormComponent)
      },
      {
        path: 'users/:id',
        loadComponent: () => import('./features/user/user-form/user-form.component').then(m => m.UserFormComponent)
      },
      {
        path: 'roles',
        loadComponent: () => import('./features/role/role-list/role-list.component').then(m => m.RoleListComponent)
      },
      {
        path: 'roles/create',
        loadComponent: () => import('./features/role/role-form/role-form.component').then(m => m.RoleFormComponent)
      },
      {
        path: 'roles/:id',
        loadComponent: () => import('./features/role/role-form/role-form.component').then(m => m.RoleFormComponent)
      },
      {
        path: 'policies',
        loadComponent: () => import('./features/policies/policy-list/policy-list.component').then(m => m.PolicyListComponent)
      },
      {
        path: 'policies/create',
        loadComponent: () => import('./features/policies/policy-form/policy-form.component').then(m => m.PolicyFormComponent)
      },
      {
        path: 'policies/:id/edit',
        loadComponent: () => import('./features/policies/policy-form/policy-form.component').then(m => m.PolicyFormComponent)
      },
      {
        path: 'apps',
        loadComponent: () => import('./features/app/app-list/app-list.component').then(m => m.AppListComponent)
      },
      {
        path: 'apps/create',
        loadComponent: () => import('./features/app/app-form/app-form.component').then(m => m.AppFormComponent)
      },
      {
        path: 'apps/:id/edit',
        loadComponent: () => import('./features/app/app-form/app-form.component').then(m => m.AppFormComponent)
      },
      {
        path: 'apps/:id/modules',
        loadComponent: () => import('./features/module/module-list/module-list.component').then(m => m.ModuleListComponent)
      },
      {
        path: 'apps/:id/modules/create',
        loadComponent: () => import('./features/module/module-form/module-form.component').then(m => m.ModuleFormComponent)
      },
      {
        path: 'apps/:id/modules/:moduleId/edit',
        loadComponent: () => import('./features/module/module-form/module-form.component').then(m => m.ModuleFormComponent)
      }
    ]
  },
  {
    path: '',
    redirectTo: 'mod-x',
    pathMatch: 'full'
  }
];
