# Sistem Manajemen Sekolah Terpadu (SIS, LMS & Homeschooling)

Platform **Sistem Informasi Sekolah (SIS)**, **Learning Management System (LMS)**, **Homeschooling & IEP**, serta **Manajemen Keuangan & Tata Usaha** berbasis web modern. Dirancang dengan arsitektur **Modular Monolith (On-Premise / Self-Hosted)** menggunakan **Laravel 12**, **Inertia.js v2**, **React 18 (TypeScript)**, dan **Tailwind CSS**.

---

## 1. Ringkasan Platform & Fitur Utama (Fase 1–6 Selesai)

Seluruh fase pengembangan inti (**Fase 1 s/d Fase 6**) telah rampung 100% dan siap digunakan:

1. **Fase 1 — Pondasi, Multi-Role RBAC & Pengaturan Dinamis (`Settings Engine`)**
   - Manajemen 8 Peran Bawaan (*Superadmin, Admin, Wakil Kurikulum, Kepala Jurusan, Guru, Karyawan, Siswa, Orang Tua*) beserta 35+ izin (*permissions*) granular berbasis **Spatie Laravel-Permission**.
   - Konfigurasi profil sekolah, logo, NPSN, jam masuk, toleransi keterlambatan, dan saklar fitur (*feature flags*: LMS, Homeschooling, CBT) yang di-cache secara otomatis.
   - Direktori pengguna & matriks kontrol akses peran interaktif.

2. **Fase 2 — Master Akademik, Kurikulum, Sarpras & Kepegawaian (SDM)**
   - Manajemen Tahun Ajaran, Semester Aktif, Tingkat Kelas (*Grade Levels*), dan Rombongan Belajar (*School Classes*) beserta penugasan Wali Kelas.
   - Manajemen Kurikulum (Kurikulum Merdeka, K13, Cambridge/Mandiri) dan Mata Pelajaran (Wajib, Pilihan, Muatan Lokal, Mandiri/IEP).
   - Manajemen Ruangan & Fasilitas Kelas serta **Inventaris & Aset Sarpras** (pencatatan barang, peminjaman aset, dan riwayat pemeliharaan/servis).
   - Direktori Pegawai & Guru, Presensi Harian SDM, Pengajuan & Persetujuan Cuti/Izin Staf, serta Penjadwalan Mengajar dengan deteksi bentrok (*conflict detection*) ruangan dan guru.

3. **Fase 3 — Kesiswaan (SIS), PPDB, Trial Class, Buku Nilai & Rapor Digital**
   - **Admisi & PPDB Online**: Manajemen gelombang pendaftaran, seleksi pendaftar, dan konversi satu klik dari calon siswa menjadi siswa aktif.
   - **Trial Class & Admissions Pipeline**: Pendaftaran kelas percobaan, penjadwalan guru pendamping, catatan observasi/rekomendasi, pembuatan **Surat Penawaran Biaya (*Offering Letter*)** dengan simulasi skema cicilan, hingga konversi *Deal* menjadi siswa & tagihan otomatis.
   - **Buku Induk Siswa 360°**: Profil lengkap siswa (Reguler & Homeschooling), riwayat kelas, data wali, dan rekam medis.
   - **Kartu Pelajar Digital & Cetak PVC (CR-80)**: Dilengkapi QR Code verifikasi keaslian kartu secara publik dan fitur cetak massal per kelas.
   - **Presensi Siswa & Pemindaian QR Code**: Input kehadiran harian/per sesi, rekap statistik, *Scan QR* kartu pelajar langsung dari kamera/scanner, serta manajemen perizinan/sakit siswa.
   - **Buku Nilai (*Gradebook*), Rapor Digital A4 & BK**: Penilaian Formatif & Sumatif berbobot, kalkulasi nilai akhir & predikat otomatis, cetak Rapor Digital standar A4 siap tanda tangan, serta pencatatan Bimbingan Konseling (poin pelanggaran, prestasi, dan sesi konseling).

