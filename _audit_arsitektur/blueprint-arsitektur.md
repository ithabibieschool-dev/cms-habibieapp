# Cetak Biru Arsitektur Sistem (Architecture Blueprint)

Dokumen ini merupakan cetak biru arsitektur menyeluruh aplikasi **Sistem Management Sekolah**, disusun berdasarkan pemindaian kode dengan **skill `archify`** (`code-analysis`), graf dependensi `graphify`, pemetaan `floorplan`, serta verifikasi langsung terhadap file konfigurasi, rute, layanan, dan migrasi database.

---

## 1. Ringkasan Eksekutif

- **Gaya Arsitektur**: Monolitik Modular (*Modular Monolith*) berbasis **Laravel 12 (PHP 8.2+)** di backend dan **React 18 (TypeScript) + Inertia.js 2** di frontend.
- **Model Komunikasi**: Server-driven SPA melalui protokol **Inertia.js** untuk antarmuka web (tanpa perlu REST API terpisah untuk setiap halaman CRUD), ditambah **REST API V1 (`/api/v1`)** berbasis Laravel Sanctum untuk integrasi portal dan perangkat biometrik.
- **Multi-Peran & Multi-Preset**: Mendukung 13+ peran pengguna (`Superadmin`, `Leader`, `Divisi IT`, `Admin`, `Kepala TU`, `Wakil Kepala Sekolah`, `Tata Kelola Keuangan`, `Tata Kelola Non-Keuangan`, `Guru`, `Guru Support`, `Mitra Les`, `Karyawan`, `Orang Tua`, `Siswa`) serta konfigurasi preset sekolah dinamis (`reguler_formal`, homeschooling, dll.) melalui `SettingService` dan `SchoolPresetService`.

---

## 2. Diagram Arsitektur Menyeluruh (End-to-End)

```mermaid
flowchart TB
    subgraph Client["1. Lapisan Frontend (Browser — React 18 + TypeScript + Tailwind)"]
        PUB["Portal Publik<br/>Welcome, PPDB, Trial Class, Linktree, Verifikasi QR"]
        APP["Aplikasi Terautentikasi<br/>40 Modul Pages + 4 Layouts + 19 Shared Components"]
    end

    subgraph Edge["2. Gerbang Masuk & Keamanan (Routes & Middleware)"]
        WEB["routes/web.php & auth.php<br/>(423 Endpoints, Throttle, Auth)"]
        API["routes/api.php (/api/v1)<br/>(Sanctum + X-Device-Key Biometrik)"]
        MW["HandleInertiaRequests + Spatie Permission<br/>(Global Props: auth, roles, permissions, settings)"]
    end

    subgraph Backend["3. Lapisan Aplikasi Backend (Laravel 12)"]
        CTRL["86 Controllers + 67 FormRequests<br/>(Validasi & Orkestrasi)"]
        subgraph Services["57 Domain Services"]
            S_CORE["Core & Config<br/>SettingService, SchoolPresetService, AuditLogService"]
            S_ACAD["Akademik & LMS<br/>Academic, Schedule, TeachingJournal, Cbt, Gradebook, ReportCard"]
            S_STUD["SPMB & Kesiswaan<br/>Admission, TrialOffer, Student, StudentReRegistration, ParentPortal"]
            S_FIN["Keuangan & Payroll<br/>BillingPayment, CashTransaction, BudgetReconciliation, Payroll"]
            S_OPS["HR & Operasional<br/>Employee, Library, Inventory, Extracurricular, Letter, WhatsappGateway"]
        end
    end

    subgraph Async["4. Proses Latar Belakang & CLI"]
        QUEUE["Queue Worker<br/>SendWhatsappBroadcastJob"]
        CRON["Artisan Commands<br/>GenerateMonthlyInvoices, ProcessMonthlyBilling, Install/Update"]
    end

    subgraph Data["5. Lapisan Data & Persistensi"]
        DB[("Database Relasional<br/>SQLite / MySQL — 104 Migrations, 111 Models")]
        FILES["Local / Public Storage<br/>Dokumen PPDB, Foto Jurnal, Bukti Kas, Backup"]
    end

    subgraph External["6. Layanan & Perangkat Eksternal"]
        WA["WhatsApp Gateway API<br/>(Fonnte / WPPConnect / Webhook / Mock)"]
        BIO["Mesin Absensi Biometrik<br/>(RFID, Fingerprint, Face, QR)"]
        MAIL["Layanan Email / Notifikasi<br/>(Postmark, Resend, SES, Slack)"]
    end

    PUB --> WEB
    APP --> WEB
    WEB --> MW --> CTRL
    BIO -->|"POST /api/v1/biometric/attendance"| API --> CTRL
    API -.->|"Sanctum API V1"| CTRL

    CTRL --> Services
    S_CORE -.-> S_ACAD & S_STUD & S_FIN & S_OPS

    Services --> DB
    Services --> FILES
    S_OPS --> QUEUE -->|"HTTP POST"| WA
    S_OPS -.-> MAIL
    CRON --> S_FIN
```

