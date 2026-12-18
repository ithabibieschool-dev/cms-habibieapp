# Peta Modul & Arsitektur Codebase — Aplikasi Management Sekolah

Dokumen ini dihasilkan dari pemindaian codebase menggunakan **skill `graphify`** (ekstraksi AST dan graf dependensi) serta verifikasi langsung terhadap struktur direktori dan file proyek.

---

## 1. Ringkasan Hasil Pemindaian Graphify

Pemindaian AST dilakukan terhadap seluruh kode aplikasi (`app/`, `resources/js/`, `database/`, `tests/`, `routes/`, `config/`, `bootstrap/`, `public/`, dan file konfigurasi root), dengan mengecualikan direktori non-aplikasi (`.agent/`, `.agents/`, `.superpowers/`, `template/`).

| Metrik Graf | Nilai |
| --- | --- |
| **File Kode Dipindai (AST)** | 861 file |
| **Total Node (Simbol & Modul)** | 6.385 node |
| **Total Edge (Relasi)** | 17.065 edge (97% `EXTRACTED`, 3% `INFERRED`) |
| **Komunitas (Cluster)** | 285 komunitas |
| **God Nodes (Koneksi Terbanyak)** | `react` (269), `@inertiajs/react` (206), `PrimaryButton()` (203), `SecondaryButton()` (198), `Student` (175), `User` (175), `Modal()` (174), `TestCase` (162), `InputLabel()` (161), `InputError()` (151) |
| **Jembatan Lintas-Komunitas (High Betweenness)** | `Student` (`0.038`), `User` (`0.035`), `SchoolClass` (`0.023`) |

---

## 2. Ringkasan Struktur Utama Aplikasi

Aplikasi ini menggunakan arsitektur **Monolitik Modular berbasis Laravel 12 + Inertia.js 2 + React 18 (TypeScript)**.

### Stack Teknologi Utama
- **Backend**: PHP `^8.2`, Laravel Framework `^12.0`, Inertia Laravel `^2.0`, Laravel Sanctum `^4.0`, Spatie Laravel Permission `^6.25`, Tighten Ziggy `^2.0`.
- **Frontend**: React `^18.2.0`, TypeScript `^5.0.2`, `@inertiajs/react` `^2.0.0`, `@headlessui/react` `^2.0.0`, Tailwind CSS `^3.2.1` + `@tailwindcss/vite` `^4.0.0`, Vite `^7.0.7`, Axios `^1.11.0`.
- **Testing & Tooling**: PHPUnit `^11.5.50`, Mockery, Faker, Laravel Pint, Laravel Pail.

### Pola Lapisan (Layered Architecture)
1. **Routing (`routes/`)**: `web.php` (rute utama Inertia & publik), `api.php` (API v1 untuk portal & mesin absensi biometrik), `auth.php` (autentikasi Breeze), `console.php`.
2. **Presentation / Controller (`app/Http/Controllers/`)**: 86 Controller (termasuk 8 Auth Controller & 2 API V1 Controller) yang menerima HTTP request, memvalidasi melalui **67 FormRequest** (`app/Http/Requests/`), mendelegasikan logika bisnis ke **Service**, dan mengembalikan respons Inertia (`Inertia::render`) atau JSON/export.
3. **Business Logic (`app/Services/`)**: 57 Service class yang mengenkapsulasi aturan bisnis, kalkulasi, transaksi database, dan integrasi antar-modul.
4. **Domain / Data (`app/Models/`)**: 111 Eloquent Model yang merepresentasikan entitas sistem.
5. **Async & CLI (`app/Jobs/`, `app/Console/Commands/`)**: 1 Job (`SendWhatsappBroadcastJob`) dan 4 Artisan Command (`InstallSchoolCommand`, `UpdateSchoolCommand`, `GenerateMonthlyInvoicesCommand`, `ProcessMonthlyBillingCommand`).
6. **Frontend (`resources/js/`)**: 258 file di `Pages/` (40 folder modul + 2 root page), 19 komponen bersama di `Components/`, dan 4 layout utama di `Layouts/` (`AuthenticatedLayout.tsx`, `Fm27Layout.tsx`, `CustomHtmlShellLayout.tsx`, `GuestLayout.tsx`).

### Ringkasan Direktori Proyek

