# Denah Visual & Peta Ruangan Aplikasi Management Sekolah

Dokumen ini dibuat berdasarkan hasil pemindaian **skill `floorplan`** (`scripts/scan.mjs`) terhadap seluruh struktur direktori dan kode proyek (`floorplan/.cache/scan.json`). Bayangkan aplikasi ini seperti **sebuah gedung sekolah bertingkat**: setiap folder adalah **"ruangan"** dengan tugas spesifik, dan garis penghubung adalah **"lorong"** tempat data dan permintaan berjalan.

---

## 1. Ringkasan Skala Gedung (Hasil Scan `floorplan`)

| Komponen | Jumlah | Keterangan |
| --- | --- | --- |
| **Total File Kode** | 1.040 file | PHP: 610 file (~71k baris) · TypeScript: 405 file (~122k baris) · CSS: 18 file · JS: 5 file |
| **Endpoint / Pintu Layanan** | 423 endpoint | Dari 3 file rute utama, 418 dijawab langsung oleh Controller, 90 halaman Inertia terhubung langsung |
| **Jalur Koneksi Antar-File** | 3.755 koneksi impor | Ditambah 112 koneksi panggilan HTTP dari tampilan ke server |
| **Ruangan Terbesar** | `resources/js/Pages/` | 258 file (~106k baris) untuk seluruh tampilan layar pengguna |

---

## 2. Denah Visual Gedung Aplikasi (Floorplan)

```mermaid
flowchart TB
    subgraph L1["LANTAI 1 — Area Depan & Penerimaan Tamu (Routing & Tampilan)"]
        direction LR
        R_ROUTES["Ruang Resepsionis<br/>routes/ (4 file)<br/>423 alamat URL"]
        R_PAGES["Ruang Pamer & Layar<br/>resources/js/Pages/ (258 file)<br/>40 folder modul tampilan"]
        R_LAYOUTS["Ruang Bingkai & Menu<br/>resources/js/Layouts/ (4 file)<br/>Sidebar & kerangka halaman"]
        R_COMP["Gudang Komponen UI<br/>resources/js/Components/ (19 file)<br/>Tombol, Modal, Input"]
    end

    subgraph L2["LANTAI 2 — Ruang Koordinator & Keamanan (HTTP Layer)"]
        direction LR
        R_MW["Pos Penjaga Pintu<br/>app/Http/Middleware/<br/>Cek login, izin & bekal data"]
        R_REQ["Meja Pemeriksa Formulir<br/>app/Http/Requests/ (67 file)<br/>Validasi isian user"]
        R_CTRL["Ruang Koordinator Bagian<br/>app/Http/Controllers/ (86 file)<br/>Penerima & pengarah tugas"]
    end

    subgraph L3["LANTAI 3 — Ruang Mesin & Tenaga Ahli (Business Logic)"]
        direction LR
        R_SVC["Ruang Tenaga Ahli<br/>app/Services/ (57 file, ~17k LOC)<br/>Aturan bisnis & kalkulasi"]
        R_JOB["Ruang Kurir Latar Belakang<br/>app/Jobs/ (1 file)<br/>Kirim siaran WhatsApp"]
        R_CMD["Ruang Otomatisasi Jadwal<br/>app/Console/Commands/ (4 file)<br/>Tagihan bulanan & install"]
    end

    subgraph L4["LANTAI 4 — Ruang Arsip & Gudang Data (Data & Konfigurasi)"]
        direction LR
        R_MOD["Lemari Arsip Utama<br/>app/Models/ (111 file)<br/>Wakil tabel database"]
        R_DB["Ruang Cetak & Isi Gudang<br/>database/ (136 file)<br/>104 migrations · 31 seeders"]
        R_CFG["Ruang Panel Kontrol<br/>config/ (11 file) & bootstrap/ (2 file)"]
    end

    subgraph L5["SAYAP SAMPING — Ruang Uji, Aset & Referensi"]
        direction LR
        R_TEST["Ruang Uji Kualitas<br/>tests/ (82 file)<br/>80 Feature · 1 Unit"]
        R_PUB["Halaman Depan & Aset<br/>public/ & resources/css/"]
        R_TPL["Gudang Referensi Template<br/>template/ (135 file)<br/>Template UI TailwindAdmin"]
    end

    R_PAGES -->|"112 panggilan HTTP"| R_ROUTES
    R_PAGES -->|"592 impor UI"| R_COMP
    R_PAGES -->|"72 impor bingkai"| R_LAYOUTS
    R_ROUTES -->|"85 rute ke"| R_CTRL
    R_MW --> R_CTRL
    R_CTRL -->|"67 validasi"| R_REQ
    R_CTRL -->|"104 panggilan"| R_SVC
    R_CTRL -->|"301 akses"| R_MOD
    R_SVC -->|"264 akses"| R_MOD
    R_JOB --> R_SVC
    R_CMD --> R_SVC
    R_DB -->|"160 seeder ke"| R_MOD
    R_TEST -->|"544 pengujian ke"| R_MOD
```

