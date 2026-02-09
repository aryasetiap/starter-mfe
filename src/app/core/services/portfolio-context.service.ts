import { Injectable, signal, computed, effect } from '@angular/core';
import { Portfolio } from '../models/portfolio.model';

/**
 * Portfolio Context Service
 * 
 * Manages global portfolio (tenant) selection for multi-tenancy filtering
 * All data lists should respect the selected portfolio context
 */
@Injectable({
  providedIn: 'root'
})
export class PortfolioContextService {
  // Selected portfolio for filtering (null = show all)
  private readonly _selectedPortfolio = signal<Portfolio | null>(null);
  
  // Public read-only signals
  readonly selectedPortfolio = this._selectedPortfolio.asReadonly();
  
  // Computed: Is filtering active?
  readonly hasActiveFilter = computed(() => this._selectedPortfolio() !== null);
  
  // Computed: Display name for breadcrumb/header
  readonly contextDisplayName = computed(() => {
    const portfolio = this._selectedPortfolio();
    return portfolio ? portfolio.name : 'All Portfolios';
  });
  
  // Computed: Portfolio ID for API filters
  readonly portfolioId = computed(() => {
    const portfolio = this._selectedPortfolio();
    return portfolio?.id ?? null;
  });

  constructor() {
    // Log context changes (for debugging)
    effect(() => {
      const portfolio = this._selectedPortfolio();
      console.log('[PortfolioContext] Changed to:', portfolio?.name ?? 'All');
    });
    
    // Load from localStorage on init
    this.loadFromStorage();
  }

  /**
   * Set portfolio context (tenant switcher)
   */
  setPortfolio(portfolio: Portfolio | null): void {
    this._selectedPortfolio.set(portfolio);
    this.saveToStorage();
  }

  /**
   * Clear filter (show all portfolios)
   */
  clearFilter(): void {
    this._selectedPortfolio.set(null);
    this.saveToStorage();
  }

  /**
   * Get query params for API calls
   */
  getFilterParams(): { portfolioId?: string } {
    const id = this.portfolioId();
    return id ? { portfolioId: id } : {};
  }

  /**
   * Check if current context matches portfolio
   */
  isSelected(portfolioId: string): boolean {
    return this.portfolioId() === portfolioId;
  }

  /**
   * Persist to localStorage
   */
  private saveToStorage(): void {
    const portfolio = this._selectedPortfolio();
    if (portfolio) {
      localStorage.setItem('iam_portfolio_context', JSON.stringify({
        id: portfolio.id,
        key: portfolio.key,
        name: portfolio.name
      }));
    } else {
      localStorage.removeItem('iam_portfolio_context');
    }
  }

  /**
   * Load from localStorage
   */
  private loadFromStorage(): void {
    try {
      const stored = localStorage.getItem('iam_portfolio_context');
      if (stored) {
        const data = JSON.parse(stored);
        // Note: This is partial data, full portfolio will be loaded by component
        console.log('[PortfolioContext] Restored from storage:', data.name);
      }
    } catch (error) {
      console.error('[PortfolioContext] Failed to load from storage:', error);
    }
  }
}
