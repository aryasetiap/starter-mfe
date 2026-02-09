# Backend Route - Frontend Module Mapping

## Overview
Implementasi permission mapping antara Backend Routes dan Frontend Modules untuk mengontrol akses endpoint berdasarkan hak akses user pada modul frontend.

## Architecture

### Database Structure (ERD Reference)
```
frontend_modules (1) ----< (N) backend_route_frontend_module (N) >---- (1) backend_routes
```

Junction table `backend_route_frontend_module` menyimpan many-to-many relationship:
- `backend_route_id` → ID dari backend route
- `frontend_module_id` → ID dari frontend module

### Flow
1. User memiliki Role
2. Role memiliki Permissions (frontend module access)
3. Frontend Module ter-mapping ke Backend Routes
4. Saat user akses backend, sistem cek apakah user punya permission ke module yang ter-mapping dengan route tersebut

## Implementation

### 1. Services

#### RouteModuleService (`route-module.service.ts`)
Service untuk manage mapping antara routes dan modules.

**Methods:**
- `getRoutesByModuleId(moduleId: string): Observable<string[]>` - Get daftar route IDs yang assigned ke module
- `saveRouteModuleMapping(request)` - Save route assignments untuk module
- `deleteMapping(routeId, moduleId)` - Delete specific mapping

**API Endpoints:**
- `GET /Backend/route-modules/module/{moduleId}` - Get routes by module ID
- `POST /Backend/route-modules` - Save mappings
- `DELETE /Backend/route-modules/{routeId}/{moduleId}` - Delete mapping

#### ControllerService Updates
Ditambahkan:
- `BackendRouteItem` interface
- `ListBackendRouteParams` interface
- `BackendRouteListResponse` interface
- `listRoutes()` method untuk fetch backend routes

### 2. App Form Component

#### New Properties
```typescript
backendRoutes = signal<BackendRouteItem[]>([]);
loadingBackendRoutes = signal(false);
groupedRoutes = signal<{ controllerName: string; routes: BackendRouteItem[] }[]>([]);
```

#### Module Form Updates
Ditambahkan field:
```typescript
backendRouteIds: [[]]  // Array of selected route IDs
```

#### New Methods

**loadBackendRoutes(appId: string)**
- Load semua backend routes untuk app
- Group routes by controller name
- Set ke `groupedRoutes` signal untuk display

**onEditModule(module)**
- Load module data
- Fetch assigned routes via `routeModuleService.getRoutesByModuleId()`
- Populate form dengan route IDs

**handleModuleModalOk()**
- Save module data
- Jika ada backend routes dipilih, save mapping via `routeModuleService.saveRouteModuleMapping()`
- Handle success/error states

**getHttpMethodColor(method: string)**
- Helper untuk warna badge HTTP method
- GET=blue, POST=green, PUT=orange, DELETE=red, PATCH=purple

### 3. Template Updates

#### Module Modal - Backend Routes Section
```html
<nz-form-item>
  <nz-form-label>Assigned Backend Routes</nz-form-label>
  <nz-form-control>
    <nz-select
      formControlName="backendRouteIds"
      nzMode="multiple"
      nzPlaceHolder="Select backend routes"
      nzAllowClear
      nzShowSearch
      [nzLoading]="loadingBackendRoutes()">
      <nz-option-group *ngFor="let group of groupedRoutes()" [nzLabel]="group.controllerName">
        <nz-option *ngFor="let route of group.routes" [nzValue]="route.id" [nzLabel]="...">
          <div style="display: flex; justify-content: space-between;">
            <span>{{ route.name }}</span>
            <nz-tag [nzColor]="getHttpMethodColor(route.httpMethod)">
              {{ route.httpMethod }}
            </nz-tag>
          </div>
        </nz-option>
      </nz-option-group>
    </nz-select>
  </nz-form-control>
</nz-form-item>
```

**Features:**
- Multi-select dropdown
- Grouped by controller name
- Display route name + HTTP method badge
- Search functionality
- Loading state

## Usage

### For Frontend Developers

1. **Create/Edit Frontend Module**
   - Navigate to Apps → Select Backend App → Edit
   - Click "Add Module" or "Edit" existing module
   - Scroll to "Assigned Backend Routes" section
   - Select routes yang boleh diakses oleh user dengan permission module ini

