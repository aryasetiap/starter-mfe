import { Component, OnInit, signal, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormsModule, AbstractControl, ValidationErrors, AsyncValidatorFn } from '@angular/forms';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { Observable, of, timer } from 'rxjs';
import { map, catchError, switchMap } from 'rxjs/operators';

import { NzFormModule } from 'ng-zorro-antd/form';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzModalModule, NzModalService } from 'ng-zorro-antd/modal';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzSpinModule } from 'ng-zorro-antd/spin';
import { NzTableModule } from 'ng-zorro-antd/table';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { NzBadgeModule } from 'ng-zorro-antd/badge';
import { NzSwitchModule } from 'ng-zorro-antd/switch';
import { NzInputNumberModule } from 'ng-zorro-antd/input-number';
import { NzGridModule } from 'ng-zorro-antd/grid';
import { NzAlertModule } from 'ng-zorro-antd/alert';
import { NzTooltipModule } from 'ng-zorro-antd/tooltip';
import { NzCollapseModule } from 'ng-zorro-antd/collapse';
import { NzTransferModule } from 'ng-zorro-antd/transfer';
import type { TransferItem } from 'ng-zorro-antd/transfer';

import { AppService } from '../../../core/services/app.service';
import { ModuleService } from '../../../core/services/module.service';
import { ControllerService, type BackendControllerItem, type BackendRouteItem } from '../../../core/services/controller.service';
import { RouteModuleService, type ModuleRoutesResponse } from '../../../core/services/route-module.service';
import type { CreateAppRequest, UpdateAppRequest } from '../../../core/models/app.model';
import type { FrontendModuleItem } from '../../../core/models/module.model';

