# starter.mfe — Template Remote Microfrontend

Template untuk membuat remote microfrontend baru yang kompatibel dengan shell **apbn.web**.

## ✨ Fitur

- ✅ **SilentLocationStrategy** - Remote router tidak mengganggu browser URL
- ✅ **Bi-directional routing** - Sinkronisasi otomatis shell ↔ remote
- ✅ **Flattened routes** - Routing sederhana tanpa nesting
- ✅ **Auto-detection** - Remote name dan routing path terdeteksi otomatis
- ✅ **Zero config** - Hanya edit `remote.config.json` dan `package.json`
- ✅ **Auth interceptor** - Automatic token injection & returnUrl support pada token expiration

## Cara Membuat Remote Baru

### 1. Copy folder ini

```bash
cp -r starter.mfe nama-remote-baru
cd nama-remote-baru
```

### 2. Edit `remote.config.json`

```json
{
  "remoteName": "remoteNamaRemote",
  "port": 4205
}
```

**Konvensi naming:**
- Gunakan camelCase dengan prefix `remote`
- Contoh: `remoteDashboard`, `remoteIam`, `remoteUserManagement`
- Port: Pilih port unik (4201-4299)

### 3. Update Unique Names (PENTING!)

**Untuk menghindari collision dengan remote lain**, setiap remote harus punya:
- ✅ Unique element name
- ✅ Unique function name  
- ✅ Unique component selector
- ✅ Unique style data-mfe attribute

Edit file-file berikut sesuai dengan `remoteName`:

#### a. `src/app/core/remote-entry/remote-entry.element.ts`

```typescript
// Contoh untuk remoteUserManagement:
const ELEMENT_NAME = 'remote-user-management-element';  // ← Update ini

export async function defineRemoteUserManagementElement() {  // ← Update ini
  // ...
  
  if (!document.querySelector('link[data-mfe="user-management-styles"]')) {  // ← Update ini
    // ...
    link.setAttribute('data-mfe', 'user-management-styles');  // ← Update ini
  }
}
```

#### b. `src/app/core/remote-entry/remote-entry.component.ts`

```typescript
@Component({
  selector: 'app-remote-user-management-entry',  // ← Update ini
  // ...
})
```

#### c. `src/app/core/remote-entry/index.ts`

```typescript
export { defineRemoteUserManagementElement } from './remote-entry.element';  // ← Update ini
```

**Naming pattern:**
- `remoteName`: `remoteUserManagement` (camelCase)
- `ELEMENT_NAME`: `remote-user-management-element` (kebab-case + `-element`)
- Function: `defineRemoteUserManagementElement` (PascalCase dengan prefix `define` dan suffix `Element`)
- Selector: `app-remote-user-management-entry` (kebab-case dengan prefix `app-remote-` dan suffix `-entry`)
- Style attribute: `user-management-styles` (kebab-case tanpa `remote` prefix + `-styles`)

### 4. Edit `package.json`

Update nama project:

```json
{
  "name": "nama-remote-baru",
  "version": "0.0.0"
}
```

### 5. Setup & Run

```bash
pnpm setup    # Generate angular.json + install dependencies
pnpm start    # Start dev server
```

### 6. Daftarkan di Shell

Edit `apbn.web/public/federation.manifest.json`:

```json
{
  "remotes": [
    {
      "remoteName": "remoteNamaRemote",
      "remoteEntry": "http://localhost:4205/remoteEntry.json",
      "routePath": "nama-remote",
      "enableRouting": true
    }
  ]
}
```

**Selesai!** Shell tidak perlu rebuild — cukup refresh browser.

---

## ⚠️ PENTING: Routing Path Rules

### ✅ BENAR - Gunakan Path Relatif

Di dalam remote, **SELALU gunakan path relatif** tanpa prefix route shell:

```typescript
// ✅ CORRECT - Relative paths
routerLink="/users"
routerLink="/users/create"
[routerLink]="['/roles', role.id]"
this.router.navigate(['/policies']);

// Template
<a routerLink="/overview">Overview</a>
<button [routerLink]="['/detail', item.id]">Detail</button>
```

