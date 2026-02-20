import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HasPermissionDirective } from '../../core/permissions';

@Component({
  selector: 'app-setup-guide',
  standalone: true,
  imports: [CommonModule, HasPermissionDirective],
  templateUrl: './setup-guide.component.html',
  styleUrls: ['./setup-guide.component.scss']
})
export class SetupGuideComponent {

  // ── Step 1 ────────────────────────────────────────────────────
  cloneCode = `# Di root project
cp -r starter.mfe my-new-remote
cd my-new-remote`;

  // ── Step 2 ────────────────────────────────────────────────────
  remoteConfigCode = `{
  "remoteName": "remoteMyFeature",  // ← camelCase, prefix 'remote'
  "port": 4205                       // ← Port unik (4201-4299)
}`;

  packageJsonCode = `{
  "name": "my-new-remote",  // ← Sesuai folder name
  "version": "0.0.0"
}`;

  // ── Step 3 ────────────────────────────────────────────────────
  elementTsCode = `// src/app/core/remote-entry/remote-entry.element.ts

// Line ~26
const ELEMENT_NAME = 'remote-my-feature-element';  // ← remote-starter → remote-my-feature

// Line ~50
export async function defineRemoteMyFeatureElement() {  // ← Starter → MyFeature

// Line ~56
if (!document.querySelector('link[data-mfe="my-feature-styles"]')) {
  // ...
  link.setAttribute('data-mfe', 'my-feature-styles');  // ← starter → my-feature
}`;

  entryComponentCode = `// src/app/core/remote-entry/remote-entry.component.ts
@Component({
  selector: 'app-remote-my-feature-entry',  // ← starter → my-feature
  // ...
})`;

  entryIndexCode = `// src/app/core/remote-entry/index.ts
export { defineRemoteMyFeatureElement } from './remote-entry.element';  // ← Starter → MyFeature`;

  // ── Step 5 ────────────────────────────────────────────────────
  setupRunCode = `pnpm setup    # Generate angular.json + install deps
pnpm start    # Dev server ➜ http://localhost:4205`;

  // ── Step 6 ────────────────────────────────────────────────────
  manifestCode = `// apbn.web/public/federation.manifest.json
{
  "remotes": [
    // ... existing remotes
    {
      "remoteName": "remoteMyFeature",
      "remoteEntry": "http://localhost:4205/remoteEntry.json",
      "routePath": "my-feature",
      "enableRouting": true
    }
  ]
}`;

  // ── Common Issues ─────────────────────────────────────────────
  routerLinkBadCode = `routerLink="/my-feature/users"  // ❌ Jangan pakai prefix!`;
  routerLinkGoodCode = `routerLink="/users"  // ✅ Relatif path`;
  killPortCode = `lsof -ti:4205          # check if port busy
kill -9 $(lsof -ti:4205)  # kill if needed`;

  // ── Tables / lists ────────────────────────────────────────────
  namingTable = [
    { what: 'remoteName', pattern: 'camelCase', example: 'remoteMyFeature' },
    { what: 'ELEMENT_NAME', pattern: 'kebab-case + -element', example: 'remote-my-feature-element' },
    { what: 'Function', pattern: "PascalCase 'define...Element'", example: 'defineRemoteMyFeatureElement' },
    { what: 'Selector', pattern: "kebab 'app-remote-...-entry'", example: 'app-remote-my-feature-entry' },
    { what: 'data-mfe', pattern: "kebab (tanpa 'remote') + -styles", example: 'my-feature-styles' },
  ];

  verificationChecklist = [
    'pnpm start running tanpa error',
    'Browser Console tidak ada error NG0912 (component collision)',
    'Browser Console tidak ada error NG04002 (route not found)',
    'remoteEntry.json dapat diakses: curl http://localhost:4205/remoteEntry.json',
    'remoteEntry.json berisi field "exposes" (bukan 404)',
    'Remote berhasil dimuat di shell: http://localhost:4200/my-feature',
    'Navigation internal berfungsi (klik link dalam remote)',
    'Browser URL sync dengan navigation',
  ];

  nextSteps = [
    "Edit routes di src/app/app.routes.ts",
    "Buat features di src/app/features/",
    "Add navigation dengan path RELATIF: routerLink='/my-page'",
    "Terapkan permission ke komponen dan route",
    "Test di standalone & shell",
    "Deploy! 🚀",
  ];

  scrollToSection(sectionId: string): void {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }


}
