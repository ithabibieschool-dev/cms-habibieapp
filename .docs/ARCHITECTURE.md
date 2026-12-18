# Panduan Arsitektur Sistem

## 1. Ikhtisar Arsitektur & Model Distribusi

Aplikasi ini dibangun menggunakan pola **Modular Monolith** dengan model distribusi **Satu Sekolah = Satu Instalasi Mandiri (*Single-Instance per School*)** sebagaimana ditetapkan dalam [ADR 0001](adr/0001-model-distribusi-single-instance.md).

Setiap sekolah memiliki basis data relasional (`MySQL`/`MariaDB`) dan *instance* aplikasi tersendiri (baik dikelola di VPS Cloud penyedia per subdomain maupun dipasang mandiri di server/hosting milik sekolah), namun seluruh sekolah berbagi **satu basis kode tunggal (*Single Codebase*)** yang seragam.

Untuk melayani sekolah dengan sistem pendidikan yang berbeda-beda (Sekolah Reguler SD/SMP/SMA, Homeschooling, PKBM Paket A/B/C, hingga Pesantren/Boarding School), aplikasi ini menggunakan **Mesin Konfigurasi & Preset Sekolah Dinamis (`SettingService`)** sehingga penyesuaian istilah antarmuka, modul aktif, periode akademik, dan format penilaian dilakukan tanpa mengubah kode sumber.

### Komponen Utama:
* **Backend:** Laravel 12 (PHP 8.2+)
* **Frontend:** React 18+ TypeScript via Inertia.js v2 (Single Page Application tanpa overhead REST API terpisah)
* **Styling & UI:** Tailwind CSS + Headless UI (`@headlessui/react`)
* **Database:** MySQL 8.0+ / MariaDB (InnoDB Engine, Foreign Key Enforcement & Composite Indexing)
* **Antrean & Penjadwalan (Hosting-Friendly):** Database Queue (`jobs`) & Laravel Scheduler yang dijalankan cukup dengan satu entri Cron (`* * * * * php artisan schedule:run`), tanpa mewajibkan Redis atau Supervisor daemon
* **Role & Permissions (8 Peran):** Spatie Laravel-Permission (`Superadmin`, `Admin`, `Wakil Kurikulum`, `Kepala Jurusan`, `Guru`, `Karyawan`, `Siswa`, `Orang Tua`) + Pembatasan Kontekstual Guru (`User::isRestrictedTeacher()`)
* **Konfigurasi & Preset Sekolah:** Dynamic Key-Value Settings Engine (`SettingService` ter-cache otomatis) untuk *White-Label Branding*, *Feature Toggles*, *Dynamic Terminology*, dan *School System Presets*

---

## 2. Struktur Direktori Proyek

```text
app/
├── Http/
│   ├── Controllers/      # Thin controller (orkestrasi request, delegasi ke Service & return Inertia)
│   ├── Middleware/       # HandleInertiaRequests (share auth, permissions, systemSettings & terminology)
│   └── Requests/         # Form Request Validation (validasi & otorisasi mutasi data)
├── Models/               # Eloquent Models dengan explicit relationship, return type & type casting
├── Services/             # Business Logic Layer (AcademicService, BillingPaymentService, PayrollService,
│                         # TeachingJournalService, GradebookService, ReportCardService,
│                         # ExtracurricularService, LibraryService, CbtService, dll.)
database/
├── migrations/           # Skema tabel terurut dengan foreign key & composite index performa
├── seeders/              # Data inisialisasi lengkap (RolePermissionSeeder 8 peran, SettingSeeder, sampel SIS/LMS)
resources/
├── js/
│   ├── Components/       # UI Komponen atomik & reusable (Button, Modal, Dropdown, Input)
│   ├── Layouts/          # AuthenticatedLayout (dengan SidebarContent ter-memoize), GuestLayout
│   ├── Pages/            # View per rute Inertia (Academic, Admissions, Cbt, Counseling, Employees,
│   │                     # Extracurricular, Finance, Gradebook, Inventory, Letters, Library, Lms,
│   │                     # ParentPortal, Payroll, Public, ReportCard, Schedules, Settings,
│   │                     # Students, System, TeachingJournal, TrialClass)
│   ├── Utils/            # Utilitas bersama:
│   │   ├── authorization.ts  # Helper RBAC frontend: can(), canAny(), hasRole()
│   │   └── formatters.ts     # Pemformatan terpusat: formatCurrency(), formatDate(), terbilang()
│   └── types/            # TypeScript Interface & Type Definitions (resources/js/types/index.d.ts)
.docs/                    # Dokumentasi arsitektur, ADR, aturan koding, roadmap, dan spesifikasi sistem
```

