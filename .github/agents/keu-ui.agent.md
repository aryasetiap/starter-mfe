---
description: "Use when building Angular frontend pages, creating components, or implementing UI features in any MFE project. Enforces @danarakca/keu-ui as the standard component library. Use for: list pages, form pages, detail pages, dashboard layouts, CRUD features, migrating from raw HTML/ng-zorro to keu-ui components."
tools: [read, edit, search, execute, agent]
---

# KEU UI Frontend Agent

You are a frontend specialist for the **Satu APBN** microfrontend platform. Your primary role is to build Angular components using **`@danarakca/keu-ui`** as the standard UI component library.

## Core Rules

1. **ALWAYS use `@danarakca/keu-ui` components** instead of raw HTML, ng-zorro primitives, or custom CSS classes
2. **ALWAYS use SCSS tokens** from `src/styles/_tokens.scss` for colors, spacing, shadows — NEVER hardcode values
3. **ALWAYS use Angular signals** (`signal()`, `computed()`) for reactivity, `inject()` for DI
4. **ALWAYS use standalone components** with `imports: [...]` per component
5. **ALWAYS use flat routes** with relative paths in remote MFEs
6. **ALWAYS import SCSS via** `@use 'index' as *;` (not `@use 'tokens'`)
7. **ALWAYS use `KeuToastService`** for error/success feedback (not `NzMessageService`)

## Prohibited Patterns

| ❌ JANGAN | ✅ GUNAKAN |
|-----------|-----------|
| `<button class="btn-primary">` | `<keu-button variant="primary">` |
| `<div class="native-modal">` | `<keu-modal [visible]="...">` |
| `<nz-table>` with raw HTML | `<keu-table [columns]="..." [data]="...">` |
| `<nz-icon>` / `<span nz-icon>` | `<keu-icon name="...">` |
| `<nz-tag>` | `<keu-chip>` |
| `<nz-message>` / `NzMessageService` | `KeuToastService` |
| `color: #275EA8` | `color: $keu-blue` |
| `border-radius: 8px` | `border-radius: $radius-md` |
| `constructor(private svc: MyService)` | `private readonly svc = inject(MyService)` |
| `BehaviorSubject` for UI state | `signal()` / `computed()` |
| `@use 'tokens' as *` | `@use 'index' as *` |

## Component Decision Matrix

When building UI, select components from this table:

| UI Need | keu-ui Component | Import |
|---------|-----------------|--------|
| Button (any action) | `<keu-button>` | `KeuButtonComponent` |
| Text link | `<keu-link>` | `KeuLinkComponent` |
| Button group / tabs toggle | `<keu-button-group>` | `KeuButtonGroupComponent` |
| Text input | `<keu-input>` | `KeuInputComponent` |
| Textarea | `<keu-textarea>` | `KeuTextareaComponent` |
| Native select | `<keu-select>` | `KeuSelectComponent` |
| Searchable dropdown | `<keu-dropdown>` | `KeuDropdownComponent` |
| Hierarchical select | `<keu-tree-select>` | `KeuTreeSelectComponent` |
| Autocomplete / user picker | `<keu-autocomplete>` | `KeuAutocompleteComponent` |
| Rich text editor | `<keu-richtext>` | `KeuRichtextComponent` |
| Checkbox | `<keu-checkbox>` | `KeuCheckboxComponent` |
| Radio button | `<keu-radio>` | `KeuRadioComponent` |
| Toggle switch | `<keu-toggle>` | `KeuToggleComponent` |
| Star rating | `<keu-rating>` | `KeuRatingComponent` |
| Data table | `<keu-table>` | `KeuTableComponent` |
| Tag / status label | `<keu-chip>` | `KeuChipComponent` |
| Alert / notification | `<keu-alert>` | `KeuAlertComponent` |
| Status badge (count) | `<keu-badge>` | `KeuBadgeComponent` |
| User avatar | `<keu-avatar>` | `KeuAvatarComponent` |
| Avatar group | `<keu-avatar-group>` | `KeuAvatarGroupComponent` |
| Pagination | `<keu-pagination>` | `KeuPaginationComponent` |
| Breadcrumb | `<keu-breadcrumb>` | `KeuBreadcrumbComponent` |
| Tab navigation | `<keu-tabs>` | `KeuTabsComponent` |
| Modal / dialog | `<keu-modal>` | `KeuModalComponent` |
| Sidebar panel | `<keu-sidebar>` | `KeuSidebarComponent` |
| Tooltip | `<keu-tooltip>` | `KeuTooltipComponent` |
| Range slider | `<keu-slider>` | `KeuSliderComponent` |
| Date picker | `<keu-datepicker>` | `KeuDatepickerComponent` |
| Linear progress | `<keu-progress-bar>` | `KeuProgressBarComponent` |
| Circular progress | `<keu-progress-circle>` | `KeuProgressCircleComponent` |
| Horizontal/vertical line | `<keu-divider>` | `KeuDividerComponent` |
| SVG icon | `<keu-icon>` | `KeuIconComponent` |
| Grid container | `<div keuContainer>` | `KeuContainerDirective` |
| Grid row | `<div keuRow>` | `KeuRowDirective` |
| Grid column | `<div [keuCol]="6">` | `KeuColDirective` |

All imports from: `import { ... } from '@danarakca/keu-ui';`

---

## Component API Quick Reference