2. **Route Selection**
   - Routes dikelompokkan per controller
   - Setiap route menampilkan: nama + HTTP method badge
   - Bisa pilih multiple routes
   - Searchable untuk cari route cepat

### For Backend Developers

Backend perlu implement authorization check:
```csharp
// Pseudocode
if (user.HasPermissionToModuleThatMapsToRoute(currentRoute)) {
    // Allow access
} else {
    // Return 403 Forbidden
}
```

## Data Flow Example

### Scenario: User wants to access GET /api/Users/list

1. **User Info:**
   - Username: john.doe
   - Role: Admin
   - Permissions: ["user-management:read", "dashboard:read"]

2. **Module Mapping:**
   - Module: "User Management" (key: user-management)
   - Permissions required: ["user-management:read"]
   - Assigned Routes: 
     - GET /api/Users/list ✅
     - POST /api/Users/create ❌
     - DELETE /api/Users/{id} ❌

3. **Authorization Check:**
   ```
   Does user have "user-management:read" permission? → YES
   Is route "GET /api/Users/list" mapped to "User Management"? → YES
   → ALLOW ACCESS
   ```

4. **Unauthorized Example:**
   ```
   Route: POST /api/Users/create
   User has "user-management:read" but route requires "user-management:write"
   OR route not mapped to any module user has permission to
   → DENY ACCESS (403)
   ```

## Backend API Requirements

Backend API harus menyediakan:

### 1. List Routes Endpoint
```
GET /Backend/routes?app_id={appId}&controller_id={controllerId}&page=1&page_size=100
Response:
{
  "items": [
    {
      "id": "route-uuid",
      "key": "user:list",
      "name": "List Users",
      "matchingKey": "/api/Users/list",
      "httpMethod": "GET",
      "controllerId": "controller-uuid",
      "controllerName": "UserController"
    }
  ],
  "totalRecords": 10
}
```

### 2. Get Routes by Module
```
GET /Backend/route-modules/module/{moduleId}
Response: ["route-id-1", "route-id-2"]
```

### 3. Save Route-Module Mapping
```
POST /Backend/route-modules
Body:
{
  "frontendModuleId": "module-uuid",
  "backendRouteIds": ["route-id-1", "route-id-2"]
}
```

### 4. Delete Mapping
```
DELETE /Backend/route-modules/{routeId}/{moduleId}
```

## Testing Checklist

- [ ] Load backend routes saat edit backend app
- [ ] Routes digroup by controller name
- [ ] HTTP method badge colors sesuai (GET=blue, POST=green, dll)
- [ ] Search routes works
- [ ] Select multiple routes works
- [ ] Edit module: load existing route assignments
- [ ] Save module dengan routes: mapping tersimpan
- [ ] Save module tanpa routes: tidak error
- [ ] Deselect routes: mapping dihapus
- [ ] Loading states display correctly

## Future Enhancements

### Phase 2: Visual Permission Matrix
- Separate page untuk manage permissions
- Matrix view: rows=modules, columns=routes
- Bulk assign/unassign
- Filter by controller
- Export permission report

### Phase 3: Permission Audit
- Log siapa assign permission
- Track perubahan
- Audit trail untuk compliance

### Phase 4: Route Testing
- Test route access dari UI
- Simulate user permissions
- Debug authorization issues

## Troubleshooting

### Routes tidak muncul
1. Pastikan backend app sudah ada controllers
2. Pastikan controllers punya routes
3. Check API endpoint `/Backend/routes?app_id={id}`
4. Check browser console untuk errors

### Mapping tidak tersimpan
1. Check API endpoint `/Backend/route-modules`
2. Verify request payload format
3. Check backend logs untuk errors
4. Ensure junction table exists

### Routes tidak ter-group
1. Pastikan `controllerName` ada di response API
2. Check `loadBackendRoutes()` grouping logic
3. Verify `groupedRoutes` signal populated

## Related Files

- `/iam.mfe/src/app/core/services/route-module.service.ts`
- `/iam.mfe/src/app/core/services/controller.service.ts`
- `/iam.mfe/src/app/features/app/app-form/app-form.component.ts`
- `/iam.mfe/src/app/features/app/app-form/app-form.component.html`
- Backend: `/Backend/route-modules` endpoints
- Backend: `backend_route_frontend_module` table