4. **Fase 4 — E-Learning (LMS), Homeschooling, IEP, Portofolio & Mentoring**
   - **Repositori Materi Ajar**: Unggah dokumen PDF/Office, tautan video YouTube, dan artikel pembelajaran per mata pelajaran dan tingkat kelas.
   - **Tugas & Penilaian (*Assignments*)**: Pembuatan tugas dengan batas waktu (*due date*), pengumpulan tugas oleh siswa (unggah berkas/teks), dan koreksi nilai beserta umpan balik guru.
   - **Jalur Belajar Mandiri (*Self-Paced Courses*)**: Modul kursus terstruktur dengan topik berurutan (*prerequisite topic locking*) dan pelacakan persentase progres belajar siswa.
   - **Individualized Education Plan (IEP)**: Penyusunan rencana belajar individual untuk siswa *Homeschooling*/inklusif (gaya belajar, kekuatan, tantangan, akomodasi, serta matriks target capaian/goals).
   - **Portofolio Karya Siswa & Mentoring 1-on-1**: Galeri dokumentasi proyek sains, seni, literasi, dan coding siswa yang divalidasi guru, ditambah penjadwalan dan jurnal sesi konsultasi/mentoring daring maupun luring.

5. **Fase 5 — Keuangan, Tagihan SPP, Buku Kas Umum & Laporan Finansial**
   - **Master Pos Tarif & Tarif Khusus Siswa**: Pengaturan tarif berdasarkan jenis biaya (SPP, Uang Gedung, Buku/Modul, Kegiatan), siklus tagihan, jalur belajar, serta *custom tariff/beasiswa* per siswa.
   - **Tagihan (*Invoicing*) & Kasir Pembayaran SPP**: *Generate* tagihan massal (*bulk invoicing*) per bulan/semester, pencatatan pembayaran tunai/transfer/QRIS (termasuk pembayaran parsial/cicilan), dan cetak kuitansi resmi.
   - **Buku Kas Umum (BKU) & Multi-Akun Kas**: Manajemen akun kas/bank, kategori pemasukan & beban pengeluaran operasional, serta sinkronisasi otomatis dari pembayaran SPP siswa.
   - **Laporan Finansial & Proyeksi**: Laporan Laba Rugi (*Income Statement*), Arus Kas (*Cash Flow*), Neraca (*Balance Sheet*), Rasio Kolektibilitas SPP, serta proyeksi pendapatan dan dana BOS.

6. **Fase 6 — Tata Usaha (E-Surat), Portal Wali Murid, Audit Log & Backup Sistem**
   - **Tata Usaha & E-Surat Resmi**: Pembuatan surat keluar resmi sekolah dengan penomoran otomatis, tanda tangan QR Code terverifikasi publik, dan buku agenda surat masuk beserta lembar disposisi.
   - **Portal Khusus Wali Murid (*Parent Portal*)**: Dasbor pemantauan terpadu bagi orang tua untuk melihat kehadiran anak, capaian nilai/IEP, jadwal, portofolio, dan status tagihan SPP.
   - **Log Audit Aktivitas & Pencadangan (*System Backup*)**: Pencatatan jejak audit setiap aksi krusial pengguna (beserta alamat IP dan *user agent*) dan fitur pencadangan basis data mandiri.

---

## 2. Tech Stack & Arsitektur

Aplikasi ini menerapkan pola arsitektur berlapis yang bersih dan terukur:

```text
HTTP Request (Browser / Inertia Router)
   │
   ▼
FormRequest Validation (app/Http/Requests/*)  ──► Otorisasi & Validasi Input Ketat
   │
   ▼
Thin Controller (app/Http/Controllers/*)      ──► Orkestrasi Request & Response
   │
   ▼
Business Service (app/Services/*)             ──► Logika Bisnis, Kalkulasi & DB::transaction()
   │
   ▼
Eloquent Model (app/Models/*)                 ──► Akses Basis Data Relasional & Scope
   │
   ▼
Inertia::render('Pages/...', $props)          ──► Halaman React TSX (resources/js/Pages/*)
```

### Komponen Teknologi:
- **Backend Framework**: Laravel 12 (PHP 8.2+)
- **Frontend SPA Bridge**: Inertia.js v2 (`@inertiajs/react`) + Ziggy Route Helper
- **UI Library**: React 18 + TypeScript Strict + Headless UI (`@headlessui/react`)
- **Styling**: Tailwind CSS dengan dukungan tata letak cetak (`@media print`) untuk Rapor, Kartu Pelajar, Kuitansi, E-Surat, dan Offering Letter
- **Autentikasi & Otorisasi**: Laravel Breeze + Spatie Laravel-Permission
- **Build Tool**: Vite 7 (dengan pemisahan `vendor` chunk otomatis untuk caching optimal)

