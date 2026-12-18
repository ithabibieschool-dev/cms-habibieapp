# Diagram Arsitektur Sistem, Alur Data & Skema Database (ERD)

Dokumen ini menyajikan visualisasi arsitektur, aliran data lintas-modul, dan skema database inti aplikasi **Sistem Management Sekolah** dalam format **Mermaid** berdasarkan hasil audit pada [01-peta-modul.md](file:///d:/Sibuk/Sistem%20Sekolah/sistem-management-sekolah/aplikasi-management-sekolah/_audit_arsitektur/01-peta-modul.md) dan [02-panduan-alur-kerja.md](file:///d:/Sibuk/Sistem%20Sekolah/sistem-management-sekolah/aplikasi-management-sekolah/_audit_arsitektur/02-panduan-alur-kerja.md), serta terverifikasi dari `database/migrations/`.

---

## 1. Diagram Arsitektur Sistem

Menggambarkan lapisan aplikasi mulai dari antarmuka pengguna (React + Inertia.js), gerbang rute & middleware, lapisan koordinator & logika bisnis (Laravel Controllers & Services), proses latar belakang (Queue & Artisan), hingga penyimpanan data dan integrasi eksternal.

```mermaid
flowchart TB
    subgraph Client["Lapisan Antarmuka (Browser - React 18 + TypeScript + Inertia.js 2)"]
        UI_PUB["Halaman Publik<br/>(Welcome, PPDB, Trial Class, Verifikasi QR)"]
        UI_APP["Halaman Terautentikasi<br/>(40 Modul Pages + Layouts: Authenticated, Fm27, CustomHtml)"]
    end

    subgraph Gateway["Gerbang Rute & Middleware (Laravel 12)"]
        RT_WEB["routes/web.php & auth.php<br/>(Inertia Web & Auth)"]
        RT_API["routes/api.php<br/>(API V1 Portal & Biometrik)"]
        MW["HandleInertiaRequests & Spatie Permission<br/>(Auth, Role/Permission, Setting, Flash)"]
    end

    subgraph AppLayer["Lapisan Aplikasi (86 Controllers + 67 Requests + 57 Services)"]
        CTRL["Controllers & FormRequests<br/>(Validasi & Orkestrasi Respons)"]
        SVC_CORE["SettingService & AuditLogService<br/>(Konfigurasi & Jejak Audit Lintas Modul)"]
        SVC_ACAD["Modul Akademik, LMS, CBT & Rapor<br/>(Academic, Schedule, Journal, Gradebook, ReportCard)"]
        SVC_STUD["Modul SPMB, Trial Class & Kesiswaan<br/>(Admission, TrialOffer, Student, ParentPortal)"]
        SVC_FIN["Modul Keuangan & Penggajian<br/>(BillingPayment, CashTransaction, Budget, Payroll)"]
        SVC_OPS["Modul HR, Operasional & Komunikasi<br/>(Employee, Library, Inventory, Letter, WhatsappGateway)"]
    end

    subgraph AsyncLayer["Lapisan Latar Belakang & CLI"]
        JOB["Queue Job<br/>(SendWhatsappBroadcastJob)"]
        CMD["Artisan Commands<br/>(GenerateMonthlyInvoices, ProcessMonthlyBilling, Install/Update)"]
    end

    subgraph DataExt["Data & Sistem Eksternal"]
        DB[("Database Relasional<br/>(111 Eloquent Models / 104 Migrations)")]
        BIO["Mesin Absensi Biometrik"]
        WA["WhatsApp Gateway Eksternal"]
    end

    UI_PUB --> RT_WEB
    UI_APP --> RT_WEB
    RT_WEB --> MW --> CTRL
    BIO --> RT_API --> CTRL

    CTRL --> SVC_ACAD
    CTRL --> SVC_STUD
    CTRL --> SVC_FIN
    CTRL --> SVC_OPS

    SVC_CORE -.->|"Konfigurasi & Audit"| SVC_ACAD
    SVC_CORE -.->|"Konfigurasi & Audit"| SVC_FIN
    SVC_CORE -.->|"Konfigurasi & Audit"| SVC_STUD

    SVC_ACAD --> DB
    SVC_STUD --> DB
    SVC_FIN --> DB
    SVC_OPS --> DB

    SVC_OPS --> JOB --> WA
    CMD --> SVC_FIN
```

---

## 2. Diagram Alur Data (Data Flow Diagram)

Menggambarkan bagaimana data mengalir antar modul utama dari proses pendaftaran siswa baru hingga pembelajaran, keuangan, penggajian, dan portal orang tua.

```mermaid
flowchart LR
    %% Aktor & Input Eksternal
    ORTU(["Orang Tua / Calon Siswa"])
    GURU(["Guru / Wali Kelas"])
    KEU(["Bagian Keuangan / HR"])

    %% Proses Utama
    P_TRIAL["1. Trial Class & PPDB<br/>(TrialClass, Admission)"]
    P_SISWA["2. Data Induk & Kelas<br/>(Student, ClassEnrollment)"]
    P_KBM["3. KBM Harian<br/>(Schedule, Attendance, TeachingJournal)"]
    P_NILAI["4. LMS, CBT & Rapor<br/>(Gradebook, Cbt, ReportCard)"]
    P_BILL["5. Tagihan & Pembayaran<br/>(BillingPayment, StudentInvoice)"]
    P_KAS["6. Buku Kas & Laporan<br/>(CashTransaction, CashAccount)"]
    P_PAY["7. Penggajian<br/>(PayrollService, PayrollSlip)"]
    P_PORTAL["8. Portal Orang Tua & WA<br/>(ParentPortal, WhatsappGateway)"]

    %% Aliran Data
    ORTU -->|"Data pendaftaran & observasi"| P_TRIAL
    P_TRIAL -->|"Penawaran biaya (TrialOffer)"| P_BILL
    P_TRIAL -->|"Diterima & daftar ulang"| P_SISWA

    P_SISWA -->|"Penempatan rombel"| P_KBM
    GURU -->|"Input presensi & jurnal"| P_KBM
    P_KBM -->|"Rekap kehadiran"| P_NILAI
    GURU -->|"Soal, tugas & asesmen"| P_NILAI
    P_NILAI -->|"Snapshot nilai rapor"| P_PORTAL

    KEU -->|"Terbitkan tarif & tagihan"| P_BILL
    ORTU -->|"Pembayaran SPP/biaya"| P_BILL
    P_BILL -->|"Otomatis catat kas masuk"| P_KAS
    KEU -->|"Belanja, transfer & rekonsiliasi"| P_KAS

    P_KBM -->|"Jam mengajar (TeachingJournal)"| P_PAY
    KEU -->|"Kehadiran pegawai & kasbon"| P_PAY
    P_PAY -->|"Pencairan gaji (kas keluar)"| P_KAS

    P_SISWA --> P_PORTAL
    P_BILL -->|"Status tagihan & pengingat"| P_PORTAL
    P_KBM -->|"Notifikasi absensi"| P_PORTAL
    P_PORTAL -->|"Tampilan portal & pesan WA"| ORTU
```

---

## 3. Skema Database (ERD)

Agar mudah dibaca, skema database dibagi menjadi dua bagian sesuai domain utamanya: **Inti Akademik, Kesiswaan & Pembelajaran** serta **Keuangan, Buku Kas & Penggajian**.

### 3A. ERD Inti Akademik, SPMB, Kesiswaan & Pembelajaran

```mermaid
erDiagram
    users {
        bigint id PK
        string name
        string email
    }
    school_branches {
        bigint id PK
        string name
        string code
        string type
        boolean is_active
    }
    academic_years {
        bigint id PK
        string name
        date start_date
        date end_date
        boolean is_active
    }
    semesters {
        bigint id PK
        bigint academic_year_id FK
        string name
        tinyint semester_number
        boolean is_active
    }
    grade_levels {
        bigint id PK
        bigint school_branch_id FK
        string name
        smallint level_number
    }
    school_classes {
        bigint id PK
        bigint academic_year_id FK
        bigint grade_level_id FK
        string name
        smallint capacity
    }
    students {
        bigint id PK
        bigint user_id FK
        bigint current_class_id FK
        string nisn
        string nis
        string name
        enum gender
    }
    class_enrollments {
        bigint id PK
        bigint student_id FK
        bigint school_class_id FK
        bigint academic_year_id FK
        string status
    }
    subjects {
        bigint id PK
        bigint curriculum_id FK
        bigint school_branch_id FK
        string code
        string name
    }
    trial_classes {
        bigint id PK
        bigint academic_year_id FK
        bigint target_grade_level_id FK
        bigint assigned_teacher_id FK
        string registration_number
        string student_name
    }
    admission_applications {
        bigint id PK
        bigint admission_batch_id FK
        bigint target_grade_level_id FK
        bigint converted_to_student_id FK
        string registration_number
        string name
    }
    student_attendances {
        bigint id PK
        bigint student_id FK
        bigint school_class_id FK
        bigint academic_year_id FK
        bigint subject_id FK
        date date
        enum status
    }
    teaching_journals {
        bigint id PK
        bigint academic_year_id FK
        bigint school_class_id FK
        bigint subject_id FK
        bigint employee_id FK
        date journal_date
        decimal duration_hours
    }
    assessments {
        bigint id PK
        bigint academic_year_id FK
        bigint semester_id FK
        bigint school_class_id FK
        bigint subject_id FK
        bigint teacher_id FK
        string title
        enum type
    }
    student_grades {
        bigint id PK
        bigint assessment_id FK
        bigint student_id FK
        decimal score
    }

    users ||--o| students : "akun siswa"
    school_branches ||--o{ grade_levels : "memiliki jenjang"
    academic_years ||--o{ semesters : "memiliki"
    academic_years ||--o{ school_classes : "membuka"
    grade_levels ||--o{ school_classes : "mengelompokkan"
    school_classes ||--o{ students : "kelas saat ini"
    students ||--o{ class_enrollments : "riwayat kelas"
    school_classes ||--o{ class_enrollments : "diisi"
    academic_years ||--o{ trial_classes : "periode trial"
    grade_levels ||--o{ trial_classes : "target jenjang"
    grade_levels ||--o{ admission_applications : "tujuan PPDB"
    students ||--o| admission_applications : "konversi siswa"
    students ||--o{ student_attendances : "memiliki absensi"
    school_classes ||--o{ teaching_journals : "jurnal kelas"
    subjects ||--o{ teaching_journals : "materi"
    school_classes ||--o{ assessments : "ujian/tugas"
    subjects ||--o{ assessments : "mapel"
    assessments ||--o{ student_grades : "berisi nilai"
    students ||--o{ student_grades : "memperoleh"
```

### 3B. ERD Keuangan, Buku Kas & Penggajian (Payroll)

```mermaid
erDiagram
    users {
        bigint id PK
        string name
        string email
    }
    students {
        bigint id PK
        bigint user_id FK
        string nis
        string name
    }
    employees {
        bigint id PK
        bigint user_id FK
        string nip
        string name
        string type
        string employment_status
        boolean is_active
    }
    student_invoices {
        bigint id PK
        bigint student_id FK
        bigint fee_tariff_id FK
        bigint academic_year_id FK
        bigint cash_account_id FK
        string invoice_number
        decimal total_amount
        decimal paid_amount
        decimal remaining_amount
        enum status
    }
    student_payments {
        bigint id PK
        bigint student_invoice_id FK
        bigint student_id FK
        bigint recorded_by FK
        string payment_number
        date payment_date
        decimal amount
        enum payment_method
    }
    cash_accounts {
        bigint id PK
        string name
        enum type
        decimal initial_balance
        decimal current_balance
        boolean is_active
    }
    cash_transactions {
        bigint id PK
        bigint cash_account_id FK
        bigint expense_category_id FK
        bigint student_payment_id FK
        bigint recorded_by FK
        string transaction_number
        enum type
        enum source_type
        date transaction_date
        decimal amount
    }
    payroll_runs {
        bigint id PK
        bigint cash_account_id FK
        bigint expense_category_id FK
        bigint cash_transaction_id FK
        bigint processed_by FK
        string period_code
        tinyint month
        smallint year
        enum status
        decimal total_net_amount
    }
    payroll_slips {
        bigint id PK
        bigint payroll_run_id FK
        bigint employee_id FK
        bigint cash_transaction_id FK
        string slip_number
        smallint present_days
        decimal teaching_hours
        decimal base_salary
    }

    users ||--o| employees : "akun pegawai"
    users ||--o| students : "akun siswa"
    students ||--o{ student_invoices : "ditagih"
    student_invoices ||--o{ student_payments : "dibayar"
    students ||--o{ student_payments : "membayar"
    student_payments ||--o| cash_transactions : "catat kas masuk"
    cash_accounts ||--o{ cash_transactions : "mutasi saldo"
    cash_accounts ||--o{ payroll_runs : "sumber dana gaji"
    cash_transactions ||--o| payroll_runs : "pencairan batch"
    payroll_runs ||--o{ payroll_slips : "memuat slip"
    employees ||--o{ payroll_slips : "menerima gaji"
    cash_transactions ||--o| payroll_slips : "pencairan per slip"
```
