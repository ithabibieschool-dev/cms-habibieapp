# Implementation Plan: Pengaturan Keuangan & Laporan Proyeksi Pendapatan

## Tahapan Pekerjaan

### Task 1: Backend Settings & Service Extensions
1. Perbarui `app/Services/SettingService.php`:
   - Tambahkan key defaults untuk kategori `finance`:
     - `finance_due_date_day` (int, default: 10)
     - `finance_invoice_prefix` (string, default: 'INV/{YEAR}{MONTH}/')
     - `finance_receipt_prefix` (string, default: 'KWT/{YEAR}{MONTH}/')
     - `finance_treasurer_name` (string, default: 'Bendahara Sekolah')
     - `finance_treasurer_nip` (string, default: '-')
     - `finance_payment_instructions` (text, default panduan transfer rekening)
     - `finance_receipt_footer` (text, default 'Terima kasih atas pembayaran tepat waktu.')
     - `finance_bos_per_student_year` (float, default 1100000)
     - `finance_target_collection_rate` (float, default 95)
2. Perbarui `app/Services/BillingPaymentService.php`:
   - Gunakan format prefix dinamis pada `createInvoice()` dan `generateBulkInvoices()` (menggantikan hardcoded `INV-`).
   - Gunakan format prefix dinamis pada `recordPayment()` (menggantikan hardcoded `KWT-`).
   - Gunakan `finance_due_date_day` jika due date tidak dispesifikasikan secara manual.
3. Tambahkan metode kalkulasi `getRevenueProjection(?string $academicYearId = null)` di `app/Services/FinancialReportService.php`:
   - Menghitung siswa aktif, rata-rata tarif SPP, sisa bulan kalender akademik.
   - Menghitung piutang unpaid invoices berjalan.
   - Menghitung estimasi dana BOS per siswa pertahun.
   - Menghitung estimasi pendaftaran PPDB (kuota * tarif jalur).
   - Menghasilkan 3 skenario: Pesimis (80%), Realistis (berdasarkan setting atau 95%), Optimis (100%).
   - Menghasilkan breakdown proyeksi bulanan (12 bulan kalender akademik).
4. Buat `app/Http/Controllers/FinanceSettingController.php`:
   - Metode `index()`: Menampilkan halaman settings keuangan.
   - Metode `update(Request $request)`: Validasi dan simpan settings via `SettingService`.
5. Perbarui `app/Http/Controllers/FinancialReportController.php`:
   - Tambahkan pemanggilan `revenueProjection` dari `FinancialReportService` dan kirimkan ke view `Finance/Reports/Index`.
6. Daftarkan rute di `routes/web.php`:
   - `GET /finance/settings` -> `FinanceSettingController@index`
   - `PUT /finance/settings` -> `FinanceSettingController@update`

### Task 2: Antarmuka Pengaturan Keuangan (`Finance/Settings/Index.tsx`)
1. Buat halaman `resources/js/Pages/Finance/Settings/Index.tsx`:
   - Kartu 1: Penagihan & Penomoran Dokumen (Jatuh tempo bulanan, format invoice, format kuitansi).
   - Kartu 2: Identitas Penandatangan & Instruksi Pembayaran (Nama & NIP Bendahara, instruksi rekening bank, catatan footer).
   - Kartu 3: Parameter Proyeksi Keuangan (Alokasi Dana BOS/Siswa/Tahun, Target Kolektibilitas %).
2. Tambahkan tombol akses / navigasi Pengaturan Keuangan di `AuthenticatedLayout.tsx` dan/atau header halaman Keuangan & Tagihan.

### Task 3: Tab Proyeksi Pendapatan di Laporan Finansial (`Finance/Reports/Index.tsx`)
1. Perbarui `resources/js/Pages/Finance/Reports/Index.tsx`:
   - Tambahkan tab `revenue_projection` ("Proyeksi Pendapatan").
   - KPI Cards: Total Estimasi Realistis, Proyeksi SPP & Piutang, Estimasi BOS, Estimasi PPDB.
   - Komparasi 3 Skenario (Pesimis vs Realistis vs Optimis) dengan progress bar dan kalkulasi nominal.
   - Tabel Rincian Proyeksi Bulanan (SPP, BOS Tahap, PPDB, Total Bulanan).
   - Tombol cetak / export laporan proyeksi.

### Task 4: Types & Verifikasi
1. Perbarui `resources/js/types/index.d.ts` dengan interface data proyeksi keuangan.
2. Jalankan TypeScript compile check (`cmd /c npx tsc --noEmit`).
3. Verifikasi rute dan layanan backend.
