# Design Spec: Modul Trial Class & Pipeline Negosiasi Biaya Pendidikan

## 1. Latar Belakang & Tujuan
Sebelum calon siswa resmi mendaftar di Habibie School / Sekolah Karakter Bangsa, orang tua dan calon siswa diberikan kesempatan untuk mengikuti masa **Trial Class (Kelas Percobaan)**. Selama proses ini, profil dan minat anak diobservasi oleh guru pendamping yang ditugaskan khusus. Setelah kelas percobaan selesai, pihak sekolah menerbitkan **Surat Penawaran Biaya Pendidikan** resmi, membuka masa negosiasi biaya (penyesuaian SPP, uang pangkal, diskon, dan skema cicilan bertahap), serta mengonversi calon siswa menjadi **Siswa Aktif** di Buku Induk dengan tagihan yang terbit otomatis saat kesepakatan (*deal*) tercapai.

---

## 2. Arsitektur Data & Model Database

### A. Tabel `trial_classes`
Menyimpan pendaftaran calon siswa, preferensi KBM, jadwal kelas percobaan, dan penugasan guru pendamping.
- `id` (bigint, unsigned, primary key)
- `academic_year_id` (foreign key ke `academic_years`, nullable)
- `registration_number` (string unique, contoh: `TRL/202610/001`)
- `student_name` (string)
- `gender` (enum: `L`, `P`)
- `birth_date` (date)
- `target_grade_level_id` (foreign key ke `grade_levels`, nullable)
- `learning_type` (enum: `reguler`, `homeschooling`)
- `parent_name` (string)
- `parent_phone` (string)
- `parent_email` (string, nullable)
- `child_interests_notes` (text, catatan minat, kepribadian, gaya belajar, atau kebutuhan khusus/terapi)
- `assigned_teacher_id` (foreign key ke `employees`, nullable)
- `scheduled_date` (date, nullable)
- `scheduled_time_start` (time, nullable)
- `scheduled_time_end` (time, nullable)
- `session_type` (enum: `tatap_muka`, `online`, default: `tatap_muka`)
- `room_id` (foreign key ke `rooms`, nullable)
- `location_notes` (string, nullable - ruang kelas fisik atau link Zoom/Meet)
- `status` (enum: `pendaftaran`, `terjadwal`, `selesai`, `tidak_hadir`, `dibatalkan`, default: `pendaftaran`)
- `teacher_feedback_notes` (text, nullable - evaluasi & observasi guru)
- `created_by` (foreign key ke `users`, nullable - null jika form publik)
- `timestamps`

### B. Tabel `trial_class_offers`
Menyimpan Surat Penawaran Biaya Pendidikan, riwayat negosiasi pendanaan, dan skema cicilan/pembayaran.
- `id` (bigint, unsigned, primary key)
- `trial_class_id` (foreign key ke `trial_classes`, onDelete cascade)
- `offer_number` (string unique, contoh: `SPB/202610/0042`)
- `issue_date` (date)
- `valid_until` (date)
- `standard_entrance_fee` (decimal 12,2)
- `standard_monthly_spp` (decimal 12,2)
- `standard_uniform_book_fee` (decimal 12,2, default: 0)
- `negotiated_entrance_fee` (decimal 12,2)
- `negotiated_monthly_spp` (decimal 12,2)
- `discount_amount` (decimal 12,2, default: 0)
- `discount_notes` (string, nullable)
- `payment_scheme` (enum: `lunas_tunai`, `cicilan_3x`, `cicilan_6x`, `cicilan_12x`, `custom`, default: `lunas_tunai`)
- `installment_count` (int, default: 1)
- `installment_details` (json, nullable - array rincian termin: tanggal jatuh tempo & nominal per termin)
- `negotiation_status` (enum: `draft`, `dikirim`, `dalam_negosiasi`, `deal_disetujui`, `batal`, default: `draft`)
- `negotiation_notes` (text, nullable)
- `deal_date` (date, nullable)
- `converted_student_id` (foreign key ke `students`, nullable)
- `created_by` (foreign key ke `users`, nullable)
- `timestamps`

---

## 3. Logika Bisnis & Integrasi Layanan (Service Layer)

### A. `TrialClassService`
1. `createLead(array $data, ?int $userId = null): TrialClass`:
   - Menghasilkan nomor registrasi otomatis `TRL/{YEAR}{MONTH}/{RAND4}`.
   - Menyimpan preferensi belajar anak.
2. `assignTeacherAndSchedule(TrialClass $trialClass, array $scheduleData): TrialClass`:
   - Menetapkan guru pendamping (`assigned_teacher_id`), tanggal, jam KBM, dan ruangan/link.
   - Mengubah status menjadi `terjadwal`.
3. `recordTeacherFeedback(TrialClass $trialClass, array $feedbackData): TrialClass`:
   - Menyimpan catatan hasil observasi anak dan rekomendasi kurikulum.
   - Mengubah status menjadi `selesai`.

