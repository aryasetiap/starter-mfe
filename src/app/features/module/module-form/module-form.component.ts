import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';

import { NzFormModule } from 'ng-zorro-antd/form';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzInputNumberModule } from 'ng-zorro-antd/input-number';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzSpinModule } from 'ng-zorro-antd/spin';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { NzSwitchModule } from 'ng-zorro-antd/switch';

import { ModuleService } from '../../../core/services/module.service';
import { AppService } from '../../../core/services/app.service';
import type { App } from '../../../core/models/app.model';
import type { FrontendModuleItem } from '../../../core/models/module.model';

@Component({
  selector: 'app-module-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    NzFormModule,
    NzInputModule,
    NzInputNumberModule,
    NzButtonModule,
    NzIconModule,
    NzSelectModule,
    NzCardModule,
    NzSpinModule,
    NzTagModule,
    NzSwitchModule
  ],
  templateUrl: './module-form.component.html',
  styleUrls: ['./module-form.component.scss']
})
export class ModuleFormComponent implements OnInit {
  private readonly moduleService = inject(ModuleService);
  private readonly appService = inject(AppService);
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly message = inject(NzMessageService);

  public readonly app = signal<App | null>(null);
  public readonly modules = signal<FrontendModuleItem[]>([]);
  public readonly loading = signal(false);
  public readonly submitting = signal(false);
  public readonly isEditMode = signal(false);

  public appId: string | null = null;
  public moduleId: string | null = null;

