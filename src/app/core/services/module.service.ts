import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import type {
  FrontendModuleDetail,
  FrontendModuleListParams,
  FrontendModuleListResponse,
  CreateFrontendModule
} from '../models/module.model';

@Injectable({
  providedIn: 'root'
})
export class ModuleService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/Frontend/modules`;

  listModules(params: FrontendModuleListParams): Observable<FrontendModuleListResponse> {
    let httpParams = new HttpParams()
      .set('app_id', params.app_id)
      .set('page', params.page?.toString() || '1')
      .set('page_size', params.page_size?.toString() || '10')
      .set('sort_by', params.sort_by || 'id')
      .set('sort_order', params.sort_order || 'Descending');

    if (params.q) {
      httpParams = httpParams.set('q', params.q);
    }

    if (params.parent_id) {
      httpParams = httpParams.set('parent_id', params.parent_id);
    }

    if (params.show_root !== undefined) {
      httpParams = httpParams.set('show_root', params.show_root.toString());
    }

    return this.http.get<FrontendModuleListResponse>(this.apiUrl, { params: httpParams });
  }

  getModule(moduleId: string): Observable<FrontendModuleDetail> {
    return this.http.get<FrontendModuleDetail>(`${this.apiUrl}/${moduleId}`);
  }

  createModule(data: CreateFrontendModule): Observable<FrontendModuleDetail> {
    return this.http.post<FrontendModuleDetail>(this.apiUrl, data);
  }

  updateModule(moduleId: string, data: CreateFrontendModule): Observable<FrontendModuleDetail> {
    return this.http.put<FrontendModuleDetail>(`${this.apiUrl}/${moduleId}`, data);
  }

  deleteModule(moduleId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${moduleId}`);
  }
}