### ❌ SALAH - Jangan Gunakan Absolute Path dengan Prefix

```typescript
// ❌ WRONG - Absolute paths dengan prefix shell route
routerLink="/iam/users"              // ❌ Jangan!
routerLink="/user-management/roles"  // ❌ Jangan!
this.router.navigate(['/iam/policies']);  // ❌ Jangan!
```

**Mengapa?** Remote punya router sendiri yang hanya tahu tentang routes internal (`users`, `roles`, dll). Shell yang bertanggung jawab menambahkan prefix (`/iam`, `/dashboard`, dll) ke browser URL.

**Flow yang benar:**
1. User klik `routerLink="/users/create"` di dalam IAM remote
2. Remote router navigasi ke `/users/create` (internal)
3. `RemoteEntryComponent` deteksi navigation, emit event ke shell dengan path `/iam/users/create`
4. Shell update browser URL jadi `http://localhost:4200/iam/users/create`
5. Perfect sync! ✨

---

## � Authentication & HTTP Interceptor

Template ini sudah dilengkapi dengan **HTTP interceptor** untuk handle autentikasi dan token expiration.

### Fitur Auth Interceptor

- ✅ **Automatic token injection** - Menambahkan JWT Bearer token dari localStorage ke semua HTTP requests
- ✅ **Token expiration handling** - Redirect ke login dengan returnUrl saat token expired (401)
- ✅ **Cross-app coordination** - Token dikelola oleh shell, remote hanya baca dari localStorage

### Cara Kerja

1. **Shell** (`apbn.web`) menyimpan token di `localStorage` dengan key `authzData`:
   ```json
   {
     "accessToken": "eyJhbGc...",
     "permissions": [...],
     "roles": [...]
   }
   ```

2. **Remote** membaca token dari localStorage dan inject ke HTTP requests:
   ```typescript
   // auth.interceptor.ts sudah handle ini otomatis
   headers: { Authorization: `Bearer ${token}` }
   ```

3. **Saat token expired** (API return 401):
   ```typescript
   // Interceptor otomatis redirect dengan returnUrl
   window.location.href = '/login?returnUrl=/your-remote/current-path'
   ```

4. **Setelah login ulang**, shell redirect kembali ke `returnUrl` yang disimpan

### File yang Terlibat

- `src/app/core/interceptors/auth.interceptor.ts` - HTTP interceptor
- `src/app/app.config.ts` - Register interceptor via `provideHttpClient`

### Kapan Tidak Perlu

Jika remote Anda **tidak melakukan HTTP requests** (hanya static pages), interceptor tidak akan digunakan tapi tetap aman untuk dibiarkan.

---

## �🗂️ Struktur Project

```
nama-remote-baru/
├── remote.config.json          ← ✏️ Edit: Port & remote name
├── package.json                ← ✏️ Edit: Project name
├── federation.config.js        ← ⛔ Jangan edit (auto-read remote.config.json)
├── generate-angular-json.js    ← ⛔ Jangan edit
├── public/
└── src/
    ├── main.ts                 ← ⛔ Jangan edit
    ├── bootstrap.ts            ← ⛔ Jangan edit
    └── app/
        ├── app.config.ts       ← ✏️ Edit: Add providers jika perlu
        ├── app.routes.ts       ← ✏️ Edit: Define routes (FLAT)
        ├── features/           ← ✏️ Buat fitur/halaman baru
        │   ├── sample-overview/
        │   └── sample-about/
        └── core/
            ├── interceptors/
            │   └── auth.interceptor.ts          ← 🔐 HTTP interceptor (sudah siap pakai)
            └── remote-entry/
                ├── remote-entry.element.ts      ← ✏️ Edit: Update ELEMENT_NAME & function name
                ├── remote-entry.component.ts    ← ✏️ Edit: Update selector
                ├── silent-location-strategy.ts  ← ⛔ Jangan edit
                └── index.ts                     ← ✏️ Edit: Update export function name
```

