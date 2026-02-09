import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface BackendControllerItem {
  id: string;
  key: string;
  name: string;
}

export interface BackendRouteItem {
  id: string;
  key: string;
  matchingKey: string;
  httpMethod: string;
  routeName: string;
  controllerId: string;
  controllerName: string;
}

export interface ListBackendControllerParams {
  app_id: string;
  page?: number;
  page_size?: number;
  q?: string;
}

export interface BackendControllerListResponse {
  currentPage: number;
  pageSize: number;
  totalPages: number;
  totalRecords: number;
  itemsCount: number;
  items: BackendControllerItem[];
}

export interface CreateBackendController {
  appId: string;
  key: string;
  name: string;
}

export interface ListBackendRouteParams {
  app_id?: string;
  controller_id?: string;
  page?: number;
  page_size?: number;
  q?: string;
}

export interface BackendRouteListResponse {
  currentPage: number;
  pageSize: number;
  totalPages: number;
  totalRecords: number;
  itemsCount: number;
  items: BackendRouteItem[];
}

@Injectable({
  providedIn: 'root'
})
export class ControllerService {
  private readonly http = inject(HttpClient);
  // Backend controller uses [Route("[controller]")] without /api prefix
  private readonly baseUrl = environment.apiUrl.replace('/api', '');
  private readonly apiUrl = `${this.baseUrl}/Backend/controllers`;

  listControllers(params: ListBackendControllerParams): Observable<BackendControllerListResponse> {
    let httpParams = new HttpParams();
    
    if (params.app_id) httpParams = httpParams.set('app_id', params.app_id);
    if (params.page) httpParams = httpParams.set('page', params.page.toString());
    if (params.page_size) httpParams = httpParams.set('page_size', params.page_size.toString());
    if (params.q) httpParams = httpParams.set('q', params.q);

    return this.http.get<BackendControllerListResponse>(this.apiUrl, { params: httpParams });
  }

  assignControllersToApp(appId: string, controllerIds: string[]): Observable<void> {
    return this.http.patch<void>(`${this.baseUrl}/Backend/controllers/assign`, {
      appId,
      controllers: controllerIds
    });
  }

  deleteController(controllerId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${controllerId}`);
  }

  listRoutes(params: ListBackendRouteParams): Observable<BackendRouteListResponse> {
    let httpParams = new HttpParams();
    
    if (params.app_id) httpParams = httpParams.set('app_id', params.app_id);
    if (params.controller_id) httpParams = httpParams.set('controller_id', params.controller_id);
    if (params.page) httpParams = httpParams.set('page', params.page.toString());
    if (params.page_size) httpParams = httpParams.set('page_size', params.page_size.toString());
    if (params.q) httpParams = httpParams.set('q', params.q);

    return this.http.get<BackendRouteListResponse>(`${this.baseUrl}/Backend/routes`, { params: httpParams });
  }
}
