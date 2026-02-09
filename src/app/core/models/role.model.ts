/**
 * Role Model
 * 
 * Domain models for Role entity
 * Maps to backend DTOs from RoleSchema.cs
 */

export interface Role {
  id: string;
  name: string;
  key: string;
  description?: string;
  status: number;
  userCount: number;
  policyCount: number;
  createdBy: string;
  modifiedBy: string;
  createdDate: string;
  modifiedDate: string;
}

export interface RoleListParams {
  page?: number;
  pageSize?: number;
  search?: string;
  status?: 0 | 1; // 0 = Active, 1 = Inactive
}

export interface RoleListResponse {
  items: Role[];
  totalCount: number;
  page: number;
  pageSize: number;
}

export interface CreateRoleRequest {
  name: string;
  key: string;
  description?: string;
  status: number;
}

export interface UpdateRoleRequest {
  key: string;
  name: string;
  description?: string;
  status: number;
}

export interface RoleDetail extends Role {
  users?: RoleUser[];
  policies?: RolePolicy[];
}

export interface RoleUser {
  userId: string;
  name?: string;
  email?: string;
  preferredUsername: string;
  type: 'Internal' | 'External';
  status?: 'Active' | 'Inactive' | 'Suspended';
}

export interface RolePolicy {
  policyId: string;
  name: string;
  target: 'Frontend' | 'Backend' | 'Sieve';
  matchingExpression?: string;
  redactedFields?: string[];
}

export interface AssignUsersToRoleRequest {
  userIds: string[];
}

export interface UnassignUserFromRoleRequest {
  userId: string;
}

/**
 * App-specific user assignment grouped by application.
 * Maps to backend RoleAppUserGroup DTO.
 */
export interface RoleAppUserGroup {
  appId: string;
  appKey: string;
  appName: string;
  users: RoleUser[];
}