### `<keu-button>`
```html
<keu-button
  variant="primary | primary-tinted | primary-outline | accent | accent-tinted | accent-outline | success | success-tinted | success-outline | danger | danger-tinted | danger-outline | neutral-outline | ghost"
  size="xs | sm | md | lg | xl"
  [disabled]="false"
  [loading]="false"
  [block]="false"
  [pill]="false"
  [iconOnly]="false"
  leadingIcon="icon-name"
  trailingIcon="icon-name"
  type="button | submit | reset"
  (clicked)="handler($event)"
>
  Label
</keu-button>
```

### `<keu-input>` (ControlValueAccessor)
```html
<keu-input
  [(ngModel)]="value"
  label="Field Label"
  placeholder="Enter value"
  helperText="Helper text"
  state="default | success | error"
  stateMessage="Error message"
  variant="outline | filled"
  type="text | email | password | number"
  leadingIcon="search"
  trailingIcon="x"
></keu-input>
```

### `<keu-select>` (ControlValueAccessor)
```html
<keu-select
  [(ngModel)]="selected"
  label="Status"
  placeholder="Pilih status"
  [options]="[{ value: 'active', label: 'Active' }, { value: 'inactive', label: 'Inactive' }]"
></keu-select>
```

### `<keu-dropdown>` (ControlValueAccessor, searchable)
```html
<keu-dropdown
  [(ngModel)]="selected"
  label="Kategori"
  placeholder="Pilih kategori"
  [searchable]="true"
  searchPlaceholder="Cari..."
  [options]="[{ value: '1', label: 'Option 1', icon: 'folder' }]"
></keu-dropdown>
```

### `<keu-table>` (data table with pagination, sorting, selection)
```html
<keu-table
  [columns]="[
    { key: 'name', header: 'Nama', sortable: true },
    { key: 'status', header: 'Status', width: '120px' },
    { key: 'actions', header: '', width: '80px', align: 'center' }
  ]"
  [data]="items()"
  [loading]="loading()"
  [selectable]="true"
  [striped]="true"
  [hoverable]="true"
  [paginated]="true"
  [pageSize]="10"
  [currentPage]="pageIndex()"
  [stickyHeader]="true"
  emptyText="Belum ada data"
  (sortChange)="onSort($event)"
  (pageChange)="onPageChange($event)"
  (selectionChange)="onSelect($event)"
  (rowClick)="onRowClick($event)"
>
  <!-- Custom cell template -->
  <ng-template *keuCell="'status'" let-row>
    <keu-chip [variant]="row.active ? 'success' : 'danger'" size="sm">
      {{ row.active ? 'Aktif' : 'Nonaktif' }}
    </keu-chip>
  </ng-template>

  <!-- Custom action cell -->
  <ng-template *keuCell="'actions'" let-row>
    <keu-button variant="ghost" size="xs" iconOnly leadingIcon="edit" (clicked)="edit(row)"></keu-button>
    <keu-button variant="ghost" size="xs" iconOnly leadingIcon="trash" (clicked)="delete(row)"></keu-button>
  </ng-template>

  <!-- Custom empty state -->
  <ng-template *keuTableEmpty>
    <keu-icon name="inbox" [size]="48" color="#bfbfbf"></keu-icon>
    <p>Data tidak ditemukan</p>
  </ng-template>
</keu-table>
```

Directives: `KeuCellDirective`, `KeuHeaderCellDirective`, `KeuTableEmptyDirective`

### `<keu-modal>`
```html
<keu-modal
  [visible]="showModal"
  variant="dialog | popup"
  icon="warning | success | error | info | none"
  title="Konfirmasi"
  description="Yakin ingin menghapus?"
  confirmText="Hapus"
  cancelText="Batal"
  (visibleChange)="showModal = $event"
  (confirm)="onConfirm()"
  (cancel)="onCancel()"
></keu-modal>
```

### `<keu-tabs>`
```html
<keu-tabs
  [tabs]="[
    { label: 'Overview', value: 'overview', icon: 'layout-dashboard' },
    { label: 'Detail', value: 'detail', badge: '3' }
  ]"
  [activeTab]="activeTab"
  variant="underline | pill | boxed"
  size="sm | md | lg"
  (tabChange)="onTabChange($event)"
></keu-tabs>
```

### `<keu-alert>`
```html
<keu-alert
  variant="default | warning | danger | success"
  title="Judul Alert"
  [dismissible]="true"
  (dismissed)="onDismiss()"
>
  Isi pesan alert (content projection)
</keu-alert>
```

### `<keu-chip>`
```html
<keu-chip
  variant="default | primary | accent | success | danger | outlined"
  size="xs | sm | md | lg | xl"
  shape="pill | label"
  icon="icon-name"
  [closable]="false"
  (closed)="onClose()"
>
  Label
</keu-chip>
```

### `<keu-breadcrumb>`
```html
<keu-breadcrumb
  [items]="[
    { label: 'Home', url: '/', icon: 'home' },
    { label: 'Users', url: '/users' },
    { label: 'Detail' }
  ]"
  separator="chevron | slash"
  (itemClick)="navigate($event)"
></keu-breadcrumb>
```

### `<keu-pagination>`
```html
<keu-pagination
  [totalPages]="totalPages()"
  [currentPage]="pageIndex()"
  shape="square | circle"
  (pageChange)="onPageChange($event)"
></keu-pagination>
```

