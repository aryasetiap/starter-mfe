import { Component, Input, Output, EventEmitter, inject, signal, computed, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { NzModalModule } from 'ng-zorro-antd/modal';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzRadioModule } from 'ng-zorro-antd/radio';
import { UserService } from '../../../core/services/user.service';
import { RoleService } from '../../../core/services/role.service';
import { PortfolioService } from '../../../core/services/portfolio.service';
import { AppService } from '../../../core/services/app.service';
import { Role } from '../../../core/models/role.model';
import { Portfolio } from '../../../core/models/portfolio.model';
import { App } from '../../../core/models/app.model';
import { firstValueFrom } from 'rxjs';

export type BulkOperationType = 'assign-app-access' | 'update-status';

/**
 * Bulk Operations Modal Component
 * 
 * Handles bulk operations on multiple users with app-based access control:
 * - Assign app access (select app → assign roles & portfolios for that app)
 * - Activate/Deactivate multiple users
 */
@Component({
  selector: 'app-bulk-operations-modal',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    NzModalModule,
    NzFormModule,
    NzButtonModule,
    NzRadioModule
  ],
  templateUrl: './bulk-operations-modal.component.html',
  styleUrls: ['./bulk-operations-modal.component.scss']
})
export class BulkOperationsModalComponent implements OnInit, OnChanges {
  private readonly fb = inject(FormBuilder);
  private readonly userService = inject(UserService);
  private readonly roleService = inject(RoleService);
  private readonly portfolioService = inject(PortfolioService);
  private readonly appService = inject(AppService);
  private readonly message = inject(NzMessageService);

  @Input() visible = false;
  @Input() operationType: BulkOperationType = 'assign-app-access';
  @Input() userIds: string[] = [];
  @Output() visibleChange = new EventEmitter<boolean>();
  @Output() operationComplete = new EventEmitter<void>();

  protected readonly submitting = signal(false);
  protected readonly loadingApps = signal(false);
  protected readonly loadingRoles = signal(false);
  protected readonly loadingPortfolios = signal(false);
  protected readonly apps = signal<App[]>([]);
  protected readonly roles = signal<Role[]>([]);
  protected readonly portfolios = signal<Portfolio[]>([]);

  // Computed signals to prevent re-evaluation on every change detection
  protected readonly selectedAppName = computed(() => {
    const appId = this.bulkForm?.get('appId')?.value;
    const app = this.apps().find(a => a.appId === appId);
    return app?.name || '';
  });

  protected readonly hasRolesOrPortfoliosComputed = computed(() => {
    const roleIds = this.bulkForm?.get('roleIds')?.value || [];
    const portfolioIds = this.bulkForm?.get('portfolioIds')?.value || [];
    return roleIds.length > 0 || portfolioIds.length > 0;
  });

  protected bulkForm!: FormGroup;

