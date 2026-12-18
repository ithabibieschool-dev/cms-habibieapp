# AUDIT KESESUAIAN CODEBASE TERHADAP DOKUMEN HASIL RAPAT (GAP ANALYSIS)

**Tanggal Audit:** 25 November 2026  
**Project:** Aplikasi HS Manajemen (`aplikasi-management-sekolah`)  
**Acuan:** Dokumen Hasil Rapat — *6 Pilar Arsitektur (73 Modul Fungsional)* & *4 Lapisan Organisasi (11 Peran Pengguna + Alur "Satu Unit Data")*  
**Status Eksekusi:** Read-Only Audit (belum ada perubahan kode/database yang dilakukan)

---

## A. RINGKASAN EKSEKUTIF PROGRESS SAAT INI

### 1. Persentase Kesesuaian Keseluruhan
Berdasarkan pemindaian menyeluruh terhadap seluruh model (`78` model), controller (`69` file controller), service (`55` service), routes (`routes/web.php`), seeder RBAC (`RolePermissionSeeder.php`), serta halaman frontend (`resources/js/Pages/**`):

- **Kesesuaian Modul Fungsional (73 Modul):**
  - **Selesai / Sesuai (`Implemented & Aligned`):** **39 Modul (~53,4%)**
  - **Ada Namun Perlu Penyesuaian (`Partial / Needs Revision`):** **17 Modul (~23,3%)**
  - **Belum Dikerjakan (`Missing`):** **17 Modul (~23,3%)**
  - **Skor Kesiapan Fungsional Tertimbang** *(Sesuai = 100%, Partial = 50%, Missing = 0%)*: **~65,1%**

- **Kesesuaian Arsitektur 11 Peran & Alur "Satu Unit Data":**
  - Saat ini terdapat **9 Peran** di RBAC (`Superadmin`, `Admin`, `Bagian Keuangan`, `Wakil Kurikulum`, `Kepala Jurusan`, `Guru`, `Karyawan`, `Siswa`, `Orang Tua`) dan **5 Tampilan Dasbor** (`Admin`, `Guru`, `Karyawan`, `Orang Tua`, `Siswa`).
  - **Keselarasan terhadap 11 Peran Rapat:** **0 Peran** yang 100% identik penuh, **9 Peran** berstatus **Partial** (sudah ada fondasi peran/halamannya namun belum dipisah atau belum memuat fitur spesifik rapat), dan **2 Peran** masih **Missing** (`Guru Support` dan `Mitra Les`).

### 2. Ringkasan Kesiapan per Pilar
| Pilar | Ruang Lingkup | Total | Sesuai | Partial | Missing | Kesiapan |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| **Pilar 1** | Core Student, Faculty & Admissions (Modul 1–13) | 13 | 10 | 3 | 0 | **88,5%** |
| **Pilar 2** | Daily Operations, Attendance & Learning (Modul 14–26) | 13 | 10 | 2 | 1 | **84,6%** |
| **Pilar 3** | Exams, Evaluation & Assessment (Modul 27–36) | 10 | 5 | 2 | 3 | **60,0%** |
| **Pilar 4** | Fees, Accounting & Financial Management (Modul 37–49) | 13 | 6 | 2 | 5 | **53,8%** |
| **Pilar 5** | Facilities, Campus Life & Resources (Modul 50–60) | 11 | 3 | 2 | 6 | **36,4%** |
| **Pilar 6** | Analytics, Portals & Platform Architecture (Modul 61–73) | 13 | 5 | 6 | 2 | **61,5%** |
| **TOTAL** | **Seluruh Pilar Arsitektur** | **73** | **39** | **17** | **17** | **65,1%** |

### 3. Ringkasan Kesiapan per Lapisan & 11 Peran Pengguna
| Lapisan | Peran Rapat | Mapping Saat Ini di Codebase | Status |
| :--- | :--- | :--- | :--- |
| **1. Pimpinan & Core Backbone** | 1. Leader (Pembina / Direktur / Kepsek Utama) | `Superadmin` / `Admin` + `Fm27AdminPortalView` | **Partial** |
| | 2. Divisi IT (System Architect & Infrastructure) | `Superadmin` + `System/*` + `Settings/*` | **Partial** |
| **2. Tata Kelola (Governance)** | 3. Tata Kelola Keuangan | `Bagian Keuangan` + `Finance/*` + `Payroll/*` | **Partial** |
| | 4. Tata Kelola Non-Keuangan | `Admin` / `Karyawan` + `Employee/*` + `Inventory/*` + `TrialClass/*` | **Partial** |
| **3. Pengembangan Akademik** | 5. Wakil Kepala Sekolah | `Wakil Kurikulum` (shares `TeacherDashboardView`) | **Partial** |
| | 6. Guru Wali Kelas | `Guru` + `SchoolClass.homeroom_teacher_id` | **Partial** |
| | 7. Guru Mata Pelajaran | `Guru` + `LMS/*` + `Gradebook/*` + `TeachingJournal/*` | **Partial** |
| | 8. Guru Support (Shadow / Learning Support) | Hanya flag `shadow_teacher_needed` di `TrialClass` & `Iep` | **Missing** |
| | 9. Mitra Les (External / Specialist Partner) | Hanya `Extracurricular` internal | **Missing** |
| **4. Klien Utama & Pembelajar** | 10. Orang Tua (Family Co-Manager) | `Orang Tua` + `ParentPortal/*` + `ParentDashboardView` | **Partial** |
| | 11. Murid (The Player & Future Architect) | `Siswa` + `StudentDashboardView` + `LMS/*` + `Cbt/*` | **Partial** |

---

## B. DAFTAR YANG SUDAH SESUAI (IMPLEMENTED & ALIGNED)

