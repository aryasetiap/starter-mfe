import { initFederation } from '@angular-architects/native-federation';

// Define ngDevMode globally if not defined (fix for Angular 20+)
(globalThis as any).ngDevMode = typeof ngDevMode === 'undefined' || ngDevMode;

initFederation('/federation.manifest.json')
  .catch(err => console.error(err))
  .then(_ => import('./bootstrap'))
  .catch(err => console.error(err));