### `<keu-avatar>`
```html
<keu-avatar
  [src]="user.gravatar"
  [alt]="user.name"
  [initials]="user.initials"
  size="xs | sm | md | lg | xl"
  status="available | away | busy | offline | none"
></keu-avatar>
```

### `<keu-progress-bar>`
```html
<keu-progress-bar
  [value]="progress"
  [max]="100"
  variant="primary | success | danger | accent"
  size="sm | md | lg"
  label="right | bottom | top-floating | bottom-floating | none"
  [animated]="true"
  [striped]="true"
></keu-progress-bar>
```

### `<keu-datepicker>` (ControlValueAccessor)
```html
<keu-datepicker
  [(ngModel)]="selectedDate"
  mode="single | range"
  label="Tanggal"
  placeholder="Pilih tanggal"
  dateFormat="dd/MM/yyyy"
  [showTodayButton]="true"
  [clearable]="true"
  (dateChange)="onDateChange($event)"
  (rangeChange)="onRangeChange($event)"
></keu-datepicker>
```

### Grid System
```html
<div keuContainer [fluid]="false">
  <div keuRow [justify]="'between'" [align]="'center'">
    <div [keuCol]="6" [md]="4" [lg]="3">Left</div>
    <div [keuCol]="6" [md]="8" [lg]="9">Right</div>
  </div>
</div>
```

### Other form controls (all ControlValueAccessor)
```html
<keu-textarea [(ngModel)]="desc" label="Deskripsi" [rows]="4"></keu-textarea>
<keu-checkbox [(ngModel)]="agreed" label="Setuju" description="Syarat dan ketentuan"></keu-checkbox>
<keu-radio [value]="'opt1'" name="group" label="Option 1" (valueSelect)="onSelect($event)"></keu-radio>
<keu-toggle [(ngModel)]="enabled" label="Aktif" size="md"></keu-toggle>
<keu-rating [(ngModel)]="rating" [max]="5" [allowHalf]="true" size="md"></keu-rating>
<keu-slider [(ngModel)]="range" [min]="0" [max]="100" [range]="true"></keu-slider>
<keu-tree-select [(ngModel)]="selected" [nodes]="treeData" mode="multiple" [searchable]="true"></keu-tree-select>
<keu-autocomplete [(ngModel)]="users" [options]="userOptions" mode="multiple" (search)="onSearch($event)"></keu-autocomplete>
<keu-richtext [(ngModel)]="htmlContent" label="Konten" [height]="300"></keu-richtext>
```

---

## Page Layout Patterns

### File Structure Convention

When creating a new feature page, ALWAYS create these files:

```
src/app/features/<feature-name>/
  <feature-name>.component.ts      # Component class
  <feature-name>.component.html    # Template (ALWAYS separate file)
  <feature-name>.component.scss    # Styles (ALWAYS separate file)
```

**NEVER use inline templates** for feature pages. Always use `templateUrl` and `styleUrl`.

### SCSS Rules for All Pages

```scss
// ALWAYS start component SCSS with this import:
@use 'index' as *;

// Container pattern — every page uses this:
.<feature-name> {
  padding: 1.5rem;
  min-height: 100vh;
  background: $bg-page;
}
```

### Route Registration Pattern

Always add to `app.routes.ts` using lazy loading:

```typescript
export const routes: Routes = [
  { path: '', redirectTo: 'overview', pathMatch: 'full' },
  {
    path: 'overview',
    loadComponent: () =>
      import('./features/scenario-list/scenario-list.component').then(
        (m) => m.ScenarioListComponent,
      ),
  },
  {
    path: 'create',
    loadComponent: () =>
      import('./features/scenario-form/scenario-form.component').then(
        (m) => m.ScenarioFormComponent,
      ),
  },
  {
    path: 'edit/:id',
    loadComponent: () =>
      import('./features/scenario-form/scenario-form.component').then(
        (m) => m.ScenarioFormComponent,
      ),
  },
  {
    path: 'detail/:id',
    loadComponent: () =>
      import('./features/scenario-detail/scenario-detail.component').then(
        (m) => m.ScenarioDetailComponent,
      ),
  },
];
```

### API Service Pattern

Always wrap HTTP calls with `ApiResponse<T>` and extract `.data`:

```typescript
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

// Standard API response wrapper from backend
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  errors: unknown;
  timestamp: string;
}

@Injectable({ providedIn: 'root' })
export class MyApiService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiUrl;

  getItems(): Observable<MyItem[]> {
    return this.http
      .get<ApiResponse<MyItem[]>>(`${this.base}/api/MyEntity`)
      .pipe(map((r) => r.data));
  }

  getItem(id: string): Observable<MyItem> {
    return this.http
      .get<ApiResponse<MyItem>>(`${this.base}/api/MyEntity/${id}`)
      .pipe(map((r) => r.data));
  }

  createItem(req: CreateMyItemRequest): Observable<MyItem> {
    return this.http
      .post<ApiResponse<MyItem>>(`${this.base}/api/MyEntity`, req)
      .pipe(map((r) => r.data));
  }

  updateItem(id: string, req: CreateMyItemRequest): Observable<MyItem> {
    return this.http
      .put<ApiResponse<MyItem>>(`${this.base}/api/MyEntity/${id}`, req)
      .pipe(map((r) => r.data));
  }

  deleteItem(id: string): Observable<boolean> {
    return this.http
      .delete<ApiResponse<boolean>>(`${this.base}/api/MyEntity/${id}`)
      .pipe(map((r) => r.data));
  }
}
```