| Direktori | Jumlah File | Subdirektori Utama |
| --- | --- | --- |
| `app/` | 328 | `Http/` (154: 86 Controllers, 67 Requests, Middleware), `Models/` (111), `Services/` (57), `Console/` (4), `Jobs/` (1), `Providers/` (1) |
| `resources/js/` | 288 | `Pages/` (258), `Components/` (19), `Layouts/` (4), `types/` (3), `Utils/` (2), root (2) |
| `database/` | 138 | `migrations/` (104), `seeders/` (31), `factories/` (1), root (2) |
| `tests/` | 82 | `Feature/` (80), `Unit/` (1), root (1) |
| `config/` | 11 | Konfigurasi Laravel, Sanctum, Spatie Permission, dll. |
| `routes/` | 4 | `web.php`, `api.php`, `auth.php`, `console.php` |

---

## 3. Daftar Modul Fungsional

Berdasarkan pemetaan Controller, Service, Model, dan Halaman Frontend, aplikasi terbagi menjadi **10 modul domain utama**:

### 1. Autentikasi, RBAC & Manajemen Pengguna
Mengelola login, registrasi, verifikasi email, reset password, profil pengguna, manajemen user, dan hak akses berbasis role/permission (Spatie Permission).
- **Controllers**: `Auth/*` (8 controller), `UserController`, `RoleController`, `ProfileController`.
- **Services**: `UserService`, `RoleService`.
- **Models**: `User`.
- **Frontend**: `Pages/Auth/`, `Pages/Profile/`, `Pages/Administration/` (manajemen user & role).

### 2. Struktur Akademik, Multi-Cabang & Penempatan Siswa
Mengelola tahun ajaran, semester, kuartal, jenjang kelas, cabang sekolah, rombongan belajar (kelas), ruangan, serta perpindahan cabang dan penempatan siswa.
- **Controllers**: `AcademicYearController`, `SchoolBranchController`, `GradeLevelController`, `SchoolClassController`, `RoomController`, `StudentBranchTransferController`, `LearningPreparationController`.
- **Services**: `AcademicService`, `SchoolBranchService`, `AcademicPlacementService`, `StudentBranchTransferService`.
- **Models**: `AcademicYear`, `Semester`, `AcademicQuarter`, `SchoolBranch`, `GradeLevel`, `SchoolClass`, `SchoolClassSubject`, `ClassEnrollment`, `StudentSubjectEnrollment`, `Room`, `StudentBranchTransfer`, `SchoolCalendarEvent`.
- **Frontend**: `Pages/Academic/`, `Pages/Classes/`, `Pages/Room/`, `Pages/LearningPreparation/`.

### 3. SPMB / PPDB & Trial Class
Mengelola pendaftaran siswa baru (jalur admin dan publik), gelombang pendaftaran, komponen biaya masuk, daftar ulang, serta kelas percobaan (*trial class*) lengkap dengan diagnostik, observasi, rekomendasi guru, dan penawaran (*trial offer*).
- **Controllers**: `AdmissionController`, `PublicAdmissionController`, `CandidateStudentController`, `AdmissionFeeComponentController`, `StudentReRegistrationController`, `TrialClassController`, `PublicTrialClassController`, `TrialClassDiagnosticController`.
- **Services**: `AdmissionService`, `StudentReRegistrationService`, `TrialClassService`, `TrialClassDiagnosticService`, `TrialClassObservationScanService`, `TrialOfferService`.
- **Models**: `AdmissionBatch`, `AdmissionApplication`, `AdmissionFeeComponent`, `StudentReRegistration`, `TrialClass`, `TrialClassDiagnostic`, `TrialClassOffer`, `TrialClassTeacherRecommendation`, `TrialObservationAspect`.
- **Frontend**: `Pages/Candidates/`, `Pages/TrialClass/`, `Pages/Public/`.

### 4. Kesiswaan, Alumni, Konseling & Portal Orang Tua
Mengelola data induk siswa, kartu pelajar, perizinan/cuti siswa, catatan bimbingan konseling, data terpadu (One Unit Data: rencana belajar homeschooling, evaluasi, proyek, rencana masa depan), dan portal orang tua.
- **Controllers**: `StudentController`, `StudentCardController`, `StudentLeaveController`, `CounselingRecordController`, `OneUnitDataController`, `ParentPortalController`.
- **Services**: `StudentService`, `StudentCardService`, `StudentLeaveService`, `CounselingService`, `ParentPortalService`.
- **Models**: `Student`, `ParentStudent`, `AlumniProfile`, `StudentLeave`, `CounselingRecord`, `StudentMedicalRecord`, `StudentSupportLog`, `HsEvaluation`, `HsLearningPlan`, `StudentFuturePlan`, `StudentProject`.
- **Frontend**: `Pages/Student/`, `Pages/Students/`, `Pages/StudentLeave/`, `Pages/Counseling/`, `Pages/OneUnitData/`, `Pages/ParentPortal/`.