### Pilar 1: Core Student, Faculty & Admissions
1. **Modul 1 — Student Profile & Demographics Management**
   - *Lokasi:* `app/Models/Student.php`, `app/Http/Controllers/StudentController.php`, `app/Services/StudentService.php`, `resources/js/Pages/Student/Index.tsx`, `resources/js/Pages/Student/Show.tsx`.
   - *Bukti:* Biodata terpusat (`nis`, `nisn`, `nik`, `gender`, `birth_place`, `birth_date`, `religion`, `address`, `learning_type`, `status`, dll.) beserta halaman profil lengkap.
2. **Modul 2 — Student Document & Media Repository**
   - *Lokasi:* `app/Models/AdmissionApplication.php`, `app/Models/TrialClassOffer.php`, `resources/js/Pages/Candidates/Partials/CandidateDocumentsTab.tsx`, `resources/js/Pages/Student/Show.tsx`.
   - *Bukti:* Upload & verifikasi berkas digital (akta, KK, rapor, kontrak, bukti bayar) tersimpan di storage publik.
3. **Modul 3 — Student ID Card & Barcode/QR Generation**
   - *Lokasi:* `app/Http/Controllers/StudentCardController.php`, `app/Services/StudentCardService.php`, `resources/js/Pages/Students/Cards/{Index,PrintSingle,PrintBatch}.tsx`, `resources/js/Pages/Public/VerifyStudentCard.tsx`.
   - *Bukti:* Generator kartu pelajar CR80 otomatis dengan QR verifikasi publik dan cetak massal A4.
4. **Modul 4 — Student Progression & Promotion Management**
   - *Lokasi:* `app/Models/StudentReRegistration.php`, `app/Http/Controllers/StudentReRegistrationController.php`, `app/Services/StudentReRegistrationService.php`, `resources/js/Pages/Academic/ReRegistration/Index.tsx`.
   - *Bukti:* Audit kelayakan kenaikan kelas/daftar ulang, dispensasi bersyarat, dan penempatan rombel tahun ajaran baru.
5. **Modul 6 — Parent & Guardian Management**
   - *Lokasi:* `app/Models/ParentStudent.php`, `app/Models/Student.php` (`father_name`, `mother_name`, `guardian_name`, dll.), `database/seeders/ParentStudentSeeder.php`.
   - *Bukti:* Relasi orang tua/wali ke siswa dan akun login `Orang Tua`.
6. **Modul 7 — Faculty & Staff Profile Management**
   - *Lokasi:* `app/Models/Employee.php`, `app/Http/Controllers/EmployeeController.php`, `app/Services/EmployeeService.php`, `resources/js/Pages/Employee/{Index,Show}.tsx`.
   - *Bukti:* Manajemen profil guru & staf lengkap (`nip`, `nuptk`, `nik`, `type`, `employment_status`, kapasitas siswa).
7. **Modul 9 — Online Admission Application Portal**
   - *Lokasi:* `app/Http/Controllers/PublicAdmissionController.php`, `app/Http/Controllers/PublicTrialClassController.php`, `resources/js/Pages/Public/Admission/{Register,CheckStatus}.tsx`, `resources/js/Pages/Public/TrialClassRegister.tsx`.
   - *Bukti:* Portal pendaftaran publik PPDB & Trial Class mandiri tanpa login + cek status.
8. **Modul 10 — Admission Workflow & Status Pipeline**
   - *Lokasi:* `app/Http/Controllers/TrialClassController.php`, `app/Http/Controllers/AdmissionController.php`, `app/Http/Controllers/CandidateStudentController.php`, `resources/js/Pages/TrialClass/Index.tsx`, `resources/js/Pages/Administration/Admissions/Index.tsx`, `resources/js/Pages/Candidates/{Index,Show}.tsx`.
   - *Bukti:* Pipeline 6 tahap Trial Class & alur status PPDB (`submitted` → `accepted` → `converted`).
9. **Modul 11 — Placement Test & Interview Scheduling**
   - *Lokasi:* `app/Models/TrialClass.php`, `app/Models/TrialClassDiagnostic.php`, `app/Http/Controllers/TrialClassDiagnosticController.php`, `resources/js/Pages/TrialClass/Show.tsx`.
   - *Bukti:* Penjadwalan sesi trial/observasi dengan guru & ruangan + asesmen diagnostik awal.
10. **Modul 12 — Batch & Course Enrollment Management**
    - *Lokasi:* `app/Models/AdmissionBatch.php`, `app/Models/ClassEnrollment.php`, `app/Models/SchoolClass.php`, `app/Services/AdmissionService.php`, `app/Services/TrialOfferService.php`.
    - *Bukti:* Pengelolaan gelombang PPDB dengan kuota dan penempatan siswa ke `SchoolClass` / `ClassEnrollment`.

### Pilar 2: Daily Operations, Attendance & Learning
11. **Modul 16 — Classroom & Lab Allocation Management**
    - *Lokasi:* `app/Models/Room.php`, `app/Http/Controllers/RoomController.php`, `resources/js/Pages/Room/Index.tsx`.
    - *Bukti:* Manajemen ruang kelas, kapasitas, gedung, dan jadwal penggunaan ruang.
12. **Modul 17 — Subject & Course Curriculum Structuring**
    - *Lokasi:* `app/Models/{Curriculum,SubjectCategory,Subject,SubjectTopic,TopicLevel,MaterialDifficultyLevel}.php`, `resources/js/Pages/Curriculum/Index.tsx`.
    - *Bukti:* Hierarki kurikulum 5 tingkat hingga topik dan level kompetensi.
13. **Modul 18 — Daily Classroom Attendance Tracking**
    - *Lokasi:* `app/Models/StudentAttendance.php`, `app/Http/Controllers/StudentAttendanceController.php`, `resources/js/Pages/StudentAttendance/Index.tsx`.
    - *Bukti:* Absensi harian & per sesi mata pelajaran (`hadir`, `sakit`, `izin`, `alpa`).