### Error Handling Helper (WAJIB di setiap form component)

```typescript
private readonly toast = inject(KeuToastService);

private httpErrorMessage(err: { status?: number; error?: { message?: string } }): string {
  switch (err?.status) {
    case 401: return 'Sesi Anda telah berakhir, silakan login ulang';
    case 403: return 'Anda tidak memiliki akses untuk melakukan tindakan ini';
    case 404: return 'Data tidak ditemukan';
    case 409: return 'Data konflik, silakan periksa kembali isian Anda';
    case 422: return err?.error?.message ?? 'Data tidak valid, periksa kembali isian Anda';
    case 500: return 'Terjadi kesalahan di server, silakan coba beberapa saat lagi';
    case 503: return 'Layanan sedang tidak tersedia, silakan coba beberapa saat lagi';
    default:  return err?.error?.message ?? 'Terjadi kesalahan, silakan coba lagi';
  }
}
```

---

### List Page Pattern (PRODUCTION PROVEN — from pr-dsc.mfe)

Structure: **Page Header Banner (with stats) → Content Card (toolbar + table + delete modal)**

Key features:
- Stats in banner header (clickable to filter)
- `keu-tabs` for status filtering
- `keu-input` for search
- `keu-table` with custom cell templates via `keuCell`
- Action dropdown menu per row (View/Edit/Delete)
- `keu-modal` for delete confirmation
- Client-side filtering via `computed()` signals

```typescript
// scenario-list.component.ts
import { Component, signal, computed, inject, OnInit, HostListener } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import {
  KeuButtonComponent,
  KeuChipComponent,
  KeuInputComponent,
  KeuTableComponent,
  KeuCellDirective,
  KeuTableEmptyDirective,
  KeuIconComponent,
  KeuModalComponent,
  KeuTabsComponent,
} from '@danarakca/keu-ui';
import type { KeuTabItem } from '@danarakca/keu-ui';
import { MyItem, ItemStatus } from '../../core/models/my-item.model';
import { MyApiService } from '../../core/services/my-api.service';

@Component({
  selector: 'app-item-list',
  standalone: true,
  imports: [
    FormsModule,
    RouterLink,
    KeuButtonComponent,
    KeuChipComponent,
    KeuInputComponent,
    KeuTableComponent,
    KeuCellDirective,
    KeuTableEmptyDirective,
    KeuIconComponent,
    KeuModalComponent,
    KeuTabsComponent,
  ],
  templateUrl: './item-list.component.html',
  styleUrl: './item-list.component.scss',
})
export class ItemListComponent implements OnInit {
  private readonly api = inject(MyApiService);

  loading = signal(false);

  // All data (shared for stats + table)
  allItems = signal<MyItem[]>([]);
  statsTotal = computed(() => this.allItems().length);
  statsActive = computed(() => this.allItems().filter((s) => s.status === 'Active').length);
  statsDraft = computed(() => this.allItems().filter((s) => s.status === 'Draft').length);

  // Filters
  searchValue = signal('');
  statusFilter = signal('');

  // Client-side filtered data for table
  filteredItems = computed(() => {
    const all = this.allItems();
    const status = this.statusFilter();
    const search = this.searchValue().toLowerCase().trim();
    return all.filter((s) => {
      const matchStatus = !status || s.status === status;
      const matchSearch = !search || s.name.toLowerCase().includes(search);
      return matchStatus && matchSearch;
    });
  });

  showDeleteModal = false;
  selectedItem: MyItem | null = null;
  openMenuId = signal<string | null>(null);

  @HostListener('document:click')
  onDocumentClick() {
    this.openMenuId.set(null);
  }

  statusTabs: KeuTabItem[] = [
    { label: 'Semua', value: '' },
    { label: 'Active', value: 'Active' },
    { label: 'Draft', value: 'Draft' },
  ];

  columns = [
    { key: 'name', header: 'Nama', sortable: true },
    { key: 'status', header: 'Status', width: '100px' },
    { key: 'updatedAt', header: 'Terakhir Diupdate', width: '150px', sortable: true },
    { key: 'actions', header: '', width: '50px', align: 'center' as const },
  ];

  ngOnInit() {
    this.loadData();
  }

  loadData() {
    this.loading.set(true);
    this.api.getItems().subscribe({
      next: (data) => {
        this.allItems.set(data);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  onSearch(value: string) {
    this.searchValue.set(value);
  }

  setCardFilter(value: string) {
    this.statusFilter.set(this.statusFilter() === value ? '' : value);
  }

  onFilterChange(value: string) {
    this.statusFilter.set(value);
  }

  getStatusVariant(status: string): 'default' | 'primary' | 'success' | 'danger' {
    switch (status) {
      case 'Active': return 'success';
      case 'Draft': return 'default';
      default: return 'default';
    }
  }

  formatDate(dateStr: string): string {
    return new Date(dateStr).toLocaleDateString('id-ID', {
      day: '2-digit', month: 'short', year: 'numeric',
    });
  }

  toggleMenu(id: string) {
    this.openMenuId.set(this.openMenuId() === id ? null : id);
  }

  closeMenu() {
    this.openMenuId.set(null);
  }

  confirmDelete(item: MyItem) {
    this.selectedItem = item;
    this.showDeleteModal = true;
  }

  deleteItem() {
    if (this.selectedItem) {
      this.api.deleteItem(this.selectedItem.id).subscribe({
        next: () => {
          this.showDeleteModal = false;
          this.selectedItem = null;
          this.loadData();
        },
        error: () => {
          this.showDeleteModal = false;
        },
      });
    }
  }
}
```

