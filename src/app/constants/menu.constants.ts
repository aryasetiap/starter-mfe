export interface MenuItem {
  label: string;
  icon: string;
  path?: string;
  children?: MenuItem[];
  expanded?: boolean;
}

/**
 * IAM sidebar menu items
 */
export const MENU_ITEMS: MenuItem[] = [
  {
    label: 'Dashboard',
    icon: 'home',
    path: '/iam/dashboard'
  },
  {
    label: 'Users',
    icon: 'person',
    path: '/iam/users'
  },
  {
    label: 'Roles',
    icon: 'verified_user',
    path: '/iam/roles'
  },
  {
    label: 'Policies',
    icon: 'policy',
    path: '/iam/policies'
  },
  {
    label: 'Applications',
    icon: 'apps',
    path: '/iam/apps'
  },
  {
    label: 'Portfolios',
    icon: 'folder',
    path: '/iam/portfolios'
  }
];
