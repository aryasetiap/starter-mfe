import { Injectable } from '@angular/core';
import { OverlayContainer } from '@angular/cdk/overlay';

/**
 * Custom OverlayContainer for Microfrontend (Web Component) architecture.
 *
 * Problem: Angular CDK's default OverlayContainer appends a single
 * `.cdk-overlay-container` div to `document.body`. In an MFE scenario,
 * the shell may remove this element during navigation cleanup, leaving
 * CDK's singleton holding a stale reference. All overlays (nz-select
 * dropdowns, modals, tooltips) then break — they get "stuck" open.
 *
 * Solution: Override getContainerElement() to detect when the container
 * has been removed from the DOM and transparently recreate it.
 */
@Injectable()
export class MfeOverlayContainer extends OverlayContainer {

  /**
   * Returns the overlay container element, ensuring it's still
   * connected to the DOM. If the shell removed it during navigation,
   * reset the reference so the base class creates a fresh one.
   */
  override getContainerElement(): HTMLElement {
    // Detect stale reference: element exists in memory but removed from DOM
    if (this._containerElement && !document.body.contains(this._containerElement)) {
      this._containerElement = undefined as unknown as HTMLElement;
    }
    return super.getContainerElement();
  }

  /**
   * Clean up: remove all overlay panes inside the container
   * but keep the container itself alive to avoid stale reference issues.
   */
  disposeOverlays(): void {
    if (this._containerElement) {
      // Remove all child overlay panes, but keep the container element
      while (this._containerElement.firstChild) {
        this._containerElement.removeChild(this._containerElement.firstChild);
      }
    }
  }

  override ngOnDestroy(): void {
    // Only clean children, don't remove the container from DOM.
    // The shell's cleanup will handle full removal if needed.
    this.disposeOverlays();
  }

  /**
   * Tag the container for identification/debugging.
   */
  protected override _createContainer(): void {
    super._createContainer();
    if (this._containerElement) {
      this._containerElement.setAttribute('data-mfe', 'remote-module-x');
    }
  }
}
