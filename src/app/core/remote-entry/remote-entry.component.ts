import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive, Router, NavigationEnd } from '@angular/router';
import { filter, takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { LocationStrategy } from '@angular/common';
import { SilentLocationStrategy } from './silent-location-strategy';

@Component({
  selector: 'app-remote-starter-entry',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './remote-entry.component.html',
  styleUrl: './remote-entry.component.css',
})
export class RemoteEntryComponent implements OnInit, OnDestroy {
  private router = inject(Router);
  private location = inject(LocationStrategy) as SilentLocationStrategy;
  private destroy$ = new Subject<void>();
  private remoteName = '';
  private isNavigatingFromShell = false;

  ngOnInit() {
    // Detect remote name from window location (e.g. /dashboard → remoteDashboard)
    const segments = window.location.pathname.split('/').filter(Boolean);
    const basePath = segments[0] || '';
    // Convention: pr-dsc → remotePrDsc (kebab-case → camelCase)
    this.remoteName = 'remote' + basePath
      .split('-')
      .map(seg => seg.charAt(0).toUpperCase() + seg.slice(1))
      .join('');

    // 1. Listen to shell's navigate events (shell → remote)
    window.addEventListener(`${this.remoteName}:navigate`, (event: Event) => {
      const customEvent = event as CustomEvent<{ path: string }>;
      const targetPath = customEvent.detail.path;
      
      // Update internal location and trigger router navigation
      this.isNavigatingFromShell = true;
      this.location.simulatePopState(targetPath);
      this.router.navigateByUrl(targetPath).then(() => {
        this.isNavigatingFromShell = false;
      });
    });

    // 2. Listen to internal router changes (remote → shell)
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd),
      takeUntil(this.destroy$),
    ).subscribe((event: NavigationEnd) => {
      // Only notify shell if navigation originated from within remote (not from shell)
      if (!this.isNavigatingFromShell) {
        const basePath = '/' + segments[0];
        const fullPath = basePath + event.url;
        
        // Notify shell to update browser URL
        window.dispatchEvent(
          new CustomEvent(`${this.remoteName}:internal-navigate`, {
            detail: { path: fullPath },
          }),
        );
      }
    });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
