# Panduan Alur Kerja Utama Aplikasi Management Sekolah

Dokumen ini menjelaskan cara kerja aplikasi dari saat pengguna pertama kali membuka halaman login sampai fitur-fitur utamanya berjalan. Penjelasan disusun dengan bahasa sehari-hari agar mudah diikuti oleh siapa saja tanpa harus memahami istilah teknis yang rumit.

---

## 1. Gambaran Besar: Apa yang Terjadi Saat Pengguna Mengklik Sesuatu?

Bayangkan aplikasi ini seperti **sebuah kantor sekolah digital yang sangat rapi**. Setiap kali Anda mengklik tombol atau membuka menu di layar, permintaan Anda melewati 5 meja kerja secara berurutan:

```mermaid
flowchart LR
    A["Layar Pengguna<br/>(Pages/*.tsx)"] -->|"1. Mengirim permintaan"| B["Meja Resepsionis<br/>(routes/web.php)"]
    B -->|"2. Cek kartu akses & bekal"| C["Penjaga Pintu<br/>(HandleInertiaRequests.php)"]
    C -->|"3. Teruskan ke bagian terkait"| D["Koordinator Bagian<br/>(Controllers/*.php)"]
    D -->|"4. Jalankan aturan kerja"| E["Tenaga Ahli<br/>(Services/*.php)"]
    E -->|"5. Simpan / ambil arsip"| F["Lemari Arsip Data<br/>(Models/*.php)"]
    F -->|"6. Kembalikan hasil ke layar"| A
```

