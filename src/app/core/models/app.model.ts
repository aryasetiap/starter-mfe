/**
 * App Model
 * 
 * Domain models for Application entity
 * Maps to backend DTOs from AppSchema.cs
 */

export interface App {
  appId: string;  // Backend uses AppId
  key: string;
  name: string;
  type: 'Backend' | 'Frontend';
  status: 'Active' | 'Inactive';
  createdDate: string;
  modifiedDate: string;
}

export interface AppListParams {
  page: number;
  pageSize: number;
  search?: string;
  status?: 'Active' | 'Inactive';
  type?: 'Frontend' | 'Backend';
}

export interface AppListResponse {
  currentPage: number;
  pageSize: number;
  totalPages: number;
  totalRecords: number;
  itemsCount: number;
  items: App[];
}

export interface CreateAppRequest {
  key: string;
  name: string;
  type: 'Backend' | 'Frontend';
  status: 'Active' | 'Inactive';
}

export interface UpdateAppRequest {
  key: string;
  name: string;
  type: 'Backend' | 'Frontend';
  status: 'Active' | 'Inactive';
}
