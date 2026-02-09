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
    path: '/mod-x/dashboard'
  },
  {
    label: 'Setup Guide',
    icon: 'book',
    path: '/mod-x/setup-guide'
  },
  {
    label: 'Users',
    icon: 'person',
    path: '/mod-x/users'
  },
  {
    label: 'Roles',
    icon: 'verified_user',
    path: '/mod-x/roles'
  },
  {
    label: 'Policies',
    icon: 'policy',
    path: '/mod-x/policies'
  },
  {
    label: 'Applications',
    icon: 'apps',
    path: '/mod-x/apps'
  },
  {
    label: 'Portfolios',
    icon: 'folder',
    path: '/mod-x/portfolios'
  }
];
