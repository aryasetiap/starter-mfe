import { Component, OnInit, signal, inject, DestroyRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { trigger, transition, style, animate } from '@angular/animations';
import { firstValueFrom, debounceTime, distinctUntilChanged, switchMap, of } from 'rxjs';
import { HttpClient } from '@angular/common/http';

import { NzFormModule } from 'ng-zorro-antd/form';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzSwitchModule } from 'ng-zorro-antd/switch';
import { NzSpinModule } from 'ng-zorro-antd/spin';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzModalModule, NzModalService } from 'ng-zorro-antd/modal';
import { NzDividerModule } from 'ng-zorro-antd/divider';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzAlertModule } from 'ng-zorro-antd/alert';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { NzTableModule } from 'ng-zorro-antd/table';
import { NzAutocompleteModule } from 'ng-zorro-antd/auto-complete';
import { NzPopconfirmModule } from 'ng-zorro-antd/popconfirm';
import { NzTooltipModule } from 'ng-zorro-antd/tooltip';
import { NzTransferModule } from 'ng-zorro-antd/transfer';

import { UserService } from '../../../core/services/user.service';
import { RoleService } from '../../../core/services/role.service';
import { PortfolioService } from '../../../core/services/portfolio.service';
import { AppService } from '../../../core/services/app.service';

import type { UserDetailWithAppAccess, CreateUser, UpdateUser, AssignAppRolesRequest, AssignAppPortfoliosRequest } from '../../../core/models/user.model';
import type { Role } from '../../../core/models/role.model';
import type { Portfolio } from '../../../core/models/portfolio.model';
import type { App } from '../../../core/models/app.model';

