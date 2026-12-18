# Spesifikasi Desain: Mesin Template CMS Modular (CMS Template Engine)

**Tanggal:** 2026-11-18  
**Topik:** Sistem Manajemen Template Desain Berbasis Paket (`.zip`) dengan Isolasi Template Bawaan (`modern`) dan Template Tambahan (`fm27` & Kustom)

---

## 1. Tujuan & Prinsip Arsitektur

1. **Satu Template Bawaan Inti (`modern`):**
   - Aplikasi hanya memiliki **1 template bawaan (default)** yaitu **Modern SaaS (`modern`)** yang menggunakan tata letak Sidebar Kiri dan App Launcher Cards yang telah dibangun sebelumnya.
   - Kode inti aplikasi bersih dari percabangan tema tambahan atau tombol *switch* ala Dark/Light mode di navbar, sehingga aplikasi utama tetap ringan (*zero bloat*).

2. **Template Tambahan Berbasis Paket (`fm27` & Template Kustom Masa Depan):**
   - Template **FM27 Tactical Widescreen (`fm27`)** serta template-template klien berikutnya diperlakukan sebagai **Template Tambahan (*Add-on Template Package*)** yang terpisah dari template bawaan.
   - Setiap template tambahan disimpan sebagai paket mandiri di `storage/app/public/templates/{slug}/` dan dapat diinstal melalui **Upload File `.zip`**, diaktifkan, dinonaktifkan, diunduh paket `.zip`-nya, atau dihapus melalui halaman **Manajemen Template CMS**.

3. **Zero-Bloat Loading (Hanya Memuat Template yang Aktif):**
   - Saat sekolah menggunakan template bawaan `modern`, browser sama sekali tidak memuat CSS atau konfigurasi layout milik template tambahan.
   - Saat sekolah mengaktifkan sebuah template tambahan (misalnya `fm27`), sistem hanya menyuntikkan stylesheet `theme.css` dan memuat *Layout Shell Adapter* serta *Portal Layout* sesuai manifest `template.json` dari template tambahan yang aktif tersebut.

---

## 2. Struktur Paket File Template (`.zip`)

Setiap file `.zip` template tambahan memiliki struktur berkas berikut:

```text
{slug}.zip
├── template.json       # (Wajib) Manifest konfigurasi layout, navigasi, dan widget portal
├── theme.css           # (Wajib) Stylesheet khusus template yang di-inject saat aktif
├── layout.html         # (Opsional) Kerangka navigasi global kustom (Header/Sidebar/Topbar/Footer) dengan slot [slot:page-content]
├── portal.html         # (Opsional) Struktur HTML kustom dengan data-slots untuk halaman Portal / Dashboard
└── preview.svg         # (Opsional) Gambar pratinjau kartu template di galeri CMS
```

### Skema `template.json`
```json
{
  "slug": "fm27",
  "name": "FM27 Tactical Widescreen ERP",
  "version": "1.0.0",
  "author": "Habibie School Studio",
  "description": "Tata letak widescreen bergaya Football Manager dengan navigasi Dual-Topbar horizontal, panel split-pane, tabel staf padat, dan modal atribut kompetensi 1-20.",
  "preview_color": "#14171D",
  "layout_shell": "dual-topbar-widescreen",
  "portal_layout": "fm27-split-workspace",
  "options": {
    "full_width_pages": true,
    "dense_tables": true,
    "show_clock_in_topbar": true
  }
}
```

### Dukungan Jenis `layout_shell` (Kerangka Navigasi Global)
1. `"sidebar-left"` *(Default Bawaan)*: Navigasi vertikal di sisi kiri + topbar dengan breadcrumb.
2. `"dual-topbar-widescreen"` *(Preset Widescreen Taktis seperti `fm27`)*: Navigasi ganda horizontal di bagian atas (Top Dark Command Bar + Contextual Sub-Navigation Bar) tanpa sidebar kiri, dengan area kerja layar penuh (*widescreen*).
3. `"custom-html-shell"` *(Untuk Template Tambahan Baru di Masa Depan via `layout.html`)*: Memungkinkan template baru yang di-upload via `.zip` mendefinisikan struktur kerangka aplikasi (Header, Topbar, Sidebar, Sub-nav, Footer) sendiri menggunakan file `layout.html` tanpa mengubah kode React!
   - **Token Data di `layout.html`**: `{{school_name}}`, `{{school_npsn}}`, `{{school_logo_url}}`, `{{current_date}}`, `{{current_time}}`, `{{user_name}}`, `{{user_email}}`.
   - **Slot Komponen Interaktif di `layout.html`**:
     - `[slot:brand-logo]`: Me-render logo/crest sekolah.
     - `[slot:main-nav]`: Me-render tombol kategori menu utama aplikasi sesuai hak akses user.
     - `[slot:sub-nav]`: Me-render daftar link sub-menu dari kategori yang sedang aktif.
     - `[slot:search-trigger]`: Me-render tombol/input pencarian cepat (`Ctrl + K` Command Palette).
     - `[slot:user-menu]`: Me-render dropdown profil user & tombol logout.
     - `[slot:page-header]`: Me-render judul halaman aktif.
     - `[slot:page-content]`: **(Wajib ada di `layout.html`)** Tempat seluruh isi halaman modul Inertia (`{children}`) dirender.