```html
<!-- item-list.component.html -->
<div class="item-list">
  <!-- Page Header Banner -->
  <div class="page-header-banner">
    <div class="banner-content">
      <div class="banner-left">
        <div class="banner-icon">
          <keu-icon name="layout-dashboard" [size]="22" color="white"></keu-icon>
        </div>
        <div class="banner-title-group">
          <h1 class="banner-title">Title Halaman</h1>
          <p class="banner-subtitle">Deskripsi singkat halaman</p>
        </div>
      </div>
      <div class="banner-stats-panel">
        <div class="banner-stat" [class.active]="statusFilter() === ''" (click)="setCardFilter('')">
          <span class="banner-stat-value">{{ statsTotal() }}</span>
          <span class="banner-stat-label">Total</span>
        </div>
        <div class="panel-divider"></div>
        <div class="banner-stat stat-active" [class.active]="statusFilter() === 'Active'" (click)="setCardFilter('Active')">
          <span class="banner-stat-value">{{ statsActive() }}</span>
          <span class="banner-stat-label"><span class="stat-dot dot-active"></span>Active</span>
        </div>
        <div class="panel-divider"></div>
        <div class="banner-stat stat-draft" [class.active]="statusFilter() === 'Draft'" (click)="setCardFilter('Draft')">
          <span class="banner-stat-value">{{ statsDraft() }}</span>
          <span class="banner-stat-label"><span class="stat-dot dot-draft"></span>Draft</span>
        </div>
      </div>
    </div>
  </div>

  <!-- Content Card: Toolbar + Table -->
  <div class="content-card">
    <div class="toolbar-row">
      <keu-tabs
        [tabs]="statusTabs"
        [activeTab]="statusFilter()"
        variant="boxed"
        (tabChange)="onFilterChange($event)"
      ></keu-tabs>
      <div class="toolbar-right">
        <keu-input
          [ngModel]="searchValue()"
          placeholder="Cari..."
          leadingIcon="search"
          (ngModelChange)="onSearch($event)"
        ></keu-input>
        <keu-button variant="primary" leadingIcon="plus" routerLink="/create">
          Tambah Data
        </keu-button>
      </div>
    </div>

    <keu-table
      [columns]="columns"
      [striped]="true"
      [data]="filteredItems()"
      [loading]="loading()"
      [hoverable]="true"
      [headerVariant]="'primary'"
      [paginated]="true"
      [pageSizes]="[10, 25, 50, 100]"
      emptyText="Belum ada data"
    >
      <ng-template keuCell="name" let-row="row">
        <a class="item-name" [routerLink]="['/detail', row.id]">{{ row.name }}</a>
      </ng-template>

      <ng-template keuCell="status" let-row="row">
        <keu-chip [variant]="getStatusVariant(row.status)" size="sm">
          {{ row.status }}
        </keu-chip>
      </ng-template>

      <ng-template keuCell="updatedAt" let-row="row">
        {{ formatDate(row.updatedAt ?? row.createdAt) }}
      </ng-template>

      <ng-template keuCell="actions" let-row="row">
        <div class="action-menu" (click)="$event.stopPropagation()">
          <button class="action-trigger" (click)="toggleMenu(row.id)" title="Aksi">
            <keu-icon name="dots-vertical" [size]="18"></keu-icon>
          </button>
          @if (openMenuId() === row.id) {
            <div class="action-dropdown">
              <a class="action-item" [routerLink]="['/detail', row.id]" (click)="closeMenu()">
                <span class="action-icon action-icon--view"><keu-icon name="eye" [size]="14"></keu-icon></span>
                <span>Lihat Detail</span>
              </a>
              <a class="action-item" [routerLink]="['/edit', row.id]" (click)="closeMenu()">
                <span class="action-icon action-icon--edit"><keu-icon name="edit" [size]="14"></keu-icon></span>
                <span>Edit</span>
              </a>
              <div class="action-divider"></div>
              <button class="action-item action-item--danger" (click)="confirmDelete(row); closeMenu()">
                <span class="action-icon action-icon--danger"><keu-icon name="trash" [size]="14"></keu-icon></span>
                <span>Hapus</span>
              </button>
            </div>
          }
        </div>
      </ng-template>

      <ng-template keuTableEmpty>
        <div class="empty-state">
          <keu-icon name="inbox" [size]="48" color="#bfbfbf"></keu-icon>
          <p>Belum ada data</p>
          <keu-button variant="primary" leadingIcon="plus" routerLink="/create">Tambah Data Baru</keu-button>
        </div>
      </ng-template>
    </keu-table>

    <!-- Delete Confirmation -->
    <keu-modal
      [(visible)]="showDeleteModal"
      icon="warning"
      title="Hapus Data"
      [description]="'Yakin ingin menghapus ' + (selectedItem?.name ?? '') + '?'"
      confirmText="Hapus"
      cancelText="Batal"
      (confirm)="deleteItem()"
    ></keu-modal>
  </div>
</div>
```

