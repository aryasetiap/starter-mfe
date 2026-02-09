import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormsModule, AbstractControl, ValidationErrors, AsyncValidatorFn } from '@angular/forms';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { Observable, of, timer } from 'rxjs';
import { map, catchError, switchMap } from 'rxjs/operators';

import { NzFormModule } from 'ng-zorro-antd/form';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzSpinModule } from 'ng-zorro-antd/spin';
import { NzSwitchModule } from 'ng-zorro-antd/switch';
import { NzCheckboxModule } from 'ng-zorro-antd/checkbox';
import { NzRadioModule } from 'ng-zorro-antd/radio';
import { NzTableModule } from 'ng-zorro-antd/table';
import { NzModalModule, NzModalService } from 'ng-zorro-antd/modal';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { NzDividerModule } from 'ng-zorro-antd/divider';
import { NzPopconfirmModule } from 'ng-zorro-antd/popconfirm';

import { RoleService } from '../../../core/services/role.service';
import type { CreateRoleRequest, UpdateRoleRequest, RoleAppUserGroup } from '../../../core/models/role.model';

@Component({
  selector: 'app-role-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    RouterLink,
    NzFormModule,
    NzInputModule,
    NzButtonModule,
    NzSelectModule,
    NzCardModule,
    NzIconModule,
    NzSpinModule,
    NzSwitchModule,
    NzCheckboxModule,
    NzRadioModule,
    NzTableModule,
    NzModalModule,
    NzTagModule,
    NzDividerModule,
    NzPopconfirmModule
  ],
  templateUrl: './role-form.component.html',
  styleUrls: ['./role-form.component.scss']
})
export class RoleFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly roleService = inject(RoleService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly message = inject(NzMessageService);
  private readonly modal = inject(NzModalService);

  public readonly loading = signal(false);
  public readonly submitting = signal(false);
  public readonly isEditMode = signal(false);
  public roleId: string | null = null;

  // Policy/Permission signals
  public readonly assignedPolicies = signal<any[]>([]);
  public readonly loadingPolicies = signal(false);
  public readonly availablePolicies = signal<any[]>([]);
  
  // User assignment signals (app-specific)
  public readonly assignedAppUsers = signal<RoleAppUserGroup[]>([]);
  public readonly loadingUsers = signal(false);
  
  // Expand state for tables
  public expandedPolicyIds = new Set<string>();
  public expandedAppIds = new Set<string>();
  public expandedUserIds = new Set<string>();

  public roleForm: FormGroup = this.fb.group({
    key: [
      '', 
      [
        Validators.required,
        Validators.minLength(3),
        Validators.maxLength(100),
        Validators.pattern(/^[a-z0-9_:-]+$/),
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
    description: ['', [Validators.maxLength(1000)]],
    status: [0, [Validators.required]]
  });

  ngOnInit(): void {
    this.waitForAuthData().then(() => {
      this.roleId = this.route.snapshot.paramMap.get('id');
      this.isEditMode.set(this.roleId !== null);

      if (this.isEditMode() && this.roleId) {
        this.loadRole(this.roleId);
        // Key is immutable in edit mode
        this.roleForm.get('key')?.disable();
      }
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

  private loadRole(id: string): void {
    this.loading.set(true);

    this.roleService.getRole(id).subscribe({
      next: (role) => {
        this.roleForm.patchValue({
          key: role.key,
          name: role.name,
          description: role.description,
          status: role.status
        });
        this.loading.set(false);
        
        // Load policies and users for edit mode
        this.loadAssignedPolicies();
        this.loadAssignedUsers();
      },
      error: (error) => {
        console.error('Error loading role:', error);
        this.message.error('Failed to load role');
        this.loading.set(false);
        this.router.navigate(['/iam/roles']);
      }
    });
  }

  public onSubmit(): void {
    if (this.roleForm.invalid) {
      Object.values(this.roleForm.controls).forEach(control => {
        control.markAsDirty();
        control.updateValueAndValidity();
      });
      return;
    }

    this.submitting.set(true);

    if (this.isEditMode() && this.roleId) {
      this.updateRole(this.roleId);
    } else {
      this.createRole();
    }
  }

  // Handle status toggle switch
  public onStatusToggle(checked: boolean): void {
    const statusValue = checked ? 0 : 1; // checked = Active (0), unchecked = Inactive (1)
    this.roleForm.patchValue({ status: statusValue });
  }

  private createRole(): void {
    const formValue = this.roleForm.getRawValue();
    const request: CreateRoleRequest = {
      key: formValue.key,
      name: formValue.name,
      description: formValue.description || undefined,
      status: formValue.status
    };

    this.roleService.createRole(request).subscribe({
      next: (role) => {
        this.message.success('Role created successfully');
        this.router.navigate(['/iam/roles', role.id]);
      },
      error: (error) => {
        console.error('Error creating role:', error);
        this.message.error(error?.error?.title || 'Failed to create role');
        this.submitting.set(false);
      }
    });
  }

  private updateRole(id: string): void {
    const formValue = this.roleForm.getRawValue();
    const request: UpdateRoleRequest = {
      key: formValue.key,
      name: formValue.name,
      description: formValue.description || undefined,
      status: formValue.status
    };

    this.roleService.updateRole(id, request).subscribe({
      next: (role) => {
        this.message.success('Role updated successfully');
        this.router.navigate(['/iam/roles', role.id]);
      },
      error: (error) => {
        console.error('Error updating role:', error);
        this.message.error(error?.error?.title || 'Failed to update role');
        this.submitting.set(false);
      }
    });
  }

  public onCancel(): void {
    if (this.isEditMode() && this.roleId) {
      this.router.navigate(['/iam/roles', this.roleId]);
    } else {
      this.router.navigate(['/iam/roles']);
    }
  }

  /**
   * Delete role with confirmation
   */
  public deleteRole(): void {
    if (!this.roleId) return;

    this.modal.confirm({
      nzTitle: 'Delete Role',
      nzContent: 'Are you sure you want to delete this role? This action cannot be undone.',
      nzOkText: 'Delete',
      nzOkDanger: true,
      nzOnOk: () => {
        return new Promise<void>((resolve, reject) => {
          this.roleService.deleteRole(this.roleId!).subscribe({
            next: () => {
              this.message.success('Role deleted successfully');
              this.router.navigate(['/iam/roles']);
              resolve();
            },
            error: (error) => {
              console.error('Error deleting role:', error);
              this.message.error(error?.error?.title || 'Failed to delete role');
              reject();
            }
          });
        });
      }
    });
  }

  /**
   * Custom validator: No whitespace only
   */
  private noWhitespaceValidator(control: AbstractControl): ValidationErrors | null {
    const isWhitespace = (control.value || '').trim().length === 0;
    return isWhitespace && control.value?.length > 0 ? { whitespace: true } : null;
  }

  /**
   * Async validator: Check if key already exists
   */
  private keyExistsValidator(): AsyncValidatorFn {
    return (control: AbstractControl): Observable<ValidationErrors | null> => {
      if (!control.value) {
        return of(null);
      }

      return timer(500).pipe(
        switchMap(() => 
          this.roleService.checkKeyExists(control.value, this.roleId || undefined)
        ),
        map(exists => (exists ? { keyExists: true } : null)),
        catchError(() => of(null))
      );
    };
  }

  /**
   * Get error message for form control
   */
  public getErrorMessage(controlName: string): string {
    const control = this.roleForm.get(controlName);
    if (!control || !control.errors || !control.dirty) {
      return '';
    }

    const errors = control.errors;
    if (errors['required']) return 'This field is required';
    if (errors['minlength']) return `Minimum length is ${errors['minlength'].requiredLength}`;
    if (errors['maxlength']) return `Maximum length is ${errors['maxlength'].requiredLength}`;
    if (errors['pattern']) return 'Only lowercase letters, numbers, underscore, hyphen, and colon allowed';
    if (errors['whitespace']) return 'Cannot be whitespace only';
    if (errors['keyExists']) return 'This key is already in use';

    return '';
  }

  /**
   * Check if control has error
   */
  public hasError(controlName: string): boolean {
    const control = this.roleForm.get(controlName);
    return !!(control && control.invalid && (control.dirty || control.touched));
  }

  // ============================================
  // Policy/Permission Management
  // ============================================

  /**
   * Load policies assigned to this role
   */
  private loadAssignedPolicies(): void {
    if (!this.roleId) return;

    this.loadingPolicies.set(true);
    this.roleService.getRolePolicies(this.roleId).subscribe({
      next: (policies) => {
        this.assignedPolicies.set(policies);
        this.loadingPolicies.set(false);
      },
      error: (error) => {
        console.error('Error loading policies:', error);
        this.message.error('Failed to load policies');
        this.loadingPolicies.set(false);
      }
    });
  }

  /**
   * Open modal to add policies
   */
  public openAddPoliciesModal(): void {
    if (!this.roleId) {
      this.message.warning('Please save the role first before adding policies');
      return;
    }

    // Load available policies
    this.roleService.getAvailablePolicies(this.roleId).subscribe({
      next: (policies) => {
        this.availablePolicies.set(policies);
        
        // Show modal with policy selection
        this.modal.create({
          nzTitle: 'Assign Policies to Role',
          nzContent: `
            <nz-select 
              id="policySelect"
              nzMode="multiple"
              nzPlaceHolder="Select policies"
              nzShowSearch
              style="width: 100%;">
            </nz-select>
          `,
          nzOnOk: () => {
            // This will be handled by the modal's OK button
            return true;
          }
        });
      },
      error: (error) => {
        console.error('Error loading available policies:', error);
        this.message.error('Failed to load available policies');
      }
    });
  }

  /**
   * Assign selected policies to role
   */
  public assignPolicies(policyIds: string[]): void {
    if (!this.roleId || policyIds.length === 0) return;

    this.roleService.assignPoliciesToRole(this.roleId, policyIds).subscribe({
      next: () => {
        this.message.success('Policies assigned successfully');
        this.loadAssignedPolicies();
      },
      error: (error) => {
        console.error('Error assigning policies:', error);
        this.message.error('Failed to assign policies');
      }
    });
  }

  /**
   * Remove policy from role
   */
  public removePolicyFromRole(policyId: string): void {
    if (!this.roleId) return;

    this.roleService.deletePolicyFromRole(this.roleId, policyId).subscribe({
      next: () => {
        this.message.success('Policy removed successfully');
        this.loadAssignedPolicies();
      },
      error: (error) => {
        console.error('Error removing policy:', error);
        this.message.error('Failed to remove policy');
      }
    });
  }

  /**
   * Toggle policy expand
   */
  public togglePolicyExpand(policyId: string): void {
    if (this.expandedPolicyIds.has(policyId)) {
      this.expandedPolicyIds.delete(policyId);
    } else {
      this.expandedPolicyIds.add(policyId);
    }
  }

  // ============================================
  // User Assignment Management
  // ============================================

  /**
   * Load users assigned to this role via app-specific assignments
   */
  private loadAssignedUsers(): void {
    if (!this.roleId) return;

    this.loadingUsers.set(true);
    this.roleService.getRoleAppUsers(this.roleId).subscribe({
      next: (appUsers) => {
        this.assignedAppUsers.set(appUsers);
        this.loadingUsers.set(false);
      },
      error: (error) => {
        console.error('Error loading app users:', error);
        this.message.error('Failed to load assigned users');
        this.loadingUsers.set(false);
      }
    });
  }

  /**
   * Remove a user's app-specific role assignment
   */
  public removeAppUserRole(userId: string, appId: string): void {
    if (!this.roleId) return;

    this.roleService.removeAppUserRole(this.roleId, userId, appId).subscribe({
      next: () => {
        this.message.success('User assignment removed successfully');
        this.loadAssignedUsers();
      },
      error: (error) => {
        console.error('Error removing app user role:', error);
        this.message.error('Failed to remove user assignment');
      }
    });
  }

  /**
   * Toggle app group expand
   */
  public toggleAppExpand(appId: string): void {
    if (this.expandedAppIds.has(appId)) {
      this.expandedAppIds.delete(appId);
    } else {
      this.expandedAppIds.add(appId);
    }
  }

  /**
   * Get total user count across all app groups
   */
  public getTotalAppUserCount(): number {
    return this.assignedAppUsers().reduce((sum, group) => sum + group.users.length, 0);
  }

  /**
   * Toggle user expand
   */
  public toggleUserExpand(userId: string): void {
    if (this.expandedUserIds.has(userId)) {
      this.expandedUserIds.delete(userId);
    } else {
      this.expandedUserIds.add(userId);
    }
  }
}
