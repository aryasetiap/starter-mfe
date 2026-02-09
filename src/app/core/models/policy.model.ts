export interface Policy {
  id: string;
  name: string;
  target: PolicyTarget;
  targetName: string;
  matchingExpression?: string;
  policyType: 'Pattern' | 'Preset';
  roleCount: number;
  frontendModuleCount: number;
  createdDate: string;
}

export interface PolicyDetail extends Policy {
  redactedFields: string[];
  frontendModules: PolicyFrontendModule[];
  roles: PolicyRole[];
  modifiedDate: string;
  createdBy: string;
  modifiedBy: string;
}

export interface PolicyFrontendModule {
  id: string;
  name: string;
  key: string;
  icon?: string;
  path?: string;
}

export interface PolicyRole {
  id: string;
  name: string;
  key: string;
  status: number;
}

export enum PolicyTarget {
  Backend = 0,
  Frontend = 1,
  Sieve = 2
}

export interface PolicyListParams {
  page?: number;
  pageSize?: number;
  search?: string;
  target?: PolicyTarget;
  policyType?: 'pattern' | 'preset';
  keyword?: string;
  sortBy?: string;
  sortOrder?: 'Ascending' | 'Descending';
}

export interface PolicyListResponse {
  items: Policy[];
  totalCount: number;
  page: number;
  pageSize: number;
}

export interface CreatePolicyRequest {
  name: string;
  target: PolicyTarget;
  redactedFields: string[];
  matchingExpression?: string;
  frontendModuleIds: string[];
}

export interface UpdatePolicyRequest extends CreatePolicyRequest {}

export interface AssignRolesToPolicyRequest {
  roleIds: string[];
}

export interface BulkRoleAssignmentResponse {
  policyId: string;
  successfulRoleIds: string[];
  failedRoleIds: string[];
}