### Dukungan Jenis `portal_layout` (Tata Letak Dashboard/Portal)
1. `"modern-app-launcher"` *(Default Bawaan)*: Hero banner, Grid Kartu Modul Aplikasi di bagian atas, serta kartu KPI dan analitik di bagian bawah.
2. `"fm27-split-workspace"` *(Preset Taktis `fm27`)*: 5 Kartu Aksi Cepat di baris atas, area tengah terbagi 2 kolom (Visi Yayasan `#9CB814` & Grafik Keuangan di kiri; Tabel Staf & Modal Atribut 1–20 di kanan), serta 5 Kartu Ringkasan Sekolah di baris bawah.
3. `"custom-html-slots"` *(Untuk Template Tambahan Baru di Masa Depan via `portal.html`)*: Me-render struktur HTML bebas dari `portal.html` dengan mengganti *token* data live (`{{school_name}}`, `{{school_npsn}}`, `{{school_address}}`, `{{total_students}}`, `{{candidate_students}}`, `{{graduated_students}}`, `{{total_teachers}}`, `{{total_staff}}`, `{{total_employees}}`, `{{total_classes}}`, `{{total_cash_balance}}`, `{{total_unpaid_amount}}`, `{{overdue_invoices_count}}`, `{{employee_attendance_today}}`, `{{student_attendance_today}}`, `{{active_academic_year}}`, `{{active_semester}}`) serta menyuntikkan widget React interaktif pada tag slot:
   - `[slot:quick-modules]`: Grid kartu akses cepat modul aplikasi.
   - `[slot:kpi-cards]`: 4 kartu ringkasan KPI utama sekolah.
   - `[slot:staff-table]`: Tabel interaktif direktori staf & tutor (dengan filter unit, pencarian, dan modal atribut kompetensi 1–20).
   - `[slot:finance-chart]`: Panel ringkasan saldo kas & grafik area SVG.
   - `[slot:vision-panel]`: Panel evaluasi visi yayasan dengan sub-tab interaktif.
   - `[slot:attendance-today]`: Panel pemantauan presensi guru & siswa hari ini.
   - `[slot:facilities-list]`: Daftar fasilitas ruangan sekolah beserta badge statusnya.
   - `[slot:audit-logs]`: Daftar log aktivitas sistem & audit keamanan terkini.
   - `[slot:role-switcher]`: Baris tombol beralih peran pratinjau dasbor untuk Admin.

---

## 3. Komponen Backend & Alur Data

### A. `App\Services\TemplateService`
Bertanggung jawab penuh atas siklus hidup template:
1. `getBuiltInTemplate()`: Mengembalikan metadata template bawaan `modern` (`is_builtin: true`, `is_deletable: false`).
2. `getInstalledTemplates()`: Memindai direktori `storage/app/public/templates/*/template.json`, menggabungkannya dengan template bawaan `modern`, dan menandai mana yang sedang aktif berdasarkan pengaturan `active_template` (default: `'modern'`).
3. `getActiveTemplate()`: Mengembalikan manifest lengkap + URL `css_url` (`/storage/templates/{slug}/theme.css`) + konten `portal_html` (jika ada) untuk **1 template yang sedang aktif**. Jika folder template tambahan yang aktif tidak ditemukan, otomatis *fallback* ke `'modern'`.
4. `installFromZip(UploadedFile $zipFile)`:
   - Memvalidasi ukuran dan membuka arsip `.zip` menggunakan `ZipArchive`.
   - Memeriksa keamanan: menolak seluruh arsip jika ditemukan ekstensi terlarang (`.php`, `.phar`, `.phtml`, `.exe`, `.sh`, `.bat`, `.cmd`, `.js`) atau upaya *path traversal* (`..`).
   - Memastikan keberadaan dan validitas JSON dari `template.json` (wajib memiliki `slug`, `name`, `layout_shell`, `portal_layout`) serta `theme.css`.
   - Membersihkan (*sanitize*) `portal.html` dari tag `<script>`, `<iframe>`, `<object>`, dan atribut event handler (`onload`, `onerror`, `onclick`) jika file tersebut disertakan.
   - Mengekstrak file yang diizinkan (`template.json`, `theme.css`, `portal.html`, `preview.svg`, `preview.png`, `preview.jpg`) ke `storage/app/public/templates/{slug}/`.
5. `activateTemplate(string $slug)`: Memastikan template terdaftar, menyimpan `active_template = $slug` (serta menyelaraskan `ui_theme = $slug`) di `SettingService`, dan menghapus cache pengaturan.
6. `deleteTemplate(string $slug)`: Menolak penghapusan jika `$slug === 'modern'`. Jika template tambahan yang dihapus sedang aktif, otomatis mengembalikan template aktif ke `'modern'`, lalu menghapus direktori `storage/app/public/templates/{slug}`.
7. `exportTemplateZip(string $slug)` / `generateFm27AddonZip()`: Menghasilkan file `.zip` paket template tambahan **`fm27-tactical.zip`** (ataupun starter template) yang siap diunduh dan di-upload ulang kapan saja.

