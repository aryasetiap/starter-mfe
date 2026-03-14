# Satu APBN — AI Agent Instructions

## ⚠️ WAJIB DIBACA SEBELUM CODING

### Design System
Semua remote MFE HARUS menggunakan shared design system.
Package: `@erickharmawan/shared-styles` (via pnpm install)
Source files: `node_modules/@erickharmawan/shared-styles/`
Dokumentasi interaktif: `design.system.mfe/` (port 4210)

### Setup SCSS
1. `angular.json` → `stylePreprocessorOptions.includePaths`:
   `["node_modules/@erickharmawan/shared-styles"]`
2. Di `styles.scss`: `@use 'index' as *;`

### DILARANG
- ❌ Hardcode warna (contoh: `color: #275EA8`) → Gunakan `$keu-blue`
- ❌ Buat CSS layout sendiri → Gunakan `.page-header`, `.table-card`, dll
- ❌ Routing path absolute di remote → Gunakan path RELATIF
- ❌ Nested routes di remote → Gunakan flat routes

---

## 🎨 Design Tokens

Semua token didefinisikan di `node_modules/@erickharmawan/shared-styles/_tokens.scss`.

### Brand Colors
| Token | Value | Kegunaan |
|-------|-------|----------|
| `$keu-navy` | `#003d7a` | Sidebar background, heading utama |
| `$keu-blue` | `#275EA8` | Primary button, link, accent |
| `$keu-blue-light` | `#3a78c2` | Hover state |
| `$keu-blue-dark` | `#1e4d8a` | Gradient end, active state |
| `$keu-gold` | `#FCB332` | Active state, highlight, badge |
| `$keu-gold-dark` | `#e09a1a` | Gradient end gold |
| `$keu-gold-light` | `#fdd896` | Soft gold accent |

### Semantic Colors
| Token | Value | Kegunaan |
|-------|-------|----------|
| `$color-success` | `#2e7d32` | Status aktif, badge success |
| `$color-success-light` | `#43a047` | Hover success |
| `$color-success-dark` | `#1b5e20` | Active success |
| `$color-danger` | `#ff4d4f` | Error, delete, danger |
| `$color-danger-bg` | `#fff2f0` | Danger background |
| `$color-warning` | `#fa8c16` | Warning state |
| `$color-inactive` | `#78909c` | Disabled, inactive |
| `$color-inactive-light` | `#90a4ae` | Soft inactive |
| `$color-inactive-dark` | `#546e7a` | Dark inactive |

### Text Colors
| Token | Value | Kegunaan |
|-------|-------|----------|
| `$color-text-primary` | `#262626` | Body text utama |
| `$color-text-secondary` | `#595959` | Subtitle, description |
| `$color-text-muted` | `#8c8c8c` | Label, hint |
| `$color-text-placeholder` | `#bfbfbf` | Placeholder text |
| `$color-text-hint` | `#b0b0b0` | Soft hint |

### Border Colors
| Token | Value | Kegunaan |
|-------|-------|----------|
| `$color-border` | `#e4e8ec` | Border standar |
| `$color-border-light` | `#edf0f4` | Border subtle |
| `$color-border-dark` | `#d5dde6` | Border tebal |
| `$color-border-input-hover` | `#7aade0` | Input hover border |

### Background Colors
| Token | Value | Kegunaan |
|-------|-------|----------|
| `$bg-page` | `#f0f2f5` | Background halaman |
| `$bg-card` | `#fafbfc` | Background card |
| `$bg-row-stripe` | `#fafbfd` | Table row stripe |
| `$bg-row-hover` | `#fef8ee` | Table row hover |
| `$bg-section` | `#edf2f7` | Section background |
| `$bg-input` | `#fafbfc` | Input background |

