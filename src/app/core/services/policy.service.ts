import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { 
  Policy, 
  PolicyDetail,
  PolicyListParams, 
  PolicyListResponse, 
  CreatePolicyRequest, 
  UpdatePolicyRequest,
  PolicyRole,
  AssignRolesToPolicyRequest,
  BulkRoleAssignmentResponse
} from '../models/policy.model';

/**
 * Policy Service
 * 
 * HTTP service for Policy operations
 */
@Injectable({
  providedIn: 'root'
})
export class PolicyService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/Policy`;

  /**
   * Get paginated list of policies
   */
  listPolicies(params?: PolicyListParams): Observable<PolicyListResponse> {
    let httpParams = new HttpParams()
      .set('page', (params?.page || 1).toString())
      .set('pageSize', (params?.pageSize || 10).toString())
      .set('sortBy', params?.sortBy || 'name')
      .set('sortOrder', params?.sortOrder || 'Ascending');

    if (params?.search) {
      httpParams = httpParams.set('search', params.search);
    }

    if (params?.target !== undefined && params?.target !== null) {
      httpParams = httpParams.set('target', params.target.toString());
    }

    if (params?.policyType) {
      httpParams = httpParams.set('policyType', params.policyType);
    }

    if (params?.keyword) {
      httpParams = httpParams.set('keyword', params.keyword);
    }

    return this.http.get<any>(`${this.apiUrl}/list`, { params: httpParams }).pipe(
      map(response => ({
        items: response.items || [],
        totalCount: response.totalRecords || 0,
        page: response.currentPage || 1,
        pageSize: response.pageSize || 10
      }))
    );
  }

  /**
   * Get single policy by ID
   */
  getPolicy(policyId: string): Observable<PolicyDetail> {
    return this.http.get<PolicyDetail>(`${this.apiUrl}/${policyId}`);
  }

  /**
   * Create new policy
   */
  createPolicy(request: CreatePolicyRequest): Observable<PolicyDetail> {
    return this.http.post<PolicyDetail>(this.apiUrl, request);
  }

  /**
   * Update existing policy
   */
  updatePolicy(policyId: string, request: UpdatePolicyRequest): Observable<PolicyDetail> {
    return this.http.put<PolicyDetail>(`${this.apiUrl}/${policyId}`, request);
  }

  /**
   * Delete policy (soft delete)
   */
  deletePolicy(policyId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${policyId}`);
  }

  /**
   * Get roles assigned to policy
   */
  getPolicyRoles(policyId: string): Observable<PolicyRole[]> {
    return this.http.get<PolicyRole[]>(`${this.apiUrl}/${policyId}/roles`);
  }

  /**
   * Get available roles that can be assigned to policy
   */
  getAvailableRoles(policyId: string): Observable<PolicyRole[]> {
    return this.http.get<PolicyRole[]>(`${this.apiUrl}/${policyId}/available-roles`);
  }

  /**
   * Assign roles to policy
   */
  assignRolesToPolicy(policyId: string, request: AssignRolesToPolicyRequest): Observable<BulkRoleAssignmentResponse> {
    return this.http.post<BulkRoleAssignmentResponse>(`${this.apiUrl}/${policyId}/assign-roles`, request);
  }

  /**
   * Remove role from policy
   */
  removeRoleFromPolicy(policyId: string, roleId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${policyId}/role/${roleId}`);
  }

  /**
   * Get policy statistics
   */
  getPolicyStats(): Observable<{ 
    total: number; 
    frontend: number; 
    backend: number; 
    sieve: number; 
    pattern: number; 
    preset: number 
  }> {
    return this.http.get<any>(`${this.apiUrl}/stats`);
  }
}