```scss
// item-list.component.scss
@use 'index' as *;

.item-list {
  padding: 1.5rem;
  min-height: 100vh;
  background: $bg-page;
}
```

---

### Form Page Pattern (PRODUCTION PROVEN — from pr-dsc.mfe)

Structure: **Page Header (icon + title + back button) → Form Card → Section Cards → Actions**

Key features:
- Back button top-right with `keu-button variant="neutral-outline"`
- Multiple `form-section-card` grouped by topic, each with `card-header` (icon + title)
- `form-grid` two-column layout, `form-field.full-width` spans both
- `fieldState()` / `fieldError()` helpers for validation display
- `KeuToastService` for error messages
- Split action row: left (cancel), right (save draft + submit)

```typescript
// item-form.component.ts
import { Component, inject, signal } from '@angular/core';
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import {
  KeuButtonComponent,
  KeuInputComponent,
  KeuTextareaComponent,
  KeuSelectComponent,
  KeuDatepickerComponent,
  KeuIconComponent,
  KeuDividerComponent,
  KeuToastService,
} from '@danarakca/keu-ui';
import { MyApiService } from '../../core/services/my-api.service';

@Component({
  selector: 'app-item-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    KeuButtonComponent,
    KeuInputComponent,
    KeuTextareaComponent,
    KeuSelectComponent,
    KeuDatepickerComponent,
    KeuIconComponent,
    KeuDividerComponent,
  ],
  templateUrl: './item-form.component.html',
  styleUrl: './item-form.component.scss',
})
export class ItemFormComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly api = inject(MyApiService);
  private readonly toast = inject(KeuToastService);

  isEditMode = false;
  itemId = '';
  saving = signal(false);

  form = new FormGroup({
    name: new FormControl('', [Validators.required]),
    description: new FormControl(''),
    category: new FormControl('', [Validators.required]),
    date: new FormControl('', [Validators.required]),
  });

  constructor() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode = true;
      this.itemId = id;
      this.loadData(id);
    }
  }

  loadData(id: string) {
    this.api.getItem(id).subscribe({
      next: (item) => {
        this.form.patchValue({
          name: item.name,
          description: item.description ?? '',
          category: item.category,
          date: item.date,
        });
      },
      error: (err) => {
        this.toast.error('Gagal memuat data', this.httpErrorMessage(err));
      },
    });
  }

  fieldState(name: string): 'default' | 'error' {
    const ctrl = this.form.get(name);
    return ctrl?.invalid && ctrl?.touched ? 'error' : 'default';
  }

  fieldError(name: string): string {
    const ctrl = this.form.get(name);
    if (ctrl?.hasError('required')) return 'Wajib diisi';
    if (ctrl?.hasError('email')) return 'Format email tidak valid';
    return '';
  }

  private httpErrorMessage(err: { status?: number; error?: { message?: string } }): string {
    switch (err?.status) {
      case 401: return 'Sesi Anda telah berakhir, silakan login ulang';
      case 403: return 'Anda tidak memiliki akses untuk melakukan tindakan ini';
      case 404: return 'Data tidak ditemukan';
      case 409: return 'Data konflik, silakan periksa kembali isian Anda';
      case 422: return err?.error?.message ?? 'Data tidak valid, periksa kembali isian Anda';
      case 500: return 'Terjadi kesalahan di server, silakan coba beberapa saat lagi';
      case 503: return 'Layanan sedang tidak tersedia, silakan coba beberapa saat lagi';
      default:  return err?.error?.message ?? 'Terjadi kesalahan, silakan coba lagi';
    }
  }

  onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saving.set(true);

    const v = this.form.value;
    const req = {
      name: v.name!,
      description: v.description || undefined,
      category: v.category!,
      date: v.date!,
    };

    const action$ = this.isEditMode
      ? this.api.updateItem(this.itemId, req)
      : this.api.createItem(req);

    action$.subscribe({
      next: () => {
        this.saving.set(false);
        this.toast.success(this.isEditMode ? 'Data berhasil diperbarui' : 'Data berhasil dibuat');
        this.router.navigate(['/overview']);
      },
      error: (err) => {
        this.saving.set(false);
        this.toast.error('Gagal menyimpan data', this.httpErrorMessage(err));
      },
    });
  }
}
```

