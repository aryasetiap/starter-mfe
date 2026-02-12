import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzTypographyModule } from 'ng-zorro-antd/typography';
import { NzDividerModule } from 'ng-zorro-antd/divider';
import { NzAlertModule } from 'ng-zorro-antd/alert';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { NzStepsModule } from 'ng-zorro-antd/steps';
import { NzTableModule } from 'ng-zorro-antd/table';
import { NzCollapseModule } from 'ng-zorro-antd/collapse';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzAnchorModule } from 'ng-zorro-antd/anchor';
import { HasPermissionDirective } from '../../core/permissions';

@Component({
  selector: 'app-setup-guide',
  standalone: true,
  imports: [
    CommonModule,
    NzCardModule,
    NzTypographyModule,
    NzDividerModule,
    NzAlertModule,
    NzTagModule,
    NzStepsModule,
    NzTableModule,
    NzCollapseModule,
    NzIconModule,
    NzButtonModule,
    NzAnchorModule,
    HasPermissionDirective,
  ],
  templateUrl: './setup-guide.component.html',
  styleUrls: ['./setup-guide.component.scss']
})
export class SetupGuideComponent {

  // Code snippets for template binding
  indexHtmlCode = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Remote Module Y</title>
  <base href="/">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="icon" type="image/x-icon" href="favicon.ico">
</head>
<body>
  <app-remote-moduley-root></app-remote-moduley-root>
</body>
</html>`;

  appTsCode = `@Component({
  selector: 'app-remote-moduley-root',
  standalone: true,
  imports: [RouterOutlet, RouterModule],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App implements OnInit, AfterViewInit, OnDestroy {
  // ... rest of the code
}`;

  environmentDevCode = `export const environment = {
  production: false,
  remoteMfeName: 'remoteModuleY',
  
  // Development URLs
  remoteBaseUrl: 'http://localhost:4202',
  
  // Backend API
  apiUrl: 'http://localhost:5094/api'
};`;

  environmentProdCode = `export const environment = {
  production: true,
  remoteMfeName: 'remoteModuleY',
  
  // Production URL (Kong Gateway)
  remoteBaseUrl: 'https://demo-coreapbn.kemenkeu.go.id/mod-y',
  
  // Backend API
  apiUrl: 'https://demo-coreapbn.kemenkeu.go.id/api/apbn/moduley/api'
};`;

  configFiles = [
    { file: 'package.json', change: 'name, scripts', example: 'remote-module-y' },
    { file: 'federation.config.js', change: 'name', example: 'remoteModuleY' },
    { file: 'remote.constants.ts', change: 'NAME, DISPLAY_NAME', example: "'remoteModuleY', '/mod-y'" },
    { file: 'bootstrap.ts', change: 'elementName', example: "'remote-moduley-root'" },
    { file: 'index.html', change: 'title, app tag', example: "'Remote Module Y', <app-remote-moduley-root>" },
    { file: 'app.ts', change: 'selector', example: "'app-remote-moduley-root'" },
    { file: 'environment.ts', change: 'remoteMfeName, remoteBaseUrl, apiUrl', example: "'remoteModuleY', 'http://localhost:4202'" },
    { file: 'app.routes.ts', change: 'base path', example: "'mod-y'" },
    { file: 'angular.json', change: 'project name, port, outputPath', example: '4202, dist/remote-module-y' },
    { file: 'Dockerfile', change: 'MODULE_NAME', example: 'remote-module-y' }
  ];

  commonIssues = [
    {
      title: 'Custom Element Not Registered',
      error: "'remote-moduley-root' is not a valid custom element name",
      solution: 'Pastikan nama lowercase: ✅ remote-moduley-root',
      active: false
    },
    {
      title: 'Federation Module Not Found',
      error: "Unable to load remoteModuleY",
      solution: 'Check federation.manifest.json di shell & verify URL accessible',
      active: false
    },
    {
      title: 'Routes Conflict',
      error: "Multiple routes with same path",
      solution: 'Ensure base path unique untuk setiap MFE',
      active: false
    },
    {
      title: 'Port Already in Use',
      error: "Port 4202 is already in use",
      solution: 'Kill process: kill -9 $(lsof -ti:4202) atau change port di angular.json',
      active: false
    }
  ];

  scrollToSection(sectionId: string): void {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }
}