### Spacing, Radius & Shadows
| Token | Value | Kegunaan |
|-------|-------|----------|
| `$radius-sm` | `6px` | Border radius kecil |
| `$radius-md` | `8px` | Border radius standar |
| `$radius-lg` | `10px` | Border radius besar |
| `$radius-xl` | `12px` | Border radius extra large |
| `$shadow-card` | `0 1px 3px rgba(0,0,0,0.04)` | Shadow default card |
| `$shadow-hover` | `0 4px 16px rgba(0,61,122,0.08)` | Shadow saat hover |
| `$shadow-gold` | `0 4px 12px rgba(212,168,67,0.4)` | Shadow gold icon |
| `$shadow-blue` | `0 2px 8px rgba(39,94,168,0.3)` | Shadow blue button |
| `$shadow-blue-hover` | `0 4px 14px rgba(39,94,168,0.45)` | Shadow blue button hover |

---

## 🔧 Mixins

Import: `@use 'mixins' as *;`
File: `node_modules/@erickharmawan/shared-styles/_mixins.scss`

| Mixin | Kegunaan | Contoh |
|-------|----------|--------|
| `@include gold-icon($size, $font-size)` | Icon gold gradient + shine effect | `.page-icon { @include gold-icon(40px, 20px); }` |
| `@include blue-icon($size)` | Icon blue gradient | `.stat-icon { @include blue-icon(36px); }` |
| `@include btn-blue-gradient` | Button dengan gradient Kemenkeu | `.submit-btn { @include btn-blue-gradient; }` |
| `@include enhanced-input` | Input field styled | `input { @include enhanced-input; }` |
| `@include keu-scrollbar` | Custom scrollbar Kemenkeu | `.scroll-area { @include keu-scrollbar; }` |
| `@include icon-shine-overlay` | Shine animation overlay | `.icon { @include icon-shine-overlay; }` |
| `@include stat-card-variant(...)` | Stat card color variant | Lihat `_stats-row.scss` |

---

## 🎬 Animations

Import: `@use 'animations';`
File: `node_modules/@erickharmawan/shared-styles/_animations.scss`

| Animation | Kegunaan |
|-----------|----------|
| `keu-shine` | Shine sweep effect pada icon |
| `keu-pulse-dot` | Pulse effect dot/indicator |
| `keu-fade-in` | Fade in element |
| `keu-slide-in` | Slide in modal/dialog |
| `keu-spin` | Spinner/loading rotation |

---

## 🧩 Komponen SCSS Shared (WAJIB PAKAI)

Import via `@use 'index' as *;` — semua komponen otomatis tersedia.

### `.page-header` — Header Halaman
```html
<div class="page-header">
  <div class="header-content">
    <div class="title-section">
      <span class="page-icon"><span nz-icon nzType="..."></span></span>
      <div class="title-group">
        <h1 class="page-title">Judul Halaman</h1>
        <p class="page-subtitle">Deskripsi singkat</p>
      </div>
    </div>
  </div>
</div>
```

### `.stats-row` — Baris Statistik/KPI
```html
<div class="stats-row">
  <div class="stat-card stat-card-total">
    <span class="stat-icon"><span nz-icon nzType="team"></span></span>
    <div class="stat-content">
      <span class="stat-label">Total</span>
      <span class="stat-value">150</span>
    </div>
  </div>
  <div class="stat-card stat-card-active">...</div>
  <div class="stat-card stat-card-inactive">...</div>
</div>
```

### `.filters-card` — Panel Filter
```html
<div class="filters-card">
  <div class="filters-row">
    <div class="filters-left">
      <input class="search-input" placeholder="Search..." />
      <nz-select class="status-filter">...</nz-select>
    </div>
    <div class="filter-actions">
      <button class="create-btn">+ Create New</button>
    </div>
  </div>
</div>
```

### `.table-card` — Container Tabel Data
```html
<div class="table-card">
  <div class="table-header">
    <span>Data List</span>
    <span class="table-count">150 items</span>
  </div>
  <nz-table class="data-table" ...>
    <!-- nz-table content -->
  </nz-table>
</div>
```

**Action Buttons (WAJIB pakai tooltip + popconfirm):**
```html
<div class="action-group">
  <button nz-button nzType="text" nzSize="small"
          class="action-btn action-btn--edit"
          nz-tooltip nzTooltipTitle="Edit"
          (click)="editItem(item)">
    <span nz-icon nzType="edit" nzTheme="outline"></span>
  </button>
  <button nz-button nzType="text" nzSize="small"
          class="action-btn action-btn--delete"
          nz-tooltip nzTooltipTitle="Delete"
          nz-popconfirm
          nzPopconfirmTitle="Yakin ingin menghapus data ini?"
          nzOkText="Hapus"
          nzCancelText="Batal"
          nzPopconfirmPlacement="left"
          (nzOnConfirm)="deleteItem(item)">
    <span nz-icon nzType="delete" nzTheme="outline"></span>
  </button>
</div>
```