14. **Modul 20 — Student Leave & Absence Management**
    - *Lokasi:* `app/Models/StudentLeave.php`, `app/Http/Controllers/StudentLeaveController.php`, `resources/js/Pages/StudentLeave/Index.tsx`.
    - *Bukti:* Pengajuan dan persetujuan izin/sakit siswa secara digital (termasuk dari Parent Portal).
15. **Modul 21 — Faculty Attendance & Leave Management**
    - *Lokasi:* `app/Models/{EmployeeAttendance,EmployeeLeave}.php`, `app/Http/Controllers/{EmployeeAttendanceController,EmployeeLeaveController}.php`, `resources/js/Pages/{EmployeeAttendance,EmployeeLeave}/Index.tsx`.
    - *Bukti:* Pencatatan kehadiran harian pegawai serta alur pengajuan cuti/izin.
16. **Modul 22 — LMS (Learning Management System) Integration**
    - *Lokasi:* `app/Models/{LearningCourse,CourseTopic}.php`, `app/Http/Controllers/SelfPacedCourseController.php`, `resources/js/Pages/LMS/Course/{Index,Show}.tsx`.
    - *Bukti:* Jalur belajar mandiri (*self-paced courses*) bertahap dengan mekanisme prasyarat bab.
17. **Modul 23 — Online Assignment & Submission Tracking**
    - *Lokasi:* `app/Models/{Assignment,AssignmentSubmission}.php`, `app/Http/Controllers/AssignmentController.php`, `resources/js/Pages/LMS/Assignment/{Index,Show}.tsx`.
    - *Bukti:* Penugasan daring dengan tenggat waktu dan unggah berkas oleh siswa.
18. **Modul 24 — Assignment Grading & Feedback System**
    - *Lokasi:* `app/Http/Controllers/AssignmentController.php`, `app/Services/AssignmentService.php`, `resources/js/Pages/LMS/Assignment/Show.tsx`.
    - *Bukti:* Pemeriksaan tugas, input skor, dan catatan umpan balik guru.
19. **Modul 25 — Digital Study Material & Content Sharing**
    - *Lokasi:* `app/Models/{LearningMaterial,LearningMaterialItem}.php`, `app/Http/Controllers/{LearningMaterialController,LearningMaterialItemController}.php`, `resources/js/Pages/LMS/Material/{Index,Show}.tsx`.
    - *Bukti:* Repositori materi ajar digital (dokumen, video, tautan).
20. **Modul 26 — Parent-Teacher Meeting (PTM) Scheduler**
    - *Lokasi:* `app/Models/MentoringSession.php`, `app/Http/Controllers/MentoringSessionController.php`, `resources/js/Pages/LMS/Mentoring/{Index,Show}.tsx`.
    - *Bukti:* Penjadwalan sesi konsultasi & mentoring 1-on-1 antara guru, siswa, dan orang tua.

### Pilar 3: Exams, Evaluation & Assessment
21. **Modul 29 — Online Examination & Quiz Module**
    - *Lokasi:* `app/Models/{CbtExam,CbtExamAttempt,CbtExamAnswer}.php`, `app/Http/Controllers/CbtController.php`, `resources/js/Pages/Cbt/{Index,TakeExam}.tsx`.
    - *Bukti:* Modul ujian CBT berwaktu dengan proteksi *tab switch* & mode *fullscreen*.
22. **Modul 30 — Question Bank Management**
    - *Lokasi:* `app/Models/CbtQuestion.php`, `app/Services/CbtService.php`, `resources/js/Pages/Cbt/Index.tsx`.
    - *Bukti:* Bank soal multi-format (pilihan ganda, pilihan jamak, menjodohkan, esai) + acak soal/opsi.
23. **Modul 31 — Automated Online Grading System**
    - *Lokasi:* `app/Services/CbtService.php`, `app/Http/Controllers/CbtController.php`.
    - *Bukti:* Koreksi otomatis soal objektif dan sinkronisasi skor ke `Gradebook`.
24. **Modul 33 — Custom Report Card & Transcript Generator**
    - *Lokasi:* `app/Models/{StudentReport,ReportCardSubjectGrade}.php`, `app/Http/Controllers/ReportCardController.php`, `resources/js/Pages/ReportCard/{Index,Show}.tsx`.
    - *Bukti:* Pembuatan rapor semester & tampilan cetak/transkrip.
25. **Modul 35 — Student Skill & Behavioral Assessment**
    - *Lokasi:* `app/Models/{EvaluationCriterion,StudentEvaluationScore,StudentProgressEvaluation,CounselingRecord}.php`, `resources/js/Pages/{TeachingJournal,Counseling}/Index.tsx`.
    - *Bukti:* Penilaian poin evaluasi berbobot, catatan sikap/karakter, dan rekognisi prestasi/pelanggaran.

### Pilar 4: Fees, Accounting & Financial Management
26. **Modul 37 — Student Fee Structure & Category Setup**
    - *Lokasi:* `app/Models/{FeeTariff,AdmissionFeeComponent}.php`, `app/Http/Controllers/{FeeTariffController,AdmissionFeeComponentController}.php`, `resources/js/Pages/Finance/{Tariff,AdmissionFeeComponent}/Index.tsx`.
    - *Bukti:* Konfigurasi tarif SPP, uang gedung, formulir, modul per jenjang & jalur belajar.
27. **Modul 40 — Scholarship & Financial Aid Management**
    - *Lokasi:* `app/Models/StudentFeeTariff.php`, `resources/js/Pages/Finance/Tariff/Partials/StudentCustomTariffModal.tsx`.
    - *Bukti:* Skema tarif khusus / potongan biaya per siswa & dispensasi daftar ulang.
28. **Modul 43 — General Ledger & Chart of Accounts**
    - *Lokasi:* `app/Models/{CashAccount,CashTransaction,IncomeCategory,ExpenseCategory}.php`, `app/Http/Controllers/CashTransactionController.php`, `resources/js/Pages/Finance/CashBook/Index.tsx`.
    - *Bukti:* Buku kas umum, kategori pemasukan & pengeluaran terstruktur.
