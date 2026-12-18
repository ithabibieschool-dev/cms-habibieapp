# Spesifikasi Desain: Generator & Cetak Kartu Pelajar Digital (Digital Student Card)

**Tanggal:** 24 Oktober 2026  
**Status:** Disetujui (Approved)  
**Tujuan:** Membangun modul generator dan cetak kartu pelajar digital otomatis siap cetak berstandar kartu PVC/ID Card dengan kode QR verifikasi publik dan fitur cetak satuan maupun massal (*batch print A4*) per rombel kelas.

---

## 1. Arsitektur & Prinsip Desain

1. **Ukuran & Standar Fisik:**
   - Rasio standar ID Card CR80 (85.6mm × 54mm) dengan sudut melengkung (*rounded corners*).
   - Responsif di layar, dan memiliki styling khusus media cetak (`@media print`) dengan dimensi milimeter presisi tinggi agar tidak pecah atau bergeser saat dicetak ke printer kartu PVC atau kertas A4 tebal/glossy.

2. **Dua Sisi Kartu (Depan & Belakang):**
   - **Sisi Depan (Identitas):**
     - Header: Logo resmi sekolah, nama sekolah, NPSN, dan garis aksen elegan.
     - Foto profil siswa (dengan fallback avatar berdasar gender jika foto kosong).
     - Identitas utama: Nama Siswa (bold), NISN & NIS (font mono), Kelas/Rombel, Tempat & Tanggal Lahir, Jalur Belajar (Reguler/Homeschooling), Golongan Darah.
     - Kode QR unik: Terhubung ke URL verifikasi publik keabsahan kartu (`/verify-student/{nisn}`).
     - Barcode visual Code128 / Code39 untuk pemindaian scanner optik.
   - **Sisi Belakang (Ketentuan & Legalitas):**
     - Tata tertib dan ketentuan pemegang kartu pelajar.
     - Masa berlaku kartu (sesuai tahun ajaran / jenjang aktif).
     - Tanda tangan digital Kepala Sekolah, nama lengkap, NIP/NIY, dan stempel dinas sekolah.
     - Alamat resmi sekolah, website, dan nomor kontak.

3. **Metode Pencetakan:**
   - **Cetak Tunggal (Single Card):** Cetak kartu siswa terpilih (tampak depan dan belakang).
   - **Cetak Massal (Batch Print A4):** Memilih Rombongan Belajar (Kelas), sistem otomatis merender seluruh siswa aktif di kelas tersebut ke dalam tata letak A4 bergaris potong (*crop marks* / *cut guides*), 8–10 kartu per lembar A4.

4. **Laman Publik Verifikasi Keabsahan (`GET /verify-student/{nisn}`):**
   - Terbuka untuk umum tanpa login.
   - Menampilkan status siswa (Aktif / Lulus / Mutasi), foto, nama, rombel kelas, tahun ajaran aktif, dan nama sekolah.
   - Tanda centang hijau "Dokumen Identitas Pelajar Sah & Terverifikasi di Basis Data Sekolah".

---

## 2. Struktur Data & Endpoint Backend

### A. Routing
- `GET /student-cards` (`student-cards.index`) $\to$ Halaman utama manajemen dan pratinjau cetak kartu pelajar (filter kelas, pencarian, pilihan mode cetak).
- `GET /student-cards/{student}/print` (`student-cards.print-single`) $\to$ Tampilan kartu tunggal siap cetak.
- `GET /student-cards/batch-print` (`student-cards.print-batch`) $\to$ Tampilan lembar A4 massal untuk satu rombel kelas.
- `GET /verify-student/{nisn}` (`students.verify-card`) $\to$ Laman publik validasi keabsahan kartu pelajar saat QR dipindai.

### B. Controller & Layanan
- Controller: `app/Http/Controllers/StudentCardController.php`
- Service: `app/Services/StudentCardService.php`
- Model yang dikonsumsi: `Student`, `SchoolClass`, `AcademicYear`, `SystemSettings`, `User`.

---

## 3. Komponen Antarmuka Pengguna (Frontend)

1. `resources/js/Pages/Students/Cards/Index.tsx`:
   - Filter rombel kelas dan pencarian siswa.
   - Tab switcher: Pratinjau Desain Kartu & Pengaturan Template.
   - Tombol "Cetak Kartu Kelas Ini (A4 Batch)" dan "Pratinjau Kartu".
   - Galeri kartu siswa interaktif yang dapat dibalik (flip front/back animation).
2. `resources/js/Pages/Students/Cards/PrintBatch.tsx`:
   - Lembar tata letak cetak khusus A4 dengan CSS print rules.
   - Tombol melayang "Cetak Dokumen Sekarang" dan "Kembali".
3. `resources/js/Pages/Public/VerifyStudentCard.tsx`:
   - Laman publik elegan ramah mobile menampilkan badge validasi identitas siswa resmi.

---

## 4. Rencana Kerja (Task Breakdown)

1. **Task 1: Controller, Service & Rute Backend:**
   - Buat `StudentCardService.php` untuk memformat data kartu, data sekolah, dan verifikasi QR.
   - Buat `StudentCardController.php` dengan method `index`, `printSingle`, `printBatch`, dan `verifyCard`.
   - Daftarkan rute di `routes/web.php`.
2. **Task 2: Komponen Kartu Digital Reusable & Print Stylesheet:**
   - Buat komponen `resources/js/Components/StudentCardItem.tsx` (desain sisi depan dan sisi belakang PVC CR80 dengan styling print presisi).
3. **Task 3: Laman Utama Kartu Pelajar (`Index.tsx`) & Cetak Massal A4 (`PrintBatch.tsx`):**
   - Halaman filter, pratinjau interaktif, modal flip card, dan lembar batch print A4.
4. **Task 4: Laman Publik Verifikasi Identitas (`VerifyStudentCard.tsx`):**
   - Laman responsif saat QR dipindai kamera HP.
5. **Task 5: Integrasi Navigasi & Verifikasi Final:**
   - Hubungkan menu navigasi di sidebar dan tombol cepat di Buku Induk Siswa.
   - Typecheck TypeScript (`cmd /c npx tsc --noEmit`).