### 5. Kurikulum, Materi Ajar & LMS
Mengelola kurikulum, kategori/tipe mata pelajaran, topik, tingkat kesulitan, materi ajar, kursus mandiri (*self-paced*), tugas, portofolio siswa, sesi mentoring, dan IEP (*Individualized Education Plan*).
- **Controllers**: `CurriculumCategoryController`, `SubjectCategoryController`, `SubjectTypeController`, `SubjectController`, `SubjectTopicController`, `TopicLevelController`, `MaterialDifficultyLevelController`, `LearningMaterialController`, `LearningMaterialItemController`, `SelfPacedCourseController`, `AssignmentController`, `StudentPortfolioController`, `MentoringSessionController`, `IepController`, `StudentMasteryProgressController`.
- **Services**: `CurriculumCategoryService`, `SubjectCategoryService`, `SubjectService`, `SubjectTopicService`, `TopicLevelService`, `MaterialDifficultyLevelService`, `LearningMaterialService`, `SelfPacedCourseService`, `AssignmentService`, `PortfolioService`, `MentoringSessionService`, `IepService`, `StudentMasteryProgressService`.
- **Models**: `Curriculum`, `CurriculumCategory`, `SubjectCategory`, `SubjectType`, `Subject`, `SubjectTopic`, `TopicLevel`, `MaterialDifficultyLevel`, `LearningMaterial`, `LearningMaterialItem`, `LearningCourse`, `CourseTopic`, `StudentTopicProgress`, `StudentLevelProgress`, `Assignment`, `AssignmentSubmission`, `StudentPortfolio`, `MentoringSession`, `IndividualizedEducationPlan`, `IepGoal`.
- **Frontend**: `Pages/Curriculum/`, `Pages/LMS/`.

### 6. Jadwal, Jurnal Mengajar & Presensi Siswa
Mengelola jadwal pelajaran, topik mingguan, sesi mengajar, jurnal mengajar guru, kriteria evaluasi kemajuan siswa, serta presensi siswa (manual & QR scanner).
- **Controllers**: `ScheduleController`, `ScheduleWeeklyTopicController`, `TeachingSessionController`, `TeachingJournalController`, `EvaluationCriterionController`, `StudentAttendanceController`.
- **Services**: `ScheduleService`, `TeachingJournalService`, `StudentAttendanceService`.
- **Models**: `Schedule`, `ScheduleWeeklyTopic`, `TeacherSubstitution`, `TeachingJournal`, `EvaluationCriterion`, `StudentProgressEvaluation`, `StudentEvaluationScore`, `StudentAttendance`.
- **Frontend**: `Pages/Schedule/`, `Pages/TeachingSession/`, `Pages/TeachingJournal/`, `Pages/StudentAttendance/`.

### 7. Penilaian, CBT (Ujian Online) & Rapor
Mengelola buku nilai (*gradebook*), asesmen, ujian berbasis komputer (CBT) beserta soal, attempt, dan jawaban otomatis, serta pembuatan dan snapshot rapor siswa.
- **Controllers**: `GradebookController`, `CbtController`, `ReportCardController`.
- **Services**: `GradebookService`, `CbtService`, `ReportCardService`.
- **Models**: `Assessment`, `StudentGrade`, `CbtExam`, `CbtQuestion`, `CbtExamAttempt`, `CbtExamAnswer`, `StudentReport`, `ReportCardSubjectGrade`.
- **Frontend**: `Pages/Gradebook/`, `Pages/Cbt/`, `Pages/ReportCard/`.