@Component({
  selector: 'app-user-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    RouterLink,
    NzFormModule,
    NzInputModule,
    NzButtonModule,
    NzSwitchModule,
    NzSpinModule,
    NzCardModule,
    NzModalModule,
    NzDividerModule,
    NzIconModule,
    NzAlertModule,
    NzTagModule,
    NzTableModule,
    NzAutocompleteModule,
    NzPopconfirmModule,
    NzTooltipModule,
    NzTransferModule
  ],
  templateUrl: './user-form.component.html',
  styleUrls: ['./user-form.component.scss'],
  animations: [
    trigger('fadeSlide', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(20px)' }),
        animate('400ms cubic-bezier(0.4, 0, 0.2, 1)', style({ opacity: 1, transform: 'translateY(0)' }))
      ])
    ])
  ]
})
export class UserFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly userService = inject(UserService);
  private readonly roleService = inject(RoleService);
  private readonly portfolioService = inject(PortfolioService);
  private readonly appService = inject(AppService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly message = inject(NzMessageService);
  private readonly modal = inject(NzModalService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly http = inject(HttpClient);

  public readonly loading = signal(false);
  public readonly submitting = signal(false);
  public readonly syncing = signal(false);
  public readonly loadingRoles = signal(false);
  public readonly loadingPortfolios = signal(false);
  public readonly loadingApps = signal(false);
  public readonly roles = signal<Role[]>([]);
  public readonly portfolios = signal<Portfolio[]>([]);
  public readonly apps = signal<App[]>([]);
  public readonly isEditMode = signal(false);
  public readonly appAccessList = signal<any[]>([]);
  public readonly expandedAccessIndex = signal<number | null>(null);
  public readonly searchingPegawai = signal(false);
  public readonly pegawaiOptions = signal<any[]>([]);

  public userId: string | null = null;

  public userForm: FormGroup = this.fb.group({
    preferredUsername: ['', [Validators.required]], // Required - SSO identifier (NIP)
    userType: ['Internal', [Validators.required]], // Required
    // Optional fields - auto-populated from SSO on first login
    name: [''],
    nip: [''],
    nik: [''],
    npwp: [''],
    email: ['', [Validators.email]],
    phone: [''],
    satker: [''],
    jobTitle: [''],
    imageUrl: [''],
    portfolioId: [''],
    roleIds: [[] as string[], []],
    isActive: [true]
  });

  ngOnInit(): void {
    console.log('=== UserFormComponent ngOnInit ===');
    console.log('Current URL:', this.router.url);
    
    // Subscribe to route params to handle navigation changes
    this.route.paramMap
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(params => {
        this.userId = params.get('id');
        
        // Determine mode based on URL and params
        const hasUserId = this.userId !== null && this.userId !== '';
        this.isEditMode.set(hasUserId);
        
        console.log('Route params changed:', {
          userId: this.userId,
          url: this.router.url,
          isEditMode: this.isEditMode()
        });
        
        this.waitForAuthData().then(() => {
          console.log('Auth data ready');
          this.loadRoles();
          this.loadPortfolios();
          this.loadApps();

          if (this.userId) {
            console.log('Loading user with userId:', this.userId);
            this.loadUser(this.userId);
          } else {
            console.log('Create mode - resetting form');
            // Reset form for create mode
            this.userForm.reset({
              userType: 'Internal',
              isActive: true,
              roleIds: [],
              phone: '',
              satker: '',
              nik: '',
              npwp: ''
            });
            // Initialize with empty app access list
            this.appAccessList.set([]);
            
            // Setup autocomplete for preferred username (Internal users only)
            this.setupPegawaiAutocomplete();
          }
        }).catch(err => {
          console.error('Error waiting for auth data:', err);
        });
      });
  }

  private setupPegawaiAutocomplete(): void {
    this.userForm.get('preferredUsername')?.valueChanges
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        debounceTime(300),
        distinctUntilChanged(),
        switchMap(keyword => {
          // Only search for Internal users and minimum 3 characters
          if (!keyword || keyword.length < 3 || this.userForm.get('userType')?.value !== 'Internal' || this.isEditMode()) {
            this.pegawaiOptions.set([]);
            return of([]);
          }
          
          this.searchingPegawai.set(true);
          return this.searchPegawai(keyword);
        })
      )
      .subscribe({
        next: (results) => {
          this.pegawaiOptions.set(results);
          this.searchingPegawai.set(false);
        },
        error: (error) => {
          console.error('Error searching pegawai:', error);
          this.pegawaiOptions.set([]);
          this.searchingPegawai.set(false);
        }
      });
  }

  private searchPegawai(keyword: string) {
    const url = `https://demo-service.kemenkeu.go.id/hris2/profil/api/Profile/GetAllPegawai`;
    const params = {
      page: '1',
      pageSize: '10',
      select: 'idPegawai,nama,nip18,email,gravatar,namaSatker',
      filters: `nama|nip18@=*${keyword}`
    };
    
    return this.http.get<any>(url, { params }).pipe(
      switchMap(response => {
        // Extract data from response wrapper
        const data = response?.data || [];
        return of(data);
      })
    );
  }

  onSelectPegawai(pegawai: any): void {
    console.log('Selected pegawai:', pegawai);
    
    // Set preferred username to NIP18
    this.userForm.patchValue({
      preferredUsername: pegawai.nip18,
      name: pegawai.nama,
      nip: pegawai.nip18,
      email: pegawai.email || '',
      satker: pegawai.namaSatker || '',
      imageUrl: pegawai.gravatar
    });
    
    this.message.success(`Pegawai ${pegawai.nama} dipilih`);
  }

  private waitForAuthData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let attempts = 0;
      const maxAttempts = 50; // 5 seconds max
      
      const checkAuth = () => {
        attempts++;
        console.log(`Checking auth data (attempt ${attempts}/${maxAttempts})`);
        
        const authzData = localStorage.getItem('authzData');
        console.log('authzData from localStorage:', authzData ? 'exists' : 'not found');
        
        if (authzData) {
          try {
            const parsed = JSON.parse(authzData);
            console.log('Parsed authzData keys:', Object.keys(parsed));
            
            // Check multiple possible token field names
            if (parsed.access_token || parsed.accessToken || parsed.token) {
              console.log('Auth token found, resolving...');
              resolve();
              return;
            } else {
              console.warn('Auth data exists but no token field found:', parsed);
            }
          } catch (e) {
            console.error('Failed to parse authzData:', e);
          }
        }
        
        if (attempts >= maxAttempts) {
          console.warn('Max attempts reached, resolving anyway...');
          resolve(); // Resolve anyway to not block
          return;
        }
        
        setTimeout(checkAuth, 100);
      };
      
      checkAuth();
    });
  }

  private loadUser(id: string): void {
    console.log('loadUser called with id:', id);
    this.loading.set(true);
    
    // First, get basic user detail to obtain preferredUsername
    this.userService.getUser(id).subscribe({
      next: (basicUser) => {
        console.log('Basic user data loaded:', basicUser);
        
        // Now load full user data with app access using preferredUsername
        this.userService.getUserWithAppAccess(basicUser.preferredUsername).subscribe({
          next: (user: UserDetailWithAppAccess) => {
            console.log('User data loaded with app access:', user);
            
            // Map backend response to form
            const userData = {
              name: user.name || '',
              nip: user.nip || '',
              nik: user.nik || '',
              npwp: user.npwp || '',
              email: user.email || '',
              phone: user.phone || '',
              satker: user.satker || '',
              jobTitle: user.jobTitle || '',
              imageUrl: user.imageUrl || '',
              preferredUsername: user.preferredUsername || '',
              userType: user.type || 'Internal',
              portfolioId: '', // Not used in app-based access
              roleIds: [], // Not used in app-based access
              isActive: user.status === 'Active'
            };
            
            console.log('Mapped user data for form:', userData);
            this.userForm.patchValue(userData);

            // Set app access list
            const appAccessWithEdit = user.appAccess.map(appAccess => ({
              appId: appAccess.appId,
              appKey: appAccess.appKey,
              appName: appAccess.appName,
              selectedRoleIds: appAccess.roles.map(r => r.roleId),
              selectedPortfolioIds: appAccess.portfolios.map(p => p.portfolioId),
              isEditing: false
            }));
            this.appAccessList.set(appAccessWithEdit);

            if (this.isEditMode()) {
              this.userForm.get('roleIds')?.clearValidators();
              this.userForm.get('roleIds')?.updateValueAndValidity();
            }

            // Update validation based on user type
            this.onUserTypeChange();

            this.loading.set(false);
          },
          error: (error: any) => {
            console.error('=== Error loading user with app access ===');
            console.error('Error details:', error);
            console.error('Error status:', error?.status);
            console.error('Error message:', error?.message);
            this.message.error('Failed to load user details: ' + (error?.error?.message || error?.message || 'Unknown error'));
            this.loading.set(false);
          }
        });
      },
      error: (error) => {
        console.error('=== Error loading basic user details ===');
        console.error('Error details:', error);
        this.message.error('Failed to load user: ' + (error?.error?.message || error?.message || 'Unknown error'));
        this.loading.set(false);
      }
    });
  }

  private loadRoles(): void {
    this.loadingRoles.set(true);
    this.roleService.listRoles({ page: 1, pageSize: 100 }).subscribe({
      next: (response: any) => {
        this.roles.set(response.items);
        this.loadingRoles.set(false);
      },
      error: (error: any) => {
        console.error('Error loading roles:', error);
        this.message.error('Failed to load roles');
        this.loadingRoles.set(false);
      }
    });
  }

  private loadPortfolios(): void {
    this.loadingPortfolios.set(true);
    this.portfolioService.listPortfolios({ page: 1, pageSize: 100 }).subscribe({
      next: (response: any) => {
        this.portfolios.set(response.items);
        this.loadingPortfolios.set(false);
      },
      error: (error: any) => {
        console.error('Error loading portfolios:', error);
        this.message.error('Failed to load portfolios');
        this.loadingPortfolios.set(false);
      }
    });
  }

  private loadApps(): void {
    this.loadingApps.set(true);
    this.appService.listApps({ page: 1, pageSize: 100 }).subscribe({
      next: (response: any) => {
        this.apps.set(response.items);
        this.loadingApps.set(false);
      },
      error: (error: any) => {
        console.error('Error loading apps:', error);
        this.message.error('Failed to load applications');
        this.loadingApps.set(false);
      }
    });
  }

  public onUserTypeChange(): void {
    const userType = this.userForm.get('userType')?.value;

    // preferredUsername is always required for both user types
    this.userForm.get('preferredUsername')?.setValidators([Validators.required]);

    // Other fields are always optional since they're hidden
    this.userForm.get('name')?.clearValidators();
    this.userForm.get('email')?.clearValidators();
    this.userForm.get('nip')?.clearValidators();

    // Update validation for all affected fields
    this.userForm.get('preferredUsername')?.updateValueAndValidity();
    this.userForm.get('name')?.updateValueAndValidity();
    this.userForm.get('email')?.updateValueAndValidity();
    this.userForm.get('nip')?.updateValueAndValidity();
  }

  public onSubmit(): void {
    if (this.userForm.invalid) {
      Object.values(this.userForm.controls).forEach(control => {
        control.markAsTouched();
      });
      return;
    }

    this.submitting.set(true);

    if (this.isEditMode()) {
      this.updateUser();
    } else {
      this.createUser();
    }
  }

  private createUser(): void {
    const formValue = this.userForm.value;
    
    // Simplified user creation - only preferredUsername and type required
    // Map userType from form to type for backend
    const request: CreateUser = {
      preferredUsername: formValue.preferredUsername,
      type: formValue.userType, // Backend expects 'type' field
      // Include optional fields from autocomplete (HRIS data)
      ...(formValue.name && { name: formValue.name }),
      ...(formValue.nip && { nip: formValue.nip }),
      ...(formValue.email && { email: formValue.email }),
      ...(formValue.satker && { satker: formValue.satker }),
      ...(formValue.imageUrl && { imageUrl: formValue.imageUrl }),
      ...(formValue.phone && { phone: formValue.phone }),
      // Legacy fields for roles/portfolios
      ...(formValue.portfolioId && { portfolioId: formValue.portfolioId }),
      ...(formValue.roleIds?.length > 0 && { roleIds: formValue.roleIds })
    };

    console.log('Creating user with data:', request);

    this.userService.createUser(request).subscribe({
      next: () => {
        this.message.success('User created successfully');
        this.submitting.set(false);
        this.router.navigate(['/iam/users']);
      },
      error: (error: any) => {
        console.error('Error creating user:', error);
        this.message.error(error.error?.message || 'Failed to create user');
        this.submitting.set(false);
      }
    });
  }

  private async updateUser(): Promise<void> {
    if (!this.userId) return;

    const formValue = this.userForm.value;
    
    console.log('Updating user with isActive:', formValue.isActive);
    
    const request: UpdateUser = {
      name: formValue.name,
      nip: formValue.nip,
      nik: formValue.nik,
      npwp: formValue.npwp,
      email: formValue.email,
      phone: formValue.phone,
      satker: formValue.satker,
      jobTitle: formValue.jobTitle,
      preferredUsername: formValue.preferredUsername,
      type: formValue.userType, // Backend expects 'type' field
      portfolioId: formValue.portfolioId,
      status: formValue.isActive ? 'Active' : 'Inactive' // Convert boolean to enum string
    };

    console.log('Update request:', request);

    try {
      // Update basic user info
      await firstValueFrom(this.userService.updateUser(this.userId, request));
      
      // Update app-based access assignments
      await this.saveAppAccessAssignments();
      
      this.message.success('User updated successfully');
      this.submitting.set(false);
      this.router.navigate(['/iam/users']);
    } catch (error: any) {
      console.error('Error updating user:', error);
      this.message.error(error.error?.message || 'Failed to update user');
      this.submitting.set(false);
    }
  }

  /**
   * Delete user with confirmation
   */
  public deleteUser(): void {
    if (!this.userId) return;

    this.modal.confirm({
      nzTitle: 'Delete User',
      nzContent: 'Are you sure you want to delete this user? This action cannot be undone.',
      nzOkText: 'Delete',
      nzOkDanger: true,
      nzCancelText: 'Cancel',
      nzOnOk: () => {
        return new Promise<void>((resolve, reject) => {
          this.userService.deleteUser(this.userId!).subscribe({
            next: () => {
              this.message.success('User deleted successfully');
              resolve();
              this.router.navigate(['/iam/users']);
            },
            error: (error: any) => {
              console.error('Error deleting user:', error);
              this.message.error(error.error?.message || 'Failed to delete user');
              reject();
            }
          });
        });
      }
    });
  }

  public get selectedRoleCount(): number {
    const roleIds = this.userForm.get('roleIds')?.value;
    return Array.isArray(roleIds) ? roleIds.length : 0;
  }

  public getRoleName(roleId: string): string {
    return this.roles().find(r => r.id === roleId)?.name || 'Unknown Role';
  }

  public getPortfolioName(portfolioId: string): string {
    return this.portfolios().find(p => p.id === portfolioId)?.name || 'Unknown Portfolio';
  }

  public getAppName(appId: string): string {
    return this.apps().find(a => a.appId === appId)?.name || '';
  }

  /**
   * Sync user data from SSO
   * Fetches latest data from SSO and updates the user record
   */
  public syncSsoData(): void {
    if (!this.userId) {
      this.message.error('User ID tidak ditemukan');
      return;
    }

    this.syncing.set(true);
    console.log('🔄 Syncing SSO data for user:', this.userId);

    this.userService.syncSsoData(this.userId).subscribe({
      next: (user: any) => {
        console.log('✅ SSO sync successful, updated data:', user);
        
        // Update form with latest data from SSO
        const userData = {
          name: user.name || '',
          nip: user.nip || '',
          nik: user.nik || '',
          npwp: user.npwp || '',
          email: user.email || '',
          phone: user.phone || '',
          satker: user.satker || '',
          jobTitle: user.jobTitle || '',
          preferredUsername: user.preferredUsername || '',
          userType: user.type || user.userType || 'Internal',
          portfolioId: user.portfolioId || (user.portfolios && user.portfolios.length > 0 ? user.portfolios[0].portfolioId : ''),
          roleIds: user.roles?.map((r: any) => r.roleId) || [],
          isActive: user.status ? user.status === 'Active' : user.isActive
        };
        
        this.userForm.patchValue(userData);
        this.syncing.set(false);
        this.message.success('Data berhasil disinkronkan dengan SSO Kemenkeu');
      },
      error: (error: any) => {
        console.error('❌ SSO sync failed:', error);
        this.syncing.set(false);
        this.message.error(
          error?.error?.message || 
          'Gagal menyinkronkan data dari SSO. Silakan coba lagi.'
        );
      }
    });
  }

  // ==========================================
  // App-based Access Control Methods
  // ==========================================

  /**
   * Add new app access entry
   */
  public addAppAccess(): void {
    console.log('Adding new app access entry');
    const currentList = this.appAccessList();
    console.log('Current app access list:', currentList);
    const newIndex = currentList.length;
    this.appAccessList.set([
      ...currentList,
      {
        appId: '',
        appKey: '',
        appName: '',
        selectedRoleIds: [],
        selectedPortfolioIds: [],
        isEditing: true
      }
    ]);
    console.log('Updated app access list:', this.appAccessList());
    // Auto-expand the newly added row
    this.expandedAccessIndex.set(newIndex);
  }

  /**
   * Remove app access entry
   */
  public removeAppAccess(index: number): void {
    const currentList = this.appAccessList();
    currentList.splice(index, 1);
    this.appAccessList.set([...currentList]);
    // Close expanded row if it was the one being deleted
    if (this.expandedAccessIndex() === index) {
      this.expandedAccessIndex.set(null);
    } else if (this.expandedAccessIndex() !== null && this.expandedAccessIndex()! > index) {
      // Adjust expanded index if necessary
      this.expandedAccessIndex.set(this.expandedAccessIndex()! - 1);
    }
  }

  /**
   * Toggle expanded row
   */
  public toggleExpanded(index: number): void {
    const currentExpanded = this.expandedAccessIndex();
    this.expandedAccessIndex.set(currentExpanded === index ? null : index);
  }

  /**
   * Select application for access entry
   */
  public onAppSelect(index: number, appId: string): void {
    const currentList = this.appAccessList();
    const selectedApp = this.apps().find(app => app.appId === appId);
    
    if (selectedApp) {
      currentList[index] = {
        ...currentList[index],
        appId: selectedApp.appId,
        appKey: selectedApp.key,
        appName: selectedApp.name
      };
      this.appAccessList.set([...currentList]);
    }
  }

  /**
   * Update selected roles for an app
   */
  public onRolesChange(index: number, roleIds: string[]): void {
    const currentList = this.appAccessList();
    currentList[index].selectedRoleIds = roleIds;
    this.appAccessList.set([...currentList]);
  }

  /**
   * Handle nz-transfer change for roles
   */
  public onRolesTransferChange(index: number, event: any): void {
    const currentList = this.appAccessList();
    currentList[index].selectedRoleIds = event.to;
    this.appAccessList.set([...currentList]);
  }

  /**
   * Toggle role selection for multiple select
   */
  public toggleRoleSelection(access: any, roleId: string): void {
    const index = access.selectedRoleIds.indexOf(roleId);
    if (index > -1) {
      access.selectedRoleIds.splice(index, 1);
    } else {
      access.selectedRoleIds.push(roleId);
    }
  }

  /**
   * Update selected portfolios for an app
   */
  public onPortfoliosChange(index: number, portfolioIds: string[]): void {
    const currentList = this.appAccessList();
    currentList[index].selectedPortfolioIds = portfolioIds;
    this.appAccessList.set([...currentList]);
  }

  /**
   * Handle nz-transfer change for portfolios
   */
  public onPortfoliosTransferChange(index: number, event: any): void {
    const currentList = this.appAccessList();
    currentList[index].selectedPortfolioIds = event.to;
    this.appAccessList.set([...currentList]);
  }

  /**
   * Toggle portfolio selection for multiple select
   */
  public togglePortfolioSelection(access: any, portfolioId: string): void {
    const index = access.selectedPortfolioIds.indexOf(portfolioId);
    if (index > -1) {
      access.selectedPortfolioIds.splice(index, 1);
    } else {
      access.selectedPortfolioIds.push(portfolioId);
    }
  }

  /**
   * Get roles data source for nz-transfer
   */
  public getRolesDataSource(access: any): any[] {
    return this.roles().map(r => ({
      key: r.id,
      title: r.name,
      direction: access.selectedRoleIds.includes(r.id) ? 'right' : 'left'
    }));
  }

  /**
   * Get portfolios data source for nz-transfer
   */
  public getPortfoliosDataSource(access: any): any[] {
    return this.portfolios().map(p => ({
      key: p.id,
      title: p.name,
      direction: access.selectedPortfolioIds.includes(p.id) ? 'right' : 'left'
    }));
  }

  /**
   * Save all app access assignments
   */
  private async saveAppAccessAssignments(): Promise<void> {
    if (!this.userId) return;

    const accessList = this.appAccessList();
    
    for (const access of accessList) {
      if (!access.appId) continue;

      // Save roles
      if (access.selectedRoleIds.length > 0) {
        const rolesRequest: AssignAppRolesRequest = {
          userId: this.userId,
          appId: access.appId,
          roleIds: access.selectedRoleIds
        };

        await firstValueFrom(this.userService.assignAppRoles(rolesRequest));
      }

      // Save portfolios
      if (access.selectedPortfolioIds.length > 0) {
        const portfoliosRequest: AssignAppPortfoliosRequest = {
          userId: this.userId,
          appId: access.appId,
          portfolioIds: access.selectedPortfolioIds
        };

        await firstValueFrom(this.userService.assignAppPortfolios(portfoliosRequest));
      }
    }
  }

  /**
   * Get available apps (excluding already assigned ones)
   */
  public getAvailableApps(currentIndex: number): App[] {
    const assignedAppIds = this.appAccessList()
      .filter((_, index) => index !== currentIndex)
      .map(access => access.appId)
      .filter(id => id !== '');
    
    return this.apps().filter(app => !assignedAppIds.includes(app.appId));
  }

  /**
   * Get user initials for avatar display
   */
  public getUserInitials(): string {
    const name = this.userForm.get('name')?.value;
    if (!name || name.trim() === '') {
      return '?';
    }
    
    const parts = name.trim().split(' ');
    if (parts.length === 1) {
      return parts[0].substring(0, 2).toUpperCase();
    }
    
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  /**
   * Force hide all tooltips - called on mouse leave
   */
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
}