### `.form-card` — Container Form
```html
<div class="form-card">
  <div class="form-section-card">
    <div class="card-header">
      <span class="card-icon"><span nz-icon nzType="info-circle"></span></span>
      <span class="card-title">Basic Information</span>
    </div>
    <div class="form-grid">
      <!-- form fields 2 kolom -->
    </div>
  </div>
  <div class="form-actions">
    <div class="left-actions">
      <button class="cancel-btn">Cancel</button>
    </div>
    <button class="submit-btn">Save Changes</button>
  </div>
</div>
```

### `.native-modal` — Modal Dialog Native
Tanpa dependency ng-zorro modal. Menggunakan pure CSS.

### `.native-btn` — Button Branded
Button dengan gradient Kemenkeu style. Class: `.btn-primary`, `.btn-secondary`, `.btn-danger`.

---

## 📋 Feature Patterns

### List Page Pattern
Urutan komponen: **Page Header → Stats Row → Filters Card → Table Card**

```typescript
@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, NzTableModule, NzButtonModule, NzIconModule, NzTooltipModule, NzPopconfirmModule, RouterLink],
})
export class XxxListComponent {
  items = signal<Item[]>([]);
  loading = signal(false);
  total = signal(0);
  pageIndex = signal(1);
  pageSize = signal(10);
  searchValue = '';
  statusFilter: string | null = null;
  statsTotal = signal(0);
  statsActive = signal(0);
  statsInactive = signal(0);

  constructor() { effect(() => this.loadData()); }
  loadData() { /* call API */ }
  onSearch(value: string) { /* debounce + reload */ }
  onPageIndexChange(page: number) { /* pagination */ }
}
```

### Form Page Pattern
Urutan komponen: **Page Header → Form Card → Section Cards → Form Actions**

```typescript
@Component({
  standalone: true,
  imports: [ReactiveFormsModule, NzFormModule, NzInputModule, NzSwitchModule, RouterLink],
})
export class XxxFormComponent implements OnInit {
  private route = inject(ActivatedRoute);
  isEditMode = false;
  form = new FormGroup({
    name: new FormControl('', [Validators.required]),
    description: new FormControl(''),
  });

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) { this.isEditMode = true; this.loadData(id); }
  }
  onSubmit() { if (this.form.invalid) return; /* save */ }
}
```

---

## 🚀 Membuat Remote MFE Baru

### Template & Panduan
- Template: `starter.mfe/`
- Panduan lengkap: `starter.mfe/README.md`
- Clone guide: `starter.mfe/CLONE_GUIDE.md`

### Langkah
1. Copy `starter.mfe` → folder baru
2. Edit `remote.config.json`: set `remoteName` dan `port`
3. Edit `package.json`: set nama project
4. Update unique names di remote-entry files
5. `pnpm setup && pnpm start`
6. Daftarkan di `apbn.web/public/federation.manifest.json`

### Naming Convention
| Aspect | Convention | Example |
|--------|-----------|---------|
| `remoteName` | camelCase + prefix `remote` | `remoteUserManagement` |
| `ELEMENT_NAME` | kebab-case + `-element` | `remote-user-management-element` |
| Function | PascalCase `define...Element` | `defineRemoteUserManagementElement` |
| Selector | `app-remote-...-entry` | `app-remote-user-management-entry` |
| data-mfe | kebab tanpa `remote` + `-styles` | `user-management-styles` |
| Route path | kebab tanpa `remote` | `/user-management` |
| Display name | Title Case tanpa `remote` | `User Management` |

### Port Assignments
| Remote | Port |
|--------|------|
| apbn.web (shell) | 4200 |
| dashboard.mfe | 4201 |
| iam.mfe | 4202 |
| starter.mfe | 4203 |
| design.system.mfe | 4210 |

