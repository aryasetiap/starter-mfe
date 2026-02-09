import { Component, OnInit, signal, inject, ViewEncapsulation } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { distinctUntilChanged, debounceTime } from 'rxjs/operators';
import { firstValueFrom } from 'rxjs';

import { NzFormModule } from 'ng-zorro-antd/form';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzSpinModule } from 'ng-zorro-antd/spin';
import { NzRadioModule } from 'ng-zorro-antd/radio';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { NzTransferModule } from 'ng-zorro-antd/transfer';
import type { TransferItem } from 'ng-zorro-antd/transfer';

import { PolicyService } from '../../../core/services/policy.service';
import { ModuleService } from '../../../core/services/module.service';
import { AppService } from '../../../core/services/app.service';
import { ControllerService } from '../../../core/services/controller.service';
import type { CreatePolicyRequest, UpdatePolicyRequest, PolicyTarget } from '../../../core/models/policy.model';

@Component({
  selector: 'app-policy-form',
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
    NzRadioModule,
    NzTagModule,
    NzTransferModule
  ],
  templateUrl: './policy-form.component.html',
  styleUrls: ['./policy-form.component.scss'],
  encapsulation: ViewEncapsulation.None
})
export class PolicyFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly policyService = inject(PolicyService);
  private readonly moduleService = inject(ModuleService);
  private readonly appService = inject(AppService);
  private readonly controllerService = inject(ControllerService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly message = inject(NzMessageService);

  public readonly loading = signal(false);
  public readonly submitting = signal(false);
  public readonly isEditMode = signal(false);
  public readonly availableApps = signal<any[]>([]);
  public readonly filteredApps = signal<any[]>([]);
  public readonly availableModules = signal<any[]>([]);
  /** True when target is Frontend (0), false for Backend/Sieve */
  public readonly isFrontendTarget = signal(true);
  // Plain arrays for nz-transfer (signals cause infinite change detection with nz-transfer)
  public transferList: TransferItem[] = [];
  public policyId: string | null = null;

  public policyForm: FormGroup = this.fb.group({
    name: ['', [Validators.required, Validators.maxLength(255)]],
    target: [0, [Validators.required]],
    policyType: ['pattern', [Validators.required]],
    matchingExpression: [''],
    selectedAppId: [''],
    frontendModuleIds: [[]],
    redactedFields: [[]]
  });

  public redactedFieldInput = '';

  /**
   * Custom filter for backend routes transfer - searches in route name, controller, and HTTP method
   */
  public filterRouteOption = (inputValue: string, item: TransferItem): boolean => {
    const searchTerm = inputValue.toLowerCase();
    const title = (item['title'] || '').toLowerCase();
    const description = (item['description'] || '').toLowerCase();
    const httpMethod = ((item as any)['httpMethod'] || '').toLowerCase();
    
    return title.includes(searchTerm) || 
           description.includes(searchTerm) || 
           httpMethod.includes(searchTerm);
  };

  ngOnInit(): void {
    this.waitForAuthData().then(async () => {
      this.policyId = this.route.snapshot.paramMap.get('id');
      this.isEditMode.set(this.policyId !== null);

      // Load apps first (needed for edit mode to find app)
      await this.loadApps();

      if (this.isEditMode() && this.policyId) {
        this.loadPolicy(this.policyId);
      }

      // Watch target changes to filter apps
      this.policyForm.get('target')?.valueChanges
        .pipe(distinctUntilChanged(), debounceTime(100))
        .subscribe(target => {
          this.isFrontendTarget.set(target === 1); // Frontend = 1
          this.filterAppsByTarget(target);
          // Reset app selection and transfer data when target changes
          this.policyForm.patchValue({ selectedAppId: '', frontendModuleIds: [] }, { emitEvent: false });
          this.availableModules.set([]);
          this.transferList = [];
        });

      // Watch policy type changes
      this.policyForm.get('policyType')?.valueChanges
        .pipe(distinctUntilChanged(), debounceTime(100))
        .subscribe(type => {
          this.updateValidators(type);
        });

      // Watch app selection changes
      this.policyForm.get('selectedAppId')?.valueChanges
        .pipe(distinctUntilChanged(), debounceTime(100))
        .subscribe(appId => {
          if (appId) {
            if (this.isFrontendTarget()) {
              this.loadModules(appId);
            } else {
              this.loadBackendRoutes(appId);
            }
          } else {
            this.availableModules.set([]);
            this.transferList = [];
          }
        });
    });
  }

  private async waitForAuthData(): Promise<void> {
    return new Promise((resolve) => {
      const checkAuthData = () => {
        const authzData = localStorage.getItem('authzData');
        if (authzData) {
          try {
            const parsed = JSON.parse(authzData);
            if (parsed.accessToken) {
              resolve();
              return;
            }
          } catch (e) {
            // Continue checking
          }
        }
        setTimeout(checkAuthData, 100);
      };
      checkAuthData();
    });
  }

  // Handle native select change (converts string to number)
  onTargetChange(value: string): void {
    const numValue = value === '' ? null : +value;
    this.policyForm.patchValue({ target: numValue }, { emitEvent: true });
  }

  private updateValidators(policyType: string): void {
    const matchingExpression = this.policyForm.get('matchingExpression');
    const frontendModuleIds = this.policyForm.get('frontendModuleIds');

    if (policyType === 'pattern') {
      matchingExpression?.setValidators([Validators.required]);
      frontendModuleIds?.clearValidators();
      // Don't clear the value - preserve it in case user switches back
    } else {
      matchingExpression?.clearValidators();
      // Don't clear the value - preserve it in case user switches back
      frontendModuleIds?.setValidators([Validators.required]);
    }

    matchingExpression?.updateValueAndValidity();
    frontendModuleIds?.updateValueAndValidity();
  }

  private async loadApps(): Promise<void> {
    return firstValueFrom(this.appService.listApps({ page: 1, pageSize: 100 }))
      .then(response => {
        this.availableApps.set(response.items);
        // Apply initial filter based on current target value
        const currentTarget = this.policyForm.get('target')?.value;
        this.filterAppsByTarget(currentTarget);
      })
      .catch(error => {
        console.error('Error loading apps:', error);
        this.message.error('Failed to load applications');
      });
  }

  /**
   * Filter applications by target type:
   * - Backend (0): Show only Backend apps
   * - Frontend (1): Show only Frontend apps
   * - Sieve (2): Show all apps (sieve applies to both)
   */
  private filterAppsByTarget(target: number): void {
    const allApps = this.availableApps();
    const targetTypeMap: { [key: number]: string } = {
      0: 'Backend',
      1: 'Frontend'
    };

    if (target === 2) {
      // Sieve: show all apps
      this.filteredApps.set(allApps);
    } else {
      const appType = targetTypeMap[target];
      this.filteredApps.set(allApps.filter(app => app.type === appType));
    }
  }

  private loadModules(appId: string): void {
    if (!appId) {
      this.availableModules.set([]);
      this.initializeTransferData();
      return;
    }

    // API limits page_size to 100
    this.moduleService.listModules({ 
      app_id: appId, 
      page: 1, 
      page_size: 100 
    }).subscribe({
      next: (response) => {
        this.availableModules.set(response.items);
        
        // Warn if there might be more modules
        if (response.items.length === 100) {
          console.warn('Loaded 100 modules - there might be more. Consider implementing pagination.');
        }
        
        this.initializeTransferData();
      },
      error: (error) => {
        console.error('Error loading modules:', error);
        this.message.error('Failed to load modules');
      }
    });
  }

  /**
   * Load backend routes for a given app (used when target is Backend or Sieve)
   */
  private loadBackendRoutes(appId: string): void {
    if (!appId) {
      this.transferList = [];
      return;
    }

    this.controllerService.listRoutes({
      app_id: appId,
      page: 1,
      page_size: 100
    }).subscribe({
      next: (response) => {
        const selectedIds = this.policyForm.get('frontendModuleIds')?.value || [];

        // Sort by controller name first, then by HTTP method
        const sortedItems = [...response.items].sort((a, b) => {
          const controllerCompare = a.controllerName.localeCompare(b.controllerName);
          if (controllerCompare !== 0) return controllerCompare;
          
          // Sort methods in order: GET, POST, PUT, PATCH, DELETE
          const methodOrder: { [key: string]: number } = { 
            'GET': 1, 'POST': 2, 'PUT': 3, 'PATCH': 4, 'DELETE': 5 
          };
          return (methodOrder[a.httpMethod] || 99) - (methodOrder[b.httpMethod] || 99);
        });

        this.transferList = sortedItems.map(route => ({
          key: route.id,
          title: route.routeName,
          description: route.controllerName,
          direction: selectedIds.includes(route.id) ? 'right' : 'left',
          httpMethod: route.httpMethod
        } as TransferItem & { httpMethod: string }));
      },
      error: (error) => {
        console.error('Error loading backend routes:', error);
        this.message.error('Failed to load backend routes');
      }
    });
  }

  private initializeTransferData(): void {
    const modules = this.availableModules();
    const selectedIds = this.policyForm.get('frontendModuleIds')?.value || [];

    this.transferList = modules.map(module => ({
      key: module.moduleId,
      title: module.name,
      description: module.path || '',
      direction: selectedIds.includes(module.moduleId) ? 'right' : 'left'
    }));
  }

  private loadPolicy(policyId: string): void {
    this.loading.set(true);

    this.policyService.getPolicy(policyId).subscribe({
      next: async (policy) => {
        console.log('[Policy Edit] Loaded policy:', policy);
        
        const policyType = policy.policyType === 'Pattern' ? 'pattern' : 'preset';
        
        // Map target from enum value (number) or string to number
        let targetValue = policy.target;
        if (typeof policy.target === 'string') {
          // If API returns string, map to number
          const targetMap: { [key: string]: number } = {
            'Backend': 0,
            'Frontend': 1,
            'Sieve': 2
          };
          targetValue = targetMap[policy.target] ?? 0;
        }
        
        console.log('[Policy Edit] Target mapped:', policy.target, '->', targetValue);
        
        const moduleIds = policy.frontendModules.map(m => m.id);
        
        console.log('[Policy Edit] Module IDs:', moduleIds);
        
        // Patch form without emitting events to prevent valueChanges from resetting data
        this.policyForm.patchValue({
          name: policy.name,
          target: targetValue,
          policyType: policyType,
          matchingExpression: policy.matchingExpression || '',
          frontendModuleIds: moduleIds,
          redactedFields: policy.redactedFields
        }, { emitEvent: false });

        this.updateValidators(policyType);
        
        // Update filtered apps based on the loaded target value
        // This is crucial for finding the correct app in the next step
        this.filterAppsByTarget(targetValue);
        this.isFrontendTarget.set(targetValue === 1);

        // For preset-based policies with modules/routes, find and set the app
        if (policyType === 'preset' && moduleIds.length > 0) {
          // Check if target is Frontend (1) or Backend (0)
          if (targetValue === 1) {
            await this.findAndSetAppForModules(moduleIds);
          } else {
            await this.findAndSetAppForBackendRoutes(moduleIds);
          }
        } else {
          this.initializeTransferData();
        }
        
        this.loading.set(false);
      },
      error: (error) => {
        console.error('Error loading policy:', error);
        this.message.error('Failed to load policy');
        this.loading.set(false);
      }
    });
  }

  /**
   * Find which app contains the given module IDs and set it as selectedAppId
   * This is needed because API doesn't return applicationId with modules
   */
  private async findAndSetAppForModules(moduleIds: string[]): Promise<void> {
    const apps = this.filteredApps();
    
    console.log('[Policy Edit] Looking for app containing modules:', moduleIds);
    console.log('[Policy Edit] Searching in', apps.length, 'filtered apps');
    
    for (const app of apps) {
      try {
        console.log('[Policy Edit] Checking app:', app.name, app.appId);
        
        // Try to load modules for this app
        const response = await firstValueFrom(this.moduleService.listModules({ 
          app_id: app.appId, 
          page: 1, 
          page_size: 100 
        }));

        if (!response) continue;

        // Check if any of the policy's modules exist in this app
        const appModuleIds = response.items.map(m => m.moduleId);
        const hasMatch = moduleIds.some(id => appModuleIds.includes(id));

        console.log('[Policy Edit] App has', appModuleIds.length, 'modules, match:', hasMatch);

        if (hasMatch) {
          // Found the app! Set it and load modules
          console.log('[Policy Edit] ✓ Found app:', app.name);
          this.policyForm.patchValue({ selectedAppId: app.appId }, { emitEvent: false });
          this.availableModules.set(response.items);
          this.initializeTransferData();
          return;
        }
      } catch (error) {
        console.error(`Error loading modules for app ${app.appId}:`, error);
      }
    }

    // If we get here, couldn't find the app (modules might be deleted)
    console.warn('[Policy Edit] ✗ Could not find app containing the policy modules');
    this.initializeTransferData();
  }

  /**
   * Find which app contains the given backend route IDs and set it as selectedAppId
   * Similar to findAndSetAppForModules but for Backend target
   */
  private async findAndSetAppForBackendRoutes(routeIds: string[]): Promise<void> {
    const apps = this.filteredApps();
    
    for (const app of apps) {
      try {
        // Try to load backend routes for this app
        const response = await firstValueFrom(this.controllerService.listRoutes({
          app_id: app.appId,
          page: 1,
          page_size: 100
        }));

        if (!response) continue;

        // Check if any of the policy's routes exist in this app
        const appRouteIds = response.items.map(r => r.id);
        const hasMatch = routeIds.some(id => appRouteIds.includes(id));

        if (hasMatch) {
          // Found the app! Set it and populate transfer list
          this.policyForm.patchValue({ selectedAppId: app.appId }, { emitEvent: false });
          
          // Sort and create transfer list (same logic as loadBackendRoutes)
          const sortedItems = [...response.items].sort((a, b) => {
            const controllerCompare = a.controllerName.localeCompare(b.controllerName);
            if (controllerCompare !== 0) return controllerCompare;
            
            const methodOrder: { [key: string]: number } = { 
              'GET': 1, 'POST': 2, 'PUT': 3, 'PATCH': 4, 'DELETE': 5 
            };
            return (methodOrder[a.httpMethod] || 99) - (methodOrder[b.httpMethod] || 99);
          });

          this.transferList = sortedItems.map(route => ({
            key: route.id,
            title: route.routeName,
            description: route.controllerName,
            direction: routeIds.includes(route.id) ? 'right' : 'left',
            httpMethod: route.httpMethod
          } as TransferItem & { httpMethod: string }));
          
          return;
        }
      } catch (error) {
        console.error(`Error loading backend routes for app ${app.appId}:`, error);
      }
    }

    // If we get here, couldn't find the app (routes might be deleted)
    console.warn('Could not find app containing the policy backend routes');
    this.transferList = [];
  }

  public addRedactedField(): void {
    if (!this.redactedFieldInput.trim()) return;

    const currentFields = this.policyForm.get('redactedFields')?.value || [];
    if (!currentFields.includes(this.redactedFieldInput.trim())) {
      this.policyForm.patchValue({
        redactedFields: [...currentFields, this.redactedFieldInput.trim()]
      });
    }
    this.redactedFieldInput = '';
  }

  public removeRedactedField(field: string): void {
    const currentFields = this.policyForm.get('redactedFields')?.value || [];
    this.policyForm.patchValue({
      redactedFields: currentFields.filter((f: string) => f !== field)
    });
  }

  public onSubmit(): void {
    if (this.policyForm.invalid) {
      Object.values(this.policyForm.controls).forEach(control => {
        control.markAsDirty();
        control.updateValueAndValidity();
      });
      return;
    }

    this.submitting.set(true);
    const formValue = this.policyForm.getRawValue();

    const request: CreatePolicyRequest | UpdatePolicyRequest = {
      name: formValue.name,
      target: formValue.target,
      redactedFields: formValue.redactedFields,
      matchingExpression: formValue.policyType === 'pattern' ? formValue.matchingExpression : undefined,
      frontendModuleIds: formValue.policyType === 'preset' ? formValue.frontendModuleIds : []
    };


    const operation = this.isEditMode() && this.policyId
      ? this.policyService.updatePolicy(this.policyId, request)
      : this.policyService.createPolicy(request);

    operation.subscribe({
      next: () => {
        this.message.success(`Policy ${this.isEditMode() ? 'updated' : 'created'} successfully`);
        this.router.navigate(['/iam/policies']);
      },
      error: (error) => {
        console.error('Error saving policy:', error);
        this.message.error(`Failed to ${this.isEditMode() ? 'update' : 'create'} policy`);
        this.submitting.set(false);
      }
    });
  }

  public onCancel(): void {
    this.router.navigate(['/iam/policies']);
  }

  public handleModuleTransferChange(ret: any): void {
    // Update form with selected module IDs from right panel
    const selectedIds = this.transferList
      .filter(item => item.direction === 'right')
      .map(item => item['key'] as string);

    this.policyForm.patchValue({ frontendModuleIds: selectedIds }, { emitEvent: false });
  }
}
