/**
 * User Model
 * 
 * Domain models for User entity and related operations
 * Maps to backend DTOs from UserSchema.cs
 */

export interface User {
  id: string;
  name: string;
  nip: string;
  nik?: string; // National ID
  npwp?: string; // Tax ID
  email: string;
  phone?: string;
  satker?: string;
  employeeId?: string;
  position?: string;
  jobTitle?: string;
  preferredUsername: string; // SSO identifier - now required
  userType: 'Internal' | 'External'; // already required
  isActive: boolean;
  isDeleted: boolean;
  portfolioId?: string;
  portfolioName?: string;
  portfolioKey?: string;
  imageUrl?: string;
  createdBy: string;
  modifiedBy: string;
  createdDate: string; // ISO timestamp
  modifiedDate: string; // ISO timestamp
}

export interface UserWithRoles extends User {
  roles: UserRole[];
  roleCount: number;
}

export interface UserRole {
  roleId: string;
  roleName: string;
  roleKey: string;
  assignedDate: string;
}

export interface CreateUser {
  preferredUsername: string; // Required - SSO identifier (NIP)
  type: 'Internal' | 'External'; // Required - backend expects 'type' not 'userType'
  status?: 'Active' | 'Inactive'; // Optional - defaults to Active in backend
  // All other fields are optional - will be auto-populated from SSO on first login or from HRIS autocomplete
  name?: string;
  nip?: string;
  nik?: string;
  npwp?: string;
  email?: string;
  phone?: string;
  satker?: string;
  imageUrl?: string; // Avatar from HRIS
  employeeId?: string;
  position?: string;
  jobTitle?: string;
  portfolioId?: string;
  roleIds?: string[];
}

export interface UpdateUser {
  name: string;
  nip?: string;
  nik?: string;
  npwp?: string;
  email: string;
  phone?: string;
  satker?: string;
  employeeId?: string;
  position?: string;
  jobTitle?: string;
  preferredUsername?: string;
  type: 'Internal' | 'External'; // Backend expects 'type' not 'userType'
  portfolioId?: string;
  status: 'Active' | 'Inactive'; // Backend expects status enum, not isActive boolean
}

export interface UserListParams {
  page: number;
  pageSize: number;
  search?: string;
  portfolioId?: string;
  status?: 'Active' | 'Inactive'; // Backend expects status enum
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface UserListResponse {
  items: UserWithRoles[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// API Response interfaces matching actual backend response
export interface UserListApiResponse {
  currentPage: number;
  pageSize: number;
  totalPages: number;
  totalRecords: number;
  itemsCount: number;
  items: UserListItem[];
}

export interface UserListItem {
  userId: string;
  name: string;
  nip: string | null;
  satker: string | null;
  preferredUsername: string;
  type: 'Internal' | 'External';
  status: 'Active' | 'Inactive';
}

export interface AssignRolesRequest {
  userIds: string[];
  roleIds: string[];
}

export interface BulkUpdatePortfolioRequest {
  userIds: string[];
  portfolioId: string;
}

export interface BulkUpdateStatusRequest {
  userIds: string[];
  isActive: boolean;
}

// App-based access control models
export interface AppRoleItem {
  roleId: string;
  roleKey: string;
  roleName: string;
}

export interface AppPortfolioItem {
  portfolioId: string;
  portfolioKey: string;
  portfolioName: string;
  portfolioDescription: string;
}

export interface UserAppAccess {
  appId: string;
  appKey: string;
  appName: string;
  roles: AppRoleItem[];
  portfolios: AppPortfolioItem[];
}

export interface UserDetailWithAppAccess {
  userId: string;
  name: string;
  nip: string | null;
  npwp: string | null;
  nik: string | null;
  satker: string | null;
  phone: string | null;
  email: string;
  imageUrl: string | null;
  jobTitle: string | null;
  preferredUsername: string;
  type: 'Internal' | 'External';
  status: 'Active' | 'Inactive';
  appAccess: UserAppAccess[];
  // Legacy global roles & portfolios for backward compatibility
  roles: UserRole[];
  portfolios: any[];
  createdDate: string;
  createdBy: string;
  modifiedDate: string;
  modifiedBy: string;
}

export interface AssignAppRolesRequest {
  userId: string;
  appId: string;
  roleIds: string[];
}

export interface AssignAppPortfoliosRequest {
  userId: string;
  appId: string;
  portfolioIds: string[];
}

export interface UserStats {
  total: number;
  active: number;
  inactive: number;
  internal: number;
  external: number;
}