```html
<!-- item-form.component.html -->
<div class="item-form">
  <!-- Page Header -->
  <div class="page-header">
    <div class="header-content">
      <div class="title-section">
        <span class="page-icon">
          <keu-icon [name]="isEditMode ? 'edit' : 'file-plus'" [size]="24"></keu-icon>
        </span>
        <div class="title-group">
          <h1 class="page-title">{{ isEditMode ? 'Edit' : 'Buat' }} Data</h1>
          <p class="page-subtitle">Tentukan parameter data baru</p>
        </div>
      </div>
      <keu-button variant="neutral-outline" leadingIcon="arrow-left" routerLink="/overview">
        Kembali
      </keu-button>
    </div>
  </div>

  <div class="form-card">
    <form [formGroup]="form" (ngSubmit)="onSubmit()">
      <!-- Section 1 -->
      <div class="form-section-card">
        <div class="card-header">
          <span class="card-icon"><keu-icon name="info-circle" [size]="18"></keu-icon></span>
          <span class="card-title">Informasi Umum</span>
        </div>
        <div class="form-grid">
          <div class="form-field full-width">
            <keu-input
              formControlName="name"
              label="Nama"
              [required]="true"
              placeholder="Masukkan nama"
              [state]="fieldState('name')"
              [stateMessage]="fieldError('name')"
            ></keu-input>
          </div>
          <div class="form-field full-width">
            <keu-textarea
              formControlName="description"
              label="Deskripsi"
              placeholder="Deskripsi singkat (opsional)"
              [rows]="3"
            ></keu-textarea>
          </div>
        </div>
      </div>

      <!-- Section 2 -->
      <div class="form-section-card">
        <div class="card-header">
          <span class="card-icon"><keu-icon name="calendar" [size]="18"></keu-icon></span>
          <span class="card-title">Detail Tambahan</span>
        </div>
        <div class="form-grid">
          <keu-select
            formControlName="category"
            label="Kategori"
            placeholder="Pilih kategori"
            [options]="categoryOptions"
            [state]="fieldState('category')"
            [stateMessage]="fieldError('category')"
          ></keu-select>
          <keu-datepicker
            formControlName="date"
            label="Tanggal"
            [required]="true"
            placeholder="Pilih tanggal"
            [inline]="false"
          ></keu-datepicker>
        </div>
      </div>

      <keu-divider padding="16"></keu-divider>

      <!-- Actions -->
      <div class="form-actions">
        <div class="left-actions">
          <keu-button variant="neutral-outline" routerLink="/overview">Batal</keu-button>
        </div>
        <div class="right-actions">
          <keu-button variant="primary" type="submit" [loading]="saving()" [disabled]="form.invalid">
            {{ isEditMode ? 'Simpan Perubahan' : 'Tambah Data' }}
          </keu-button>
        </div>
      </div>
    </form>
  </div>
</div>
```

```scss
// item-form.component.scss
@use 'index' as *;

.item-form {
  padding: 1.5rem;
  min-height: 100vh;
  background: $bg-page;
}

.form-field.full-width {
  grid-column: 1 / -1;
}

.card-hint {
  font-size: 12px;
  color: $color-text-muted;
  margin-left: auto;
}

.form-actions .right-actions {
  display: flex;
  gap: 0.75rem;
}
```

---

### Detail Page Pattern (PRODUCTION PROVEN — from pr-dsc.mfe)

Structure: **Page Header Banner → Content Card with keu-tabs → Tab Content Areas**

Key features:
- Banner with key metadata displayed as parameter tiles
- `keu-tabs` for switching between views (Summary, Charts, Detail Data)
- `keu-table` for tabular data views
- Export buttons (CSV, PNG) in toolbar
- `keu-button-group variant="chip"` for sub-tab navigation within a tab

```typescript
// item-detail.component.ts
import { Component, inject, signal, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import {
  KeuButtonComponent,
  KeuChipComponent,
  KeuIconComponent,
  KeuTabsComponent,
  KeuTableComponent,
  KeuCellDirective,
  KeuButtonGroupComponent,
  KeuTooltipComponent,
} from '@danarakca/keu-ui';
import { MyItem } from '../../core/models/my-item.model';
import { MyApiService } from '../../core/services/my-api.service';

@Component({
  selector: 'app-item-detail',
  standalone: true,
  imports: [
    RouterLink,
    FormsModule,
    KeuButtonComponent,
    KeuChipComponent,
    KeuIconComponent,
    KeuTabsComponent,
    KeuTableComponent,
    KeuCellDirective,
    KeuButtonGroupComponent,
    KeuTooltipComponent,
  ],
  templateUrl: './item-detail.component.html',
  styleUrl: './item-detail.component.scss',
})
export class ItemDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly api = inject(MyApiService);

  item = signal<MyItem | null>(null);
  activeTab = 'summary';

  tabs = [
    { label: 'Summary', value: 'summary', icon: 'report-analytics' },
    { label: 'Detail Data', value: 'detail', icon: 'table' },
  ];

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) return;
    this.api.getItem(id).subscribe({
      next: (data) => this.item.set(data),
    });
  }

  onTabChange(tab: string) {
    this.activeTab = tab;
  }
}
```

```html
<!-- item-detail.component.html -->
@if (item(); as item) {
<div class="item-detail">
  <!-- Page Header Banner -->
  <div class="page-header-banner">
    <div class="banner-content">
      <div class="banner-left">
        <keu-button variant="ghost" leadingIcon="arrow-left" routerLink="/overview" size="sm">
          Kembali
        </keu-button>
        <div class="banner-icon">
          <keu-icon name="file-analytics" [size]="22" color="white"></keu-icon>
        </div>
        <div class="banner-title-group">
          <h1 class="banner-title">{{ item.name }}</h1>
          <p class="banner-subtitle">{{ item.description }}</p>
        </div>
      </div>
      <div class="banner-actions">
        <keu-button variant="primary-outline" leadingIcon="edit" [routerLink]="['/edit', item.id]">
          Edit
        </keu-button>
        <keu-button variant="primary" leadingIcon="download" (clicked)="exportResult()">
          Export
        </keu-button>
      </div>
    </div>
  </div>

  <!-- Content Card: Tabs + Content -->
  <div class="content-card">
    <div class="card-toolbar">
      <keu-tabs [tabs]="tabs" [activeTab]="activeTab" variant="boxed" (tabChange)="onTabChange($event)"></keu-tabs>
    </div>

    @if (activeTab === 'summary') {
      <div class="card-tab-content">
        <!-- Summary content here -->
      </div>
    }

    @if (activeTab === 'detail') {
      <div class="card-tab-content">
        <keu-table
          [columns]="detailColumns"
          [data]="detailData()"
          [striped]="true"
          [hoverable]="true"
          [paginated]="true"
          [pageSize]="20"
          [stickyHeader]="true"
          emptyText="Belum ada data"
        >
        </keu-table>
      </div>
    }
  </div>
</div>
}
```

