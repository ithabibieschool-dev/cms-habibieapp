# Spesifikasi Desain: Modul Daftar Ulang & Kenaikan Kelas (Student Re-Registration & Academic Rollover)

**Dokumen:** Spesifikasi Desain Sistem Daftar Ulang & Kenaikan Kelas  
**Tanggal:** 2026-11-07  
**Status:** Rancangan Siap Direview (Pending Approval)  
**Author:** DeepMind Antigravity Pair Programmer  

---

## 1. Latar Belakang & Tujuan

Setiap pergantian tahun ajaran baru (misal dari Tahun Ajaran 2025/2026 ke 2026/2027), institusi pendidikan menghadapi siklus tahunan krusial:
1. **Daftar Ulang Siswa Lama:** Peninjauan kembali kelayakan siswa lama untuk melanjutkan ke jenjang kelas berikutnya (*academic rollover / promotion*).
2. **Pintu Gerbang Kelayakan Keuangan (*Financial Clearance Gatekeeper*):**
   - Siswa harus menuntaskan kewajiban SPP dan biaya administrasi tahun ajaran sebelumnya sebelum diperbolehkan ditempatkan ke kelas baru.
   - Sesuai kebijakan manajemen sekolah, penanganan tunggakan bersifat fleksibel (tidak memblokir mutlak), melainkan membuka jalur **Dispensasi Khusus Resmi**.
   - Pengajuan dispensasi wajib melampirkan **dokumen bukti/surat komitmen/MoU orang tua**, **alasan/catatan jelas**, **tenggat waktu pelunasan**, serta membutuhkan **Persetujuan (*Approval*) dari Kepala Sekolah atau Bendahara**.
3. **Penetapan Status Akademik & Penempatan Rombel (*Class Assignment*):**
   - Menetapkan status akademik siswa: *Naik Kelas*, *Tinggal Kelas*, *Lulus*, atau *Mutasi Keluar*.
   - Mengalokasikan siswa yang lolos clearance ke rombel kelas tujuan yang memiliki Wali Kelas dan kapasitas kursi yang valid.
   - Merekam riwayat resmi pendaftaran ke dalam `class_enrollments` untuk tahun ajaran baru.

Tujuan implementasi modul ini adalah menyediakan alur kerja terpadu (Pipeline Berjenjang 3-Tahap) yang transparan, anti-bocor piutang, dan memudahkan koordinasi antara Tata Usaha, Bagian Keuangan, Wali Kelas, dan Kepala Sekolah.

---

## 2. Skema Database & Relasi Model Data

```mermaid
erDiagram
    students ||--o{ student_re_registrations : "has re-registration"
    academic_years ||--o{ student_re_registrations : "from academic year"
    academic_years ||--o{ student_re_registrations : "to academic year"
    school_classes ||--o{ student_re_registrations : "from class"
    school_classes ||--o{ student_re_registrations : "to class"
    users ||--o{ student_re_registrations : "approved by"
    users ||--o{ student_re_registrations : "processed by"

    student_re_registrations {
        bigint id PK
        bigint student_id FK
        bigint from_academic_year_id FK
        bigint to_academic_year_id FK
        bigint from_class_id FK "nullable"
        bigint to_class_id FK "nullable"
        string academic_status "naik_kelas, tinggal_kelas, lulus, mutasi_keluar"
        string financial_status "cleared, pending, dispensation"
        int unpaid_invoices_count
        decimal total_arrears_amount
        text dispensation_reason "nullable"
        string dispensation_document "nullable"
        date dispensation_target_date "nullable"
        bigint approved_by FK "nullable"
        timestamp approved_at "nullable"
        string registration_status "draft, ready_for_class, completed, cancelled"
        text notes "nullable"
        bigint processed_by FK "nullable"
        timestamp completed_at "nullable"
        timestamps timestamps
    }
```

### Definisi Kolom `student_re_registrations`:
- `student_id`: Referensi ke siswa yang sedang didaftarkan ulang.
- `from_academic_year_id`: Tahun ajaran asal (misal: 2025/2026).
- `to_academic_year_id`: Tahun ajaran tujuan daftar ulang (misal: 2026/2027).
- `from_class_id`: Kelas siswa pada tahun ajaran asal.
- `to_class_id`: Kelas baru tujuan penempatan di tahun ajaran baru.
- `academic_status`: `naik_kelas`, `tinggal_kelas`, `lulus`, `mutasi_keluar`.
- `financial_status`:
  - `cleared`: Bebas tunggakan (sisa tagihan = 0).
  - `pending`: Masih memiliki tagihan SPP belum lunas, belum ada dispensasi.
  - `dispensation`: Memiliki tunggakan namun telah disetujui dispensasi bersyarat.