@Component({
  selector: 'app-app-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    RouterLink,
    NzFormModule,
    NzInputModule,
    NzButtonModule,
    NzCardModule,
    NzIconModule,
    NzSpinModule,
    NzTableModule,
    NzTagModule,
    NzBadgeModule,
    NzModalModule,
    NzSwitchModule,
    NzInputNumberModule,
    NzGridModule,
    NzAlertModule,
    NzTooltipModule,
    NzCollapseModule,
    NzTransferModule
  ],
  templateUrl: './app-form.component.html',
  styleUrls: ['./app-form.component.scss']
})
export class AppFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly appService = inject(AppService);
  private readonly moduleService = inject(ModuleService);
  private readonly controllerService = inject(ControllerService);
  private readonly routeModuleService = inject(RouteModuleService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly message = inject(NzMessageService);
  private readonly modal = inject(NzModalService);

  public readonly loading = signal(false);
  public readonly submitting = signal(false);
  public readonly isEditMode = signal(false);
  public appId: string | null = null;

  // Module management (Frontend apps only)
  public readonly modules = signal<FrontendModuleItem[]>([]);
  public readonly loadingModules = signal(false);
  public readonly rootModules = computed(() =>
    this.modules().filter(m => !m.parentId).sort((a, b) => a.order - b.order)
  );
  public readonly childModulesMap = computed(() => {
    const map = new Map<string, FrontendModuleItem[]>();
    for (const m of this.modules()) {
      if (m.parentId) {
        let children = map.get(m.parentId);
        if (!children) {
          children = [];
          map.set(m.parentId, children);
        }
        children.push(m);
      }
    }
    // Sort each group by order
    for (const children of map.values()) {
      children.sort((a, b) => a.order - b.order);
    }
    return map;
  });
  public expandedModuleIds = new Set<string>();
  public expandedControllerIds = new Set<string>();

  // Module modal
  public isModuleModalVisible = false;
  public isEditingModule = false;
  public moduleModalTitle = '';
  
  // Permission tags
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
  
  public moduleForm: FormGroup = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    key: ['', [Validators.required, Validators.pattern(/^[a-z0-9:_-]+$/)]],
    path: [''],
    icon: [''],
    order: [0, [Validators.required, Validators.min(0)]],
    visible: [true],
    parentModuleId: [null],
    permissions: [[]],
    backendRouteIds: [[]]  // Array of selected route IDs
  });
  public editingModuleId: string | null = null;

  public savingModule = false;

  // Controller management (Backend apps only)
  public readonly controllers = signal<BackendControllerItem[]>([]);
  public readonly loadingControllers = signal(false);
  
  // Backend Routes
  public readonly backendRoutes = signal<BackendRouteItem[]>([]);
  public readonly loadingBackendRoutes = signal(false);
  public readonly groupedRoutes = signal<{ controllerName: string; routes: BackendRouteItem[] }[]>([]);
  public readonly availableApps = signal<Array<{ id: string; name: string; key: string }>>([]);
  public selectedAppId: string | null = null;
  // Track selected routes across app filter switches (key → TransferItem data)
  private selectedRouteMap = new Map<string, any>();
  // Plain arrays for nz-transfer (signals cause infinite change detection with nz-transfer)
  public transferData: TransferItem[] = [];
  
  // Controller modal
  public isControllerModalVisible = false;
  public isEditingController = false;
  public controllerModalTitle = '';
  public savingController = false;
  
  public controllerForm: FormGroup = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    key: ['', [Validators.required, Validators.pattern(/^[a-z0-9:_-]+$/)]]
  });
  public editingControllerId: string | null = null;

  public appForm: FormGroup = this.fb.group({
    key: [
      '', 
      [
        Validators.required,
        Validators.minLength(3),
        Validators.maxLength(100),
        Validators.pattern(/^[a-z0-9_-]+$/),
        this.noWhitespaceValidator
      ],
      [this.keyExistsValidator()]
    ],
    name: [
      '', 
      [
        Validators.required,
        Validators.minLength(3),
        Validators.maxLength(255),
        this.noWhitespaceValidator
      ]
    ],
    type: ['Frontend', [Validators.required]],
    status: [true, [Validators.required]]
  });

  ngOnInit(): void {
    // Load available apps for route filtering
    this.loadAvailableApps();

    this.appId = this.route.snapshot.paramMap.get('id');
    this.isEditMode.set(this.appId !== null);

    if (this.isEditMode() && this.appId) {
      this.loadApp(this.appId);
      // Key is immutable in edit mode
      this.appForm.get('key')?.disable();
      this.appForm.get('type')?.disable();
    }
  }

  private loadApp(id: string): void {
    this.loading.set(true);

    this.appService.getApp(id).subscribe({
      next: (app) => {
        this.appForm.patchValue({
          key: app.key,
          name: app.name,
          type: app.type,
          status: app.status === 'Active'
        });
        this.loading.set(false);
        
        // Load modules if it's a frontend app
        if (app.type === 'Frontend') {
          this.loadModules(id);
        }
        // Load controllers if it's a backend app
        if (app.type === 'Backend') {
          this.loadControllers(id);
          this.loadBackendRoutes(id);
        }
      },
      error: (error) => {
        console.error('Error loading app:', error);
        this.message.error('Failed to load application details');
        this.loading.set(false);
        this.router.navigate(['/iam/apps']);
      }
    });
  }

  public onSubmit(): void {
    if (this.appForm.invalid) {
      Object.values(this.appForm.controls).forEach(control => {
        control.markAsTouched();
      });
      return;
    }

    this.submitting.set(true);

    if (this.isEditMode()) {
      this.updateApp();
    } else {
      this.createApp();
    }
  }

  private createApp(): void {
    const formValue = this.appForm.value;
    const request: CreateAppRequest = {
      key: formValue.key.trim(),
      name: formValue.name.trim(),
      type: formValue.type,
      status: formValue.status ? 'Active' : 'Inactive'
    };

    this.appService.createApp(request).subscribe({
      next: () => {
        this.message.success('Application created successfully');
        this.submitting.set(false);
        this.router.navigate(['/iam/apps']);
      },
      error: (error) => {
        console.error('Error creating app:', error);
        this.message.error(error.error?.message || 'Failed to create application');
        this.submitting.set(false);
      }
    });
  }

  private updateApp(): void {
    if (!this.appId) return;

    // Use getRawValue() to get disabled fields (key and type are disabled in edit mode)
    const formValue = this.appForm.getRawValue();
    const request: UpdateAppRequest = {
      key: formValue.key.trim(),
      name: formValue.name.trim(),
      type: formValue.type,
      status: formValue.status ? 'Active' : 'Inactive'
    };

    this.appService.updateApp(this.appId, request).subscribe({
      next: () => {
        this.message.success('Application updated successfully');
        this.submitting.set(false);
        this.router.navigate(['/iam/apps']);
      },
      error: (error) => {
        console.error('Error updating app:', error);
        this.message.error(error.error?.message || 'Failed to update application');
        this.submitting.set(false);
      }
    });
  }

  public onCancel(): void {
    this.router.navigate(['/iam/apps']);
  }

  // Helper method to check if field is valid and filled
  public isFieldValid(fieldName: string): boolean {
    const control = this.appForm.get(fieldName);
    if (!control) return false;
    
    const value = control.value;
    if (!value) return false;
    
    // For string fields, check if not empty after trim
    if (typeof value === 'string') {
      return control.valid && value.trim() !== '';
    }
    
    // For select/other fields, just check if valid and has value
    return control.valid && !!value;
  }

  // Custom Validators
  private noWhitespaceValidator(control: AbstractControl): ValidationErrors | null {
    if (!control.value) {
      return null;
    }
    const value = control.value as string;
    const isWhitespace = value.trim().length === 0;
    const hasLeadingOrTrailingSpace = value !== value.trim();
    
    if (isWhitespace) {
      return { whitespace: true };
    }
    if (hasLeadingOrTrailingSpace) {
      return { leadingTrailingSpace: true };
    }
    return null;
  }

  private keyExistsValidator(): AsyncValidatorFn {
    return (control: AbstractControl): Observable<ValidationErrors | null> => {
      if (!control.value || this.isEditMode()) {
        return of(null);
      }

      // Debounce untuk menghindari terlalu banyak request
      return timer(500).pipe(
        switchMap(() => this.appService.checkKeyExists(control.value)),
        map(exists => exists ? { keyExists: true } : null),
        catchError(() => of(null))
      );
    };
  }

  private loadModules(appId: string): void {
    this.loadingModules.set(true);

    const params = {
      app_id: appId,
      page: 1,
      pageSize: 100,
      show_root: false, // Get all modules
      sort_by: 'order',
      sort_order: 'Ascending' as 'Ascending' | 'Descending'
    };

    this.moduleService.listModules(params).subscribe({
      next: (response) => {
        this.modules.set(response.items);
        this.loadingModules.set(false);
        
        // Auto-expand all parent modules by default
        response.items.forEach(module => {
          if (module.hasChildren) {
            this.expandedModuleIds.add(module.moduleId);
          }
        });
      },
      error: (error) => {
        console.error('Error loading modules:', error);
        this.loadingModules.set(false);
      }
    });
  }

  public getChildModulesFor(parentId: string): FrontendModuleItem[] {
    return this.childModulesMap().get(parentId) ?? [];
  }

  public toggleModuleExpand(moduleId: string): void {
    if (this.expandedModuleIds.has(moduleId)) {
      this.expandedModuleIds.delete(moduleId);
    } else {
      this.expandedModuleIds.add(moduleId);
    }
  }

  public toggleControllerExpand(controllerId: string): void {
    if (this.expandedControllerIds.has(controllerId)) {
      this.expandedControllerIds.delete(controllerId);
    } else {
      this.expandedControllerIds.add(controllerId);
    }
  }

  public getControllerRoutes(controllerId: string): BackendRouteItem[] {
    return this.backendRoutes().filter(route => route.controllerId === controllerId);
  }

  public getParentModuleName(parentId: string): string {
    const parent = this.modules().find(m => m.moduleId === parentId);
    return parent ? parent.name : 'Unknown';
  }

  public onEditModule(module: FrontendModuleItem): void {
    this.isEditingModule = true;
    this.editingModuleId = module.moduleId;
    this.moduleModalTitle = 'Edit Module';
    
    this.moduleForm.patchValue({
      name: module.name,
      key: module.key,
      path: module.path || '',
      icon: module.icon,
      order: module.order,
      visible: module.visible,
      parentModuleId: module.parentId || null,
      permissions: module.permissions || [],
      backendRouteIds: []
    });
    
    // Set permission tags
    this.permissionTags = module.permissions || [];
    
    // Reset state
    this.selectedAppId = null;
    this.selectedRouteMap.clear();
    this.transferData = [];
    
    // Load assigned backend routes for this module (with full details)
    if (module.moduleId) {
      this.loadingBackendRoutes.set(true);
      
      this.routeModuleService.getRoutesByModuleId(module.moduleId).subscribe({
        next: (response: ModuleRoutesResponse) => {
          const routeIds = response.routeIds;
          this.moduleForm.patchValue({ backendRouteIds: routeIds });
          
          // Store assigned routes in selectedRouteMap so they persist across filter switches
          response.routeDetails.forEach(route => {
            const item = {
              key: route.id,
              title: route.routeName,
              description: route.controllerName,
              direction: 'right' as 'left' | 'right',
              httpMethod: route.httpMethod,
              controllerName: route.controllerName
            };
            this.selectedRouteMap.set(route.id, item);
          });
          
          // Show only selected routes (user needs to pick an app to see available routes)
          this.transferData = Array.from(this.selectedRouteMap.values());
          this.loadingBackendRoutes.set(false);
          this.isModuleModalVisible = true;
        },
        error: (error: any) => {
          console.warn('Route-module endpoint not available, skipping:', error.status);
          this.moduleForm.patchValue({ backendRouteIds: [] });
          this.loadingBackendRoutes.set(false);
          this.isModuleModalVisible = true;
        }
      });
    } else {
      this.isModuleModalVisible = true;
    }
    
    // Disable key field in edit mode (key is immutable)
    this.moduleForm.get('key')?.disable();
  }

  public onDeleteModule(module: FrontendModuleItem): void {
    // Check if module has children
    if (module.hasChildren) {
      this.modal.warning({
        nzTitle: 'Cannot Delete Module',
        nzContent: `Cannot delete "${module.name}" because it has child modules. Please delete all child modules first.`,
        nzOkText: 'OK'
      });
      return;
    }

    this.modal.confirm({
      nzTitle: 'Delete Module',
      nzContent: `Are you sure you want to delete the module "${module.name}"? This action cannot be undone.`,
      nzOkText: 'Delete',
      nzOkDanger: true,
      nzCancelText: 'Cancel',
      nzOnOk: () => {
        return new Promise((resolve, reject) => {
          this.moduleService.deleteModule(module.moduleId).subscribe({
            next: () => {
              this.message.success('Module deleted successfully');
              // Reload modules
              if (this.appId) {
                this.loadModules(this.appId);
              }
              resolve();
            },
            error: (error) => {
              console.error('Error deleting module:', error);
              this.message.error(error.error?.message || 'Failed to delete module');
              reject(error);
            }
          });
        });
      }
    });
  }

  public openAddModuleModal(): void {
    this.isEditingModule = false;
    this.editingModuleId = null;
    this.moduleModalTitle = 'Add New Module';
    
    // Reset all state
    this.selectedAppId = null;
    this.selectedRouteMap.clear();
    this.transferData = [];
    
    this.moduleForm.reset({
      name: '',
      key: '',
      path: '',
      icon: '',
      order: 0,
      visible: true,
      parentModuleId: null,
      permissions: [],
      backendRouteIds: []
    });
    
    // Reset permission tags
    this.permissionTags = [];
    this.permissionInputValue = '';
    
    // Don't load routes upfront — user must pick an app first via the filter dropdown
    
    // Enable key field in create mode
    this.moduleForm.get('key')?.enable();
    
    this.isModuleModalVisible = true;
  }

  public handleModuleModalCancel(): void {
    this.isModuleModalVisible = false;
    this.moduleForm.reset();
    this.permissionTags = [];
    this.permissionInputValue = '';
    this.selectedAppId = null;
    this.selectedRouteMap.clear();
    this.transferData = [];
  }

  public handleModuleModalOk(): void {
    if (this.moduleForm.invalid) {
      Object.values(this.moduleForm.controls).forEach(control => {
        if (control.invalid) {
          control.markAsDirty();
          control.updateValueAndValidity({ onlySelf: true });
        }
      });
      return;
    }

    this.savingModule = true;

    const formValue = {
      ...this.moduleForm.getRawValue(),
      permissions: this.permissionTags.length > 0 ? this.permissionTags : null
    };
    
    if (this.isEditingModule && this.editingModuleId) {
      // Update existing module - keep module under the current app
      const updateData = {
        ...formValue,
        appId: this.appId
      };
      
      this.moduleService.updateModule(this.editingModuleId, updateData).subscribe({
        next: () => {
          // Save backend route assignments if any
          const backendRouteIds = this.moduleForm.get('backendRouteIds')?.value || [];
          if (backendRouteIds.length > 0) {
            this.routeModuleService.saveRouteModuleMapping({
              frontendModuleId: this.editingModuleId!,
              backendRouteIds: backendRouteIds
            }).subscribe({
              next: () => {
                this.message.success('Module and route assignments updated successfully');
                this.isModuleModalVisible = false;
                this.moduleForm.reset();
                this.savingModule = false;
                
                // Reload modules
                if (this.appId) {
                  this.loadModules(this.appId);
                }
              },
              error: (error: any) => {
                console.warn('Route-module save endpoint not ready:', error);
                if (error.status === 404) {
                  this.message.info('Module updated. Route assignments will be available once backend endpoint is implemented.');
                } else {
                  this.message.warning('Module updated but failed to save route assignments');
                }
                this.isModuleModalVisible = false;
                this.moduleForm.reset();
                this.savingModule = false;
                
                if (this.appId) {
                  this.loadModules(this.appId);
                }
              }
            });
          } else {
            this.message.success('Module updated successfully');
            this.isModuleModalVisible = false;
            this.moduleForm.reset();
            this.savingModule = false;
            
            // Reload modules
            if (this.appId) {
              this.loadModules(this.appId);
            }
          }
        },
        error: (error) => {
          console.error('Error updating module:', error);
          this.message.error(error.error?.message || 'Failed to update module');
          this.savingModule = false;
        }
      });
    } else {
      // Create new module
      const createData = {
        ...formValue,
        appId: this.appId
      };
      
      this.moduleService.createModule(createData).subscribe({
        next: () => {
          this.message.success('Module created successfully');
          this.isModuleModalVisible = false;
          this.moduleForm.reset();
          this.savingModule = false;
          
          // Reload modules
          if (this.appId) {
            this.loadModules(this.appId);
          }
        },
        error: (error) => {
          console.error('Error creating module:', error);
          this.message.error(error.error?.message || 'Failed to create module');
          this.savingModule = false;
        }
      });
    }
  }

  public readonly parentModuleOptions = computed(() => {
    // Return only root modules as parent options
    return this.modules().filter(m => !m.parentId);
  });

  // Module Management Methods
  public navigateToManageModules(): void {
    if (this.appId) {
      this.router.navigate(['/iam/apps', this.appId, 'modules']);
    }
  }

  // Controller Management Methods
  private loadControllers(appId: string): void {
    this.loadingControllers.set(true);
    
    const params = {
      app_id: appId,
      page: 1,
      pageSize: 100
    };

    this.controllerService.listControllers(params).subscribe({
      next: (response) => {
        this.controllers.set(response.items);
        this.loadingControllers.set(false);
      },
      error: (error) => {
        console.error('Error loading controllers:', error);
        this.loadingControllers.set(false);
      }
    });
  }

  private loadBackendRoutes(appId: string): void {
    this.loadingBackendRoutes.set(true);
    
    const params = {
      app_id: appId,
      page: 1,
      pageSize: 100
    };

    this.controllerService.listRoutes(params).subscribe({
      next: (response) => {
        // Sort routes by controller name first
        const sortedRoutes = [...response.items].sort((a, b) => 
          a.controllerName.localeCompare(b.controllerName)
        );
        
        this.backendRoutes.set(sortedRoutes);
        
        // Create transfer data with custom metadata
        const transferItems: TransferItem[] = sortedRoutes.map(route => ({
          key: route.id,
          title: route.routeName,
          description: route.controllerName,
          direction: 'left',
          httpMethod: route.httpMethod,
          controllerName: route.controllerName
        } as any));
        this.transferData = transferItems;
        
        // Group routes by controller
        const grouped: { [key: string]: BackendRouteItem[] } = {};
        sortedRoutes.forEach(route => {
          if (!grouped[route.controllerName]) {
            grouped[route.controllerName] = [];
          }
          grouped[route.controllerName].push(route);
        });
        
        // Convert to array format for template
        const groupedArray = Object.keys(grouped).map(controllerName => ({
          controllerName,
          routes: grouped[controllerName]
        }));
        
        this.groupedRoutes.set(groupedArray);
        this.loadingBackendRoutes.set(false);
      },
      error: (error) => {
        console.error('Error loading backend routes:', error);
        this.loadingBackendRoutes.set(false);
      }
    });
  }

  public openAddControllerModal(): void {
    this.isEditingController = false;
    this.editingControllerId = null;
    this.controllerModalTitle = 'Add New Controller';
    
    this.controllerForm.reset({
      name: '',
      key: ''
    });
    
    // Enable key field in create mode
    this.controllerForm.get('key')?.enable();
    
    this.isControllerModalVisible = true;
  }

  public onEditController(controller: BackendControllerItem): void {
    this.isEditingController = true;
    this.editingControllerId = controller.id;
    this.controllerModalTitle = 'Edit Controller';
    
    this.controllerForm.patchValue({
      name: controller.name,
      key: controller.key
    });
    
    // Disable key field in edit mode (key is immutable)
    this.controllerForm.get('key')?.disable();
    
    this.isControllerModalVisible = true;
  }

  public onDeleteController(controller: BackendControllerItem): void {
    this.modal.confirm({
      nzTitle: 'Delete Controller',
      nzContent: `Are you sure you want to delete the controller "${controller.name}"? This will also delete all associated routes. This action cannot be undone.`,
      nzOkText: 'Delete',
      nzOkDanger: true,
      nzCancelText: 'Cancel',
      nzOnOk: () => {
        return new Promise((resolve, reject) => {
          this.controllerService.deleteController(controller.id).subscribe({
            next: () => {
              this.message.success('Controller deleted successfully');
              // Reload controllers
              if (this.appId) {
                this.loadControllers(this.appId);
              }
              resolve();
            },
            error: (error) => {
              console.error('Error deleting controller:', error);
              this.message.error(error.error?.message || 'Failed to delete controller');
              reject(error);
            }
          });
        });
      }
    });
  }

  public handleControllerModalCancel(): void {
    this.isControllerModalVisible = false;
    this.controllerForm.reset();
  }

  public handleControllerModalOk(): void {
    if (this.controllerForm.invalid) {
      Object.values(this.controllerForm.controls).forEach(control => {
        if (control.invalid) {
          control.markAsDirty();
          control.updateValueAndValidity({ onlySelf: true });
        }
      });
      return;
    }

    this.savingController = true;

    // Note: Backend API doesn't have update endpoint for controllers
    // Controllers are created through provision and can only be assigned/deleted
    // For now, we'll show a message that editing is not supported
    if (this.isEditingController) {
      this.message.info('Controller editing is not supported. Controllers are managed through the provision process.');
      this.savingController = false;
      this.isControllerModalVisible = false;
      return;
    }

    // For create, we need to show a message that controllers should be created through provision
    this.message.info('Controllers are created through the provision process. Please use the IAM Agent service to register your controllers.');
    this.savingController = false;
    this.isControllerModalVisible = false;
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
    this.permissionTags = this.permissionTags.filter((tag: string) => tag !== removedTag);
    this.moduleForm.patchValue({ permissions: this.permissionTags });
  }

  // Transfer component change handler
  public handleTransferChange(ret: any): void {
    // ret structure: { from: 'left'|'right', to: 'left'|'right', list: TransferItem[] }
    const movedKeys = new Set(ret.list.map((item: any) => item.key));
    this.transferData = this.transferData.map(item => {
      if (movedKeys.has((item as any).key)) {
        return { ...item, direction: ret.to };
      }
      return item;
    });
    
    // Sync selectedRouteMap: add items moved to 'right', remove items moved to 'left'
    ret.list.forEach((item: any) => {
      if (ret.to === 'right') {
        this.selectedRouteMap.set(item.key, {
          key: item.key,
          title: item.title,
          description: item.description,
          direction: 'right' as 'left' | 'right',
          httpMethod: item.httpMethod,
          controllerName: item.controllerName
        });
      } else {
        this.selectedRouteMap.delete(item.key);
      }
    });
    
    // Update form control with all selected route IDs from the map
    const rightPanelKeys = Array.from(this.selectedRouteMap.keys());
    this.moduleForm.patchValue({ backendRouteIds: rightPanelKeys });
  }

  // Transfer select change handler
  public handleTransferSelectChange(ret: any): void {
    // This handler is not needed since nzChange handles everything
    console.log('handleTransferSelectChange called:', ret);
  }

  // Transfer search filter (contains search)
  public filterTransferOption = (inputValue: string, item: any): boolean => {
    const searchText = inputValue.toLowerCase();
    return (
      item.title?.toLowerCase().includes(searchText) ||
      item.description?.toLowerCase().includes(searchText) ||
      item.httpMethod?.toLowerCase().includes(searchText)
    );
  };

  // Helper method for HTTP method colors
  public getHttpMethodColor(method: string): string {
    const colors: { [key: string]: string } = {
      'GET': 'blue',
      'POST': 'green',
      'PUT': 'orange',
      'DELETE': 'red',
      'PATCH': 'purple'
    };
    return colors[method.toUpperCase()] || 'default';
  }

  // TrackBy functions for better performance and tooltip stability
  public trackByModuleId(index: number, module: FrontendModuleItem): string {
    return module.moduleId;
  }

  public trackByControllerId(index: number, controller: BackendControllerItem): string {
    return controller.id;
  }

  // Force hide all tooltips - called on mouse leave
  public forceHideTooltips(): void {
    setTimeout(() => {
      const tooltips = document.querySelectorAll('.ant-tooltip');
      tooltips.forEach(tooltip => {
        const el = tooltip as HTMLElement;
        el.style.display = 'none';
        setTimeout(() => el.remove(), 100);
      });
    }, 50);
  }

  private loadAvailableApps(): void {
    this.appService.listApps({ page: 1, pageSize: 100 }).subscribe({
      next: (response) => {
        // Filter only Backend applications (only backend apps have routes to assign)
        this.availableApps.set(response.items
          .filter(app => app.type === 'Backend')
          .map(app => ({
            id: app.appId,
            name: app.name,
            key: app.key
          })));
      },
      error: (error) => {
        console.error('Error loading apps:', error);
        this.message.error('Failed to load applications');
      }
    });
  }

  public onAppFilterChange(appId: string | null): void {
    this.selectedAppId = appId;
    
    if (!appId) {
      // No app selected → show only already-selected routes (right side) from the map
      this.transferData = Array.from(this.selectedRouteMap.values());
      return;
    }

    // Fetch routes for the selected app, then merge with selectedRouteMap
    this.loadingBackendRoutes.set(true);
    
    this.controllerService.listRoutes({ app_id: appId, page: 1, page_size: 100 }).subscribe({
      next: (response) => {
        const filteredRoutes = [...response.items].sort((a, b) =>
          a.controllerName.localeCompare(b.controllerName)
        );
        const filteredRouteIds = new Set(filteredRoutes.map(r => r.id));
        
        const transferItems: TransferItem[] = [];
        
        // Add routes from the selected app (left or right depending on whether already selected)
        filteredRoutes.forEach(route => {
          const isSelected = this.selectedRouteMap.has(route.id);
          transferItems.push({
            key: route.id,
            title: route.routeName,
            description: route.controllerName,
            direction: (isSelected ? 'right' : 'left') as 'left' | 'right',
            httpMethod: route.httpMethod,
            controllerName: route.controllerName
          } as any);
        });
        
        // Keep already-selected routes from OTHER apps on the right side
        this.selectedRouteMap.forEach((item, routeId) => {
          if (!filteredRouteIds.has(routeId)) {
            transferItems.push({ ...item, direction: 'right' as 'left' | 'right' });
          }
        });
        
        this.transferData = transferItems;
        this.loadingBackendRoutes.set(false);
      },
      error: (error) => {
        console.error('Error loading routes:', error);
        this.message.error('Failed to load routes for selected application');
        this.loadingBackendRoutes.set(false);
      }
    });
  }

}