  ngOnInit(): void {
    this.waitForAuthData().then(() => {
      this.initForm();
      // Don't load form data on init - wait for modal to be opened via ngOnChanges
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    // Reinitialize form when operation type changes
    if (changes['operationType'] && !changes['operationType'].firstChange) {
      if (this.bulkForm) {
        this.initForm();
        this.loadFormData();
      }
    }

    // Load data when modal becomes visible
    if (changes['visible'] && changes['visible'].currentValue === true && !changes['visible'].firstChange) {
      this.loadFormData();
    }
  }

  private waitForAuthData(): Promise<void> {
    return new Promise((resolve) => {
      const checkAuth = () => {
        const authzData = localStorage.getItem('authzData');
        if (authzData) {
          try {
            const parsed = JSON.parse(authzData);
            if (parsed.access_token || parsed.accessToken) {
              resolve();
              return;
            }
          } catch (e) {
            // Invalid JSON, continue checking
          }
        }
        setTimeout(checkAuth, 100);
      };
      checkAuth();
    });
  }

  private initForm(): void {
    this.bulkForm = this.fb.group({
      appId: ['', Validators.required],
      roleIds: [[]],
      portfolioIds: [[]],
      isActive: [true, Validators.required]
    });

    // Update validators based on operation type
    this.updateFormValidators();
  }

  private updateFormValidators(): void {
    // Reset all validators
    this.bulkForm.get('appId')?.clearValidators();

    // Set validators based on operation type
    if (this.operationType === 'assign-app-access') {
      this.bulkForm.get('appId')?.setValidators(Validators.required);
    }

    // Update validity
    this.bulkForm.get('appId')?.updateValueAndValidity();
  }

  private loadFormData(): void {
    if (this.operationType === 'assign-app-access') {
      this.loadApps();
    }
  }

  private loadApps(): void {
    this.loadingApps.set(true);
    this.appService.listApps({ page: 1, pageSize: 100 }).subscribe({
      next: (response) => {
        this.apps.set(response.items);
        this.loadingApps.set(false);
      },
      error: () => {
        this.message.error('Failed to load applications');
        this.loadingApps.set(false);
      }
    });
  }

  onAppSelected(): void {
    const appId = this.bulkForm.get('appId')?.value;
    if (appId) {
      // Reset roles and portfolios when app changes
      this.bulkForm.patchValue({
        roleIds: [],
        portfolioIds: []
      });
      this.loadRolesAndPortfolios();
    }
  }

  // Checkbox helpers for roles
  isRoleSelected(roleId: string): boolean {
    const roleIds = this.bulkForm.get('roleIds')?.value || [];
    return roleIds.includes(roleId);
  }

  onRoleToggle(roleId: string, checked: boolean): void {
    const roleIds = this.bulkForm.get('roleIds')?.value || [];
    if (checked) {
      this.bulkForm.patchValue({ roleIds: [...roleIds, roleId] });
    } else {
      this.bulkForm.patchValue({ roleIds: roleIds.filter((id: string) => id !== roleId) });
    }
  }

  // Checkbox helpers for portfolios
  isPortfolioSelected(portfolioId: string): boolean {
    const portfolioIds = this.bulkForm.get('portfolioIds')?.value || [];
    return portfolioIds.includes(portfolioId);
  }

  onPortfolioToggle(portfolioId: string, checked: boolean): void {
    const portfolioIds = this.bulkForm.get('portfolioIds')?.value || [];
    if (checked) {
      this.bulkForm.patchValue({ portfolioIds: [...portfolioIds, portfolioId] });
    } else {
      this.bulkForm.patchValue({ portfolioIds: portfolioIds.filter((id: string) => id !== portfolioId) });
    }
  }

  private loadRolesAndPortfolios(): void {
    // Load roles
    this.loadingRoles.set(true);
    this.roleService.listRoles({ page: 1, pageSize: 100 }).subscribe({
      next: (response) => {
        this.roles.set(response.items);
        this.loadingRoles.set(false);
      },
      error: () => {
        this.message.error('Failed to load roles');
        this.loadingRoles.set(false);
      }
    });

    // Load portfolios
    this.loadingPortfolios.set(true);
    this.portfolioService.listPortfolios({ page: 1, pageSize: 100 }).subscribe({
      next: (response) => {
        this.portfolios.set(response.items);
        this.loadingPortfolios.set(false);
      },
      error: () => {
        this.message.error('Failed to load portfolios');
        this.loadingPortfolios.set(false);
      }
    });
  }

  getModalTitle(): string {
    switch (this.operationType) {
      case 'assign-app-access':
        return 'Assign Application Access';
      case 'update-status':
        return 'Update User Status';
      default:
        return 'Bulk Operation';
    }
  }

  private getSelectedAppName(): string {
    const appId = this.bulkForm.get('appId')?.value;
    const app = this.apps().find(a => a.appId === appId);
    return app?.name || '';
  }

  private hasRolesOrPortfolios(): boolean {
    const roleIds = this.bulkForm.get('roleIds')?.value || [];
    const portfolioIds = this.bulkForm.get('portfolioIds')?.value || [];
    return roleIds.length > 0 || portfolioIds.length > 0;
  }

  isFormValid(): boolean {
    if (this.operationType === 'assign-app-access') {
      const appId = this.bulkForm.get('appId')?.value;
      return appId && this.hasRolesOrPortfolios();
    }
    return this.bulkForm.valid;
  }

  onSubmit(): void {
    if (!this.isFormValid()) {
      this.message.warning('Please complete all required fields');
      return;
    }

    this.submitting.set(true);

    if (this.operationType === 'assign-app-access') {
      this.assignAppAccess();
    } else if (this.operationType === 'update-status') {
      this.updateStatus();
    }
  }

  private async assignAppAccess(): Promise<void> {
    const appId = this.bulkForm.get('appId')?.value;
    const roleIds = this.bulkForm.get('roleIds')?.value || [];
    const portfolioIds = this.bulkForm.get('portfolioIds')?.value || [];
    
    let successCount = 0;
    let failCount = 0;

    try {
      for (const userId of this.userIds) {
        try {
          // Assign roles if selected
          if (roleIds.length > 0) {
            await firstValueFrom(this.userService.assignAppRoles({ userId, appId, roleIds }));
          }

          // Assign portfolios if selected
          if (portfolioIds.length > 0) {
            await firstValueFrom(this.userService.assignAppPortfolios({ userId, appId, portfolioIds }));
          }

          successCount++;
        } catch (error) {
          console.error(`Failed to assign app access to user ${userId}:`, error);
          failCount++;
        }
      }

      this.handleBulkComplete(successCount, failCount, 'application access assigned');
    } catch (error) {
      this.message.error('Failed to complete bulk operation');
      this.submitting.set(false);
    }
  }

  private updateStatus(): void {
    const isActive = this.bulkForm.get('isActive')?.value;
    
    // Note: This assumes you have a bulk update status API
    // If not, you'll need to update each user individually like in assignAppAccess
    this.userService.bulkUpdateStatus({ userIds: this.userIds, isActive }).subscribe({
      next: () => {
        const action = isActive ? 'activated' : 'deactivated';
        this.message.success(`${this.userIds.length} user(s) ${action}`);
        this.submitting.set(false);
        this.operationComplete.emit();
        this.closeModal();
      },
      error: (error) => {
        this.message.error(error.error?.title || 'Failed to update status');
        this.submitting.set(false);
      }
    });
  }

  private handleBulkComplete(successCount: number, failCount: number, action: string): void {
    if (failCount === 0) {
      this.message.success(`Successfully ${action} to ${successCount} user(s)`);
    } else if (successCount === 0) {
      this.message.error(`Failed to ${action}`);
    } else {
      this.message.warning(`${action} to ${successCount} user(s), ${failCount} failed`);
    }
    
    this.submitting.set(false);
    this.operationComplete.emit();
    this.closeModal();
  }

  onCancel(): void {
    this.closeModal();
  }

  private closeModal(): void {
    this.visible = false;
    this.visibleChange.emit(false);
    this.bulkForm.reset({
      appId: '',
      roleIds: [],
      portfolioIds: [],
      isActive: true
    });
  }
}