---

## ⚠️ Routing Rules (Remote MFE)

### ✅ BENAR — Path Relatif
```typescript
routerLink="/users"
routerLink="/users/create"
[routerLink]="['/roles', role.id]"
this.router.navigate(['/policies']);
```

### ❌ SALAH — Absolute Path dengan Prefix Shell
```typescript
routerLink="/iam/users"              // ❌ Jangan!
routerLink="/user-management/roles"  // ❌ Jangan!
this.router.navigate(['/iam/policies']);  // ❌ Jangan!
```

### Flat Routes (WAJIB)
```typescript
// ✅ CORRECT
export const routes: Routes = [
  { path: '', redirectTo: 'overview', pathMatch: 'full' },
  { path: 'overview', loadComponent: () => import('./features/overview') },
  { path: 'detail/:id', loadComponent: () => import('./features/detail') },
];

// ❌ WRONG — Nested routes (akan double render)
export const routes: Routes = [
  { path: '', component: RemoteEntryComponent, children: [/* ... */] }  // ❌
];
```

---

## � Shell Integration

### Federation Manifest
File: `apbn.web/public/federation.manifest.json`
```json
{
  "remotes": [
    {
      "remoteName": "remoteMyFeature",
      "remoteEntry": "http://localhost:4205/remoteEntry.json",
      "routePath": "my-feature",
      "enableRouting": true
    }
  ]
}
```

### Environment Config
File: `apbn.web/public/env.js`
```javascript
(function(window) {
  window.env = window.env || {};
  window.env.iamApiUrl = 'http://localhost:8082/api';
  window.env.authAuthority = 'https://demo-account.kemenkeu.go.id';
  window.env.production = false;
})(this);
```

---

## �🔐 Auth Interceptor

Sudah tersedia di template (`core/interceptors/auth.interceptor.ts`).

- ✅ Inject JWT Bearer token dari `localStorage` key `authzData`
- ✅ Redirect ke login dengan `returnUrl` saat token expired (401)
- ✅ Cross-app: Token dikelola shell, remote hanya baca dari localStorage

---

## 🛡️ IAM Plugin (Backend .NET)

### Setup
```bash
dotnet add package Kemenkeu.Iam.Plugin
```

### appsettings.json
```json
{
  "Kemenkeu": {
    "Iam": {
      "BaseUrl": "http://localhost:8082",
      "AppKey": "my-app",
      "AppSecret": "my-secret"
    }
  }
}
```

### Program.cs
```csharp
var builder = WebApplication.CreateBuilder(args);
builder.Services.AddKemenkeuIam(builder.Configuration);  // Register services
var app = builder.Build();
app.UseKemenkeuIam();                                     // Add middleware
await app.ProvisionKemenkeuIam();                         // Seed permissions
app.Run();
```

### KemenkeuAuthorize — Endpoint Authorization
```csharp
// Controller-level
[KemenkeuAuthorize("my-app:users")]
[ApiController]
[Route("api/[controller]")]
public class UsersController : ControllerBase { }

// Method-level
[HttpPost]
[KemenkeuAuthorize("my-app:users:create")]
public async Task<IActionResult> Create(CreateUserDto dto) { }

// Multiple permissions (OR logic)
[KemenkeuAuthorize("my-app:users:edit", "my-app:users:admin")]
[HttpPut("{id}")]
public async Task<IActionResult> Update(int id, UpdateUserDto dto) { }
```

### Manual Permission Check (Programmatic)
```csharp
private readonly IKemenkeuIamService _iam;

[HttpDelete("{id}")]
public async Task<IActionResult> Delete(int id)
{
    if (!await _iam.HasPermission("my-app:users:delete"))
        return Forbid();
    // proceed with delete
}
```

### KemenkeuSieve — Field-Level Data Redaction
```csharp
public class UserDto
{
    public int Id { get; set; }
    public string Name { get; set; }

    [KemenkeuSieve("my-app:users:view-email")]
    public string Email { get; set; }  // null jika tidak punya permission

    [KemenkeuSieve("my-app:users:view-salary")]
    public decimal? Salary { get; set; }  // null jika tidak punya permission
}
```