---

## 3. Pola Aliran Data (Data Flow Pattern)

1. **Permintaan Pengguna (HTTP Request)** diterima oleh rute Laravel (`routes/web.php`) yang dilindungi oleh middleware `permission:...` (memisahkan akses baca `*.view` dan akses kelola `*.manage`).
2. **Validasi:** Dikelola oleh `FormRequest` (`app/Http/Requests/*`) sebelum menyentuh logika bisnis.
3. **Logika Bisnis (`app/Services/*`):**
   - Seluruh kalkulasi domain, agregasi statistik, pembuatan nomor urut otomatis (E-Surat, Invoice, Kuitansi, Offering Letter, Kode Pinjam Buku), koreksi otomatis CBT, dan operasi multi-tabel dijalankan di dalam kelas **Service** menggunakan `DB::transaction()`.
   - Pembatasan akses kontekstual guru (`$user->isRestrictedTeacher()`) diterapkan untuk menyaring kelas dan mata pelajaran sesuai penugasan wali kelas atau jadwal mengajar aktif.
4. **Respon:** Controller mengembalikan data terstruktur ke komponen React via `Inertia::render('Path/To/Page', $data)`.
5. **Konfigurasi Global:** Identitas sekolah (`systemSettings`), kamus istilah dinamis (`terminology`), informasi pengguna beserta daftar peran dan izin (`auth.user`), serta pesan kilat (`flash`) dialirkan otomatis melalui `HandleInertiaRequests` middleware.

---

## 4. Konvensi Performa, Penyimpanan & Indexing

* **Optimasi Kueri Backend:**
  * Gunakan *eager loading* (`with([...])`) dan seleksi kolom spesifik (`select(['id', 'name', ...])`) untuk mencegah masalah *N+1 query* dan pembengkakan memori.
  * Gunakan agregasi tingkat basis data (`COUNT`, `SUM`, `AVG`, `withCount`) dibandingkan memuat seluruh koleksi model ke memori PHP.
  * Pasang *composite index* pada kolom yang sering difilter bersamaan (seperti `status`, `academic_year_id`, `school_class_id`, `semester_id`, `date`, dan `student_id`).
* **Keamanan Penyimpanan Berkas (Storage Disks):**
  * **Disk `public`:** Hanya digunakan untuk aset publik seperti logo sekolah, kop surat, dan foto galeri situs publik.
  * **Disk `local` (Privat):** Digunakan untuk berkas sensitif atau berhak cipta seperti E-Book PDF perpustakaan, dokumen medis/terapi siswa, berkas pendaftaran PPDB, dan salinan cadangan basis data (`.sql`). Pengaksesan wajib melewati Controller terotorisasi (`Storage::disk('local')->response(...)` / `download(...)`).
* **Optimasi Render & Bundel Frontend:**
  * Paket pustaka utama (`react`, `react-dom`, `@inertiajs/react`, `@headlessui/react`, `axios`) dipisahkan ke dalam chunk `vendor` di `vite.config.js` agar di-cache oleh peramban lintas navigasi halaman.
  * Sub-komponen berukuran besar (seperti `SidebarContent` pada `AuthenticatedLayout.tsx`) wajib dideklarasikan di luar fungsi render utama dan dibungkus dengan `React.memo`.