  public moduleForm: FormGroup = this.fb.group({
    key: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(4096)]],
    name: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(255)]],
    parentModuleId: [null],
    path: ['', [Validators.maxLength(2048)]],
    order: [0, [Validators.required, Validators.min(0)]],
    icon: ['', [Validators.maxLength(100)]],
    permissions: [[]],
    visible: [true, [Validators.required]]
  });

  // For permissions tag input
  public permissionInputValue = '';
  public permissionTags: string[] = [];

  // Available icons for selection
  public availableIcons = [
    { value: 'home', label: 'Home' },
    { value: 'user', label: 'User' },
    { value: 'team', label: 'Team' },
    { value: 'setting', label: 'Setting' },
    { value: 'dashboard', label: 'Dashboard' },
    { value: 'menu', label: 'Menu' },
    { value: 'file', label: 'File' },
    { value: 'folder', label: 'Folder' },
    { value: 'profile', label: 'Profile' },
    { value: 'idcard', label: 'ID Card' },
    { value: 'appstore', label: 'App Store' },
    { value: 'api', label: 'API' },
    { value: 'key', label: 'Key' },
    { value: 'lock', label: 'Lock' },
    { value: 'unlock', label: 'Unlock' },
    { value: 'database', label: 'Database' },
    { value: 'cloud', label: 'Cloud' },
    { value: 'mail', label: 'Mail' },
    { value: 'notification', label: 'Notification' },
    { value: 'message', label: 'Message' },
    { value: 'calendar', label: 'Calendar' },
    { value: 'clock-circle', label: 'Clock' },
    { value: 'bar-chart', label: 'Bar Chart' },
    { value: 'pie-chart', label: 'Pie Chart' },
    { value: 'area-chart', label: 'Area Chart' },
    { value: 'line-chart', label: 'Line Chart' },
    { value: 'table', label: 'Table' },
    { value: 'container', label: 'Container' },
    { value: 'calculator', label: 'Calculator' },
    { value: 'wallet', label: 'Wallet' },
    { value: 'credit-card', label: 'Credit Card' },
    { value: 'shop', label: 'Shop' },
    { value: 'shopping', label: 'Shopping' },
    { value: 'book', label: 'Book' },
    { value: 'read', label: 'Read' },
    { value: 'flag', label: 'Flag' },
    { value: 'star', label: 'Star' },
    { value: 'trophy', label: 'Trophy' },
    { value: 'tags', label: 'Tags' },
    { value: 'tag', label: 'Tag' },
    { value: 'check-circle', label: 'Check Circle' },
    { value: 'info-circle', label: 'Info Circle' },
    { value: 'question-circle', label: 'Question Circle' },
    { value: 'experiment', label: 'Experiment' },
    { value: 'bulb', label: 'Bulb' },
    { value: 'eye', label: 'Eye' },
    { value: 'rocket', label: 'Rocket' },
    { value: 'tool', label: 'Tool' },
    { value: 'safety', label: 'Safety' }
  ];

  ngOnInit(): void {
    this.appId = this.route.snapshot.paramMap.get('id');
    this.moduleId = this.route.snapshot.paramMap.get('moduleId');

    if (!this.appId) {
      this.message.error('Invalid application ID');
      this.router.navigate(['/iam/apps']);
      return;
    }

    if (this.moduleId) {
      this.isEditMode.set(true);
      this.loadModule(this.moduleId);
    }

    this.loadApp(this.appId);
    this.loadModules(this.appId);
  }

  private loadApp(id: string): void {
    this.appService.getApp(id).subscribe({
      next: (app) => {
        if (app.type !== 'Frontend') {
          this.message.error('This application is not a Frontend application');
          this.router.navigate(['/iam/apps', id]);
        } else {
          this.app.set(app);
        }
      },
      error: (error) => {
        console.error('Error loading app:', error);
        this.message.error('Failed to load application');
        this.router.navigate(['/iam/apps']);
      }
    });
  }

  private loadModule(id: string): void {
    this.loading.set(true);

    this.moduleService.getModule(id).subscribe({
      next: (module) => {
        this.moduleForm.patchValue({
          key: module.key,
          name: module.name,
          parentModuleId: module.parentModuleId,
          path: module.path,
          order: module.order,
          icon: module.icon,
          permissions: module.permissions || [],
          visible: module.visible
        });

        // Set permissions tags
        this.permissionTags = module.permissions || [];

        // Key cannot be changed in edit mode
        this.moduleForm.get('key')?.disable();
        this.loading.set(false);
      },
      error: (error) => {
        console.error('Error loading module:', error);
        this.message.error('Failed to load module details');
        this.loading.set(false);
        this.router.navigate(['/iam/apps', this.appId, 'modules']);
      }
    });
  }

  private loadModules(appId: string): void {
    const params = {
      app_id: appId,
      page: 1,
      page_size: 100,
      show_root: true
    };

    this.moduleService.listModules(params).subscribe({
      next: (response) => {
        // Filter out current module in edit mode
        const filtered = this.isEditMode() 
          ? response.items.filter(m => m.moduleId !== this.moduleId)
          : response.items;
        this.modules.set(filtered);
      },
      error: (error) => {
        console.error('Error loading modules:', error);
      }
    });
  }

  public onSubmit(): void {
    if (this.moduleForm.invalid) {
      Object.values(this.moduleForm.controls).forEach(control => {
        if (control.invalid) {
          control.markAsDirty();
          control.updateValueAndValidity({ onlySelf: true });
        }
      });
      return;
    }

    this.submitting.set(true);

    const formValue = this.moduleForm.getRawValue();
    const moduleData = {
      appId: this.appId!,
      key: formValue.key.trim(),
      name: formValue.name.trim(),
      parentModuleId: formValue.parentModuleId || null,
      path: formValue.path?.trim() || null,
      order: formValue.order || 0,
      icon: formValue.icon?.trim() || null,
      permissions: this.permissionTags.length > 0 ? this.permissionTags : null,
      visible: formValue.visible !== false
    };

    if (this.isEditMode() && this.moduleId) {
      this.updateModule(this.moduleId, moduleData);
    } else {
      this.createModule(moduleData);
    }
  }

  private createModule(data: any): void {
    this.moduleService.createModule(data).subscribe({
      next: () => {
        this.message.success('Module created successfully');
        this.router.navigate(['/iam/apps', this.appId, 'modules']);
      },
      error: (error) => {
        console.error('Error creating module:', error);
        this.message.error(error.error?.message || 'Failed to create module');
        this.submitting.set(false);
      }
    });
  }

  private updateModule(id: string, data: any): void {
    this.moduleService.updateModule(id, data).subscribe({
      next: () => {
        this.message.success('Module updated successfully');
        this.router.navigate(['/iam/apps', this.appId, 'modules']);
      },
      error: (error) => {
        console.error('Error updating module:', error);
        this.message.error(error.error?.message || 'Failed to update module');
        this.submitting.set(false);
      }
    });
  }

  public onCancel(): void {
    this.router.navigate(['/iam/apps', this.appId, 'modules']);
  }

  public isFieldValid(fieldName: string): boolean {
    const control = this.moduleForm.get(fieldName);
    return !!control && control.valid && !!control.value;
  }

  public trackByModuleId(index: number, item: FrontendModuleItem): string {
    return item.moduleId;
  }

  // Permission tag management
  public handlePermissionInputConfirm(): void {
    const value = this.permissionInputValue.trim();
    if (value && !this.permissionTags.includes(value)) {
      this.permissionTags = [...this.permissionTags, value];
      this.moduleForm.patchValue({ permissions: this.permissionTags });
    }
    this.permissionInputValue = '';
  }

  public handlePermissionClose(removedTag: string): void {
    this.permissionTags = this.permissionTags.filter(tag => tag !== removedTag);
    this.moduleForm.patchValue({ permissions: this.permissionTags });
  }
}