### 8. Keuangan, Billing, Buku Kas & Anggaran
Mengelola tarif SPP/biaya, penagihan & pembayaran siswa, buku kas multi-akun, transfer/pinjaman antar-akun, kategori pemasukan/pengeluaran, rencana anggaran, rekonsiliasi kas, laporan keuangan, dan ekspor data keuangan.
- **Controllers**: `BillingPaymentController`, `CashTransactionController`, `BudgetReconciliationController`, `FinancialReportController`, `FinanceSettingController`.
- **Services**: `BillingPaymentService`, `CashTransactionService`, `BudgetReconciliationService`, `FinancialReportService`, `FinanceExportService`.
- **Commands**: `GenerateMonthlyInvoicesCommand`, `ProcessMonthlyBillingCommand`.
- **Models**: `FeeTariff`, `StudentFeeTariff`, `StudentInvoice`, `StudentPayment`, `CashAccount`, `CashTransaction`, `IncomeCategory`, `ExpenseCategory`, `InterAccountLoan`, `SchoolBudget`, `BudgetPlan`, `CashReconciliation`, `ExpenseReimbursement`, `PurchaseOrder`, `PartnerFeeSettlement`.
- **Frontend**: `Pages/Finance/`.

### 9. Kepegawaian (HR), Presensi Karyawan & Payroll
Mengelola data pegawai/guru, kompetensi guru, presensi pegawai (termasuk API biometrik), pengajuan cuti pegawai, kasbon, konfigurasi gaji, serta perhitungan dan pencairan payroll bulanan.
- **Controllers**: `EmployeeController`, `TeacherCompetencyController`, `EmployeeAttendanceController`, `Api/V1/BiometricAttendanceController`, `EmployeeLeaveController`, `PayrollController`.
- **Services**: `EmployeeService`, `TeacherCompetencyService`, `EmployeeAttendanceService`, `EmployeeLeaveService`, `PayrollService`.
- **Models**: `Employee`, `EmployeeAttendance`, `BiometricAttendanceLog`, `EmployeeLeave`, `EmployeePayrollConfig`, `EmployeeCashAdvance`, `PayrollRun`, `PayrollSlip`.
- **Frontend**: `Pages/Employee/`, `Pages/EmployeeAttendance/`, `Pages/EmployeeLeave/`, `Pages/Payroll/`.

### 10. Operasional Sekolah, CMS, WhatsApp & Sistem
Mengelola perpustakaan, inventaris & peminjaman aset, ekstrakurikuler, persuratan (surat masuk/keluar & verifikasi publik), survei/kotak aspirasi, CMS slider & linktree publik, gateway WhatsApp, template dokumen, audit log, backup sistem, dan pengaturan global.
- **Controllers**: `LibraryController`, `InventoryController`, `ExtracurricularController`, `OperationalHubController`, `IncomingLetterController`, `OfficialLetterController`, `PublicLetterVerificationController`, `SurveyAspirationController`, `CmsSliderController`, `PublicLinktreeController`, `WhatsappGatewayController`, `TemplateController`, `AuditLogController`, `SystemBackupController`, `SettingController`, `DashboardController`, `Api/V1/ApiPortalController`.
- **Services**: `LibraryService`, `InventoryService`, `ExtracurricularService`, `LetterService`, `SurveyAspirationService`, `SchoolPresetService`, `WhatsappGatewayService`, `TemplateService`, `AuditLogService`, `SystemBackupService`, `SettingService`.
- **Jobs & Commands**: `SendWhatsappBroadcastJob`, `InstallSchoolCommand`, `UpdateSchoolCommand`.
- **Models**: `LibraryBook`, `LibraryLoan`, `InventoryItem`, `InventoryLoan`, `InventoryMaintenance`, `Extracurricular`, `ExtracurricularMember`, `ExtracurricularAttendance`, `FacilityBooking`, `IncomingLetter`, `OfficialLetter`, `LetterTemplate`, `AspirationBox`, `TeacherEvaluation`, `WhatsappBroadcast`, `WhatsappLog`, `AuditLog`, `SystemBackup`, `Setting`.
- **Frontend**: `Pages/Library/`, `Pages/Inventory/`, `Pages/Extracurricular/`, `Pages/OperationalHub/`, `Pages/Surveys/`, `Pages/Cms/`, `Pages/WhatsappGateway/`, `Pages/Settings/`, `Pages/System/`, `Pages/Dashboard/`.

---

## 4. Bagaimana Setiap Modul Saling Terhubung

Berdasarkan analisis graf dependensi (`graphify-out/graph.json`), keterhubungan antar modul terjadi melalui tiga mekanisme utama: **Model Inti (Hub)**, **Dependensi Antar-Service**, dan **Akses Lintas-Domain**.

