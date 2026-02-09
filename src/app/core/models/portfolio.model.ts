/**
 * Portfolio entity representing organizational units
 * Used for multi-tenancy filtering across IAM system
 */
export interface Portfolio {
  id: string;
  key: string;
  name: string;
  description?: string;
  
  // Hierarchical structure
  parentPortfolioId?: string;
  parentPortfolio?: Portfolio;
  subPortfolios?: Portfolio[];
  level: number; // 0 = root, 1 = child, etc.
  
  // Audit fields
  isDeleted: boolean;
  createdBy: string;
  modifiedBy: string;
  createdDate: string; // ISO string from backend
  modifiedDate: string; // ISO string from backend
}

/**
 * DTO for creating/updating portfolio
 */
export interface CreatePortfolio {
  key: string;
  name: string;
  description?: string;
  parentPortfolioId?: string;
}

/**
 * Portfolio with user count for display
 */
export interface PortfolioWithStats extends Portfolio {
  userCount: number;
  subPortfolioCount: number;
}

/**
 * Portfolio tree node for nz-tree
 */
export interface PortfolioTreeNode {
  title: string;
  key: string;
  portfolioId: string;
  level: number;
  expanded: boolean;
  children?: PortfolioTreeNode[];
  isLeaf: boolean;
  icon?: string;
}