29. **Modul 44 — Accounts Receivable & Payable (AR/AP)**
    - *Lokasi:* `app/Models/{StudentInvoice,StudentPayment}.php`, `app/Http/Controllers/BillingPaymentController.php`, `resources/js/Pages/Finance/Billing/Index.tsx`.
    - *Bukti:* Manajemen tagihan siswa & analisis umur piutang (*Aging Receivables*).
30. **Modul 47 — Payroll & Salary Management for Staff**
    - *Lokasi:* `app/Models/{PayrollRun,PayrollSlip,EmployeePayrollConfig,EmployeeCashAdvance}.php`, `app/Http/Controllers/PayrollController.php`, `resources/js/Pages/Payroll/{Index,SlipShow}.tsx`.
    - *Bukti:* Kalkulasi gaji pokok, honor sesi KBM, tunjangan, potongan kasbon, dan slip gaji digital.
31. **Modul 49 — Financial P&L and Balance Sheet Reporting**
    - *Lokasi:* `app/Http/Controllers/FinancialReportController.php`, `app/Services/FinancialReportService.php`, `resources/js/Pages/Finance/Reports/Index.tsx`.
    - *Bukti:* Laporan Laba Rugi, Arus Kas, Neraca, Realisasi RAB, dan Proyeksi Pendapatan.

### Pilar 5: Facilities, Campus Life & Resources
32. **Modul 50 — Library Catalog & ISBN Management**
    - *Lokasi:* `app/Models/LibraryBook.php`, `app/Http/Controllers/LibraryController.php`, `resources/js/Pages/Library/Index.tsx`.
    - *Bukti:* Katalog buku fisik & E-Book PDF lengkap dengan ISBN, kode buku, dan lokasi rak.
33. **Modul 51 — Book Issue, Return & Fine Tracking**
    - *Lokasi:* `app/Models/LibraryLoan.php`, `app/Services/LibraryService.php`, `resources/js/Pages/Library/Index.tsx`.
    - *Bukti:* Sirkulasi peminjaman, jatuh tempo, pengembalian, dan kalkulasi denda otomatis.
34. **Modul 57 — Inventory & Stock Management**
    - *Lokasi:* `app/Models/{InventoryItem,InventoryLoan,InventoryMaintenance}.php`, `app/Http/Controllers/InventoryController.php`, `resources/js/Pages/Inventory/Index.tsx`.
    - *Bukti:* Katalog aset/stok, peminjaman barang, dan jadwal pemeliharaan sarana.

### Pilar 6: Analytics, Portals & Platform Architecture
35. **Modul 64 — Role-Based Access Control & Security**
    - *Lokasi:* `database/seeders/RolePermissionSeeder.php`, `app/Http/Controllers/{RoleController,UserController}.php`, `resources/js/Pages/System/{Roles,Users}/Index.tsx`.
    - *Bukti:* Matriks hak akses granular berbasis `spatie/laravel-permission` dan middleware `permission:*`.
36. **Modul 67 — Multi-School & Multi-Branch Support**
    - *Lokasi:* `app/Models/{SchoolBranch,StudentBranchTransfer}.php`, `app/Http/Controllers/{SchoolBranchController,StudentBranchTransferController}.php`, `resources/js/Pages/Settings/Branches.tsx`, `resources/js/Pages/Student/BranchTransfers.tsx`.
    - *Bukti:* Manajemen multi-cabang/unit les dan mutasi siswa antar cabang.
37. **Modul 69 — WhatsApp Business API Integration**
    - *Lokasi:* `app/Models/{WhatsappBroadcast,WhatsappLog}.php`, `app/Http/Controllers/WhatsappGatewayController.php`, `resources/js/Pages/WhatsappGateway/Index.tsx`.
    - *Bukti:* Integrasi WhatsApp Gateway, siaran massal, dan log pengiriman pesan.
38. **Modul 70 — Audit Trail & Activity Log System**
    - *Lokasi:* `app/Models/AuditLog.php`, `app/Http/Controllers/AuditLogController.php`, `resources/js/Pages/System/AuditLogs/Index.tsx`.
    - *Bukti:* Rekam jejak aktivitas, perubahan data, filter modul/user, dan pembersihan log lawas.
39. **Modul 71 — Data Import/Export (CSV, Excel, PDF)**
    - *Lokasi:* `app/Services/FinanceExportService.php`, route `/billing/export`, `/cash-book/export`, `/financial-reports/export`, serta halaman cetak A4 (`PrintOffer`, `PrintObservation`, `PrintBatch`, `ReportCard/Show`).
    - *Bukti:* Ekspor CSV/Excel keuangan dan dokumen cetak A4/PDF.

*(Catatan: Modul 61, 62, 63, 65 sudah ada implementasi dasarnya namun masuk kategori **Partial** di Bagian C karena perlu penyesuaian spesifik sesuai konsep peran rapat seperti Future Planner, Project Workspace, HS Planning–Action–Evaluasi, dan 3-Kantong Executive View.)*

---

## C. DAFTAR YANG SUDAH ADA NAMUN PERLU DISESUAIKAN / DIPERBAIKI (PARTIAL / NEEDS REVISION)

### C.1. Penyesuaian Arsitektur 11 Peran & Alur "Satu Unit Data"
1. **Peran 1 — `Leader` (Pembina / Direktur / Kepala Sekolah Utama)**
   - *Kondisi Sekarang:* Tergabung ke peran `Superadmin` / `Admin` di `DashboardController.php` & `Fm27AdminPortalView.tsx`.
   - *Gap terhadap Rapat:* Belum ada role preset `Leader`, belum ada **Executive Helicopter View lintas kampus** dengan ringkasan arus kas **3 Kantong (SPP, Uang Pangkal, Uang Tahunan)**, rasio kapasitas CRM Pipeline, indikator mutu pembelajaran, serta **Inbox Persetujuan Strategis** (anggaran besar, kebijakan baru).
   - *File Terdampak:* `database/seeders/RolePermissionSeeder.php`, `app/Http/Controllers/DashboardController.php`, `resources/js/Pages/Dashboard.tsx`, `resources/js/Pages/Dashboard/Partials/`.

