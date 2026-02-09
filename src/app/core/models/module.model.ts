export interface FrontendModule {
  moduleId: string;
  key: string;
  name: string;
  appId: string;
  parentId: string | null;
  parentName?: string;
  path?: string | null;
  order: number;
  icon?: string | null;
  permissions?: string[] | null;
  visible: boolean;
  createdDate: string;
  modifiedDate: string;
}

export interface FrontendModuleDetail {
  moduleId: string;
  key: string;
  name: string;
  appId: string;
  parentModuleId: string | null;
  path?: string | null;
  order: number;
  icon?: string | null;
  permissions?: string[] | null;
  visible: boolean;
  createdDate: string;
  createdBy: string;
  modifiedDate: string;
  modifiedBy: string;
}

export interface FrontendModuleItem {
  moduleId: string;
  key: string;
  name: string;
  parentId: string | null;
  parentName: string | null;
  hasChildren: boolean;
  path?: string | null;
  order: number;
  icon?: string | null;
  permissions?: string[] | null;
  visible: boolean;
}

export interface ModuleTreeNode extends FrontendModuleItem {
  children?: ModuleTreeNode[];
  expanded?: boolean;
  level?: number;
  loading?: boolean;
}

export interface CreateFrontendModule {
  appId: string;
  key: string;
  name: string;
  parentModuleId?: string | null;
  path?: string | null;
  order: number;
  icon?: string | null;
  permissions?: string[] | null;
  visible: boolean;
}

export interface FrontendModuleListParams {
  app_id: string;
  parent_id?: string;
  show_root?: boolean;
  q?: string;
  page?: number;
  page_size?: number;
  sort_by?: string;
  sort_order?: 'Ascending' | 'Descending';
}

export interface FrontendModuleListResponse {
  currentPage: number;
  pageSize: number;
  totalPages: number;
  totalRecords: number;
  itemsCount: number;
  items: FrontendModuleItem[];
}
