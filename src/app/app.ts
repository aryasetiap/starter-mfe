import { Component, inject, OnInit, viewChild, ElementRef, AfterViewInit, OnDestroy } from '@angular/core';
import { RouterOutlet, RouterModule, Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { Subscription } from 'rxjs';
import { LoggerService } from './core/services/logger.service';
import { REMOTE_CONFIG } from './constants/remote.constants';

/**
 * Remote IAM Root Component (Angular 20) - Web Component Version
 *
 * This component is exposed as a custom element for use in the shell application.
 * It uses the wrapper element pattern for better isolation and cross-version compatibility.
 *
 * Key features:
 * - Custom element: remote-module-x-root
 * - Router connection for navigation synchronization
 * - Standalone component with minimal dependencies
 */
@Component({
  selector: 'app-remote-module-x-root',
  standalone: true,
  imports: [RouterOutlet, RouterModule],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App implements OnInit, AfterViewInit, OnDestroy {
  private readonly logger = inject(LoggerService);
  protected readonly router = inject(Router);
  private readonly elementRef = inject(ElementRef);
  private routerSubscription?: Subscription;

  // Remote MFE configuration
  protected readonly remoteName = REMOTE_CONFIG.NAME;


  ngOnInit(): void {
    this.logger.info(`${REMOTE_CONFIG.DISPLAY_NAME} initialized`);
    this.logger.debug(`Remote name: ${this.remoteName}`);
    
    // Clean up all tooltips on every navigation to prevent stuck tooltips
    this.routerSubscription = this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe(() => {
      this.cleanupTooltips();
    });
  }

  ngAfterViewInit(): void {
    this.logger.info(`[${REMOTE_CONFIG.DISPLAY_NAME}] ngAfterViewInit called`);
    
    // Get the actual web component element (custom element itself)
    const webComponent = this.elementRef.nativeElement.parentElement as HTMLElement;
    
    if (webComponent) {
      this.logger.info(`[${REMOTE_CONFIG.DISPLAY_NAME}] Setting up shell-route-change listener on web component`);
      this.logger.info(`[${REMOTE_CONFIG.DISPLAY_NAME}] Web component element: ${webComponent.tagName}`);
      
      // Mark web component as ready
      (webComponent as any).__remoteReady = true;
      
      // Dispatch ready event to document (so shell can catch it)
      const readyEvent = new CustomEvent('remote-ready', {
        detail: { remoteName: REMOTE_CONFIG.NAME },
        bubbles: true,
        composed: true
      });
      document.dispatchEvent(readyEvent);
      this.logger.info(`[${REMOTE_CONFIG.DISPLAY_NAME}] Dispatched remote-ready event to document`);
      
      // Listen to route changes from shell on the web component element itself
      webComponent.addEventListener('shell-route-change', ((event: CustomEvent) => {
        const shellUrl = event.detail.url;
        this.logger.info(`[${REMOTE_CONFIG.DISPLAY_NAME}] *** Shell route changed event received ***`);
        this.logger.info(`[${REMOTE_CONFIG.DISPLAY_NAME}] Shell route changed to: ${shellUrl}`);
        this.logger.info(`[${REMOTE_CONFIG.DISPLAY_NAME}] Current router URL: ${this.router.url}`);
        
        // Only navigate if URL is different to avoid unnecessary navigation
        if (this.router.url !== shellUrl) {
          this.logger.info(`[${REMOTE_CONFIG.DISPLAY_NAME}] Navigating to: ${shellUrl}`);
          
          // Navigate within the remote MFE
          this.router.navigateByUrl(shellUrl).then(success => {
            this.logger.info(`[${REMOTE_CONFIG.DISPLAY_NAME}] Navigation ${success ? 'successful' : 'failed'}`);
            if (success) {
              this.logger.info(`[${REMOTE_CONFIG.DISPLAY_NAME}] New router URL: ${this.router.url}`);
            }
          });
        } else {
          this.logger.info(`[${REMOTE_CONFIG.DISPLAY_NAME}] URL unchanged, skipping navigation`);
        }
      }) as EventListener);
      
      this.logger.info(`[${REMOTE_CONFIG.DISPLAY_NAME}] Event listeners attached successfully`);
    } else {
      this.logger.warn(`[${REMOTE_CONFIG.DISPLAY_NAME}] Could not find web component host element`);
    }
  }

  ngOnDestroy(): void {
    // Unsubscribe from router events
    this.routerSubscription?.unsubscribe();
    // Final cleanup
    this.cleanupTooltips();
  }

  private cleanupTooltips(): void {
    // Use setTimeout to ensure cleanup happens after navigation is complete
    setTimeout(() => {
      // Remove all overlay-related elements to prevent stuck tooltips
      const overlayContainer = document.querySelector('.cdk-overlay-container');
      if (overlayContainer) {
        // Remove tooltips
        const tooltips = overlayContainer.querySelectorAll('.ant-tooltip');
        tooltips.forEach(tooltip => tooltip.remove());
        
        // Remove all overlay panes
        const overlayPanes = overlayContainer.querySelectorAll('.cdk-overlay-pane');
        overlayPanes.forEach(pane => {
          // Only remove if it contains a tooltip
          if (pane.querySelector('.ant-tooltip')) {
            pane.remove();
          }
        });
        
        // Remove all overlay backdrops
        const backdrops = overlayContainer.querySelectorAll('.cdk-overlay-backdrop');
        backdrops.forEach(backdrop => backdrop.remove());
        
        // Also try direct removal by class
        document.querySelectorAll('.ant-tooltip').forEach(el => el.remove());
      }
    }, 0);
  }
}