2. **Peran 2 — `Divisi IT` (System Architect & Infrastructure)**
   - *Kondisi Sekarang:* Tersebar di menu `System/*` & `Settings/*` di bawah `Superadmin`.
   - *Gap terhadap Rapat:* Belum ada role preset khusus `Divisi IT` dan dasbor telemetri sistem terpadu (kesehatan DB, status integrasi/webhook, backup terbaru, audit error, manajemen master data).
   - *File Terdampak:* `database/seeders/RolePermissionSeeder.php`, `app/Http/Controllers/DashboardController.php`, `resources/js/Layouts/AuthenticatedLayout.tsx`, `resources/js/Layouts/Fm27Layout.tsx`.

3. **Peran 3 — `Tata Kelola Keuangan` (Financial Governance — ISAK 35 & 3 Kantong)**
   - *Kondisi Sekarang:* Menggunakan role `Bagian Keuangan` dengan `CashAccount`, `FeeTariff`, `StudentInvoice`, `Payroll`, `BudgetReconciliation`.
   - *Gap terhadap Rapat:*
     - Belum memisahkan secara eksplisit **Akuntansi 3 Kantong** (*SPP*, *Uang Pangkal*, *Uang Tahunan*) di tingkat bagan akun & dasbor.
     - Belum ada pemisahan pembukuan **Yayasan vs Unit Pendukung**.
     - Belum ada **bagi hasil / fee Mitra Les** dan pelaporan pajak.
   - *File Terdampak:* `database/seeders/RolePermissionSeeder.php`, `app/Models/{CashAccount,FeeTariff,IncomeCategory}.php`, `app/Services/{FinancialReportService,BillingPaymentService}.php`, `resources/js/Pages/Finance/**`.

4. **Peran 4 — `Tata Kelola Non-Keuangan` (Operational, Legal & HR Governance)**
   - *Kondisi Sekarang:* Dipecah antara `Admin` dan `Karyawan`.
   - *Gap terhadap Rapat:* Belum ada role `Tata Kelola Non-Keuangan` yang menyatukan HRIS (kontrak & KPI staf/guru), **Perizinan & Akreditasi Lembaga (Dapodik/Kesetaraan/BAN-PDM)**, SOP harian, manajemen aset, dan CRM Pipeline PPDB.
   - *File Terdampak:* `database/seeders/RolePermissionSeeder.php`, `app/Models/Employee.php`, `resources/js/Pages/Dashboard/Partials/StaffDashboardView.tsx`.

5. **Peran 5 — `Wakil Kepala Sekolah` (Koordinator Tim Guru / Head of Coaching)**
   - *Kondisi Sekarang:* Role `Wakil Kurikulum` sudah ada di seeder, tetapi di `DashboardController.php` belum punya view khusus (jatuh ke `Guru` atau `Admin`).
   - *Gap terhadap Rapat:* Belum memiliki dasbor khusus untuk membagi beban ajar guru, **meninjau & menyetujui rencana belajar (`HS Planning`)**, dan mengevaluasi efektivitas metode (Singapore Math CPA / Montessori).
   - *File Terdampak:* `app/Http/Controllers/DashboardController.php`, `resources/js/Pages/Dashboard.tsx`, `database/seeders/RolePermissionSeeder.php`.

6. **Peran 6 — `Guru Wali Kelas` (Homeroom Mentor) & Peran 7 — `Guru Mata Pelajaran` (Subject Specialist Coach)**
   - *Kondisi Sekarang:* Keduanya digabung menjadi satu role `Guru`, dengan `homeroom_teacher_id` di `SchoolClass`.
   - *Gap terhadap Rapat:*
     - Belum dipisah atau diberi mode akses terstruktur antara **Wali Kelas** (penyelaras `HS Planning – HS Action – HS Evaluasi` & komunikasi orang tua) dan **Guru Mapel** (pengampu bidang studi).
     - Penilaian di `Gradebook` / `TeachingJournal` belum mendukung tahapan **Singapore Math CPA (Concrete – Pictorial – Abstract)**.
   - *File Terdampak:* `database/seeders/RolePermissionSeeder.php`, `app/Models/{TeachingJournal,Assessment,StudentGrade}.php`, `resources/js/Pages/{Gradebook,TeachingJournal}/Index.tsx`.

7. **Peran 10 — `Orang Tua` (Family Co-Manager) & Modul 62 (`Dedicated Parent Portal`)**
   - *Kondisi Sekarang:* `ParentPortal/Index.tsx` & `ParentDashboardView.tsx` sudah lengkap untuk pemantauan (presensi, nilai, portofolio, IEP, mentoring, tagihan, izin).
   - *Gap terhadap Rapat:* Masih bersifat *monitoring* satu arah. Belum ada fitur **kolaborasi penyusunan & persetujuan target `HS Planning`** bersama Wali Kelas, serta form **umpan balik evaluasi dari rumah (`HS Evaluasi`)**.
   - *File Terdampak:* `app/Http/Controllers/ParentPortalController.php`, `app/Services/ParentPortalService.php`, `resources/js/Pages/ParentPortal/Index.tsx`, `resources/js/Pages/Dashboard/Partials/ParentDashboardView.tsx`.

8. **Peran 11 — `Murid` (The Player & Future Architect) & Modul 61 (`Dedicated Student Portal`)**
   - *Kondisi Sekarang:* `StudentDashboardView.tsx`, `LMS/*`, dan `Cbt/*` sudah ada.
   - *Gap terhadap Rapat:* Belum memiliki modul **Future & Career Planner** (cita-cita, minat bakat, target keterampilan, refleksi diri) dan **Project Workspace** (manajemen proyek pribadi/kelompok dengan progres tahapan, unggah karya, & masukan mentor sebagai portofolio hidup permanen).
   - *File Terdampak:* `app/Http/Controllers/DashboardController.php`, `app/Models/StudentPortfolio.php`, `resources/js/Pages/Dashboard/Partials/StudentDashboardView.tsx`, `resources/js/Pages/LMS/Portfolio/*`.