### B. `TrialOfferService`
1. `generateOffer(TrialClass $trialClass, array $feeData, ?int $userId = null): TrialClassOffer`:
   - Menghasilkan nomor surat penawaran `SPB/{YEAR}{MONTH}/{RAND4}`.
   - Menetapkan tanggal terbit dan batas masa berlaku (default: 14 hari).
   - Mengisi rincian biaya penawaran standar dan inisialisasi biaya negosiasi.
   - Status: `dikirim`.
2. `updateNegotiation(TrialClassOffer $offer, array $negotiationData): TrialClassOffer`:
   - Menghitung diskon, penyesuaian uang pangkal, penyesuaian SPP.
   - Mengalkulasi jadwal termin cicilan (`installment_details`) jika skema pembayaran dicicil (misal 3x, 6x, 12x).
   - Memperbarui status ke `dalam_negosiasi` atau `deal_disetujui`.
3. `convertDealToStudent(TrialClassOffer $offer, array $placementData, ?int $userId = null): Student`:
   - **Pembuatan Akun Siswa Aktif**:
     - Membaca data anak dari `trialClass`.
     - Generate NIS/NISN, menempatkan di `SchoolClass` penempatan yang dipilih.
     - Menyimpan kontak orang tua.
     - Status: `aktif`.
   - **Penerbitan Invoice Otomatis (`BillingPaymentService`)**:
     - Mengambil format nomor invoice & due date dari `SettingService`.
     - Menerbitkan invoice Uang Pangkal sesuai skema:
       - Jika `lunas_tunai`: 1 invoice Uang Pangkal dengan nominal penuh.
       - Jika cicilan (misal 3x): Menerbitkan $N$ invoice Uang Pangkal dengan judul `Uang Pangkal (Cicilan ke-X dari N)` dengan jatuh tempo bertahap tiap 30 hari.
     - Menerbitkan 1 invoice SPP bulan pertama sebesar `negotiated_monthly_spp`.
   - Mengaitkan `converted_student_id` pada `trial_class_offers` dan menandai pendaftaran sukses.

---

## 4. Rute & Akses Pengguna

### A. Rute Publik
- `GET /trial-class`: Formulir pendaftaran publik kelas percobaan mandiri.
- `POST /trial-class`: Simpan pendaftaran trial publik.
- `GET /trial-class/success/{registration_number}`: Tiket konfirmasi registrasi trial untuk orang tua.
- `GET /trial-offer/{offer_number}`: Tampilan web resmi Surat Penawaran Biaya Pendidikan.

### B. Rute Staf Internal (`permission:admissions.manage|admissions.view`)
- `GET /trial-classes`: Dasbor Pipeline Funnel & Manajemen Trial Class.
- `POST /trial-classes`: Input manual pendaftaran trial oleh staf internal.
- `PATCH /trial-classes/{trialClass}/schedule`: Penjadwalan & penugasan guru pendamping.
- `PATCH /trial-classes/{trialClass}/feedback`: Simpan catatan observasi guru pasca-trial.
- `POST /trial-classes/{trialClass}/offer`: Pembuatan surat penawaran biaya pendidikan.
- `PUT /trial-classes/offers/{offer}/negotiate`: Pembaruan data negosiasi finansial & skema cicilan.
- `POST /trial-classes/offers/{offer}/convert-deal`: Eksekusi 1-klik Deal & Registrasi Siswa Aktif.
- `GET /trial-classes/offers/{offer}/print`: Format cetak dokumen A4 resmi Surat Penawaran Biaya.

---

## 5. Rencana Tampilan Antarmuka (UI Components)
1. **Dasbor Pipeline Funnel (`TrialClass/Index.tsx`)**:
   - Papan Kanban 5 Kolom: `Pendaftaran Baru`, `Trial Terjadwal`, `Observasi Selesai`, `Penawaran & Negosiasi`, `Deal & Terdaftar Siswa`.
   - Kartu calon siswa memuat nama, jenjang, foto/avatar inisial, nomor kontak WhatsApp, dan tanggal jadwal.
   - Pilihan beralih ke Mode Tabel Lengkap dengan filter status, rombel, dan pencarian.
2. **Modal Penjadwalan & Guru**:
   - Selector guru pendamping dengan badge spesialisasi guru.
   - Date & time picker, opsi sesi tatap muka / link online.
3. **Modal Observasi Hasil Trial**:
   - Input catatan guru pendamping tentang kesiapan belajar anak.
4. **Modal Generator Surat Penawaran Biaya & Live Cetak A4**:
   - Form isian komponen biaya (Uang Pangkal, SPP, Seragam/Buku).
   - Dokumen format A4 lengkap dengan kop dinas, rincian biaya, masa berlaku, dan rekening transfer.
5. **Modal Negosiasi & Kalkulator Cicilan Bertahap**:
   - Kalkulator cicilan otomatis: Nominal uang pangkal dibagi $N$ termin, dengan simulasi tanggal jatuh tempo berkala.
   - Form potongan harga / diskon / beasiswa.
6. **Formulir Pendaftaran Publik (`Public/TrialClassRegister.tsx`)**:
   - Tampilan pendaftaran modern & responsif bagi orang tua, terintegrasi dengan brand sekolah dan live validation.
