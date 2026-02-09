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

  // Monitor when the custom element is removed from the DOM.
  // Use MutationObserver on document.body to detect removal of our element.
  // When the shell navigates away, it removes <remote-module-x-root>.
  // We need to clean up CDK overlay panes so they don't get stuck.
  const observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      for (const removedNode of Array.from(mutation.removedNodes)) {
        // Check if our custom element (or a parent containing it) was removed
        if (removedNode instanceof HTMLElement &&
            (removedNode.tagName === 'REMOTE-MODULEX-ROOT' ||
             removedNode.querySelector?.('remote-modulex-root'))) {
          try {
            overlayContainer.disposeOverlays();
          } catch (e) {
            console.warn('[Remote Module X] Overlay cleanup error:', e);
          }
        }
      }
    }
  });

  observer.observe(document.body, { childList: true, subtree: true });
})();