**File yang HARUS diubah saat cloning:**
- ✏️ `remote.config.json` - Port dan remote name
- ✏️ `package.json` - Nama project
- ✏️ `src/app/core/remote-entry/remote-entry.element.ts` - ELEMENT_NAME, function name, style data-mfe
- ✏️ `src/app/core/remote-entry/remote-entry.component.ts` - Component selector
- ✏️ `src/app/core/remote-entry/index.ts` - Export function name
- ✏️ `app.routes.ts` - Tambah/edit routes sesuai fitur
- ✏️ `features/*` - Buat fitur/halaman baru

**File JANGAN diubah (kecuali tahu apa yang dilakukan):**
- ⛔ `federation.config.js` - Membaca remote.config.json otomatis
- ⛔ `main.ts` / `bootstrap.ts` - Bootstrap logic
- ⛔ `core/remote-entry/silent-location-strategy.ts` - Internal routing logic
- ⛔ `generate-angular-json.js` - Build script

---

## 📋 Routing Pattern

Remote menggunakan **flattened routes** (tidak nested):

```typescript
// ✅ CORRECT - Flat routes
export const routes: Routes = [
  { path: '', redirectTo: 'overview', pathMatch: 'full' },
  { path: 'overview', loadComponent: () => import('./features/overview') },
  { path: 'detail', loadComponent: () => import('./features/detail') },
];

// ❌ WRONG - Nested routes (akan double render)
export const routes: Routes = [
  {
    path: '',
    component: RemoteEntryComponent,  // ❌ Jangan ini!
    children: [/* ... */]
  }
];
```

**RemoteEntryComponent sudah di-load sebagai web component oleh shell**, jadi tidak perlu dimasukkan ke routes.

---

## 🔄 Routing Behavior

### Default Route
Shell otomatis redirect ke route pertama jika remote punya `defaultRoute`:

```json
// federation.manifest.json
{
  "remoteDashboard": {
    "remoteEntry": "http://localhost:4201/remoteEntry.json",
    "defaultRoute": "overview"  // /dashboard → /dashboard/overview
  }
}
```

### Browser URL Sync
- User navigasi di remote → Browser URL update otomatis
- User back/forward browser → Remote router ikut update
- Shell navigasi ke sub-path → Remote router langsung ke path tersebut

Semuanya dihandle otomatis oleh `RemoteEntryComponent` + `SilentLocationStrategy`.

---

## 🎯 Naming Convention

Untuk konsistensi di seluruh project:

| Remote Name | Route Path | Display Name |
|---|---|---|
| `remoteDashboard` | `/dashboard` | Dashboard |
| `remoteIam` | `/iam` | IAM |
| `remoteUserManagement` | `/user-management` | User Management |

Route path diderivasi dari remote name:
- `remoteDashboard` → `/dashboard`
- `remoteUserManagement` → `/user-management` (camelCase → kebab-case)

---

## 🚀 Development

```bash
pnpm start      # Start dev server (default: localhost:4203)
pnpm build      # Build production
pnpm naming     # Show derived names from remote.config.json
```

---

## 📦 What's Included

Starter ini sudah include semua yang dibutuhkan untuk MFE:

1. **SilentLocationStrategy** - Remote router bekerja internal tanpa touch browser URL
2. **Bi-directional routing sync** - Shell dan remote selalu sinkron
3. **Auto base path detection** - Path detection dari window.location otomatis
4. **Event-based communication** - CustomEvent untuk shell↔remote sync
5. **Flattened route structure** - Routing sederhana tanpa nesting
6. **TypeScript strict mode** - Type safety maksimal

**Tinggal clone, edit config, dan mulai coding!**
---

## ✅ Checklist Clone Remote Baru

Gunakan checklist ini untuk memastikan semua langkah sudah dilakukan:

### 1. File Configuration
- [ ] Copy folder `starter.mfe` ke `nama-remote-baru`
- [ ] Edit `remote.config.json`: Update `remoteName` dan `port`
- [ ] Edit `package.json`: Update `name`

### 2. Unique Names (Penting!)
- [ ] `remote-entry.element.ts`: Update `ELEMENT_NAME` (kebab-case)
- [ ] `remote-entry.element.ts`: Update function name (PascalCase)
- [ ] `remote-entry.element.ts`: Update `data-mfe` attribute di style loading
- [ ] `remote-entry.component.ts`: Update `selector`
- [ ] `index.ts`: Update export function name

### 3. Routes & Features
- [ ] Edit `app.routes.ts`: Define routes baru
- [ ] Buat feature components di `features/`
- [ ] **Pastikan semua navigation path RELATIF** (no prefix!)

### 4. Shell Integration
- [ ] Tambahkan entry di `apbn.web/public/federation.manifest.json`
- [ ] Set `enableRouting: true` dan `routePath`

### 5. Testing
- [ ] `pnpm setup` berhasil
- [ ] `pnpm start` berjalan tanpa error
- [ ] Remote bisa diakses di browser standalone
- [ ] Remote bisa dimuat di shell (refresh browser)
- [ ] Navigasi internal berfungsi (klik link dalam remote)
- [ ] Browser URL sync dengan navigasi remote

---

## 🐛 Troubleshooting

### Error: "NG0912: Component ID generation collision detected"

**Penyebab:** Component selector sama dengan remote lain.

**Solusi:** Update selector di `remote-entry.component.ts`:
```typescript
selector: 'app-remote-YOUR-REMOTE-NAME-entry'
```

### Error: "NG04002: Cannot match any routes"

**Penyebab:** 
1. Path di routerLink/router.navigate masih pakai absolute path dengan prefix
2. `stripBase()` di SilentLocationStrategy tidak berfungsi

**Solusi:**
1. Cek semua `routerLink` dan `router.navigate()` di feature components
2. Pastikan path RELATIF: `/users` bukan `/iam/users`
3. Jangan edit `silent-location-strategy.ts` kecuali tahu yang dilakukan

### Remote tidak muncul di shell

**Penyebab:**
1. Port collision (port sudah dipakai remote lain)
2. Federation manifest tidak valid
3. Dev server belum running

**Solusi:**
1. Cek `lsof -ti:PORT` untuk memastikan port kosong
2. Validasi JSON di `federation.manifest.json`
3. Pastikan `pnpm start` running tanpa error

### Style/CSS tidak muncul di shell

**Penyebab:** Style loading di `remote-entry.element.ts` tidak berjalan.

**Solusi:**
1. Pastikan `data-mfe` attribute unique (tidak bentrok dengan remote lain)
2. Cek browser DevTools → Network → styles.css ter-load
3. Cek Console untuk error terkait style loading

### Navigation stuck atau loop

**Penyebab:** Feedback loop antara shell dan remote navigation events.

**Solusi:**
1. Jangan edit `remote-entry.component.ts` logic
2. Pastikan `isNavigatingFromShell` flag berfungsi
3. Cek Console untuk event loop warnings

---

## 🔧 Advanced: Naming Pattern Reference

Untuk remote dengan nama `remoteUserManagement`:

| Aspect | Convention | Example |
|--------|-----------|---------|
| `remoteName` | camelCase with `remote` prefix | `remoteUserManagement` |
| `ELEMENT_NAME` | kebab-case + `-element` | `remote-user-management-element` |
| Function name | PascalCase with `define` + `Element` | `defineRemoteUserManagementElement` |
| Component selector | kebab-case with `app-remote-` + `-entry` | `app-remote-user-management-entry` |
| Style data-mfe | kebab-case without `remote` + `-styles` | `user-management-styles` |
| Route path (shell) | kebab-case without `remote` | `/user-management` |
| Display name | Title Case without `remote` | `User Management` |

**Helper untuk derive names:**
```bash
pnpm naming  # Show all derived names dari remote.config.json
```