### KemenkeuScope — Query-Level Row Filtering
```csharp
public class TransactionDto
{
    public int Id { get; set; }

    [KemenkeuScope(ScopeType = "satker")]
    public string SatkerCode { get; set; }

    [KemenkeuScope(ScopeType = "eselon1")]
    public string Eselon1Code { get; set; }
}

// Usage di service:
return await _db.Transactions
    .ApplyScope(_scope)  // Auto-filter by user's scope
    .ToListAsync();
// SQL: WHERE SatkerCode IN (...) AND Eselon1Code IN (...)
```

### Sieve vs Scope
| Aspect | Sieve (Post-process) | Scope (Query-time) |
|--------|---------------------|-------------------|
| Kapan filtering | Setelah query (response) | Saat query (WHERE clause) |
| Performance | Semua data di-load dulu | Hanya data yang boleh dilihat |
| Pagination | Count bisa salah | Count selalu akurat |
| Use case | Field redaction | Row-level filtering |

### Permission Naming Convention
```
Format: {app-key}:{resource}:{action}

Contoh:
  iam:users:view
  iam:users:create
  iam:roles:edit
  iam:roles:delete
  dashboard:reports:export
```

---

## 🎯 Angular Directives (Frontend Permission)

### hasPermission — Show/Hide Element
```typescript
// Import
import { HasPermissionDirective, HasAnyPermissionDirective, HasPermissionPipe } from './core/permissions';

// Template
<button *hasPermission="'my-app:users:create'">Create</button>
<button *hasAnyPermission="['my-app:edit', 'my-app:admin']">Edit</button>
<button [disabled]="!('my-app:delete' | hasPermission)">Delete</button>

// With else template
<div *hasPermission="'my-app:view'; else noAccess">Konten terlindungi</div>
<ng-template #noAccess><span>Tidak ada akses</span></ng-template>
```

### PermissionService — Programmatic Check
```typescript
private readonly perms = inject(PermissionService);
canEdit = computed(() => this.perms.hasPermission('my-app:users:edit'));
```

Data source: `localStorage.authzData.permissions` (dikelola oleh shell).

### permissionGuard — Route Guard
```typescript
import { permissionGuard } from './core/permissions/permission.guard';

export const routes: Routes = [
  {
    path: 'admin',
    component: AdminComponent,
    canActivate: [permissionGuard('my-app:admin')],
  },
  {
    path: 'manage',
    component: ManageComponent,
    canActivate: [permissionGuard(['my-app:edit', 'my-app:admin'])],  // OR logic
  },
];
```

Guard sudah tersedia di `core/permissions/`. Tidak perlu install library tambahan.

---

## 🐛 Troubleshooting

| Error | Penyebab | Solusi |
|-------|----------|--------|
| `NG0912: Component ID generation collision` | Selector sama dengan remote lain | Update selector di `remote-entry.component.ts` |
| `NG04002: Cannot match any routes` | Path pakai absolute prefix | Pastikan path RELATIF (`/users` bukan `/iam/users`) |
| Remote tidak muncul di shell | Port collision / manifest invalid | Cek `lsof -ti:PORT`, validasi JSON manifest |
| Style/CSS tidak muncul | `data-mfe` attribute bentrok | Pastikan `data-mfe` unique per remote |
| Navigation stuck/loop | Feedback loop shell↔remote | Jangan edit `remote-entry.component.ts` logic |

---

## 📚 File Referensi (BACA SEBELUM CODING)

| File | Apa yang Dipelajari |
|------|---------------------|
| `node_modules/@erickharmawan/shared-styles/_tokens.scss` | Semua design tokens |
| `node_modules/@erickharmawan/shared-styles/_mixins.scss` | Mixins reusable |
| `node_modules/@erickharmawan/shared-styles/_animations.scss` | Keyframe animations |
| `node_modules/@erickharmawan/shared-styles/index.scss` | Barrel file — semua komponen |
| `starter.mfe/README.md` | Arsitektur MFE lengkap |
| `starter.mfe/CLONE_GUIDE.md` | Panduan clone step-by-step |