---

## 3. Penjelasan Fungsi Setiap "Ruangan" (Dengan Bahasa Sederhana)

### A. Lantai 1 — Area Depan & Tampilan (`resources/js/` & `routes/`)

| Ruangan (Folder) | Isi & Skala | Fungsi dalam Bahasa Sederhana |
| --- | --- | --- |
| **`routes/`** | 4 file (`web.php`, `api.php`, `auth.php`, `console.php`) | **Meja Resepsionis.** Mencatat 423 alamat URL. Menentukan halaman mana yang bisa dibuka publik, mana yang harus login, dan koordinator mana yang harus melayani. |
| **`resources/js/Pages/`** | 258 file dalam 40 folder modul (~106k baris) | **Ruang Layanan Pelanggan.** Setiap folder mewakili satu area layar pengguna (misalnya `Finance/`, `TrialClass/`, `Student/`, `LMS/`, `Academic/`, `Payroll/`). |
| **`resources/js/Layouts/`** | 4 file (`AuthenticatedLayout.tsx`, `Fm27Layout.tsx`, `CustomHtmlShellLayout.tsx`, `GuestLayout.tsx`) | **Bingkai Gedung.** Menyediakan menu samping, header, dan kerangka navigasi yang membungkus setiap halaman agar tampil konsisten. |
| **`resources/js/Components/`** | 19 file | **Gudang Perabot Bersama.** Berisi tombol, kotak dialog (*modal*), label, dan kolom input yang dipakai ulang di ratusan halaman (592 koneksi). |
| **`resources/js/types/` & `Utils/`** | 5 file | **Kamus Istilah & Alat Bantu.** Mendefinisikan bentuk data TypeScript (191 koneksi) dan fungsi bantu seperti pengecekan hak akses. |

### B. Lantai 2 — Ruang Koordinator & Keamanan (`app/Http/`)

| Ruangan (Folder) | Isi & Skala | Fungsi dalam Bahasa Sederhana |
| --- | --- | --- |
| **`app/Http/Middleware/`** | Termasuk `HandleInertiaRequests.php` | **Pos Penjaga Pintu.** Memeriksa status login, izin akses, dan otomatis membekali setiap halaman dengan profil user serta pengaturan sekolah. |
| **`app/Http/Requests/`** | 67 file | **Meja Pemeriksa Formulir.** Memastikan setiap data yang dikirim pengguna (misalnya nominal bayar, email, atau tanggal) lengkap dan masuk akal sebelum diproses. |
| **`app/Http/Controllers/`** | 86 file (~13k baris) | **Ruang Koordinator Bagian.** Menerima permintaan dari resepsionis, memanggil Tenaga Ahli (`Services`) untuk bekerja, lalu mengirim hasilnya ke layar pengguna. |

### C. Lantai 3 — Ruang Mesin & Tenaga Ahli (`app/Services/`, `Jobs/`, `Console/`)

| Ruangan (Folder) | Isi & Skala | Fungsi dalam Bahasa Sederhana |
| --- | --- | --- |
| **`app/Services/`** | 57 file (~17k baris) | **Ruang Tenaga Ahli (Otak Bisnis).** Di sinilah pekerjaan berat dilakukan: menghitung gaji guru, mencatat kas masuk saat SPP dibayar, menyusun rapor, hingga mengatur penempatan kelas. |
| **`app/Jobs/`** | 1 file (`SendWhatsappBroadcastJob.php`) | **Ruang Kurir Latar Belakang.** Menjalankan tugas yang butuh waktu lama (seperti mengirim pesan WhatsApp massal) di belakang layar agar aplikasi tidak macet. |
| **`app/Console/Commands/`** | 4 file | **Ruang Otomatisasi Jadwal.** Menjalankan perintah rutin lewat terminal/jadwal, seperti menerbitkan tagihan SPP bulanan secara otomatis (`GenerateMonthlyInvoicesCommand`). |

### D. Lantai 4 — Ruang Arsip & Konfigurasi (`app/Models/`, `database/`, `config/`)

| Ruangan (Folder) | Isi & Skala | Fungsi dalam Bahasa Sederhana |
| --- | --- | --- |
| **`app/Models/`** | 111 file (~6.9k baris) | **Lemari Arsip Data.** Setiap file mewakili satu jenis data di database (seperti `Student`, `Employee`, `StudentInvoice`, `CashAccount`). |
| **`database/`** | 136 file (104 `migrations`, 31 `seeders`, 1 `factory`) | **Cetak Biru & Isi Gudang.** `migrations` membentuk struktur tabel database, sedangkan `seeders` mengisi data awal (role, izin, tahun ajaran, dan contoh data). |
| **`config/` & `bootstrap/`** | 13 file | **Ruang Panel Listrik & Sakelar.** Mengatur koneksi database, sesi login, antrean, izin akses, dan cara aplikasi menyala pertama kali. |

### E. Sayap Samping — Ruang Uji & Referensi (`tests/`, `public/`, `template/`)

