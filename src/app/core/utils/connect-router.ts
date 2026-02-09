import { inject } from '@angular/core';
import { Router } from '@angular/router';

/**
 * Connect the Angular router to browser navigation
 * This enables routing within the web component when used as a microfrontend
 * 
 * @param router - Angular Router instance (auto-injected)
 * @param useHash - Whether to use hash-based routing (default: false)
 */
export function connectRouter(router = inject(Router), useHash = false): void {
  let url: string;
  
  if (!useHash) {
    url = `${location.pathname.substring(1)}${location.search}`;
    router.navigateByUrl(url);
    
    window.addEventListener('popstate', () => {
      const newUrl = `${location.pathname.substring(1)}${location.search}`;
      router.navigateByUrl(newUrl);
    });
  } else {
    url = `${location.hash.substring(1)}${location.search}`;
    router.navigateByUrl(url);
    
    window.addEventListener('hashchange', () => {
      const newUrl = `${location.hash.substring(1)}${location.search}`;
      router.navigateByUrl(newUrl);
    });
  }
}