---

### C.2. Modul Fungsional yang Berstatus Partial
1. **Modul 5 — Student Health & Medical Records**
   - *Ada Sekarang:* Kolom `medical_history` & `blood_type` pada `app/Models/Student.php`.
   - *Gap:* Belum ada tabel riwayat medis/alergi terstruktur, catatan kunjungan UKS/kondisi fisik berkala, atau tab medis khusus di profil siswa.
2. **Modul 8 — Faculty Skill & Certification Tracking**
   - *Ada Sekarang:* `TeacherCompetencyController.php`, `TeacherCompetencyService.php`, kolom `specialization_notes` di `Employee.php`.
   - *Gap:* Belum ada pelacakan sertifikat keahlian lengkap dengan nomor sertifikat, lembaga penerbit, tanggal kadaluarsa, dan riwayat pelatihan.
3. **Modul 13 — Alumni Directory & Alumni Network**
   - *Ada Sekarang:* Status `lulus` di `Student.php` dan hitungan `graduated_students` di `DashboardController.php`.
   - *Gap:* Belum ada halaman direktori alumni, tahun kelulusan, pelacakan studi lanjut/karier, atau jejaring alumni.
4. **Modul 14 — Automated Timetable & Schedule Generator**
   - *Ada Sekarang:* `ScheduleController.php`, `ScheduleService.php`, `resources/js/Pages/Schedule/Index.tsx` (penjadwalan manual dengan cek bentrok).
   - *Gap:* Belum ada generator jadwal otomatis (*auto-scheduling*).
5. **Modul 19 — Biometric & RFID Attendance Integration**
   - *Ada Sekarang:* Pemindai QR Kiosk di `StudentAttendance/Partials/AttendanceScannerModal.tsx`.
   - *Gap:* Belum ada integrasi/API sinkronisasi mesin sidik jari, pengenalan wajah, atau kartu RFID.
6. **Modul 32 — GPA & CWA Grading Systems**
   - *Ada Sekarang:* Kalkulasi rata-rata berbobot di `GradebookService.php` & `ReportCardService.php`.
   - *Gap:* Belum ada sistem bobot SKS/kredit mata pelajaran untuk perhitungan GPA/CWA kumulatif.
7. **Modul 36 — Certificate Generator (Degree, Transfer, Conduct)**
   - *Ada Sekarang:* `OfficialLetterController.php` & `LetterTemplate.php` untuk surat resmi tata usaha.
   - *Gap:* Belum ada template generator khusus untuk Ijazah/SKL, Surat Pindah terstandar, dan Sertifikat Kelakuan Baik.
8. **Modul 38 — Automated Fee Invoicing & Reminders**
   - *Ada Sekarang:* Pembuatan tagihan (`BillingPaymentController.php`) dan `WhatsappGatewayController.php`.
   - *Gap:* Belum ada *scheduled job* (cron) otomatis untuk menerbitkan tagihan bulanan & mengirim pengingat jatuh tempo secara berkala.
9. **Modul 45 — Bank Reconciliation & Statement Import**
   - *Ada Sekarang:* `CashReconciliation.php`, `BudgetReconciliationController.php` (tutup buku kas manual).
   - *Gap:* Belum ada fitur impor mutasi rekening koran bank (CSV/OFX/Excel) dan pencocokan otomatis transaksi.
10. **Modul 63 — Dedicated Faculty & Staff Portal & Modul 65 — Executive KPI Analytics**
    - *Ada Sekarang:* `TeacherDashboardView.tsx`, `StaffDashboardView.tsx`, `Fm27AdminPortalView.tsx`.
    - *Gap:* Perlu pemisahan/penambahan KPI khusus `Leader` (3 kantong kas, mutu CPA/Montessori), `Wakil Kepala Sekolah`, `Guru Support`, dan `Mitra Les`.
11. **Modul 68 — Custom SMS & Email Notification Engine**
    - *Ada Sekarang:* Saluran notifikasi masih terfokus di `WhatsappGateway`.
    - *Gap:* Belum ada engine & konfigurasi template pengiriman notifikasi otomatis via SMS dan Email.
12. **Modul 73 — Rest API & Third-Party Integration Support**
    - *Ada Sekarang:* Endpoint web Inertia/JSON di `routes/web.php`.
    - *Gap:* Belum ada `routes/api.php` terstandar (REST API v1 + Laravel Sanctum token) untuk integrasi pihak ketiga / aplikasi mobile.

---

## D. DAFTAR YANG BELUM DIKERJAKAN (NOT YET IMPLEMENTED / MISSING)

### D.1. Peran & Alur Inti Rapat yang Belum Ada
1. **Peran 8 — `Guru Support` (Shadow / Learning Support Specialist)** — **Prioritas: P1 (Tinggi)**
   - Role RBAC khusus, penugasan guru pendamping ke siswa berkebutuhan khusus/remedial, serta catatan observasi harian yang otomatis terbaca oleh Wali Kelas.
2. **Peran 9 — `Mitra Les` (External / Specialist Partner)** — **Prioritas: P1 (Tinggi)**
   - Role & portal akses terbatas bagi mitra ekstrakurikuler/olahraga/seni untuk input jadwal, presensi latihan, dan progres keterampilan yang terhubung ke portofolio siswa serta perhitungan bagi hasil/billing di Keuangan.
