# Spesifikasi Desain: Portal Admisi & PPDB Online Mandiri

## 1. Ringkasan Eksekutif & Tujuan
Fitur ini mendigitalisasi gerbang pendaftaran peserta didik baru (PPDB / Admisi Sekolah) secara mandiri dan fleksibel untuk berbagai tipe institusi pendidikan (Sekolah Reguler, Inklusi, Homeschooling, dan PKBM). 

Sistem ini memfasilitasi:
1. Pendaftaran publik daring mandiri oleh calon orang tua/siswa tanpa perlu login terlebih dahulu via `/ppdb`.
2. Pengunggahan berkas digital persyaratan yang fleksibel dan kolom kustom sesuai kekhasan sekolah (misal: riwayat terapi/kebutuhan khusus untuk homeschooling/inklusi).
3. Pengecekan status pendaftaran berkala oleh orang tua secara mandiri via `/ppdb/check` menggunakan Nomor Registrasi dan Tanggal Lahir.
4. Dasbor internal manajemen admisi bagi staf (`/admissions`) untuk verifikasi dokumen, pencatatan skor asesmen/observasi, dan alur seleksi pendaftar.
5. Tombol konversi 1-klik (*One-Click Conversion*) bagi pendaftar yang diterima (`accepted`) untuk langsung dipromosikan ke Buku Induk Siswa Aktif (`students`) dan ditempatkan ke rombel kelas.

---

## 2. Arsitektur Data & Model Database

### 2.1. Tabel `admission_batches` (Gelombang Pendaftaran)
Tabel ini mengelola gelombang penerimaan siswa baru per tahun ajaran.
```sql
CREATE TABLE admission_batches (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    academic_year_id BIGINT UNSIGNED NULL,
    name VARCHAR(255) NOT NULL,
    batch_code VARCHAR(50) UNIQUE NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    quota INT UNSIGNED DEFAULT 0,
    registration_fee DECIMAL(12,2) DEFAULT 0.00,
    is_active BOOLEAN DEFAULT TRUE,
    description TEXT NULL,
    required_documents JSON NULL,
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL,
    FOREIGN KEY (academic_year_id) REFERENCES academic_years(id) ON DELETE SET NULL
);
```
- `required_documents`: Menyimpan array konfigurasi berkas persyaratan (contoh: `["akta_kelahiran", "kartu_keluarga", "pas_foto", "rapor_terakhir"]`).

### 2.2. Tabel `admission_applications` (Pendaftaran Calon Siswa)
Tabel ini menampung data formulir pendaftar secara terpisah dari tabel `students` agar tabel Buku Induk tetap bersih.
```sql
CREATE TABLE admission_applications (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    admission_batch_id BIGINT UNSIGNED NOT NULL,
    registration_number VARCHAR(100) UNIQUE NOT NULL,
    target_grade_level_id BIGINT UNSIGNED NULL,
    learning_type ENUM('reguler', 'homeschooling') DEFAULT 'reguler',
    
    -- Identitas Calon Siswa
    name VARCHAR(255) NOT NULL,
    gender ENUM('L', 'P') NOT NULL,
    birth_place VARCHAR(150) NULL,
    birth_date DATE NOT NULL,
    nisn VARCHAR(30) NULL,
    nik VARCHAR(30) NULL,
    religion VARCHAR(50) NULL,
    blood_type VARCHAR(5) NULL,
    address TEXT NULL,
    phone VARCHAR(30) NULL,
    email VARCHAR(100) NULL,
    previous_school VARCHAR(255) NULL,
    
    -- Orang Tua / Wali
    father_name VARCHAR(255) NULL,
    father_phone VARCHAR(50) NULL,
    father_occupation VARCHAR(100) NULL,
    mother_name VARCHAR(255) NULL,
    mother_phone VARCHAR(50) NULL,
    mother_occupation VARCHAR(100) NULL,
    guardian_name VARCHAR(255) NULL,
    guardian_phone VARCHAR(50) NULL,
    
    -- Berkas & Kolom Kustom Fleksibel
    documents JSON NULL,
    custom_fields JSON NULL,
    
    -- Alur Seleksi & Verifikasi
    status ENUM('submitted', 'under_review', 'assessed', 'accepted', 'rejected') DEFAULT 'submitted',
    reviewer_id BIGINT UNSIGNED NULL,
    review_notes TEXT NULL,
    assessment_score DECIMAL(5,2) NULL,
    converted_to_student_id BIGINT UNSIGNED NULL,
    
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL,
    FOREIGN KEY (admission_batch_id) REFERENCES admission_batches(id) ON DELETE CASCADE,
    FOREIGN KEY (target_grade_level_id) REFERENCES grade_levels(id) ON DELETE SET NULL,
    FOREIGN KEY (reviewer_id) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (converted_to_student_id) REFERENCES students(id) ON DELETE SET NULL
);
```

---

## 3. Alur Pengguna & Antarmuka

