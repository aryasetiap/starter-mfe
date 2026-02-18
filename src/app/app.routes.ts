import { Routes } from '@angular/router';

/**
 * Remote routes — FLAT, not wrapped in RemoteEntryComponent.
 *
 * RemoteEntryComponent is already the custom element created by
 * defineRemoteEntryElement(). Its template contains <router-outlet>,
 * so these routes render INSIDE it. No need to load it again via routing.
 */
export const routes: Routes = [
  {
    path: '',
    redirectTo: 'overview',
    pathMatch: 'full',
  },
  {
    path: 'overview',
    loadComponent: () =>
      import('./features/sample-overview/sample-overview.component').then(
        m => m.SampleOverviewComponent,
      ),
  },
  {
    path: 'about',
    loadComponent: () =>
      import('./features/sample-about/sample-about.component').then(
        m => m.SampleAboutComponent,
      ),
  },
];