### B. `App\Http\Controllers\TemplateController` & Rute
Di bawah grup middleware `permission:settings.manage`:
- `POST /settings/templates/upload` (`settings.templates.upload`): Upload & instal file `.zip` template tambahan baru.
- `PUT /settings/templates/{slug}/activate` (`settings.templates.activate`): Mengaktifkan template (`modern` atau slug template tambahan).
- `DELETE /settings/templates/{slug}` (`settings.templates.destroy`): Menghapus template tambahan.
- `GET /settings/templates/{slug}/download` (`settings.templates.download`): Mengunduh paket `.zip` dari template tambahan (termasuk paket **`fm27`** sebagai template tambahan maupun starter kit).

### C. Shared Props Inertia (`HandleInertiaRequests`)
- Membagikan prop `activeTemplate` (hanya data 1 template yang sedang aktif: `slug`, `name`, `layout_shell`, `portal_layout`, `css_url`, `options`, `portal_html`).
- Di halaman `Settings/Index`, `SettingController` mengirimkan `installedTemplates` (daftar template bawaan `modern` + seluruh template tambahan yang terinstal di `storage/app/public/templates/`).

---

## 4. Komponen Frontend & Lazy Loading

1. **Dynamic Stylesheet Injector & Shell Router (`AuthenticatedLayout.tsx`):**
   - Menghapus tombol switch *"Layout FM27 / Modern"* dari topbar agar tidak lagi seperti sakelar Dark/Light mode.
   - Membaca `activeTemplate` dari `usePage().props`.
   - Jika `activeTemplate.css_url` ada (saat menggunakan template tambahan), menyuntikkan `<link id="cms-active-template-css" rel="stylesheet" href={activeTemplate.css_url} />` ke `<head>`, dan mencabutnya otomatis jika kembali ke template bawaan `modern`.
   - Menggunakan `React.lazy` untuk memuat `Fm27Layout` **hanya** ketika `activeTemplate.layout_shell === 'dual-topbar-widescreen'`.

2. **Dynamic Portal Renderer (`Dashboard.tsx`):**
   - Menggunakan `React.lazy` untuk memuat `Fm27AdminPortalView` **hanya** ketika `activeTemplate.portal_layout === 'fm27-split-workspace'`.
   - Ketika `activeTemplate.portal_layout === 'modern-app-launcher'` (default), hanya me-render `AdminDashboardView` bawaan.
   - Ketika `activeTemplate.portal_layout === 'custom-html-slots'` dan `activeTemplate.portal_html` tersedia, me-render komponen `CustomHtmlSlotPortalView` yang memetakan data live sekolah ke dalam slot HTML template.

3. **Tab Galeri & Manajemen Template CMS (`resources/js/Pages/Settings/Partials/SchoolTemplatesTab.tsx`):**
   - Ditambahkan sebagai tab tersendiri **"🎨 Template Desain (CMS)"** di halaman Pengaturan Sekolah (`Settings/Index.tsx`).
   - Menampilkan:
     - **Kartu Template Bawaan**: *Modern SaaS (Default)* dengan badge `Bawaan Inti`.
     - **Daftar Template Tambahan Terinstal**: Misalnya *FM27 Tactical Widescreen* (dengan badge `Template Tambahan`), lengkap dengan tombol **Aktifkan**, **Unduh Paket `.zip`**, dan **Hapus**.
     - **Panel Upload Template Tambahan (`.zip`)**: Drag-and-drop / pilih file `.zip` untuk menginstal template baru, disertai tombol **"Unduh Paket Template Tambahan FM27 (`.zip`)"** sehingga admin bisa mengunduh file `.zip` FM27 sebagai contoh paket maupun meng-upload-nya kembali jika pernah dihapus.

---

## 5. Penanganan Error & Pengujian

1. **Penanganan Error:**
   - Upload file selain `.zip` atau `.zip` tanpa `template.json` dan `theme.css` menampilkan pesan validasi bahasa Indonesia yang jelas.
   - Arsip `.zip` yang mengandung file `.php` atau `.js` langsung ditolak sebelum diekstrak.
   - Jika direktori template tambahan terhapus manual dari disk saat template tersebut berstatus aktif, `TemplateService::getActiveTemplate()` otomatis kembali ke template bawaan `'modern'` tanpa menyebabkan error 500.
2. **Pengujian Otomatis (`tests/Feature/CmsTemplateEngineTest.php`):**
   - Memastikan template bawaan default adalah `modern` dan paket `fm27` terdaftar sebagai template tambahan (`is_builtin = false`).
   - Menguji upload file `.zip` template tambahan baru hingga terinstal dan dapat diaktifkan.
   - Menguji penolakan upload file `.zip` yang berisi file berbahaya (`.php`) atau tidak memiliki `template.json`.
   - Menguji penghapusan template tambahan (termasuk auto-fallback ke `modern` jika yang dihapus sedang aktif) dan memastikan template bawaan `modern` tidak dapat dihapus.
