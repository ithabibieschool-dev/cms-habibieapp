# Trial Class & Admissions Negotiation Pipeline Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Membangun sistem alur penerimaan calon siswa berbasis kelas percobaan (Trial Class), penugasan guru pendamping, generator Surat Penawaran Biaya Pendidikan, negosiasi skema pembayaran/cicilan, hingga 1-klik konversi menjadi Siswa Aktif dengan tagihan terjadwal otomatis.

**Architecture Spec:** [`.docs/specs/2026-10-26-trial-class-and-admissions-pipeline-design.md`](file:///d:/Sibuk/Sistem%20Sekolah/sistem-management-sekolah/aplikasi-management-sekolah/.docs/specs/2026-10-26-trial-class-and-admissions-pipeline-design.md)

---

### Task 1: Database Migrations & Eloquent Models
- [ ] Buat file migrasi `database/migrations/2026_10_26_160000_create_trial_classes_table.php`:
  - Kolom `registration_number` (unique), `academic_year_id`, `student_name`, `gender`, `birth_date`, `target_grade_level_id`, `learning_type`, `parent_name`, `parent_phone`, `parent_email`, `child_interests_notes`, `assigned_teacher_id`, `scheduled_date`, `scheduled_time_start`, `scheduled_time_end`, `session_type`, `room_id`, `location_notes`, `status`, `teacher_feedback_notes`, `created_by`.
- [ ] Buat file migrasi `database/migrations/2026_10_26_160001_create_trial_class_offers_table.php`:
  - Kolom `trial_class_id`, `offer_number` (unique), `issue_date`, `valid_until`, `standard_entrance_fee`, `standard_monthly_spp`, `standard_uniform_book_fee`, `negotiated_entrance_fee`, `negotiated_monthly_spp`, `discount_amount`, `discount_notes`, `payment_scheme`, `installment_count`, `installment_details`, `negotiation_status`, `negotiation_notes`, `deal_date`, `converted_student_id`, `created_by`.
- [ ] Jalankan migrasi: `php artisan migrate`.
- [ ] Buat model `app/Models/TrialClass.php` dengan relasi ke `academicYear`, `targetGradeLevel`, `assignedTeacher`, `room`, `creator`, dan `offers`.
- [ ] Buat model `app/Models/TrialClassOffer.php` dengan relasi ke `trialClass`, `convertedStudent`, `creator`.

### Task 2: Service Layer & Business Logic
- [ ] Buat `app/Services/TrialClassService.php`:
  - `createLead(array $data, ?int $userId = null): TrialClass`
  - `assignTeacherAndSchedule(TrialClass $trialClass, array $scheduleData): TrialClass`
  - `recordTeacherFeedback(TrialClass $trialClass, array $feedbackData): TrialClass`
  - `getPipelines(array $filters = []): array` (mengelompokkan berdasarkan 5 status funnel)
- [ ] Buat `app/Services/TrialOfferService.php`:
  - `generateOffer(TrialClass $trialClass, array $feeData, ?int $userId = null): TrialClassOffer`
  - `updateNegotiation(TrialClassOffer $offer, array $negotiationData): TrialClassOffer`
  - `convertDealToStudent(TrialClassOffer $offer, array $placementData, ?int $userId = null): Student`:
    - Membuat record `Student` aktif dengan biodata & kontak orang tua.
    - Menghasilkan invoice cicilan/lunas di `BillingPaymentService` berdasarkan kesepakatan negosiasi.
    - Mengaitkan `converted_student_id` dan menandai pendaftaran sukses.

### Task 3: Controllers & Web Routes
- [ ] Buat `app/Http/Controllers/TrialClassController.php`:
  - `index()`: Menampilkan dasbor papan pipeline / kanban & tabel.
  - `store()`: Input manual calon siswa oleh staf.
  - `schedule(TrialClass $trialClass)`: Simpan jadwal & penugasan guru.
  - `feedback(TrialClass $trialClass)`: Simpan catatan evaluasi guru.
  - `createOffer(TrialClass $trialClass)`: Buat surat penawaran biaya.
  - `negotiate(TrialClassOffer $offer)`: Simpan data negosiasi biaya & skema cicilan.
  - `convertDeal(TrialClassOffer $offer)`: Eksekusi deal & aktivasi siswa resmi.
  - `printOffer(TrialClassOffer $offer)`: Tampilan cetak A4 resmi surat penawaran.
- [ ] Buat `app/Http/Controllers/PublicTrialClassController.php`:
  - `index()`: Formulir pendaftaran mandiri kelas percobaan untuk orang tua.
  - `store()`: Simpan pendaftaran publik mandiri.
  - `success(string $registrationNumber)`: Tiket konfirmasi pendaftaran.
  - `showOffer(string $offerNumber)`: Laman publik surat penawaran biaya resmi.
- [ ] Daftarkan rute di `routes/web.php` (rute publik & rute internal staf).

### Task 4: TypeScript Definitions & Layout Navigation
- [ ] Tambahkan interface `TrialClassItem`, `TrialClassOfferItem`, `TrialPipelineData` di `resources/js/types/index.d.ts`.
- [ ] Tambahkan link menu "Trial Class & Pipeline" di `resources/js/Layouts/AuthenticatedLayout.tsx` di bawah modul Kesiswaan / Admisi.

### Task 5: Frontend Internal Dashboard & Modals
- [ ] Buat `resources/js/Pages/TrialClass/Index.tsx`:
  - Visual Papan Kanban 5 Kolom (`Pendaftaran Baru`, `Trial Terjadwal`, `Observasi Selesai`, `Penawaran & Negosiasi`, `Deal & Terdaftar`).
  - Opsi toggle Tampilan Tabel Lengkap dengan filter status, guru, dan pencarian.
  - Modal Tambah Calon Siswa Manual.
  - Modal Penjadwalan & Penugasan Guru Pendamping (dengan daftar guru aktif).
  - Modal Catatan Observasi Hasil Trial.
  - Modal Generator Surat Penawaran Biaya.
  - Modal Negosiasi & Kalkulator Cicilan Bertahap (Lunas, 3x, 6x, 12x, atau Custom).
  - Modal Konfirmasi Deal & Penempatan Rombel Kelas.
- [ ] Buat `resources/js/Pages/TrialClass/PrintOffer.tsx`:
  - Desain dokumen cetak A4 Surat Penawaran Biaya resmi dengan kop dinas, rincian biaya, masa berlaku, rekening pembayaran, stempel QR, dan tanda tangan kepala sekolah/keuangan.

### Task 6: Frontend Public Registration & Success Pages
- [ ] Buat `resources/js/Pages/Public/TrialClassRegister.tsx`:
  - Formulir pendaftaran publik responsif dengan pemilihan jenjang, preferensi gaya belajar, dan kontak orang tua.
- [ ] Buat `resources/js/Pages/Public/TrialClassSuccess.tsx`:
  - Halaman tiket bukti registrasi trial class dengan nomor registrasi unik dan panduan konfirmasi via WhatsApp.
- [ ] Buat `resources/js/Pages/Public/TrialOfferDocument.tsx`:
  - Laman digital Surat Penawaran Biaya resmi untuk orang tua calon siswa yang dapat diakses via tautan publik.

### Task 7: Verifikasi & Testing
- [ ] Jalankan `php artisan route:list --name=trial` untuk memastikan seluruh rute terdaftar dengan benar.
- [ ] Jalankan `cmd /c npx tsc --noEmit` untuk memastikan 0 kesalahan tipe TypeScript.
- [ ] Uji coba simulasi end-to-end via tinker: registrasi lead &rarr; penjadwalan & guru &rarr; evaluasi &rarr; surat penawaran &rarr; negosiasi cicilan 3x &rarr; deal konversi ke siswa aktif & auto-invoice.
- [ ] Perbarui `MODULE_ROADMAP.md`.
