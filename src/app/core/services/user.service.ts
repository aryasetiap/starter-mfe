import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  User,
  UserWithRoles,
  CreateUser,
  UpdateUser,
  UserListParams,
  UserListResponse,
  UserListApiResponse,
  UserListItem,
  AssignRolesRequest,
  BulkUpdatePortfolioRequest,
  BulkUpdateStatusRequest,
  UserDetailWithAppAccess,
  AssignAppRolesRequest,
  AssignAppPortfoliosRequest,
  UserStats
} from '../models/user.model';

/**
 * User Service
 * 
 * HTTP service for User CRUD operations and bulk actions
 * Integrates with backend UserController endpoints
 */
@Injectable({
  providedIn: 'root'
})
export class UserService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/User`;

  /**
   * Get paginated list of users with optional filters
   */
  listUsers(params: UserListParams): Observable<UserListResponse> {
    let httpParams = new HttpParams()
      .set('page', params.page.toString())
      .set('pageSize', params.pageSize.toString());

    if (params.search) {
      httpParams = httpParams.set('q', params.search); // Backend uses 'q' parameter for keyword search
    }
    if (params.portfolioId) {
      httpParams = httpParams.set('portfolioId', params.portfolioId);
    }
    if (params.status) {
      httpParams = httpParams.set('status', params.status);
    }
    if (params.sortBy) {
      httpParams = httpParams.set('sortBy', params.sortBy);
    }
    if (params.sortOrder) {
      httpParams = httpParams.set('sortOrder', params.sortOrder);
    }

    return this.http.get<UserListApiResponse>(this.apiUrl, { params: httpParams }).pipe(
      map(apiResponse => this.mapApiResponseToUserListResponse(apiResponse))
    );
  }

  /**
   * Map API response to expected UserListResponse format
   */
  private mapApiResponseToUserListResponse(apiResponse: UserListApiResponse): UserListResponse {
    const items: UserWithRoles[] = apiResponse.items.map(apiUser => ({
      id: apiUser.userId,
      name: apiUser.name,
      nip: apiUser.nip || '',
      satker: apiUser.satker || '',
      email: '', // Not provided in current API
      employeeId: undefined,
      position: undefined,
      jobTitle: undefined,
      preferredUsername: apiUser.preferredUsername,
      userType: apiUser.type,
      isActive: apiUser.status === 'Active',
      isDeleted: false,
      portfolioId: undefined,
      portfolioName: undefined,
      portfolioKey: undefined,
      createdBy: '',
      modifiedBy: '',
      createdDate: '',
      modifiedDate: '',
      roles: [], // Not provided in current API
      roleCount: 0
    }));

    return {
      items,
      totalCount: apiResponse.totalRecords,
      page: apiResponse.currentPage,
      pageSize: apiResponse.pageSize,
      totalPages: apiResponse.totalPages
    };
  }

  /**
   * Get user statistics summary
   */
  getUserStats(): Observable<UserStats> {
    return this.http.get<UserStats>(`${this.apiUrl}/stats`);
  }

  /**
   * Get single user by ID with roles
   */
  getUser(userId: string): Observable<UserWithRoles> {
    return this.http.get<any>(`${this.apiUrl}/${userId}`).pipe(
      map(apiUser => this.mapUserDetailToUserWithRoles(apiUser))
    );
  }

  /**   * Map UserDetail API response to UserWithRoles format
   */
  private mapUserDetailToUserWithRoles(apiUser: any): UserWithRoles {
    return {
      id: apiUser.userId,
      name: apiUser.name || '',
      nip: apiUser.nip || '',
      email: apiUser.email || '',
      phone: apiUser.phone, // Map phone field
      satker: apiUser.satker, // Map satker field
      nik: apiUser.nik, // Map NIK field
      npwp: apiUser.npwp, // Map NPWP field
      employeeId: apiUser.nik, // Map NIK to employeeId
      position: apiUser.satker, // Keep for backward compatibility
      jobTitle: apiUser.jobTitle, // Map jobTitle from API
      preferredUsername: apiUser.preferredUsername,
      userType: apiUser.type,
      isActive: apiUser.status === 'Active',
      isDeleted: false,
      portfolioId: apiUser.portfolios?.[0]?.portfolioId, // Take first portfolio if exists
      portfolioName: apiUser.portfolios?.[0]?.name,
      portfolioKey: apiUser.portfolios?.[0]?.key,
      imageUrl: apiUser.imageUrl,
      createdBy: apiUser.createdBy,
      modifiedBy: apiUser.modifiedBy,
      createdDate: apiUser.createdDate,
      modifiedDate: apiUser.modifiedDate,
      roles: (apiUser.roles || []).map((role: any) => ({
        roleId: role.roleId,
        roleName: role.name,
        roleKey: role.key,
        assignedDate: new Date().toISOString() // Not provided in API, use current date as fallback
      })),
      roleCount: apiUser.roles?.length || 0
    };
  }

  /**   * Create new user
   */
  createUser(user: CreateUser): Observable<UserWithRoles> {
    return this.http.post<UserWithRoles>(this.apiUrl, user);
  }

  /**
   * Update existing user
   */
  updateUser(userId: string, user: UpdateUser): Observable<UserWithRoles> {
    return this.http.put<UserWithRoles>(`${this.apiUrl}/${userId}`, user);
  }

  /**
   * Soft delete user
   */
  deleteUser(userId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${userId}`);
  }

  /**
   * Assign roles to users (bulk operation)
   */
  assignRoles(request: AssignRolesRequest): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/assign-roles`, request);
  }

  /**
   * Bulk update user portfolio
   */
  bulkUpdatePortfolio(request: BulkUpdatePortfolioRequest): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/bulk-portfolio`, request);
  }

  /**
   * Bulk activate/deactivate users
   */
  bulkUpdateStatus(request: BulkUpdateStatusRequest): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/bulk-status`, request);
  }

  /**
   * Get user audit trail / activity history
   */
  getUserAuditTrail(userId: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/${userId}/audit`);
  }

  /**
   * Sync user data from SSO
   * Triggers backend to fetch latest data from SSO token and update user record
   */
  syncSsoData(userId: string): Observable<UserWithRoles> {
    return this.http.post<any>(`${this.apiUrl}/${userId}/sync-sso`, {}).pipe(
      map(apiUser => this.mapUserDetailToUserWithRoles(apiUser))
    );
  }

  // ==========================================
  // App-based Access Control Methods
  // ==========================================

  /**
   * Get user detail with app-based access control
   * Returns roles and portfolios grouped by application
   * Uses preferredUsername query parameter instead of userId in path
   */
  getUserWithAppAccess(preferredUsername: string): Observable<UserDetailWithAppAccess> {
    const params = new HttpParams().set('preferredUsername', preferredUsername);
    return this.http.get<UserDetailWithAppAccess>(`${this.apiUrl}/app-access`, { params });
  }

  /**
   * Assign roles to a user for a specific application
   * Replaces existing role assignments for that app
   */
  assignAppRoles(request: AssignAppRolesRequest): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/app-roles`, request);
  }

  /**
   * Assign portfolios to a user for a specific application
   * Replaces existing portfolio assignments for that app
   */
  assignAppPortfolios(request: AssignAppPortfoliosRequest): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/app-portfolios`, request);
  }

  /**
   * Remove specific roles from a user in an application
   */
  removeAppRoles(userId: string, appId: string, roleIds: string[]): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${userId}/apps/${appId}/roles`, {
      body: roleIds
    });
  }

  /**
   * Remove specific portfolios from a user in an application
   */
  removeAppPortfolios(userId: string, appId: string, portfolioIds: string[]): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${userId}/apps/${appId}/portfolios`, {
      body: portfolioIds
    });
  }
}