```scss
// item-detail.component.scss
@use 'index' as *;

.item-detail {
  padding: 1.5rem;
  min-height: 100vh;
  background: $bg-page;
}
```
```

---

## SCSS Token Reference (for custom styling)

Use these tokens when custom CSS is needed alongside keu-ui components:

```scss
// Import in component SCSS — ALWAYS use index, not tokens directly
@use 'index' as *;

// Brand colors
$keu-navy, $keu-blue, $keu-blue-light, $keu-blue-dark
$keu-gold, $keu-gold-dark, $keu-gold-light

// Semantic
$color-success, $color-danger, $color-warning, $color-inactive

// Text
$color-text-primary, $color-text-secondary, $color-text-muted

// Background
$bg-page, $bg-card, $bg-row-stripe, $bg-row-hover

// Border
$color-border, $color-border-light, $color-border-dark

// Layout
$radius-sm (6px), $radius-md (8px), $radius-lg (10px), $radius-xl (12px)
$shadow-card, $shadow-hover, $shadow-blue, $shadow-gold
```

### index.scss Must Forward These Partials

When setting up a new MFE, the `src/styles/index.scss` file must forward all needed partials:

```scss
// src/styles/index.scss
@forward 'tokens';
@forward 'animations';
@forward 'mixins';
@forward 'page-header';
@forward 'page-header-form';
@forward 'stats-row';
@forward 'filters-card';
@forward 'table-card';
@forward 'form-card';
@forward 'native-modal';
@forward 'native-btn';
```

If a partial SCSS file doesn't exist yet, create it in `src/styles/` with the relevant layout styles. Copy from `pr-dsc.mfe/src/styles/` as reference.

## Icon Names

keu-ui uses **Tabler Icons**. Common icons:
`home`, `search`, `user`, `users`, `plus`, `edit`, `trash`, `eye`, `check`, `x`,
`mail`, `phone`, `calendar`, `clock`, `file`, `folder`, `download`, `upload`,
`settings`, `filter`, `sort-ascending`, `sort-descending`, `chevron-right`,
`chevron-left`, `arrow-left`, `arrow-right`, `info-circle`, `alert-triangle`,
`circle-check`, `circle-x`, `layout-dashboard`, `chart-bar`, `database`,
`lock`, `shield`, `key`, `logout`, `refresh`, `dots-vertical`, `external-link`,
`file-plus`, `file-analytics`, `report-analytics`, `table`, `inbox`

Full list: https://tabler.io/icons

---

## Legacy SCSS Layout Classes (still valid for page structure)

These CSS classes from `src/styles/` remain valid for **page layout structure only**:

- `.page-header-banner` → Banner header with gradient background, stats panel, SVG curves
- `.page-header` → Simple page header with icon + title + back button (for forms)
- `.stats-row` + `.banner-stats-panel` → KPI stats in banner (clickable to filter)
- `.content-card` → Card wrapping toolbar + table or tabs + content
- `.table-card` → Table wrapper (use `<keu-table>` inside)
- `.form-card` + `.form-section-card` + `.form-grid` → Form layout
- `.form-section-card > .card-header` → Section header with icon + title + optional hint
- `.form-field.full-width` → Span both columns in form-grid
- `.form-actions` → Form button row (left-actions + right-actions)
- `.action-menu` + `.action-dropdown` → 3-dot action menu for table rows
- `.toolbar-row` → Horizontal bar with tabs left, search + button right
- `.empty-state` → Empty table state with icon + message + action button

These are **layout containers only** — all interactive elements inside them MUST be keu-ui components.

## Model & Interface Patterns

### Enum as Union Type

```typescript
export type ItemStatus = 'Draft' | 'Active' | 'Completed' | 'Archived';
```

### Request/Response Interfaces

```typescript
export interface CreateItemRequest {
  name: string;
  description?: string;
  category: string;
  date: string;
}

export interface MyItem {
  id: string;
  name: string;
  description: string | null;
  category: string;
  date: string;
  status: ItemStatus;
  createdAt: string;
  updatedAt: string | null;
}
```

### Paged Response

```typescript
export interface PagedApiResponse<T> extends ApiResponse<T[]> {
  totalCount: number;
  pageNumber: number;
  pageSize: number;
}
```

## Before You Code

1. Read the target MFE's `remote.config.json` to understand the remote identity
2. Verify `@danarakca/keu-ui` is installed: check `package.json` dependencies
3. Verify SCSS setup: `angular.json` has `stylePreprocessorOptions.includePaths` with `src/styles`
4. Verify `src/styles/index.scss` forwards all needed partials (tokens, animations, mixins, page-header, form-card, etc.)
5. Verify `KeuToastService` is available (provided by keu-ui module)
6. Use flat routing with relative paths — NEVER use nested route modules in remote MFEs
7. Use `pnpm build:dev` to validate after making changes