---

## 3. Arsitektur Frontend (`resources/js/`)

1. **Bootstrapping & Routing Klien**:
   - [`resources/js/app.tsx`](file:///d:/Sibuk/Sistem%20Sekolah/sistem-management-sekolah/aplikasi-management-sekolah/resources/js/app.tsx) menginisialisasi `createInertiaApp` dan memuat komponen halaman secara dinamis dari `./Pages/**/*.tsx`.
2. **Sistem Layout (`resources/js/Layouts/`)**:
   - `AuthenticatedLayout.tsx`: Kerangka navigasi utama berbasis izin/role user.
   - `Fm27Layout.tsx` & `CustomHtmlShellLayout.tsx`: Variasi layout khusus portal/template kustom.
   - `GuestLayout.tsx`: Layout ringan untuk halaman login, registrasi, dan reset password.
3. **Komponen & Tipe Bersama**:
   - 19 komponen inti (`PrimaryButton`, `SecondaryButton`, `Modal`, `InputLabel`, `InputError`, `CommandPalette`, `StatusBadge`, dll.) yang dipakai di 592 titik impor.
   - `types/index.d.ts` mendefinisikan kontrak `PageProps` dan tipe domain lintas halaman.
4. **Hasil Analisis Kualitas Kode Frontend (`archify code-analysis` pada 285 file TS)**:
   - **Verdict**: `attention` (188 temuan: 2 `error`, 128 `warning`, 58 `info`).
   - **2 `coupling/import-cycle` (error)**: Siklus impor antar-file pada modul `Dashboard/Partials` (`AdminDashboardView` ↔ `AdminQuickModules`) dan modul `TeachingJournal` (`Index` ↔ `EvaluationCriteriaTab` / `JournalInputTab` / `EvaluationCriterionModal`).
   - **9 `coupling/concentration` & 1 `coupling/internal-leak`**: Ketergantungan terpusat pada komponen dan tipe global.
   - **176 `complexity/function` (warning)**: Terkonsentrasi pada halaman-halaman besar seperti `Curriculum/Index.tsx`, `TrialClass/Show.tsx`, `Finance/Settings/Index.tsx`, dan `Student/Show.tsx`.

---

## 4. Arsitektur Backend (`app/` & `routes/`)

1. **Gerbang Rute**:
   - [`routes/web.php`](file:///d:/Sibuk/Sistem%20Sekolah/sistem-management-sekolah/aplikasi-management-sekolah/routes/web.php): Rute publik (Home, PPDB, Trial Class, Linktree, Verifikasi QR Surat & Kartu Pelajar) dan rute terautentikasi yang dikelompokkan berdasarkan middleware `permission:*` (Spatie Permission).
   - [`routes/auth.php`](file:///d:/Sibuk/Sistem%20Sekolah/sistem-management-sekolah/aplikasi-management-sekolah/routes/auth.php): Rute autentikasi Laravel Breeze.
   - [`routes/api.php`](file:///d:/Sibuk/Sistem%20Sekolah/sistem-management-sekolah/aplikasi-management-sekolah/routes/api.php): Endpoint `/api/v1` untuk login token Sanctum, data siswa, kalender, One Unit Data, dan ingesti absensi biometrik.
2. **Middleware & Konteks Global**:
   - [`app/Http/Middleware/HandleInertiaRequests.php`](file:///d:/Sibuk/Sistem%20Sekolah/sistem-management-sekolah/aplikasi-management-sekolah/app/Http/Middleware/HandleInertiaRequests.php) menyuntikkan `auth.user` (beserta `roles` & `permissions`), `flash`, `terminology`, `schoolPreset`, `activeTemplate`, dan `systemSettings` ke setiap respons Inertia.
3. **Pola Controller → FormRequest → Service → Model**:
   - **86 Controllers** menjaga lapisan HTTP tetap tipis dengan validasi terpisah di **67 FormRequests**.
   - **57 Services** menangani logika bisnis, kalkulasi finansial/akademik, serta koordinasi lintas-modul (misal `TrialOfferService` ↔ `BillingPaymentService`, `PayrollService` ↔ `CashTransactionService`, `GradebookService` ↔ `ReportCardService` ↔ `ExtracurricularService`).
4. **Otomatisasi & Antrean**:
   - `GenerateMonthlyInvoicesCommand` & `ProcessMonthlyBillingCommand` untuk otomatisasi tagihan bulanan.
   - `SendWhatsappBroadcastJob` untuk pengiriman pesan massal secara asinkron.

---

## 5. Arsitektur Database & Persistensi

- **Konfigurasi ([`config/database.php`](file:///d:/Sibuk/Sistem%20Sekolah/sistem-management-sekolah/aplikasi-management-sekolah/config/database.php))**: Default menggunakan `sqlite` (untuk kemudahan setup lokal/portabel) dan siap menggunakan `mysql` untuk produksi.
- **Skema**: Terdiri dari **104 file migrasi** dan **111 Eloquent Model** dengan **31 Seeder**.
- **Entitas Hub Utama**:
  - `users`, `students`, `employees` (identitas & akun)
  - `school_branches`, `academic_years`, `semesters`, `grade_levels`, `school_classes`, `subjects` (struktur akademik)
  - `student_invoices`, `student_payments`, `cash_accounts`, `cash_transactions`, `payroll_runs`, `payroll_slips` (keuangan & penggajian)
  - `audit_logs` & `settings` (tata kelola & konfigurasi)

---

## 6. Integrasi Layanan Eksternal

| Integrasi | Titik Masuk Kode | Mekanisme & Keamanan |
| --- | --- | --- |
| **WhatsApp Gateway** | [`app/Services/WhatsappGatewayService.php`](file:///d:/Sibuk/Sistem%20Sekolah/sistem-management-sekolah/aplikasi-management-sekolah/app/Services/WhatsappGatewayService.php) & `SendWhatsappBroadcastJob` | Mengambil `whatsapp_provider`, `whatsapp_api_url`, dan `whatsapp_api_token` dari tabel `settings`. Mengirim `HTTP POST` (timeout 10 detik) dengan header `Authorization` ke provider (Fonnte / WPPConnect / Generic Webhook), atau berjalan di mode `mock_simulated` saat lokal. Semua hasil tercatat di `whatsapp_logs`. |
| **Mesin Absensi Biometrik** | [`app/Http/Controllers/Api/V1/BiometricAttendanceController.php`](file:///d:/Sibuk/Sistem%20Sekolah/sistem-management-sekolah/aplikasi-management-sekolah/app/Http/Controllers/Api/V1/BiometricAttendanceController.php) | Endpoint `POST /api/v1/biometric/attendance` (`throttle:120,1`). Autentikasi menggunakan token Sanctum atau header `X-Device-Key` yang dicocokkan dengan `hash_equals` terhadap setting `biometric_device_key`. Mendukung `rfid`, `fingerprint`, `face`, dan `qr`, lalu memetakan ke `StudentAttendance` atau `EmployeeAttendance` serta menyimpan payload mentah ke `BiometricAttendanceLog`. |
| **API Portal Mobile/Eksternal** | [`routes/api.php`](file:///d:/Sibuk/Sistem%20Sekolah/sistem-management-sekolah/aplikasi-management-sekolah/routes/api.php) (`ApiPortalController`) | Menggunakan Laravel Sanctum (`auth:sanctum`) dan middleware `permission:students.view` dengan rate limit `throttle:10,1` pada endpoint login. |
| **Layanan Email & Notifikasi** | [`config/services.php`](file:///d:/Sibuk/Sistem%20Sekolah/sistem-management-sekolah/aplikasi-management-sekolah/config/services.php) | Menyediakan konfigurasi kredensial berbasis `.env` untuk Postmark, Resend, Amazon SES, dan Slack Notifications. |

---

## 7. Rekomendasi Arsitektur (Berdasarkan Temuan Audit)

1. **Putus 2 Siklus Impor di Frontend (`coupling/import-cycle`)**:
   - Ekstrak tipe/interface bersama dan helper di `Dashboard/Partials/` (`AdminDashboardView.tsx` ↔ `AdminQuickModules.tsx`) dan `TeachingJournal/` (`Index.tsx` ↔ tab/modal partials) ke file terpisah agar dependensi menjadi satu arah (*acyclic*).
2. **Pecah Halaman Monolitik Berkompleksitas Tinggi**:
   - Halaman seperti `Curriculum/Index.tsx` (~3.0k baris), `TrialClass/Show.tsx` (~2.3k baris), dan `Finance/Settings/Index.tsx` (~2.2k baris) sebaiknya dipecah menjadi sub-komponen tab/hook terpisah untuk menurunkan temuan `complexity/function`.
3. **Standarisasi Batas Modul di Backend**:
   - Pertahankan pola akses konfigurasi melalui `SettingService` (sebagian kode seperti `WhatsappGatewayService` masih melakukan query langsung `DB::table('settings')` alih-alih melalui `SettingService`).
