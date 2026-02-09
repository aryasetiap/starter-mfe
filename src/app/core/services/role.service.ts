import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { 
  Role, 
  RoleListParams, 
  RoleListResponse, 
  CreateRoleRequest, 
  UpdateRoleRequest,
  RoleDetail,
  RoleUser,
  RoleAppUserGroup,
  AssignUsersToRoleRequest,
  UnassignUserFromRoleRequest
} from '../models/role.model';

/**
 * Role Service
 * 
 * HTTP service for Role operations
 * Used in user forms for role selection
 */
@Injectable({
  providedIn: 'root'
})
export class RoleService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/Role`;

  /**
   * Get paginated list of roles
   */
  listRoles(params?: RoleListParams): Observable<RoleListResponse> {
    let httpParams = new HttpParams();
    
    if (params) {
      if (params.page) httpParams = httpParams.set('page', params.page.toString());
      if (params.pageSize) httpParams = httpParams.set('pageSize', params.pageSize.toString());
      if (params.search) httpParams = httpParams.set('q', params.search);
      if (params.status !== undefined) httpParams = httpParams.set('status', params.status.toString());
    }

    return this.http.get<any>(this.apiUrl, { params: httpParams }).pipe(
      map(response => ({
        items: response.items.map((item: any) => this.mapRoleFromApi(item)),
        totalCount: response.totalRecords,
        page: response.currentPage,
        pageSize: response.pageSize
      }))
    );
  }
  
  /**
   * Map API response to Role model
   * Backend uses 'roleId' while frontend model uses 'id'
   * Backend sends status as string "Active"/"Inactive", need to convert to number
   */
  private mapRoleFromApi(apiRole: any): Role {
    return {
      id: apiRole.roleId,  // Map roleId -> id
      name: apiRole.name,
      key: apiRole.key,
      description: apiRole.description,
      status: apiRole.status === 'Active' ? 0 : 1,  // Convert string to number
      userCount: apiRole.userCount || 0,
      policyCount: apiRole.policyCount || 0,
      createdBy: apiRole.createdBy || '',
      modifiedBy: apiRole.modifiedBy || '',
      createdDate: apiRole.createdDate || '',
      modifiedDate: apiRole.modifiedDate || ''
    };
  }

  /**
   * Get all active roles (for dropdowns)
   */
  getActiveRoles(): Observable<Role[]> {
    return this.http.get<any[]>(`${this.apiUrl}/active`).pipe(
      map(roles => roles.map(role => this.mapRoleFromApi(role)))
    );
  }

  /**
   * Get single role by ID
   */
  getRole(roleId: string): Observable<Role> {
    return this.http.get<any>(`${this.apiUrl}/${roleId}`).pipe(
      map(role => this.mapRoleFromApi(role))
    );
  }

  /**
   * Get role detail with users and policies
   */
  getRoleDetail(roleId: string): Observable<RoleDetail> {
    return this.http.get<any>(`${this.apiUrl}/${roleId}/detail`).pipe(
      map(response => ({
        ...this.mapRoleFromApi(response.role),
        users: response.users || [],
        policies: response.policies || []
      }))
    );
  }

  /**
   * Create new role
   */
  createRole(data: CreateRoleRequest): Observable<Role> {
    return this.http.post<any>(this.apiUrl, data).pipe(
      map(role => this.mapRoleFromApi(role))
    );
  }

  /**
   * Update existing role
   */
  updateRole(roleId: string, data: UpdateRoleRequest): Observable<Role> {
    return this.http.put<any>(`${this.apiUrl}/${roleId}`, data).pipe(
      map(role => this.mapRoleFromApi(role))
    );
  }

  /**
   * Delete role
   */
  deleteRole(roleId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${roleId}`);
  }

  /**
   * Assign users to role (uses Role controller endpoint - OPTIMIZED)
   */
  assignUsersToRole(roleId: string, userIds: string[]): Observable<any> {
    return this.http.post(`${this.apiUrl}/${roleId}/users`, {
      userIds
    });
  }

  /**
   * Unassign user from role (uses Role controller endpoint - OPTIMIZED)
   */
  unassignUserFromRole(userId: string, roleId: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${roleId}/users/${userId}`);
  }

  /**
   * Get users assigned to role (uses Role controller endpoint - OPTIMIZED)
   */
  getRoleUsers(roleId: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/${roleId}/users`);
  }

  /**
   * Get users assigned to role via app-specific assignments, grouped by application.
   */
  getRoleAppUsers(roleId: string): Observable<RoleAppUserGroup[]> {
    return this.http.get<RoleAppUserGroup[]>(`${this.apiUrl}/${roleId}/app-users`);
  }

  /**
   * Remove a user's app-specific role assignment.
   */
  removeAppUserRole(roleId: string, userId: string, appId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${roleId}/app-users/${userId}/apps/${appId}`);
  }

  /**
   * Get role statistics
   */
  getRoleStats(): Observable<{ 
    total: number; 
    active: number; 
    inactive: number; 
    totalUsers: number; 
    totalPolicies: number 
  }> {
    return this.http.get<any>(`${this.apiUrl}/stats`);
  }
  /**
   * Get available users (not yet assigned to role)
   */
  getAvailableUsers(roleId: string): Observable<RoleUser[]> {
    return this.http.get<RoleUser[]>(`${this.apiUrl}/${roleId}/available-users`);
  }
  /**
   * Get policies attached to role
   */
  getRolePolicies(roleId: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/${roleId}/policies`);
  }

  /**
   * Get available policies that can be assigned to this role
   * This gets all policies from the system via Policy service
   */
  getAvailablePolicies(roleId: string): Observable<any[]> {
    // Get all policies from Policy/list endpoint
    // We'll filter out already assigned policies in the component
    const params = new HttpParams()
      .set('page', '1')
      .set('pageSize', '100'); // Get all policies
    
    return this.http.get<any>(`${environment.apiUrl}/Policy/list`, { params }).pipe(
      map(response => response.items || [])
    );
  }

  /**
   * Assign existing policies to role (many-to-many)
   */
  assignPoliciesToRole(roleId: string, policyIds: string[]): Observable<any> {
    return this.http.post(`${this.apiUrl}/${roleId}/assign-policies`, {
      policyIds
    });
  }

  /**
   * Delete policy from role
   */
  deletePolicyFromRole(roleId: string, policyId: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${roleId}/policy/${policyId}`);
  }

  /**
   * Check if role key already exists
   */
  checkKeyExists(key: string, excludeRoleId?: string): Observable<boolean> {
    let params = new HttpParams().set('key', key);
    if (excludeRoleId) {
      params = params.set('excludeRoleId', excludeRoleId);
    }
    return this.http.get<{exists: boolean}>(`${this.apiUrl}/check-key`, { params }).pipe(
      map(response => response.exists)
    );
  }
}