3. **Alur Terpadu "Satu Unit Data" (`HS Planning` – `HS Action` – `HS Evaluasi`, `Future Planner`, `Project Workspace`)** — **Prioritas: P1 (Tinggi)**
   - Belum ada tabel & UI kolaboratif terpadu untuk menyepakati rencana belajar (`HS Planning`), ruang kerja proyek siswa (`Project Workspace`), perencana masa depan (`Future & Career Planner`), serta evaluasi 2-arah guru–orang tua (`HS Evaluasi`).

### D.2. Modul Fungsional (Dari 73 Modul) yang Belum Ditemukan
| No | Modul Rapat | Pilar | Keterangan Gap | Prioritas |
| :---: | :--- | :---: | :--- | :---: |
| **15** | **Faculty Substitution Management** | Pilar 2 | Belum ada alur penunjukan guru pengganti saat pengajar utama izin/berhalangan. | **P1 (Tinggi)** |
| **27** | **Exam Scheduling & Timetable Setup** | Pilar 3 | Belum ada kalender & penjadwalan sesi ujian (UTS/UAS/sertifikasi) terpisah dari jadwal KBM. | **P2 (Sedang)** |
| **28** | **Exam Hall & Seat Allocation** | Pilar 3 | Belum ada pembagian ruang ujian & nomor kursi peserta ujian. | **P3 (Rendah)** |
| **34** | **Re-evaluation & Answer Sheet Request** | Pilar 3 | Belum ada alur pengajuan peninjauan ulang nilai / permintaan cek lembar jawaban oleh siswa. | **P3 (Rendah)** |
| **39** | **Online Payment Gateway Integration** | Pilar 4 | Belum ada integrasi Midtrans / Xendit / Virtual Account untuk verifikasi pembayaran otomatis. | **P1 (Tinggi)** |
| **41** | **Penalty & Late Fee Calculation** | Pilar 4 | Belum ada kalkulasi otomatis denda keterlambatan tagihan SPP/invoice. | **P2 (Sedang)** |
| **42** | **Multi-Currency & Tax Support** | Pilar 4 | Belum ada dukungan multi-mata uang & pencatatan/pelaporan pajak. | **P3 (Rendah)** |
| **46** | **Asset Management & Depreciation** | Pilar 4 | `InventoryItem` belum memiliki nilai perolehan, umur ekonomis, & kalkulasi penyusutan aset tetap. | **P2 (Sedang)** |
| **48** | **Expense Claims & Reimbursement** | Pilar 4 | Baru ada `EmployeeCashAdvance` (kasbon), belum ada pengajuan klaim *reimbursement* pengeluaran. | **P2 (Sedang)** |
| **52** | **Hostel & Room Allocation Management** | Pilar 5 | Belum ada manajemen asrama siswa & pembagian kamar hunian. | **P3 (Rendah)** |
| **53** | **Hostel Utility & Mess Management** | Pilar 5 | Belum ada manajemen utilitas asrama & layanan katering/konsumsi penghuni asrama. | **P3 (Rendah)** |
| **54** | **Transport Route & Vehicle Tracking** | Pilar 5 | Belum ada manajemen rute antar-jemput bus sekolah & pelacakan armada. | **P3 (Rendah)** |
| **55** | **Driver & Fleet Management** | Pilar 5 | Belum ada data pengemudi, jadwal tugas, & riwayat servis armada kendaraan. | **P3 (Rendah)** |
| **56** | **Campus Canteen & POS System Integration** | Pilar 5 | Belum ada sistem kasir (POS) kantin sekolah. | **P3 (Rendah)** |
| **58** | **Purchase & Vendor Order Management** | Pilar 5 | Belum ada alur Purchase Order (PO), data vendor/pemasok, & penerimaan barang. | **P2 (Sedang)** |
| **59** | **Campus Event & Activity Management** | Pilar 5 | Baru ada `Extracurricular` (klub), belum ada manajemen acara kampus (pameran, lomba, seminar). | **P2 (Sedang)** |
| **60** | **School Facility Reservation & Booking** | Pilar 5 | Baru ada jadwal kelas per `Room`, belum ada modul pemesanan fasilitas bersama (aula, lapangan). | **P2 (Sedang)** |
| **66** | **Interactive School Calendar Integration** | Pilar 6 | Belum ada kalender akademik interaktif terpusat (hari libur, ujian, acara, tenggat). | **P1 (Tinggi)** |
| **72** | **Native Mobile App (Android & iOS)** | Pilar 6 | Aplikasi baru berbasis web responsif (belum ada proyek/API mobile native). | **P3 (Rendah)** |

---

## E. DAFTAR FITUR EXISTING DI LUAR DOKUMEN RAPAT (KEEP / DO NOT DELETE)

Seluruh fitur di bawah ini sudah dibangun, berfungsi, dan **harus dipertahankan** sebagai nilai tambah/ekstensi unggulan platform:

1. **CMS Template Engine & Multi-Theme Architecture**
   - *Lokasi:* `app/Services/TemplateService.php`, `app/Http/Controllers/TemplateController.php`, `resources/js/Pages/Settings/Partials/SchoolTemplatesTab.tsx`, `resources/js/Layouts/{AuthenticatedLayout,Fm27Layout,CustomHtmlShellLayout}.tsx`.
   - *Nilai Tambah:* Mendukung tema bawaan `modern`, add-on `fm27` (Football Manager Tactical Widescreen), `emerald-heritage` (Full-Width Sidebar), serta instalasi paket tema `.zip`.
2. **CMS Website Publik, Slider & Linktree**
   - *Lokasi:* `app/Http/Controllers/{CmsSliderController,PublicLinktreeController}.php`, `resources/js/Pages/Cms/Sliders.tsx`, `resources/js/Pages/Public/Linktree.tsx`.
3. **AI / OCR Observation Scan & Voice-to-Text Dictation**
   - *Lokasi:* `app/Services/TrialClassObservationScanService.php`, endpoint `scanObservation` & `parseVoiceAcademic` di `TrialClassController.php`, serta fitur dikte suara di `TeachingJournal/Index.tsx`.