| Ruangan (Folder) | Isi & Skala | Fungsi dalam Bahasa Sederhana |
| --- | --- | --- |
| **`tests/`** | 82 file (80 `Feature/`, 1 `Unit/`) | **Ruang Uji Kualitas.** Berisi skenario pengujian otomatis untuk memastikan fitur-fitur penting (billing, payroll, CBT, rapor, hak akses) berjalan tanpa error. |
| **`public/`** | Entrypoint `index.php` & aset statis | **Pintu Gerbang Utama Server.** Titik masuk pertama semua permintaan web sebelum diteruskan ke Laravel. |
| **`template/`** | 135 file (`tailwindadmin-react-v1.0.0/`) | **Gudang Referensi Desain.** Menyimpan template komponen UI bawaan yang menjadi referensi tampilan (terpisah dari halaman aktif di `resources/js/Pages/`). |

---

## 4. Pembagian "Sayap Modul" di Halaman & Layanan

Berdasarkan hasil pemindaian `resources/js/Pages/` (40 folder) dan `app/Services/` (57 file), ruangan fungsional di dalam gedung terbagi menjadi **6 sayap utama**:

1. **Sayap Akademik & Jadwal**: `Academic/`, `Classes/`, `Room/`, `Curriculum/`, `LearningPreparation/`, `Schedule/`, `TeachingSession/`, `TeachingJournal/`, `StudentAttendance/`
2. **Sayap SPMB & Kesiswaan**: `TrialClass/`, `Candidates/`, `Student/`, `Students/`, `StudentLeave/`, `Counseling/`, `OneUnitData/`, `ParentPortal/`
3. **Sayap Belajar & Evaluasi**: `LMS/`, `Gradebook/`, `Cbt/`, `ReportCard/`
4. **Sayap Keuangan & Penggajian**: `Finance/` (`Billing/`, `CashBook/`, `BudgetReconciliation/`, `Reports/`, `Settings/`), `Payroll/`
5. **Sayap Kepegawaian (HR)**: `Employee/`, `EmployeeAttendance/`, `EmployeeLeave/`
6. **Sayap Operasional, Publik & Sistem**: `Library/`, `Inventory/`, `Extracurricular/`, `OperationalHub/`, `Administration/`, `Surveys/`, `Cms/`, `Public/`, `WhatsappGateway/`, `Dashboard/`, `Settings/`, `System/`, `Auth/`, `Profile/`

---

## 5. Catatan "Ruangan Terpadat" (Dari Analisis Ukuran `floorplan`)

File-file berikut adalah "ruangan tersibuk/terbesar" di proyek ini yang perlu kehati-hatian ekstra saat dimodifikasi:
- [`resources/js/Pages/Curriculum/Index.tsx`](file:///d:/Sibuk/Sistem%20Sekolah/sistem-management-sekolah/aplikasi-management-sekolah/resources/js/Pages/Curriculum/Index.tsx) (~3.0k baris)
- [`resources/js/types/index.d.ts`](file:///d:/Sibuk/Sistem%20Sekolah/sistem-management-sekolah/aplikasi-management-sekolah/resources/js/types/index.d.ts) (~2.3k baris)
- [`resources/js/Pages/TrialClass/Show.tsx`](file:///d:/Sibuk/Sistem%20Sekolah/sistem-management-sekolah/aplikasi-management-sekolah/resources/js/Pages/TrialClass/Show.tsx) (~2.3k baris)
- [`resources/js/Pages/Finance/Settings/Index.tsx`](file:///d:/Sibuk/Sistem%20Sekolah/sistem-management-sekolah/aplikasi-management-sekolah/resources/js/Pages/Finance/Settings/Index.tsx) (~2.2k baris)
- [`resources/js/Pages/Student/Show.tsx`](file:///d:/Sibuk/Sistem%20Sekolah/sistem-management-sekolah/aplikasi-management-sekolah/resources/js/Pages/Student/Show.tsx) (~2.1k baris)
- [`database/seeders/StudentSeeder.php`](file:///d:/Sibuk/Sistem%20Sekolah/sistem-management-sekolah/aplikasi-management-sekolah/database/seeders/StudentSeeder.php) (~2.0k baris)
- [`resources/js/Pages/Administration/Letters/Index.tsx`](file:///d:/Sibuk/Sistem%20Sekolah/sistem-management-sekolah/aplikasi-management-sekolah/resources/js/Pages/Administration/Letters/Index.tsx) (~1.9k baris)
- [`resources/js/Pages/TrialClass/Index.tsx`](file:///d:/Sibuk/Sistem%20Sekolah/sistem-management-sekolah/aplikasi-management-sekolah/resources/js/Pages/TrialClass/Index.tsx) (~1.6k baris)
- [`resources/js/Pages/Employee/Show.tsx`](file:///d:/Sibuk/Sistem%20Sekolah/sistem-management-sekolah/aplikasi-management-sekolah/resources/js/Pages/Employee/Show.tsx) (~1.6k baris)
