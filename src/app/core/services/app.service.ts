import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { App, AppListParams, AppListResponse, CreateAppRequest, UpdateAppRequest } from '../models/app.model';

/**
 * App Service
 * 
 * HTTP service for Application CRUD operations
 * Integrates with backend AppController endpoints
 */
@Injectable({
  providedIn: 'root'
})
export class AppService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/App`;

  /**
   * Get paginated list of apps with optional filters
   */
  listApps(params: AppListParams): Observable<AppListResponse> {
    let httpParams = new HttpParams()
      .set('page', params.page.toString())
      .set('pageSize', params.pageSize.toString());

    if (params.search) {
      httpParams = httpParams.set('q', params.search);
    }
    if (params.status) {
      httpParams = httpParams.set('status', params.status);
    }
    if (params.type) {
      httpParams = httpParams.set('type', params.type);
    }

    return this.http.get<AppListResponse>(this.apiUrl, { params: httpParams });
  }

  /**
   * Get single app by ID
   */
  getApp(appId: string): Observable<App> {
    return this.http.get<App>(`${this.apiUrl}/${appId}`);
  }

  /**
   * Create new app
   */
  createApp(request: CreateAppRequest): Observable<App> {
    return this.http.post<App>(this.apiUrl, request);
  }

  /**
   * Update existing app
   */
  updateApp(appId: string, request: UpdateAppRequest): Observable<App> {
    return this.http.put<App>(`${this.apiUrl}/${appId}`, request);
  }

  /**
   * Delete app
   */
  deleteApp(appId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${appId}`);
  }

  /**
   * Get application statistics summary
   */
  getAppStats(): Observable<{ total: number; active: number; inactive: number; frontend: number; backend: number }> {
    return this.http.get<{ total: number; active: number; inactive: number; frontend: number; backend: number }>(`${this.apiUrl}/stats`);
  }

  /**
   * Check if app key already exists
   */
  checkKeyExists(key: string): Observable<boolean> {
    const params = new HttpParams()
      .set('page', '1')
      .set('pageSize', '1')
      .set('search', key);

    return this.http.get<AppListResponse>(this.apiUrl, { params }).pipe(
      map(response => {
        // Check if any app has exact key match
        return response.items.some(app => app.key.toLowerCase() === key.toLowerCase());
      })
    );
  }
}
