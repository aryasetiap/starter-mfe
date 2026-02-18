# 🚀 Quick Guide: Clone Remote Baru

Panduan singkat untuk clone `starter.mfe` dan buat remote microfrontend baru.

---

## Step-by-Step (5 Menit!)

### 1️⃣ Clone & Rename

```bash
# Di root project
cp -r starter.mfe my-new-remote
cd my-new-remote
```

### 2️⃣ Edit Config Files

#### `remote.config.json`
```json
{
  "remoteName": "remoteMyFeature",  // ← camelCase, prefix 'remote'
  "port": 4205                       // ← Port unik (4201-4299)
}
```

#### `package.json`
```json
{
  "name": "my-new-remote",  // ← Sesuai folder name
  "version": "0.0.0"
}
```

---

### 3️⃣ Update Unique Names (CRITICAL!)

**Kenapa?** Setiap remote HARUS punya unique names untuk avoid collision.

#### **File 1:** `src/app/core/remote-entry/remote-entry.element.ts`

Cari dan ganti 3 tempat:

```typescript
// Line ~26
const ELEMENT_NAME = 'remote-my-feature-element';  // ← remote-starter → remote-my-feature

// Line ~50
export async function defineRemoteMyFeatureElement() {  // ← Starter → MyFeature

// Line ~56
if (!document.querySelector('link[data-mfe="my-feature-styles"]')) {  // ← starter → my-feature
  // ...
  link.setAttribute('data-mfe', 'my-feature-styles');  // ← starter → my-feature
}
```

#### **File 2:** `src/app/core/remote-entry/remote-entry.component.ts`

```typescript
// Line ~9
@Component({
  selector: 'app-remote-my-feature-entry',  // ← starter → my-feature
  // ...
})
```

#### **File 3:** `src/app/core/remote-entry/index.ts`

```typescript
export { defineRemoteMyFeatureElement } from './remote-entry.element';  // ← Starter → MyFeature
```

---

### 4️⃣ Naming Pattern Cheatsheet

Dari `remoteName: "remoteMyFeature"` → derive semua names:

| What | Pattern | Example |
|------|---------|---------|
| **remoteName** | camelCase | `remoteMyFeature` |
| **ELEMENT_NAME** | kebab-case + `-element` | `remote-my-feature-element` |
| **Function** | PascalCase `define...Element` | `defineRemoteMyFeatureElement` |
| **Selector** | kebab `app-remote-...-entry` | `app-remote-my-feature-entry` |
| **data-mfe** | kebab without `remote` + `-styles` | `my-feature-styles` |

**Tip:** Replace semua `starter` → `my-feature` dan `Starter` → `MyFeature`.

---

### 5️⃣ Setup & Run

```bash
pnpm setup    # Generate angular.json + install deps
pnpm start    # Dev server ➜ http://localhost:4205
```

✅ Check: Remote bisa diakses standalone di browser.

---

### 6️⃣ Register di Shell

Edit `apbn.web/public/federation.manifest.json`:

```json
{
  "remotes": [
    // ... existing remotes
    {
      "remoteName": "remoteMyFeature",
      "remoteEntry": "http://localhost:4205/remoteEntry.json",
      "routePath": "my-feature",
      "enableRouting": true
    }
  ]
}
```

**Hard refresh shell:** `Cmd+Shift+R` (macOS) / `Ctrl+Shift+R` (Windows)

✅ Check: Remote muncul di shell `/my-feature`

---

## ✅ Verification Checklist

Setelah selesai, pastikan:

- [ ] `pnpm start` running tanpa error
- [ ] Browser Console tidak ada error NG0912 (component collision)
- [ ] Browser Console tidak ada error NG04002 (route not found)
- [ ] Remote bisa diakses standalone: `http://localhost:4205`
- [ ] Remote bisa dimuat di shell: `http://localhost:4200/my-feature`
- [ ] Navigation internal berfungsi (klik link dalam remote)
- [ ] Browser URL sync dengan navigation

---

## 🐛 Common Issues

### ❌ "Component ID collision detected (NG0912)"

**Problem:** Lupa update component selector.

**Fix:** Update selector di `remote-entry.component.ts` jadi unique.

---

### ❌ "Cannot match any routes (NG04002)"

**Problem:** Ada absolute path dengan prefix di routerLink/router.navigate.

**Bad:**
```typescript
routerLink="/my-feature/users"  // ❌ Jangan pakai prefix!
```

**Good:**
```typescript
routerLink="/users"  // ✅ Relatif path
```

**Fix:** Cari semua `routerLink` dan `router.navigate()` di `src/app/features/`, pastikan path RELATIF.

---

### ❌ Remote tidak muncul di shell

**Problem 1:** Port collision.  
**Check:** `lsof -ti:4205` → kill process jika ada.

**Problem 2:** Config salah di manifest.  
**Check:** Validate JSON syntax.

**Problem 3:** Dev server belum running.  
**Check:** `pnpm start` harus running.

---

## 🎯 Next Steps

1. **Edit routes** di `src/app/app.routes.ts`
2. **Buat features** di `src/app/features/`
3. **Add navigation** dengan path RELATIF: `routerLink="/my-page"`
4. **Test** di standalone & shell
5. **Deploy!** 🚀

---

## 📚 Full Documentation

Lihat [README.md](./README.md) untuk dokumentasi lengkap, troubleshooting, dan advanced topics.

---

**Happy Coding!** 🎉