4. **Sistem Observasi Perilaku & Diagnostik Trial Class + Negosiasi Penawaran Biaya**
   - *Lokasi:* `app/Models/{TrialClass,TrialObservationAspect,TrialClassDiagnostic,TrialClassOffer,TrialClassTeacherRecommendation}.php`, `app/Services/TrialOfferService.php`.
5. **Individualized Education Plan (IEP) & Student Mastery Hierarchy (5-Level Progress)**
   - *Lokasi:* `app/Models/{IndividualizedEducationPlan,IepGoal,StudentTopicProgress,StudentLevelProgress}.php`, `app/Http/Controllers/{IepController,StudentMasteryProgressController}.php`.
6. **Jurnal Mengajar Harian dengan Kriteria Evaluasi Berbobot**
   - *Lokasi:* `app/Models/{TeachingJournal,EvaluationCriterion,StudentEvaluationScore}.php`, `resources/js/Pages/TeachingJournal/Index.tsx`.
7. **Administrasi Persuratan Masuk/Keluar & Verifikasi QR Surat Publik**
   - *Lokasi:* `app/Models/{IncomingLetter,OfficialLetter,LetterTemplate}.php`, `app/Http/Controllers/{IncomingLetterController,OfficialLetterController,PublicLetterVerificationController}.php`, `resources/js/Pages/Administration/Letters/Index.tsx`.
8. **Survei Evaluasi Guru & Kotak Aspirasi**
   - *Lokasi:* `app/Models/{TeacherEvaluation,AspirationBox}.php`, `app/Http/Controllers/SurveyAspirationController.php`, `resources/js/Pages/Surveys/Index.tsx`.
9. **Database Backup & Restore Manager**
   - *Lokasi:* `app/Models/SystemBackup.php`, `app/Http/Controllers/SystemBackupController.php`, `resources/js/Pages/System/Backups/Index.tsx`.
10. **School Preset & Dynamic Terminology Dictionary + Feature Toggles**
    - *Lokasi:* `app/Services/SchoolPresetService.php`, `resources/js/Pages/Settings/Partials/{SchoolPresetTab,SchoolFeatureTogglesTab}.tsx`.

---

## F. REKOMENDASI URUTAN PENGERJAAN (ROADMAP TAHAP BERIKUTNYA)

Berdasarkan ketergantungan skema database, RBAC, dan kebutuhan alur "Satu Unit Data":

### Tahap 1 — Fondasi Organisasi & RBAC (11 Peran dalam 4 Lapisan)
1. **Perbarui `RolePermissionSeeder` & `RoleService`:** Tambahkan role preset resmi sesuai dokumen rapat (`Leader`, `Divisi IT`, `Tata Kelola Keuangan`, `Tata Kelola Non-Keuangan`, `Wakil Kepala Sekolah`, `Guru Wali Kelas`, `Guru Mata Pelajaran`, `Guru Support`, `Mitra Les`) tanpa menghapus kompatibilitas role existing (`Superadmin`, `Admin`, `Guru`, `Siswa`, `Orang Tua`).
2. **Routing & Dasbor Khusus per Lapisan:** Siapkan view dasbor terdedikasi untuk `Leader` (Executive Helicopter View + Approval Inbox), `Wakil Kepala Sekolah` (Coaching & Planning Review), `Guru Support`, dan `Mitra Les`.

### Tahap 2 — Alur Inti "Satu Unit Data" (Pembeda Utama HS Manajemen)
1. **Skema & Modul `HS Planning` – `HS Action` – `HS Evaluasi`:** Hubungkan target belajar yang disusun Wali Kelas + Orang Tua (`HS Planning`), pelaksanaan di kelas/proyek & metode Singapore Math CPA (`HS Action`), serta evaluasi 2 arah termasuk feedback orang tua dari rumah (`HS Evaluasi`).
2. **Portal Murid (`Future & Career Planner` + `Project Workspace`):** Tambahkan ruang perencanaan masa depan dan manajemen proyek pribadi/kelompok yang hasilnya otomatis masuk ke portofolio hidup siswa.
3. **Portal `Guru Support` & `Mitra Les`:** Penugasan pendamping khusus, input progres harian, serta presensi/progres mitra les yang terhubung ke portofolio siswa.

### Tahap 3 — Penyempurnaan Pilar Keuangan (ISAK 35 & 3 Kantong)
1. **Akuntansi 3 Kantong (*SPP*, *Uang Pangkal*, *Uang Tahunan*) & Pemisahan Pembukuan Yayasan vs Unit Pendukung:** Penandaan kantong dana pada `CashAccount` / `FeeTariff` / `StudentInvoice` beserta laporan arus kas per kantong untuk `Leader` & `Tata Kelola Keuangan`.
2. **Billing & Bagi Hasil Mitra Les + Reimbursement + Automated Invoicing/Reminders + Payment Gateway (Midtrans/Xendit) & Denda Keterlambatan.**

### Tahap 4 — Operasional & Akademik Pelengkap (P1/P2)
1. **Interactive School Calendar (Modul 66):** Kalender akademik terpusat lintas peran.
2. **Faculty Substitution Management (Modul 15) & Exam Scheduling (Modul 27):** Penunjukan guru pengganti dan jadwal ujian terstruktur.
3. **Student Health & Medical Records (Modul 5) & Alumni Directory (Modul 13):** Lengkapi modul Pilar 1 hingga 100%.
4. **Facility Booking (Modul 60), Campus Events (Modul 59), Purchase/Vendor (Modul 58), Asset Depreciation (Modul 46).**

### Tahap 5 — Ekspansi Platform & Ekosistem (P2/P3)
1. **REST API v1 (`routes/api.php` + Sanctum)** untuk integrasi RFID/Biometrik (Modul 19), pihak ketiga (Modul 73), dan persiapan Mobile App (Modul 72).
2. **Modul Asrama, Transportasi, Kantin POS, & Pajak/Multi-Currency** (sesuai prioritas kebutuhan operasional sekolah).
