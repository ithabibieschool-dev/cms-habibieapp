# Design Spec: Pengaturan Keuangan & Laporan Proyeksi Pendapatan

## 1. Latar Belakang & Tujuan
Modul Keuangan memerlukan fleksibilitas dalam pengelolaan penagihan (konfigurasi jatuh tempo, penomoran invoice/kuitansi kustom, tanda tangan bendahara) serta kapabilitas analitik masa depan berupa **Laporan Proyeksi Pendapatan (Revenue Forecasting)** untuk membantu yayasan dan kepala sekolah memprediksi arus kas masuk dari SPP, Dana BOS, dan penerimaan PPDB.

---

## 2. Fitur 1: Pengaturan Keuangan (`/finance/settings`)
### A. Komponen Konfigurasi
1. **Penagihan & Jatuh Tempo:**
   - `finance_due_date_day`: Tanggal jatuh tempo bulanan default (1 - 28, default 10).
   - `finance_invoice_prefix`: Format kode invoice (misal: `INV/{YEAR}{MONTH}/` atau `INV-`).
   - `finance_receipt_prefix`: Format kode kuitansi (misal: `KWT/{YEAR}{MONTH}/` atau `KWT-`).
2. **Identitas Bendahara & Pejabat Penandatangan:**
   - `finance_treasurer_name`: Nama lengkap bendahara sekolah.
   - `finance_treasurer_nip`: NIP / NUPTK / NIK bendahara sekolah.
3. **Instruksi Pembayaran & Catatan Kuitansi:**
   - `finance_payment_instructions`: Panduan pembayaran (nama bank, nomor rekening, atas nama, catatan verifikasi).
   - `finance_receipt_footer`: Pesan di footer kuitansi cetak.
4. **Parameter Proyeksi:**
   - `finance_bos_per_student_year`: Besaran alokasi dana BOS per siswa per tahun (Rp).
   - `finance_target_collection_rate`: Target kolektibilitas SPP standar (%, default 95%).

### B. Integrasi Backend
- Diintegrasikan dengan tabel `settings` dan `SettingService`.
- `BillingPaymentService` menggunakan format prefix dan due date dinamis dari `SettingService`.
- Controller: `FinanceSettingController` (`index`, `update`).

---

## 3. Fitur 2: Laporan Proyeksi Pendapatan (`/financial-reports` - Tab Proyeksi)
### A. Komponen Proyeksi
1. **Proyeksi SPP & Biaya SPP Berjalan:**
   - Menghitung siswa aktif $\times$ tarif SPP $\times$ sisa bulan pada tahun ajaran aktif.
   - Menambahkan piutang tagihan yang belum terbayar (unpaid invoices).
2. **Proyeksi Dana Bantuan Operasional Sekolah (BOS):**
   - Menghitung: Jumlah siswa aktif $\times$ Alokasi dana BOS per siswa per tahun (`finance_bos_per_student_year`).
   - Distribusi per tahap/triwulan (Tahap 1: 50%, Tahap 2: 50% atau Triwulan 25% $\times$ 4).
3. **Proyeksi Penerimaan PPDB / Uang Masuk:**
   - Estimasi pendaftar baru berdasarkan jalur admisi aktif $\times$ biaya pendaftaran/uang pangkal.
4. **Model 3 Skenario Kolektibilitas:**
   - **Pesimis (80%):** Estimasi jika terjadi kendala pembayaran ekonomi.
   - **Realistis (Target / 95%):** Ekspektasi wajar operasional sekolah.
   - **Optimis (100%):** Pemasukan maksimal jika seluruh siswa membayar tepat waktu & kuota penuh.

### B. Visualisasi UI
- Kartu Ringkasan KPI:
  - Total Estimasi Pendapatan Realistis.
  - Proyeksi SPP & Piutang Siswa.
  - Estimasi Dana BOS Nasional.
  - Estimasi Penerimaan Siswa Baru (PPDB).
- Tabel Simulasi 3 Skenario (Pesimis, Realistis, Optimis) dengan breakdown kategori sumber dana.
- Tabel Rincian Estimasi Arus Kas Masuk per Bulan/Periode.
- Filter Tahun Ajaran.