```mermaid
flowchart LR
    subgraph Core["Inti & Konfigurasi"]
        SET["SettingService & Setting"]
        AUTH["User & AuditLog"]
        ACAD["AcademicYear, Semester, SchoolClass"]
    end

    subgraph Admission["SPMB & Trial Class"]
        TRIAL["TrialClass & TrialOfferService"]
        ADM["AdmissionService & StudentReRegistration"]
    end

    subgraph StudentHub["Kesiswaan & Akademik"]
        STU["Student (Hub Utama)"]
        LMS["LMS, CBT, Gradebook"]
        JRN["Schedule & TeachingJournal"]
        RPT["ReportCardService"]
        EXT["ExtracurricularService"]
    end

    subgraph Finance["Keuangan & Payroll"]
        BILL["BillingPaymentService & StudentInvoice"]
        CASH["CashTransactionService & CashAccount"]
        PAY["PayrollService"]
        FINRPT["FinancialReportService & Export"]
    end

    subgraph HR["Kepegawaian (HR)"]
        EMP["Employee & Attendance"]
        TCOMP["TeacherCompetencyService"]
    end

    subgraph Portal["Portal & Komunikasi"]
        PAR["ParentPortalService"]
        WA["WhatsappGatewayService"]
    end

    SET --> ACAD
    SET --> BILL
    SET --> PAY
    SET --> RPT
    SET --> TRIAL

    TRIAL <-->|"Penawaran -> Invoice"| BILL
    TRIAL <-->|"Diagnostik & Kompetensi"| TCOMP
    ADM -->|"Registrasi / Daftar Ulang"| STU
    ADM -->|"Tagihan Awal"| BILL

    STU --- ACAD
    LMS -->|"Nilai Asesmen"| RPT
    EXT <-->|"Nilai Ekskul"| RPT
    EXT -->|"Tagihan Ekskul"| BILL

    EMP --> PAY
    JRN -->|"Jam Mengajar"| PAY
    PAY <-->|"Pencairan ke Kas"| CASH
    BILL -->|"Pembayaran Masuk Kas"| CASH
    BILL --> FINRPT
    CASH --> FINRPT

    PAR --> STU
    PAR --> BILL
    PAR --> LMS
    WA --> STU
    WA --> BILL
    WA --> EMP
```

### A. Model Inti Penghubung (*Cross-Community Bridges*)
Graf menunjukkan bahwa beberapa model bertindak sebagai pusat gravitasi yang menghubungkan hampir seluruh modul:
1. **`Student`** *(92 cross-file edges, betweenness `0.038`)*: Terhubung ke SPMB (`AdmissionService`, `TrialOfferService`, `StudentReRegistrationService`), Akademik (`AcademicPlacementService`, `ScheduleService`, `StudentBranchTransferService`), LMS & Penilaian (`CbtService`, `GradebookService`, `ReportCardService`, `IepService`, `SelfPacedCourseService`, `TeachingJournalService`), Keuangan (`BillingPaymentService`, `FinancialReportService`), Operasional (`ExtracurricularService`, `InventoryService`, `LibraryService`, `LetterService`), serta Portal & Notifikasi (`ParentPortalService`, `WhatsappGatewayService`).
2. **`Employee`** *(53 cross-file edges)*: Menghubungkan HR (`EmployeeService`, `EmployeeAttendanceService`, `EmployeeLeaveService`, `PayrollService`, `TeacherCompetencyService`) dengan Akademik (`ScheduleService`, `CbtService`, `ReportCardService`, `TeachingJournalService`), Operasional (`ExtracurricularService`, `InventoryService`), Survei (`SurveyAspirationService`), dan Notifikasi (`WhatsappGatewayService`).
3. **`SchoolClass`** *(47 cross-file edges, betweenness `0.023`)* & **`AcademicYear`** *(44 cross-file edges)*: Menjadi konteks waktu dan rombongan belajar bagi penempatan siswa, jadwal, presensi, jurnal, nilai, rapor, keuangan, hingga survei.
4. **`User`** *(44 cross-file edges, betweenness `0.035`)* & **`AuditLog`** *(37 cross-file edges)*: Menjadi tulang punggung autentikasi, otorisasi, dan jejak audit lintas modul (`UserService`, `RoleService`, `SystemBackupService`, `StudentReRegistrationService`, `AuditLogService`).