1. **Layar Pengguna (`resources/js/Pages/`)**: Tampilan yang Anda lihat dan klik di browser (misalnya halaman Login, Dashboard, Tagihan SPP, atau Jadwal). File [`resources/js/app.tsx`](file:///d:/Sibuk/Sistem%20Sekolah/sistem-management-sekolah/aplikasi-management-sekolah/resources/js/app.tsx) bertugas memuat halaman yang tepat sesuai tujuan Anda.
2. **Meja Resepsionis (`routes/web.php` & `routes/auth.php`)**: Daftar alamat URL. Ketika Anda membuka `/dashboard` atau `/billing`, file inilah yang menentukan siapa yang harus menangani permintaan tersebut, sekaligus memeriksa apakah Anda punya izin membukanya.
3. **Penjaga Pintu (`app/Http/Middleware/HandleInertiaRequests.php`)**: Setiap kali Anda berpindah halaman, penjaga pintu ini membawakan "bekal informasi umum" ke layar—seperti nama dan peran Anda, nama & logo sekolah, tema tampilan, serta daftar fitur yang sedang diaktifkan sekolah.
4. **Koordinator Bagian (`app/Http/Controllers/`)**: Menerima permintaan dari resepsionis, memastikan data yang Anda ketik di formulir sudah benar, lalu meminta Tenaga Ahli untuk memprosesnya.
5. **Tenaga Ahli (`app/Services/`) & Lemari Arsip (`app/Models/`)**: `Service` adalah tempat seluruh perhitungan dan aturan sekolah dijalankan (misalnya menghitung gaji guru atau memotong saldo kas), sedangkan `Model` adalah perwakilan langsung dari tabel data di database (seperti tabel `Student`, `Employee`, atau `StudentInvoice`).

---

## 2. Tahap Awal: Dari Halaman Depan ke Proses Login

### Langkah 1: Halaman Depan Publik
Saat seseorang membuka alamat utama website (`/`):
- File [`routes/web.php`](file:///d:/Sibuk/Sistem%20Sekolah/sistem-management-sekolah/aplikasi-management-sekolah/routes/web.php) menampilkan halaman penyambut [`Welcome.tsx`](file:///d:/Sibuk/Sistem%20Sekolah/sistem-management-sekolah/aplikasi-management-sekolah/resources/js/Pages/Welcome.tsx) lengkap dengan profil sekolah, program unggulan, dan fasilitas yang diambil dari `SchoolPresetService`.
- Dari luar (tanpa harus login), calon orang tua atau tamu juga sudah bisa mengakses halaman publik seperti pendaftaran PPDB (`/ppdb`), formulir *Trial Class* (`/trial-class`), verifikasi keaslian surat (`/verify-letter/{code}`), verifikasi kartu pelajar (`/verify-student/{identifier}`), dan tautan cepat sekolah (`/links`).

### Langkah 2: Masuk ke Akun (Login)
Ketika pengguna mengklik tombol Masuk:
- Aturan jalur masuk diatur di [`routes/auth.php`](file:///d:/Sibuk/Sistem%20Sekolah/sistem-management-sekolah/aplikasi-management-sekolah/routes/auth.php).
- Permintaan diterima oleh [`AuthenticatedSessionController.php`](file:///d:/Sibuk/Sistem%20Sekolah/sistem-management-sekolah/aplikasi-management-sekolah/app/Http/Controllers/Auth/AuthenticatedSessionController.php) yang menampilkan formulir login (`Pages/Auth/Login.tsx`), memeriksa kecocokan email dan kata sandi, lalu membuat sesi login yang aman sebelum mengarahkan pengguna ke `/dashboard`.

### Langkah 3: Pembekalan Data Otomatis
Begitu login berhasil, setiap perpindahan halaman selalu melewati [`HandleInertiaRequests.php`](file:///d:/Sibuk/Sistem%20Sekolah/sistem-management-sekolah/aplikasi-management-sekolah/app/Http/Middleware/HandleInertiaRequests.php). File ini memastikan layar selalu tahu:
- **Siapa yang sedang login** (`auth.user` beserta daftar `roles` dan `permissions`).
- **Pesan notifikasi** (`flash.success` atau `flash.error`) untuk menampilkan pop-up berhasil/gagal.
- **Identitas & pengaturan sekolah** (`systemSettings` seperti nama sekolah, logo, jam masuk, dan sakelar fitur aktif/nonaktif seperti `feature_lms`, `feature_cbt`, `feature_library`).
- **Istilah yang dipakai sekolah** (`terminology` dan `schoolPreset`, misalnya menyesuaikan istilah untuk sekolah reguler vs homeschooling).

---

## 3. Tahap Kedua: Masuk ke Dashboard (Papan Kontrol Sesuai Peran)

Setelah melewati gerbang login, pengguna tiba di `/dashboard` yang ditangani oleh [`DashboardController.php`](file:///d:/Sibuk/Sistem%20Sekolah/sistem-management-sekolah/aplikasi-management-sekolah/app/Http/Controllers/DashboardController.php) dan ditampilkan oleh [`Dashboard.tsx`](file:///d:/Sibuk/Sistem%20Sekolah/sistem-management-sekolah/aplikasi-management-sekolah/resources/js/Pages/Dashboard.tsx) di dalam bingkai menu [`AuthenticatedLayout.tsx`](file:///d:/Sibuk/Sistem%20Sekolah/sistem-management-sekolah/aplikasi-management-sekolah/resources/js/Layouts/AuthenticatedLayout.tsx).

Karena aplikasi ini dipakai oleh banyak pihak di sekolah, `DashboardController` secara otomatis mendeteksi peran pengguna dan menyiapkan tampilan yang berbeda-beda:

| Peran Pengguna | Apa yang Ditampilkan di Dashboard |
| --- | --- |
| **Superadmin / Admin / Leader / Kepala TU** | Ringkasan jumlah siswa, pegawai, kelas, kondisi kas & tagihan, jadwal hari ini, serta pintasan cepat ke seluruh modul manajemen. Superadmin juga bisa berganti sudut pandang (*role switcher*) untuk melihat tampilan peran lain. |
| **Wakil Kepala Sekolah / Tata Kelola** | Ringkasan pengawasan akademik, kurikulum, atau tata kelola keuangan & non-keuangan. |
| **Guru / Guru Support / Mitra Les** | Jadwal mengajar hari ini, daftar kelas yang diampu, tugas/jurnal yang perlu diisi, serta ringkasan aktivitas belajar siswa. |
| **Karyawan** | Status kehadiran pribadi, riwayat cuti, dan slip gaji pribadi. |
| **Siswa** | Jadwal pelajaran, materi belajar (LMS), tugas aktif, dan jadwal ujian (CBT). |
| **Orang Tua** | Ringkasan kehadiran anak, status tagihan SPP, catatan belajar/IEP, dan portofolio anak melalui `ParentPortalService`. |

Dari menu samping di `AuthenticatedLayout.tsx`, pengguna kemudian masuk ke fitur-fitur utama berikut.

---

## 4. Alur Fitur-Fitur Utama Aplikasi

### Alur 1: Dari Calon Siswa (*Trial Class* & PPDB) hingga Masuk Kelas
```
Calon Siswa Daftar Publik ──▶ Observasi Trial Class ──▶ Penawaran & Tagihan Awal ──▶ Diterima & Daftar Ulang ──▶ Resmi Jadi Siswa di Kelas
```
1. **Pendaftaran Awal**: Calon siswa atau orang tua mendaftar kelas percobaan lewat [`PublicTrialClassController.php`](file:///d:/Sibuk/Sistem%20Sekolah/sistem-management-sekolah/aplikasi-management-sekolah/app/Http/Controllers/PublicTrialClassController.php) atau langsung mendaftar PPDB lewat [`PublicAdmissionController.php`](file:///d:/Sibuk/Sistem%20Sekolah/sistem-management-sekolah/aplikasi-management-sekolah/app/Http/Controllers/PublicAdmissionController.php).
2. **Evaluasi & Penawaran**: Jika mengikuti *trial class*, guru/admin mencatat hasil observasi melalui [`TrialClassDiagnosticController.php`](file:///d:/Sibuk/Sistem%20Sekolah/sistem-management-sekolah/aplikasi-management-sekolah/app/Http/Controllers/TrialClassDiagnosticController.php). Admin kemudian membuat penawaran program lewat [`TrialOfferService.php`](file:///d:/Sibuk/Sistem%20Sekolah/sistem-management-sekolah/aplikasi-management-sekolah/app/Services/TrialOfferService.php) yang otomatis terhubung ke [`BillingPaymentService.php`](file:///d:/Sibuk/Sistem%20Sekolah/sistem-management-sekolah/aplikasi-management-sekolah/app/Services/BillingPaymentService.php) untuk menyiapkan tagihan awal.
3. **Penerimaan & Penempatan**: Admin memproses penerimaan lewat [`AdmissionController.php`](file:///d:/Sibuk/Sistem%20Sekolah/sistem-management-sekolah/aplikasi-management-sekolah/app/Http/Controllers/AdmissionController.php) (`AdmissionService.php`). Saat siswa dinyatakan resmi masuk (atau melakukan daftar ulang di tahun ajaran baru via [`StudentReRegistrationService.php`](file:///d:/Sibuk/Sistem%20Sekolah/sistem-management-sekolah/aplikasi-management-sekolah/app/Services/StudentReRegistrationService.php)), sistem membuat data induk `Student` dan menempatkannya ke kelas melalui [`AcademicPlacementService.php`](file:///d:/Sibuk/Sistem%20Sekolah/sistem-management-sekolah/aplikasi-management-sekolah/app/Services/AcademicPlacementService.php).

### Alur 2: Kegiatan Belajar Harian (Jadwal, Presensi & Jurnal Mengajar)
1. **Persiapan Tahun Ajaran & Kelas**: Admin/Wakasek menetapkan tahun ajaran & semester aktif ([`AcademicYearController.php`](file:///d:/Sibuk/Sistem%20Sekolah/sistem-management-sekolah/aplikasi-management-sekolah/app/Http/Controllers/AcademicYearController.php)), menyusun kelas ([`SchoolClassController.php`](file:///d:/Sibuk/Sistem%20Sekolah/sistem-management-sekolah/aplikasi-management-sekolah/app/Http/Controllers/SchoolClassController.php)), mata pelajaran ([`SubjectController.php`](file:///d:/Sibuk/Sistem%20Sekolah/sistem-management-sekolah/aplikasi-management-sekolah/app/Http/Controllers/SubjectController.php)), dan jadwal mengajar ([`ScheduleController.php`](file:///d:/Sibuk/Sistem%20Sekolah/sistem-management-sekolah/aplikasi-management-sekolah/app/Http/Controllers/ScheduleController.php)).
2. **Presensi Siswa Harian**: Kehadiran siswa dicatat lewat [`StudentAttendanceController.php`](file:///d:/Sibuk/Sistem%20Sekolah/sistem-management-sekolah/aplikasi-management-sekolah/app/Http/Controllers/StudentAttendanceController.php) (bisa menggunakan pemindai QR pada kartu pelajar maupun input manual di kelas) dan diproses oleh `StudentAttendanceService.php`.
3. **Jurnal Mengajar Guru**: Setelah atau saat mengajar, guru mengisi catatan materi, evaluasi siswa, dan dokumentasi sesi melalui [`TeachingJournalController.php`](file:///d:/Sibuk/Sistem%20Sekolah/sistem-management-sekolah/aplikasi-management-sekolah/app/Http/Controllers/TeachingJournalController.php) (`TeachingJournalService.php`). Catatan jurnal ini nantinya juga ikut menjadi dasar perhitungan jam mengajar saat penggajian guru.

### Alur 3: Pembelajaran Online (LMS), Ujian (CBT) & Rapor
1. **Materi & Tugas**: Guru membagikan bahan ajar ([`LearningMaterialController.php`](file:///d:/Sibuk/Sistem%20Sekolah/sistem-management-sekolah/aplikasi-management-sekolah/app/Http/Controllers/LearningMaterialController.php)), kursus mandiri ([`SelfPacedCourseController.php`](file:///d:/Sibuk/Sistem%20Sekolah/sistem-management-sekolah/aplikasi-management-sekolah/app/Http/Controllers/SelfPacedCourseController.php)), tugas harian ([`AssignmentController.php`](file:///d:/Sibuk/Sistem%20Sekolah/sistem-management-sekolah/aplikasi-management-sekolah/app/Http/Controllers/AssignmentController.php)), hingga rencana belajar individual/IEP ([`IepController.php`](file:///d:/Sibuk/Sistem%20Sekolah/sistem-management-sekolah/aplikasi-management-sekolah/app/Http/Controllers/IepController.php)).
2. **Ujian Online (CBT) & Buku Nilai**: Saat ujian berlangsung lewat [`CbtController.php`](file:///d:/Sibuk/Sistem%20Sekolah/sistem-management-sekolah/aplikasi-management-sekolah/app/Http/Controllers/CbtController.php) (`CbtService.php`), jawaban siswa disimpan otomatis dan nilainya mengalir ke buku nilai di [`GradebookController.php`](file:///d:/Sibuk/Sistem%20Sekolah/sistem-management-sekolah/aplikasi-management-sekolah/app/Http/Controllers/GradebookController.php) (`GradebookService.php`).
3. **Penyusunan Rapor**: Di akhir semester, [`ReportCardController.php`](file:///d:/Sibuk/Sistem%20Sekolah/sistem-management-sekolah/aplikasi-management-sekolah/app/Http/Controllers/ReportCardController.php) bersama `ReportCardService.php` mengumpulkan nilai dari `GradebookService`, rekap presensi, dan nilai ekstrakurikuler (`ExtracurricularService.php`) untuk mencetak rapor resmi siswa.

### Alur 4: Keuangan Sekolah (Tagihan SPP, Pembayaran & Buku Kas)
1. **Penerbitan Tagihan**: Bagian keuangan membuat tagihan siswa secara satuan, massal, atau otomatis bulanan melalui [`BillingPaymentController.php`](file:///d:/Sibuk/Sistem%20Sekolah/sistem-management-sekolah/aplikasi-management-sekolah/app/Http/Controllers/BillingPaymentController.php) (`BillingPaymentService.php`) dan perintah terjadwal [`GenerateMonthlyInvoicesCommand.php`](file:///d:/Sibuk/Sistem%20Sekolah/sistem-management-sekolah/aplikasi-management-sekolah/app/Console/Commands/GenerateMonthlyInvoicesCommand.php).
2. **Pembayaran Otomatis Masuk Kas**: Ketika pembayaran tagihan dicatat, `BillingPaymentService` menandai tagihan (`StudentInvoice`) lunas/terbayar sebagian, membuat bukti bayar (`StudentPayment`), dan **langsung menambahkan saldo ke akun kas yang dipilih** (`CashAccount` & `CashTransaction`).
3. **Buku Kas, Anggaran & Laporan**: Seluruh pemasukan lain, pengeluaran operasional, transfer antar-kas, serta rekonsiliasi saldo dikelola di [`CashTransactionController.php`](file:///d:/Sibuk/Sistem%20Sekolah/sistem-management-sekolah/aplikasi-management-sekolah/app/Http/Controllers/CashTransactionController.php) dan [`BudgetReconciliationController.php`](file:///d:/Sibuk/Sistem%20Sekolah/sistem-management-sekolah/aplikasi-management-sekolah/app/Http/Controllers/BudgetReconciliationController.php), lalu direkap dan diekspor lewat [`FinancialReportController.php`](file:///d:/Sibuk/Sistem%20Sekolah/sistem-management-sekolah/aplikasi-management-sekolah/app/Http/Controllers/FinancialReportController.php).

### Alur 5: Kepegawaian & Penggajian (Payroll)
1. **Data & Kehadiran Pegawai**: Data guru dan staf dikelola di [`EmployeeController.php`](file:///d:/Sibuk/Sistem%20Sekolah/sistem-management-sekolah/aplikasi-management-sekolah/app/Http/Controllers/EmployeeController.php). Kehadiran harian masuk melalui [`EmployeeAttendanceController.php`](file:///d:/Sibuk/Sistem%20Sekolah/sistem-management-sekolah/aplikasi-management-sekolah/app/Http/Controllers/EmployeeAttendanceController.php) atau mesin biometrik lewat [`BiometricAttendanceController.php`](file:///d:/Sibuk/Sistem%20Sekolah/sistem-management-sekolah/aplikasi-management-sekolah/app/Http/Controllers/Api/V1/BiometricAttendanceController.php).
2. **Perhitungan & Pencairan Gaji**: Di akhir bulan, [`PayrollController.php`](file:///d:/Sibuk/Sistem%20Sekolah/sistem-management-sekolah/aplikasi-management-sekolah/app/Http/Controllers/PayrollController.php) dan [`PayrollService.php`](file:///d:/Sibuk/Sistem%20Sekolah/sistem-management-sekolah/aplikasi-management-sekolah/app/Services/PayrollService.php) menghitung slip gaji berdasarkan konfigurasi gaji pegawai, jumlah kehadiran, jam mengajar (dari jadwal & jurnal mengajar), serta potongan kasbon. Saat gaji dicairkan, sistem otomatis mencatatnya sebagai pengeluaran di buku kas melalui [`CashTransactionService.php`](file:///d:/Sibuk/Sistem%20Sekolah/sistem-management-sekolah/aplikasi-management-sekolah/app/Services/CashTransactionService.php).

### Alur 6: Portal Orang Tua & Pengiriman Notifikasi WhatsApp
- **Portal Orang Tua**: Orang tua yang login diarahkan ke tampilan khusus yang dikelola oleh [`ParentPortalController.php`](file:///d:/Sibuk/Sistem%20Sekolah/sistem-management-sekolah/aplikasi-management-sekolah/app/Http/Controllers/ParentPortalController.php) dan [`ParentPortalService.php`](file:///d:/Sibuk/Sistem%20Sekolah/sistem-management-sekolah/aplikasi-management-sekolah/app/Services/ParentPortalService.php) untuk melihat rekap kehadiran, tagihan SPP, riwayat pembayaran, IEP, sesi mentoring, dan portofolio anak dalam satu tempat.
- **Siaran WhatsApp**: Pengumuman sekolah atau pengingat tagihan dikirim melalui [`WhatsappGatewayController.php`](file:///d:/Sibuk/Sistem%20Sekolah/sistem-management-sekolah/aplikasi-management-sekolah/app/Http/Controllers/WhatsappGatewayController.php) (`WhatsappGatewayService.php`) yang memanfaatkan antrean latar belakang [`SendWhatsappBroadcastJob.php`](file:///d:/Sibuk/Sistem%20Sekolah/sistem-management-sekolah/aplikasi-management-sekolah/app/Jobs/SendWhatsappBroadcastJob.php) agar layar tidak macet saat mengirim banyak pesan sekaligus.

---

## 5. Kamus Cepat: Peran File-File Kunci

| File Kunci | Peran dalam Bahasa Sederhana |
| --- | --- |
| [`routes/web.php`](file:///d:/Sibuk/Sistem%20Sekolah/sistem-management-sekolah/aplikasi-management-sekolah/routes/web.php) | Peta utama alamat halaman web: menentukan halaman mana yang terbuka untuk umum dan halaman mana yang butuh login serta izin khusus. |
| [`routes/auth.php`](file:///d:/Sibuk/Sistem%20Sekolah/sistem-management-sekolah/aplikasi-management-sekolah/routes/auth.php) | Peta jalur keluar-masuk akun (login, daftar, lupa kata sandi, verifikasi email, dan logout). |
| [`app/Http/Middleware/HandleInertiaRequests.php`](file:///d:/Sibuk/Sistem%20Sekolah/sistem-management-sekolah/aplikasi-management-sekolah/app/Http/Middleware/HandleInertiaRequests.php) | Pembawa data global yang otomatis menyertakan profil user, hak akses, notifikasi, dan pengaturan sekolah di setiap halaman. |
| [`app/Http/Controllers/DashboardController.php`](file:///d:/Sibuk/Sistem%20Sekolah/sistem-management-sekolah/aplikasi-management-sekolah/app/Http/Controllers/DashboardController.php) | Pengatur papan kontrol utama: menyiapkan statistik dan menu sesuai peran pengguna yang sedang login. |
| [`resources/js/Layouts/AuthenticatedLayout.tsx`](file:///d:/Sibuk/Sistem%20Sekolah/sistem-management-sekolah/aplikasi-management-sekolah/resources/js/Layouts/AuthenticatedLayout.tsx) | Kerangka tampilan utama setelah login (bilah menu samping, bilah atas, dan navigasi antar modul). |
| [`resources/js/Pages/Dashboard.tsx`](file:///d:/Sibuk/Sistem%20Sekolah/sistem-management-sekolah/aplikasi-management-sekolah/resources/js/Pages/Dashboard.tsx) | Halaman depan setelah login yang menampilkan widget dan ringkasan sesuai peran masing-masing pengguna. |
| [`app/Services/SettingService.php`](file:///d:/Sibuk/Sistem%20Sekolah/sistem-management-sekolah/aplikasi-management-sekolah/app/Services/SettingService.php) | Pusat penyimpanan pengaturan sekolah (identitas sekolah, fitur aktif, dan aturan operasional) yang dibaca oleh hampir semua modul. |
| [`app/Models/Student.php`](file:///d:/Sibuk/Sistem%20Sekolah/sistem-management-sekolah/aplikasi-management-sekolah/app/Models/Student.php) | Pusat data siswa yang menjadi titik temu antara modul akademik, absensi, nilai, rapor, keuangan, dan portal orang tua. |
| [`app/Models/Employee.php`](file:///d:/Sibuk/Sistem%20Sekolah/sistem-management-sekolah/aplikasi-management-sekolah/app/Models/Employee.php) | Pusat data guru dan staf yang menghubungkan modul kepegawaian, jadwal mengajar, jurnal, dan penggajian. |
| [`app/Services/BillingPaymentService.php`](file:///d:/Sibuk/Sistem%20Sekolah/sistem-management-sekolah/aplikasi-management-sekolah/app/Services/BillingPaymentService.php) | Mesin pengelola tagihan siswa dan pencatat pembayaran yang langsung terhubung ke saldo buku kas sekolah. |
| [`app/Services/PayrollService.php`](file:///d:/Sibuk/Sistem%20Sekolah/sistem-management-sekolah/aplikasi-management-sekolah/app/Services/PayrollService.php) | Mesin penghitung gaji guru dan karyawan berdasarkan kehadiran, jam mengajar, dan kasbon, lalu mencairkannya ke kas. |
| [`app/Services/ParentPortalService.php`](file:///d:/Sibuk/Sistem%20Sekolah/sistem-management-sekolah/aplikasi-management-sekolah/app/Services/ParentPortalService.php) | Pengumpul informasi terpadu untuk orang tua (mengambil data anak dari bagian akademik, presensi, dan keuangan sekaligus). |