- `unpaid_invoices_count`: Jumlah lembar invoice yang belum berstatus `paid`.
- `total_arrears_amount`: Total akumulasi nominal tunggakan piutang siswa.
- `dispensation_reason`: Catatan/alasan pertimbangan dispensasi.
- `dispensation_document`: Path unggahan surat pernyataan/MoU komitmen orang tua di storage publik.
- `dispensation_target_date`: Tanggal batas janji pelunasan sisa piutang.
- `approved_by`: User ID pejabat yang menyetujui dispensasi (Kepsek / Bendahara).
- `approved_at`: Waktu persetujuan dispensasi.
- `registration_status`:
  - `draft`: Diinisiasi awal, belum lolos clearance.
  - `ready_for_class`: Lolos clearance (lunas atau berstatus dispensasi disetujui), siap ditempatkan ke kelas.
  - `completed`: Telah resmi ditempatkan ke rombel kelas tahun ajaran baru.
  - `cancelled`: Dibatalkan karena mutasi keluar atau siswa mengundurkan diri.
- `notes`: Catatan umum staf administrasi.
- `processed_by`: User ID staf TU yang memproses penempatan kelas.
- `completed_at`: Waktu siswa resmi masuk ke kelas baru.

---

## 3. Logika Bisnis & Alur Verifikasi (Business Logic)

### A. Inisiasi Daftar Ulang & Auto-Audit Keuangan
1. Operator memilih **Tahun Ajaran Asal** dan **Tahun Ajaran Tujuan**.
2. Sistem memuat daftar siswa aktif pada tahun ajaran asal.
3. Untuk setiap siswa, sistem mengecek agregasi invoice `StudentInvoice`:
   - Menghitung `remaining_balance` untuk semua invoice berstatus `unpaid` atau `partial`.
   - Jika `total_arrears == 0`: `financial_status = 'cleared'`, `registration_status = 'ready_for_class'`.
   - Jika `total_arrears > 0`: `financial_status = 'pending'`, `registration_status = 'draft'`.

### B. Pengajuan & Persetujuan Dispensasi Khusus
1. Jika siswa tertahan status `pending`, bagian administrasi/keuangan dapat membuka dialog **Ajukan Dispensasi**.
2. Form dispensasi mewajibkan:
   - Alasan dispensasi (`dispensation_reason`).
   - Berkas dokumen pendukung (`dispensation_document`, file PDF/Gambar maks 5MB: surat pernyataan bermeterai / komitmen wali murid).
   - Tanggal janji pelunasan (`dispensation_target_date`).
3. Pejabat yang memiliki izin (`finance.approve` atau peran `kepala_sekolah` / `admin`) dapat menyetujui dispensasi:
   - Mengubah `financial_status = 'dispensation'`.
   - Mengubah `registration_status = 'ready_for_class'`.
   - Mencatat `approved_by` dan `approved_at`.

### C. Keputusan Akademik & Alokasi Rombel (Batch / Single Class Assignment)
1. Siswa yang berstatus `registration_status = 'ready_for_class'` dapat dipilih:
   - Penetapan `academic_status` (default: `naik_kelas`).
   - Pemilihan `to_class_id` (kelas tahun ajaran baru).
2. Sistem memvalidasi:
   - Kapasitas kelas tujuan (`school_classes.capacity` vs jumlah siswa terdaftar saat ini).
   - Kesesuaian tingkat jenjang (`grade_levels`).
3. Saat dikonfirmasi:
   - Sistem membuat atau memperbarui record `ClassEnrollment` untuk `student_id`, `to_class_id`, dan `to_academic_year_id` dengan status `'aktif'`.
   - Memperbarui `student.current_class_id = to_class_id`.
   - Mengubah status pendaftaran ulang menjadi `registration_status = 'completed'` dan mengisi `completed_at = now()`.
   - Mencatat aktivitas ke `AuditLog`.

---

## 4. Hak Akses & Keamanan (Role & Permission)

