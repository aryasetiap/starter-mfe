import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface RouteModuleMapping {
  backendRouteId: string;
  frontendModuleId: string;
}

export interface SaveRouteModuleMappingRequest {
  frontendModuleId: string;
  backendRouteIds: string[];
}

export interface RouteDetail {
  id: string;
  key: string;
  matchingKey: string;
  httpMethod: string;
  routeName: string;
  controllerId: string;
  controllerName: string;
}

export interface ModuleRoutesResponse {
  routeIds: string[];
  routeDetails: RouteDetail[];
}

@Injectable({
  providedIn: 'root'
})
export class RouteModuleService {
  private apiUrl = environment.apiUrl.replace('/api', '') + '/Backend/route-modules';

  constructor(private http: HttpClient) {}

  // Get routes assigned to a module (returns IDs + full details)
  getRoutesByModuleId(moduleId: string): Observable<ModuleRoutesResponse> {
    return this.http.get<ModuleRoutesResponse>(`${this.apiUrl}/module/${moduleId}`);
  }

  // Save route assignments for a module
  saveRouteModuleMapping(request: SaveRouteModuleMappingRequest): Observable<void> {
    return this.http.post<void>(this.apiUrl, request);
  }

  // Delete a specific mapping
  deleteMapping(backendRouteId: string, frontendModuleId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${backendRouteId}/${frontendModuleId}`);
  }
}