### B. Keterhubungan Langsung Antar-Service (`Service -> Service`)
1. **`SettingService` sebagai Pusat Konfigurasi Lintas-Modul**: Dipanggil langsung oleh 9 service lain (`FinancialReportService`, `PayrollService`, `ReportCardService`, `SchoolBranchService`, `SchoolPresetService`, `StudentAttendanceService`, `StudentCardService`, `TemplateService`, `TrialOfferService`) serta controller seperti `BiometricAttendanceController`, `ScheduleController`, `TrialClassController`, dan `CmsSliderController`.
2. **Alur Trial Class ke Keuangan (`TrialOfferService` ↔ `BillingPaymentService`)**: Penawaran program yang dibuat setelah trial class langsung terintegrasi dengan pembuatan invoice (`StudentInvoice`) pada modul Billing.
3. **Alur Payroll ke Buku Kas (`PayrollService` ↔ `CashTransactionService`)**: Proses `PayrollService` membaca data absensi pegawai (`EmployeeAttendance`), kasbon (`EmployeeCashAdvance`), jadwal & jurnal mengajar (`Schedule`, `TeachingJournal`), lalu berkoordinasi dengan `CashTransactionService` untuk mencatat pengeluaran kas saat pencairan gaji.
4. **Alur Penilaian ke Rapor (`GradebookService` ↔ `ReportCardService` ↔ `ExtracurricularService`)**: `ReportCardService` mengagregasi nilai dari `GradebookService` (`Assessment`, `StudentGrade`), presensi (`StudentAttendance`), dan capaian ekstrakurikuler dari `ExtracurricularService`.
5. **Alur Keuangan ke Ekspor (`FinancialReportService` ↔ `FinanceExportService`)**: Kedua service saling berbagi logika pelaporan dan ekspor data tagihan serta transaksi kas.
6. **Alur Kompetensi Guru & Diagnostik (`TeacherCompetencyService` ↔ `TrialClassDiagnosticService`)**: Menghubungkan profil kompetensi pengajar dengan hasil diagnostik *trial class*.

### C. Integrasi Lintas-Domain via Model
- **`ParentPortalService`**: Bertindak sebagai agregator read-only lintas modul untuk orang tua, membaca `Student`, `StudentAttendance`, `StudentInvoice`, `StudentPayment`, `CashAccount`, `IndividualizedEducationPlan`, `MentoringSession`, dan `StudentPortfolio`.
- **`WhatsappGatewayService` & `SendWhatsappBroadcastJob`**: Menghubungkan modul komunikasi ke data siswa (`Student`), absensi (`StudentAttendance`), tagihan (`StudentInvoice`), kelas (`SchoolClass`), dan pegawai (`Employee`).
- **`ExtracurricularService`**: Selain mengelola anggota dan presensi ekskul, juga terhubung langsung ke model keuangan (`CashAccount`, `IncomeCategory`, `StudentInvoice`) untuk penagihan biaya ekstrakurikuler.
- **`StudentReRegistrationService`**: Menghubungkan perpindahan/daftar ulang tahun ajaran (`ClassEnrollment`, `SchoolClass`) dengan penerbitan tagihan (`StudentInvoice`) dan pencatatan `AuditLog`.

---

## 5. Temuan Tambahan dari Graphify (Catatan Teknis)

1. **Import Cycles di Frontend (4 siklus terdeteksi)**:
   - `resources/js/Pages/Dashboard/Partials/AdminDashboardView.tsx` ↔ `resources/js/Pages/Dashboard/Partials/AdminQuickModules.tsx`
   - `resources/js/Pages/TeachingJournal/Index.tsx` ↔ `resources/js/Pages/TeachingJournal/Partials/EvaluationCriteriaTab.tsx`
   - `resources/js/Pages/TeachingJournal/Index.tsx` ↔ `resources/js/Pages/TeachingJournal/Partials/JournalInputTab.tsx`
   - `resources/js/Pages/TeachingJournal/Index.tsx` → `EvaluationCriteriaTab.tsx` → `EvaluationCriterionModal.tsx` → `Index.tsx`
2. **God Components di Frontend**: `PrimaryButton` (203 edges), `SecondaryButton` (198), `Modal` (174), `InputLabel` (161), dan `InputError` (151) menjadi fondasi UI bersama di hampir seluruh halaman Inertia.
3. **Catatan Parser AST**: 6 file `.tsx` mengalami error parsial saat parsing tree-sitter (`Fm27CandidatePlayerOverview.tsx`, `BudgetReconciliation/Index.tsx`, `Finance/Reports/Index.tsx`, `LMS/Iep/Index.tsx`, `LMS/Iep/Show.tsx`, dan 1 file lainnya), sementara 19 file konfigurasi/data PHP tidak menghasilkan simbol AST.