### 3.1. Alur Publik Pendaftar (Calon Siswa / Orang Tua)
1. **Laman Pendaftaran (`/ppdb`)**:
   - Memeriksa ketersediaan gelombang aktif.
   - Mengisi formulir multi-step (Langkah 1: Jenjang & Jalur $\to$ Langkah 2: Biodata Siswa $\to$ Langkah 3: Orang Tua $\to$ Langkah 4: Kebutuhan Khusus / Minat Bakat $\to$ Langkah 5: Unggah Berkas $\to$ Langkah 6: Konfirmasi).
   - Pengiriman menghasilkan Nomor Registrasi unik (format: `PPDB-[TAHUN]-[SEQUENCE]`, misal: `PPDB-2026-0001`).
2. **Laman Cek Status Pendaftaran (`/ppdb/check`)**:
   - Input: Nomor Registrasi dan Tanggal Lahir Calon Siswa.
   - Menampilkan status aplikasi terkini (`submitted`, `under_review`, `assessed`, `accepted`, `rejected`), catatan verifikasi, serta opsi cetak tanda bukti registrasi sementara.

### 3.2. Alur Internal Staf Admisi & Manajemen (`/admissions`)
1. **Hak Akses Permission**: Dibatasi oleh permission `admissions.view` dan `admissions.manage` (Superadmin, Admin, Karyawan).
2. **Dasbor & Filter**:
   - 4 Kartu KPI: Total Pendaftar, Perlu Verifikasi Berkas, Sedang Diasesmen, dan Diterima.
   - Tab 1: Antrean Seleksi Pendaftar (Tabel data lengkap dengan nomor WhatsApp langsung, preview berkas digital, modal verifikasi).
   - Tab 2: Manajemen Gelombang PPDB (CRUD batch gelombang, tanggal buka-tutup, dan status aktif).
3. **Modal Verifikasi & Asesmen**:
   - Pemeriksaan berkas digital pendaftar.
   - Pengubahan status dan input skor asesmen wawancara/observasi.
4. **Konversi 1-Klik ke Siswa Aktif**:
   - Tombol aktif pada pendaftar berstatus `accepted`.
   - Staf memilih rombel kelas penempatan dan mengisi NIS resmi.
   - Sistem secara atomik (`DB::transaction`):
     - Meng-insert baris baru ke tabel `students` dengan status `'aktif'`.
     - Meng-insert pendaftaran ke `class_enrollments`.
     - Menautkan `converted_to_student_id` ke pendaftar untuk mencegah konversi ganda.

---

## 4. Rute & Endpoint HTTP

### 4.1. Rute Publik (Tanpa Autentikasi)
- `GET /ppdb` $\to$ `PublicAdmissionController@index` (Laman form pendaftaran publik)
- `POST /ppdb` $\to$ `PublicAdmissionController@store` (Submit pendaftaran & upload berkas)
- `GET /ppdb/check` $\to$ `PublicAdmissionController@checkStatus` (Pengecekan status pendaftaran)
- `POST /ppdb/check` $\to$ `PublicAdmissionController@queryStatus` (Proses query status registrasi)
- `GET /ppdb/receipt/{registrationNumber}` $\to$ `PublicAdmissionController@printReceipt` (Cetak bukti registrasi)

### 4.2. Rute Terproteksi Staf Admisi (Middleware `auth` & `permission:admissions.view|admissions.manage`)
- `GET /admissions` $\to$ `AdmissionController@index` (Dasbor admisi, KPI, tabel antrean)
- `POST /admissions/batches` $\to$ `AdmissionController@storeBatch` (Buat gelombang baru)
- `PUT /admissions/batches/{batch}` $\to$ `AdmissionController@updateBatch` (Perbarui gelombang)
- `PATCH /admissions/batches/{batch}/toggle` $\to$ `AdmissionController@toggleBatch` (Buka/tutup pendaftaran)
- `PATCH /admissions/{application}/status` $\to$ `AdmissionController@updateStatus` (Verifikasi & update status seleksi)
- `POST /admissions/{application}/convert` $\to$ `AdmissionController@convertToStudent` (1-Klik konversi ke Buku Induk Siswa)
- `DELETE /admissions/{application}` $\to$ `AdmissionController@destroy` (Hapus berkas pendaftar)

---

## 5. Rencana Tahapan Eksekusi

- **Tahap 1**: Migrasi database (`admission_batches`, `admission_applications`), Model Eloquent (`AdmissionBatch`, `AdmissionApplication`), Seeder batch awal & permission `admissions.view` / `admissions.manage`.
- **Tahap 2**: Service layer (`AdmissionService`), Form Requests (`StoreAdmissionApplicationRequest`, `StoreAdmissionBatchRequest`), Controller publik & internal, serta pendaftaran rute di `routes/web.php`.
- **Tahap 3**: Laman pendaftaran publik mandiri (`resources/js/Pages/Public/Admission/Register.tsx`) dan Laman Cek Status (`resources/js/Pages/Public/Admission/CheckStatus.tsx`).
- **Tahap 4**: Dasbor internal manajemen admisi & seleksi (`resources/js/Pages/Administration/Admissions/Index.tsx`), modal verifikasi berkas, dan fitur 1-klik konversi siswa aktif ke Buku Induk.
- **Tahap 5**: Integrasi tombol PPDB di Welcome page, link sidebar di `AuthenticatedLayout.tsx`, verifikasi typecheck dan pembaruan roadmap.
