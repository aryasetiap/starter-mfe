import { createCustomElement } from '@angular/elements';
import { createApplication } from '@angular/platform-browser';
import { App } from './app/app';
import { NgZone } from '@angular/core';
import { appConfig } from './app/app.config';
import { MfeOverlayContainer } from './app/core/services/mfe-overlay-container';
import { OverlayContainer } from '@angular/cdk/overlay';

// Type augmentation for globalThis
declare global {
  interface Window {
    ngZone?: NgZone;
  }
  var ngZone: NgZone | undefined;
}

(async () => {
  const app = await createApplication({
    providers: [
      // Reuse shell's NgZone if available for performance
      globalThis.ngZone ? { provide: NgZone, useValue: globalThis.ngZone } : [],
      // Spread all providers from app.config.ts
      ...appConfig.providers
    ],
  });

  const overlayContainer = app.injector.get(OverlayContainer) as MfeOverlayContainer;

  const RemoteModuleXElement = createCustomElement(App, {
    injector: app.injector,
  });

  customElements.define('remote-modulex-root', RemoteModuleXElement);

  // Cleanup function to be called on unmount
  const cleanupOverlays = () => {
    try {
      overlayContainer.disposeOverlays();
      console.log('[Remote Module X] Overlays cleaned up');
    } catch (e) {
      console.warn('[Remote Module X] Overlay cleanup error:', e);
    }
  };

  // Strategy 1: Monitor when the custom element is removed from the DOM.
  // Use MutationObserver on document.body to detect removal of our element.
  // When the shell navigates away, it removes <remote-modulex-root>.
  // We need to clean up CDK overlay panes so they don't get stuck.
  const observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      for (const removedNode of Array.from(mutation.removedNodes)) {
        // Check if our custom element (or a parent containing it) was removed
        if (removedNode instanceof HTMLElement &&
            (removedNode.tagName === 'REMOTE-MODULEX-ROOT' ||
             removedNode.querySelector?.('remote-modulex-root'))) {
          cleanupOverlays();
        }
      }
    }
  });

  observer.observe(document.body, { childList: true, subtree: true });

  // Strategy 2: Listen for shell cleanup event (MOST RELIABLE)
  document.addEventListener('shell-cleanup', (event: Event) => {
    const customEvent = event as CustomEvent;
    if (customEvent.detail?.elementName === 'remote-modulex-root') {
      console.log('[Remote Module X] Shell cleanup event received');
      cleanupOverlays();
    }
  });

  // Strategy 3: Cleanup on visibility change
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      const moduleRoot = document.querySelector('remote-modulex-root');
      if (!moduleRoot) {
        cleanupOverlays();
      }
    }
  });

  // Strategy 4: Periodic check for stale overlays (fallback)
  setInterval(() => {
    const moduleRoot = document.querySelector('remote-modulex-root');
    if (!moduleRoot) {
      const container = document.querySelector('[data-mfe="remote-modulex"]');
      if (container && container.children.length > 0) {
        console.warn('[Remote Module X] Found orphaned overlays, cleaning up...');
        cleanupOverlays();
      }
    }
  }, 2000);
})();