---

## 3. Panduan Instalasi & Menjalankan Proyek Lokal

### Prasyarat Sistem
- **PHP** >= 8.2 (dengan ekstensi `pdo_mysql`, `pdo_sqlite`, `mbstring`, `openssl`, `fileinfo`, `gd`)
- **Composer** >= 2.x
- **Node.js** >= 20.x & **NPM** >= 10.x
- **MySQL** >= 8.0 / MariaDB >= 10.6 (atau SQLite untuk pengembangan cepat)

### Langkah-Langkah Instalasi

1. **Salin berkas konfigurasi lingkungan (`.env`)**
   ```bash
   cp .env.example .env
   ```
   Sesuaikan konfigurasi database (`DB_CONNECTION`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD`) di dalam berkas `.env`.

2. **Pasang dependensi PHP dan JavaScript**
   ```bash
   composer install
   npm install
   ```

3. **Buat kunci enkripsi aplikasi & tautan penyimpanan publik (`storage:link`)**
   ```bash
   php artisan key:generate
   php artisan storage:link
   ```

4. **Jalankan migrasi tabel beserta *seeder* data awal lengkap**
   ```bash
   php artisan migrate --seed
   ```
   > **Catatan:** Perintah `--seed` akan otomatis membuat 8 peran & seluruh izin Spatie, konfigurasi sekolah, tahun ajaran & kelas, kurikulum & mata pelajaran, akun pegawai/guru, 50+ data siswa sampel (Reguler & Homeschooling), jadwal, presensi, buku nilai, LMS, IEP, serta data keuangan dan surat-menyurat.

5. **Jalankan server pengembangan terpadu**
   ```bash
   composer run dev
   ```
   Perintah di atas menjalankan `php artisan serve`, `php artisan queue:listen`, dan `npm run dev` secara bersamaan. Aplikasi dapat diakses melalui `http://localhost:8000`.

---

## 4. Akun Demo Bawaan (Default Credentials)

Seluruh akun demo bawaan hasil *seeder* menggunakan kata sandi (*password*) standar: **`password`**

| Peran (*Role*) | Nama Pengguna | Email Login | Password | Hak Akses Utama |
| :--- | :--- | :--- | :--- | :--- |
| **Superadmin** | Super Administrator | `admin@sekolah.sch.id` | `password` | Akses penuh ke seluruh modul, pengaturan sistem, RBAC, audit log & backup |
| **Admin** (Kepala Sekolah) | Dr. H. Ahmad Dahlan, M.Pd. | `ahmad.dahlan@sekolah.sch.id` | `password` | Manajemen akademik, kepegawaian, kesiswaan, keuangan, admisi & tata usaha |
| **Guru** (Matematika) | Siti Rahmawati, S.Pd. | `siti.rahmawati@sekolah.sch.id` | `password` | Presensi, buku nilai, rapor, LMS, IEP, portofolio & mentoring (khusus kelas/mapel ampuannya) |
| **Guru** (Bahasa Indonesia) | Budi Santoso, S.Pd. | `budi.santoso@sekolah.sch.id` | `password` | Presensi, buku nilai, rapor, LMS & penugasan pada kelas/mapel binaannya |
| **Guru** (TIK & IEP) | Dimas Arya, S.Kom. | `dimas.arya@sekolah.sch.id` | `password` | Guru pembimbing TIK & program *Homeschooling / IEP* |
| **Karyawan / Staf TU** | Dewi Anggraini, A.Md. | `dewi.anggraini@sekolah.sch.id` | `password` | Tata usaha, E-Surat keluar/masuk, admisi PPDB, trial class & presensi staf |
| **Siswa** (Reguler) | Ahmad Raihan Pratama | `raihan@siswa.sch.id` | `password` | Portal pembelajaran siswa, unduh materi, kumpul tugas, kursus mandiri & portofolio |
| **Orang Tua / Wali** | Bapak Hendra Wijaya | `ortu@sekolah.sch.id` | `password` | Portal Wali Murid (memantau anak Reguler & Homeschooling, tagihan SPP & rapor) |

---

## 5. Peta Modul & Struktur Direktori

### A. Rute Publik (Tanpa Login)

| Fitur Publik | URL / Route Path | Nama Route | Controller | Halaman React (`resources/js/Pages/*`) |
| :--- | :--- | :--- | :--- | :--- |
| Beranda / Landing Page | `/` | - | Closure (`web.php`) | `Welcome.tsx` |
| Portal Pendaftaran PPDB Online | `/ppdb` | `ppdb.index`, `ppdb.store` | `PublicAdmissionController` | `Public/AdmissionForm.tsx` |
| Cek Status Seleksi PPDB | `/ppdb/check` | `ppdb.check`, `ppdb.query` | `PublicAdmissionController` | `Public/AdmissionStatus.tsx` |
| Pendaftaran Trial Class | `/trial-class` | `public.trial-class.index` | `PublicTrialClassController` | `Public/TrialClassRegister.tsx` |
| Konfirmasi Sukses Trial Class | `/trial-class/success/{reg}` | `public.trial-class.success` | `PublicTrialClassController` | `Public/TrialClassSuccess.tsx` |
| Laman Penawaran Biaya Trial | `/trial-offer/{offerNumber}` | `public.trial-offer.show` | `PublicTrialClassController` | `Public/TrialOfferView.tsx` |
| Verifikasi QR E-Surat Resmi | `/verify-letter/{code}` | `letters.verify-public` | `PublicLetterVerificationController` | `Public/VerifyLetter.tsx` |
| Verifikasi QR Kartu Pelajar | `/verify-student/{identifier}` | `students.verify-card` | `StudentCardController` | `Students/VerifyCard.tsx` |

### B. Modul Terautentikasi (SIS, LMS, Keuangan & Sistem)

| Grup Modul | Nama Modul | Route Prefix | Controller Utama | Service Terkait (`app/Services/*`) | Halaman React (`resources/js/Pages/*`) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Utama** | Dashboard Multi-Peran | `/dashboard` | `DashboardController` | `SettingService` | `Dashboard.tsx` |
| **Akademik & Sarpras** | Tahun Ajaran, Semester & Kelas | `/academic` | `AcademicYearController`, `SchoolClassController` | `AcademicService` | `Academic/Index.tsx` |
| **Akademik & Sarpras** | Kurikulum & Mata Pelajaran | `/curriculum` | `SubjectController` | `CurriculumService` | `Academic/Curriculum/Index.tsx` |
| **Akademik & Sarpras** | Ruang Kelas & Fasilitas | `/rooms` | `RoomController` | `RoomService` | `Academic/Rooms/Index.tsx` |
| **Akademik & Sarpras** | Inventaris & Aset Sarpras | `/inventories` | `InventoryController` | `InventoryService` | `Inventory/Index.tsx` |
| **Kepegawaian (SDM)** | Direktori Pegawai & Guru | `/employees` | `EmployeeController` | `EmployeeService` | `Employees/Index.tsx` |
| **Kepegawaian (SDM)** | Presensi Harian Pegawai | `/attendances/employees` | `EmployeeAttendanceController` | `EmployeeAttendanceService` | `Employees/Attendance.tsx` |
| **Kepegawaian (SDM)** | Pengajuan Cuti & Izin Staf | `/employee-leaves` | `EmployeeLeaveController` | - | `Employees/Leaves.tsx` |
| **Kepegawaian (SDM)** | Jadwal & Penugasan Guru | `/schedules` | `ScheduleController` | `ScheduleService` | `Schedules/Index.tsx` |
| **Kesiswaan (SIS)** | Admisi & PPDB Internal | `/admissions` | `AdmissionController` | `AdmissionService` | `Admissions/Index.tsx` |
| **Kesiswaan (SIS)** | Trial Class & Pipeline Penawaran | `/trial-classes` | `TrialClassController` | `TrialClassService` | `Admissions/TrialClasses/Index.tsx`, `PrintOffer.tsx` |
| **Kesiswaan (SIS)** | Buku Induk Siswa 360° | `/students` | `StudentController` | `StudentService` | `Students/Index.tsx`, `Students/Show.tsx` |
| **Kesiswaan (SIS)** | Kartu Pelajar Digital & Cetak | `/student-cards` | `StudentCardController` | - | `Students/Cards/Index.tsx`, `PrintSingle.tsx`, `PrintBatch.tsx` |
| **Kesiswaan (SIS)** | Presensi Siswa & Scan QR | `/attendances/students` | `StudentAttendanceController` | `StudentAttendanceService` | `Students/Attendance.tsx` |
| **Kesiswaan (SIS)** | Perizinan & Sakit Siswa | `/student-leaves` | `StudentLeaveController` | - | `Students/Leaves.tsx` |
| **Kesiswaan (SIS)** | Buku Nilai & Asesmen | `/gradebook` | `GradebookController` | `GradebookService` | `Academic/Gradebook/Index.tsx` |
| **Kesiswaan (SIS)** | Rapor Digital & Cetak A4 | `/report-cards` | `ReportCardController` | `ReportCardService` | `Academic/ReportCards/Index.tsx`, `Show.tsx` |
| **Kesiswaan (SIS)** | BK & Kedisiplinan Siswa | `/counseling` | `CounselingRecordController` | `CounselingService` | `Counseling/Index.tsx` |
| **LMS & Homeschooling** | Repositori Materi Ajar | `/learning-materials` | `LearningMaterialController` | `LearningMaterialService` | `Lms/Materials/Index.tsx`, `Show.tsx` |
| **LMS & Homeschooling** | Tugas & Koreksi Nilai | `/assignments` | `AssignmentController` | `AssignmentService` | `Lms/Assignments/Index.tsx`, `Show.tsx` |
| **LMS & Homeschooling** | Jalur Belajar Mandiri | `/courses` | `SelfPacedCourseController` | `SelfPacedCourseService` | `Lms/Courses/Index.tsx`, `Show.tsx` |
| **LMS & Homeschooling** | Rencana Belajar (IEP) | `/ieps` | `IepController` | `IepService` | `Lms/Iep/Index.tsx`, `Show.tsx` |
| **LMS & Homeschooling** | Portofolio Karya Siswa | `/portfolios` | `StudentPortfolioController` | `StudentPortfolioService` | `Lms/Portfolios/Index.tsx`, `Show.tsx` |
| **LMS & Homeschooling** | Konsultasi & Mentoring | `/mentoring-sessions` | `MentoringSessionController` | `MentoringSessionService` | `Lms/Mentoring/Index.tsx`, `Show.tsx` |
| **Keuangan & TU** | Master Pos Tarif & Beasiswa | `/fee-tariffs` | `FeeTariffController` | `FeeTariffService` | `Finance/Tariffs/Index.tsx` |
| **Keuangan & TU** | Tagihan & Pembayaran SPP | `/billing` | `BillingPaymentController` | `BillingPaymentService` | `Finance/Billing/Index.tsx` |
| **Keuangan & TU** | Buku Kas Umum & Beban | `/cash-book` | `CashTransactionController` | `CashBookService` | `Finance/CashBook/Index.tsx` |
| **Keuangan & TU** | Laporan Finansial & Proyeksi | `/financial-reports` | `FinancialReportController` | `FinancialReportService` | `Finance/Reports/Index.tsx` |
| **Keuangan & TU** | Pengaturan Keuangan | `/finance/settings` | `FinanceSettingController` | `SettingService` | `Finance/Settings/Index.tsx` |
| **Keuangan & TU** | Tata Usaha & E-Surat Resmi | `/letters`, `/incoming-letters` | `OfficialLetterController`, `IncomingLetterController` | `OfficialLetterService` | `Letters/Index.tsx` |
| **Portal Wali** | Portal Dasbor Wali Murid | `/parent-portal` | `ParentPortalController` | `ParentPortalService` | `ParentPortal/Index.tsx` |
| **Sistem & Audit** | Pengaturan Identitas Sekolah | `/settings` | `SettingController` | `SettingService` | `Settings/Index.tsx` |
| **Sistem & Audit** | Manajemen Pengguna | `/users` | `UserController` | - | `System/Users/Index.tsx` |
| **Sistem & Audit** | Manajemen Peran & Izin (RBAC) | `/roles` | `RoleController` | - | `System/Roles/Index.tsx` |
| **Sistem & Audit** | Log Audit Aktivitas | `/audit-logs` | `AuditLogController` | `AuditLogService` | `System/AuditLogs/Index.tsx` |
| **Sistem & Audit** | Cadangan Data (*System Backup*) | `/backups` | `SystemBackupController` | `AuditLogService` | `System/Backups/Index.tsx` |

---

## 6. Sistem Otorisasi 2 Lapis (Two-Layer Authorization)

Keamanan akses data dalam aplikasi ini dijaga melalui **2 lapisan otorisasi**:

### Lapis 1: Role-Based Access Control (Spatie RBAC — 8 Peran)
- Diterapkan pada level rute (`routes/web.php`) menggunakan middleware `permission:...` dan pada antarmuka React menggunakan helper `can()`, `canAny()`, dan `hasRole()` dari [`resources/js/Utils/authorization.ts`](resources/js/Utils/authorization.ts).
- Memisahkan hak akses baca (`*.view`) dan hak akses tulis/mutasi (`*.manage`) secara tegas.
- **8 Peran Terdaftar**:
  1. `Superadmin` — Akses penuh tanpa batas ke seluruh fitur dan pengaturan sistem.
  2. `Admin` — Pengelola operasional sekolah (Akademik, SDM, Kesiswaan, Keuangan, TU, PPDB).
  3. `Wakil Kurikulum` — Pengelola struktur akademik, jadwal pelajaran, evaluasi nilai, rapor, dan materi LMS.
  4. `Kepala Jurusan` — Pengelola program studi, jadwal, pemantauan nilai, rapor, dan repositori materi/tugas.
  5. `Guru` — Pengajar mata pelajaran, wali kelas, dan mentor IEP/Homeschooling.
  6. `Karyawan` — Staf Tata Usaha, administrasi surat-menyurat, dan panitia penerimaan siswa baru (PPDB/Trial Class).
  7. `Siswa` — Akses portal belajar mandiri, materi ajar, pengumpulan tugas, dan portofolio karya.
  8. `Orang Tua` — Akses Portal Wali Murid untuk memantau perkembangan akademik dan tagihan anak.

### Lapis 2: Pembatasan Kontekstual Guru (`User::isRestrictedTeacher()`)
- Didefinisikan pada [`app/Models/User.php`](app/Models/User.php):
  ```php
  public function isRestrictedTeacher(): bool
  {
      return $this->hasRole('Guru') && !$this->hasAnyRole(['Superadmin', 'Admin', 'Wakil Kurikulum', 'Kepala Jurusan']);
  }
  ```
- Ketika pengguna berstatus **Guru murni** (`isRestrictedTeacher() === true`), meskipun ia memiliki izin `attendance.manage`, `grades.manage`, atau `report_cards.generate`, *Service* dan *Controller* secara otomatis menyaring (*scope*) daftar kelas dan mata pelajaran sehingga guru tersebut **hanya dapat melihat dan mengubah data pada kelas di mana ia bertugas sebagai Wali Kelas (`homeroom_teacher_id`) atau memiliki Jadwal Mengajar aktif (`schedules`)**.

---

## 7. Standar Penulisan Kode & Pengujian Otomatis

Sebelum mengirimkan perubahan kode (*pull request* / *deployment*), pastikan seluruh pemeriksaan kualitas kode dan pengujian otomatis berjalan bersih:

1. **Pemeriksaan Tipe TypeScript (Zero Error)**
   ```bash
   npx tsc --noEmit
   ```

2. **Pengujian Otomatis Backend (PHPUnit / Artisan Test)**
   ```bash
   php artisan test
   ```

3. **Pemformatan Kode PHP (Laravel Pint)**
   ```bash
   ./vendor/bin/pint
   ```

4. **Build Bundel Produksi Frontend**
   ```bash
   npm run build
   ```

Panduan arsitektur dan konvensi kode lebih mendalam dapat dilihat pada dokumen:
- [`.docs/ARCHITECTURE.md`](.docs/ARCHITECTURE.md) — Panduan Arsitektur Sistem & Aliran Data
- [`.docs/CODING_RULES.md`](.docs/CODING_RULES.md) — Standar & Aturan Penulisan Kode