| Fitur / Aksi | Admin | Kepala Sekolah | Bendahara / Keuangan | Tata Usaha / Operator |
| :--- | :---: | :---: | :---: | :---: |
| Lihat Dasbor Daftar Ulang (`re_registration.view`) | ✅ | ✅ | ✅ | ✅ |
| Inisiasi & Refresh Status Siswa (`re_registration.manage`) | ✅ | ✅ | ✅ | ✅ |
| Ajukan Formulir Dispensasi (`re_registration.dispensation`) | ✅ | ✅ | ✅ | ✅ |
| **Approve / Tolak Dispensasi Khusus** (`finance.approve`) | ✅ | ✅ | ✅ | ❌ |
| Alokasi Kelas Satuan & Massal (`re_registration.assign`) | ✅ | ✅ | ❌ | ✅ |
| Batalkan / Koreksi Penempatan Kelas (`re_registration.manage`) | ✅ | ✅ | ❌ | ❌ |

---

## 5. Rencana Antarmuka Pengguna (UI / UX)

Halaman utama: `resources/js/Pages/Academic/ReRegistration/Index.tsx`
* **Header & Kontrol:**
  - Pemilih Tahun Ajaran Asal dan Tahun Ajaran Tujuan.
  - Tombol aksi *"Sinkronisasi / Muat Siswa"* untuk mengaudit seluruh tagihan secara otomatis.
* **Metrik Statistik:**
  - Total Siswa Terdata
  - Lolos Tanpa Tunggakan (🟢 Cleared)
  - Lolos Jalur Dispensasi (🟡 Dispensation)
  - Tertahan Keuangan (🔴 Pending Arrears)
  - Selesai Masuk Kelas Baru (🔵 Completed)
* **Tab Navigasi:**
  1. **Tab 1: Verifikasi Kelayakan (Clearance Funnel):**
     - Tabel siswa dengan filter status kelayakan.
     - Kolom rincian tunggakan (nominal dan jumlah invoice).
     - Tombol aksi: *Lihat Rincian Tagihan*, *Input Pembayaran Kas*, atau *Buka Modal Dispensasi*.
  2. **Tab 2: Penempatan Kelas Baru (Class Assignment):**
     - Tabel siswa yang siap kelas (`ready_for_class`).
     - Checkbox multi-select untuk penempatan massal (*Batch Assign*).
     - Panel pemilih Rombel Kelas Tujuan lengkap dengan nama Wali Kelas, kapasitas kelas, dan sisa kursi kosong.
  3. **Tab 3: Arsip & Monitoring Dispensasi:**
     - Pemantauan khusus siswa yang memiliki janji pelunasan bersyarat, tenggat waktu bayar, dan link unduh surat pernyataan komitmen orang tua.

---

## 6. Arsitektur File & Endpoint Rute

### Backend Files:
* Migration: `database/migrations/YYYY_MM_DD_HHMMSS_create_student_re_registrations_table.php`
* Model: `app/Models/StudentReRegistration.php`
* Service: `app/Services/StudentReRegistrationService.php`
* Form Requests:
  - `app/Http/Requests/StoreReRegistrationDispensationRequest.php`
  - `app/Http/Requests/BatchAssignClassRequest.php`
* Controller: `app/Http/Controllers/StudentReRegistrationController.php`

### Endpoint Rute (`routes/web.php`):
* `GET /student-re-registrations` -> `index`
* `POST /student-re-registrations/initiate` -> `initiate` (muat siswa & audit tagihan)
* `POST /student-re-registrations/{reRegistration}/dispensation` -> `storeDispensation` (unggah dokumen & alasan)
* `PATCH /student-re-registrations/{reRegistration}/approve-dispensation` -> `approveDispensation`
* `POST /student-re-registrations/assign-class` -> `assignClass` (single & batch assignment)
* `DELETE /student-re-registrations/{reRegistration}/reset-class` -> `resetClass`

### Frontend Files:
* `resources/js/Pages/Academic/ReRegistration/Index.tsx`
* Modal Dialogs:
  - `resources/js/Pages/Academic/ReRegistration/Partials/DispensationModal.tsx`
  - `resources/js/Pages/Academic/ReRegistration/Partials/BatchAssignModal.tsx`

---

## 7. Rencana Pengujian (Testing Strategy)

Pengujian Feature Test di `tests/Feature/StudentReRegistrationTest.php`:
1. `test_can_render_re_registration_index_page()`
2. `test_auto_audit_marks_student_cleared_when_zero_arrears()`
3. `test_auto_audit_marks_student_pending_when_having_unpaid_invoices()`
4. `test_can_submit_dispensation_with_document_upload_and_target_date()`
5. `test_authorized_user_can_approve_dispensation_to_ready_for_class()`
6. `test_cannot_assign_class_if_status_is_pending_arrears()`
7. `test_can_assign_class_and_record_class_enrollment_when_ready_for_class()`
8. `test_can_batch_assign_students_to_new_class_and_respect_capacity()`

