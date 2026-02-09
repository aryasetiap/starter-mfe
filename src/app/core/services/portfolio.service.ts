import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Portfolio, CreatePortfolio, PortfolioWithStats } from '../models/portfolio.model';
import { environment } from '../../../environments/environment';

/**
 * Portfolio Service
 * 
 * Handles all Portfolio-related API calls
 */
@Injectable({
  providedIn: 'root'
})
export class PortfolioService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/portfolio`;

  /**
   * Get all portfolios (flat list)
   */
  listPortfolios(params?: {
    keyword?: string;
    page?: number;
    pageSize?: number;
  }): Observable<{ items: Portfolio[]; total: number }> {
    let httpParams = new HttpParams();
    if (params?.keyword) httpParams = httpParams.set('q', params.keyword);
    if (params?.page) httpParams = httpParams.set('page', params.page);
    if (params?.pageSize) httpParams = httpParams.set('page_size', params.pageSize);

    return this.http.get<any>(this.baseUrl, { params: httpParams }).pipe(
      map(response => ({
        items: response.data || [],
        total: response.total || 0
      }))
    );
  }

  /**
   * Get portfolio tree (hierarchical)
   */
  getPortfolioTree(): Observable<Portfolio[]> {
    return this.http.get<Portfolio[]>(`${this.baseUrl}/tree`);
  }

  /**
   * Get single portfolio by ID
   */
  getPortfolio(id: string): Observable<Portfolio> {
    return this.http.get<Portfolio>(`${this.baseUrl}/${id}`);
  }

  /**
   * Create new portfolio
   */
  createPortfolio(data: CreatePortfolio): Observable<Portfolio> {
    return this.http.post<Portfolio>(this.baseUrl, data);
  }

  /**
   * Update portfolio
   */
  updatePortfolio(id: string, data: CreatePortfolio): Observable<Portfolio> {
    return this.http.put<Portfolio>(`${this.baseUrl}/${id}`, data);
  }

  /**
   * Delete portfolio (soft delete)
   */
  deletePortfolio(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  /**
   * Get portfolio with statistics
   */
  getPortfolioStats(id: string): Observable<PortfolioWithStats> {
    return this.http.get<PortfolioWithStats>(`${this.baseUrl}/${id}/stats`);
  }

  /**
   * Get portfolios available to current user
   */
  getMyPortfolios(): Observable<Portfolio[]> {
    return this.http.get<Portfolio[]>(`${this.baseUrl}/my-portfolios`);
  }
}
