# SPESIFIKASI LENGKAP & ARSITEKTUR FITUR SISTEM MANAJEMEN SEKOLAH TERPADU

**Platform:** Sistem Manajemen Sekolah Multi-Sistem & Multi-Kampus (Satu Sekolah Satu Instalasi / *Single-Instance per School*)  
**Tech Stack:** Laravel 12, Inertia.js v2 (React 18+ TypeScript), Tailwind CSS, MySQL 8.0+ / MariaDB (Database Queue)  
**Model Adaptif:** Mendukung Sekolah Formal (SD/SMP/SMA/SMK), Homeschooling / Komunitas Belajar Mandiri (Habibie School Architecture), PKBM (Paket A/B/C), dan Pesantren melalui Mesin Konfigurasi Dinamis

---

## 1. Fondasi Sistem, Distribusi Mandiri & Konfigurasi Global (System Core)

Mengatur parameter operasional, identitas sekolah, keamanan, dan adaptabilitas sistem pendidikan antar-institusi.

* **Arsitektur Satu Sekolah Satu Instalasi (*Single-Instance Dual-Hosting*):**
  * Setiap sekolah memiliki basis data dan *instance* aplikasi mandiri (mendukung pemasangan di VPS Cloud yang dikelola terpusat maupun dipasang mandiri di server/hosting milik sekolah).
  * Satu basis kode tunggal (*Single Codebase*) tanpa modifikasi kode per sekolah; seluruh perbedaan sistem kurikulum diatur melalui konfigurasi.
* **Manajemen Multi-Cabang / Kampus (`school_branches`):**
  * Pengelolaan multi-kampus/cabang institusi dalam satu sistem sekolah (misal: Kampus Pusat, Cabang Kota, Unit Inklusi).
  * Pemetaan jenjang kelas, sarana ruang, pegawai, dan pendaftar ke cabang masing-masing.
* **Preset Sistem Sekolah (*School System Presets*):**
  * Pilihan preset instan (*Reguler Formal, Homeschooling/Mandiri, PKBM Kesetaraan, Pesantren/Boarding*) yang langsung menyesuaikan istilah antarmuka, modul aktif, dan struktur penilaian.
* **Pengaturan Identitas (*White-Labeling*):**
  * Kustomisasi nama institusi, NPSN / Nomor Izin Operasional PKBM, logo, ikon peramban (*favicon*), alamat, telepon, dan email resmi.
  * Templat kop surat resmi dinamis dengan logo instansi untuk pencetakan dokumen, rapor, dan kuitansi pembayaran.
* **Sakelar Fitur Dinamis (*Feature Toggles*):**
  * Sakelar on/off modular: Modul LMS, Modul Homeschooling/IEP, Modul Ujian CBT, Modul Bimbingan Konseling, E-Library, Ekstrakurikuler, dan Audit Log tanpa perlu perombakan kode.
* **Kamus Istilah Dinamis (*Dynamic Terminology*):**
  * Penyesuaian label antarmuka sesuai kultur institusi:
    * Guru $\to$ Fasilitator / Mentor / Tutor / Ustadz
    * Siswa $\to$ Peserta Didik / Learner / Santri / Warga Belajar
    * Kelas $\to$ Kluster / Lingkar Belajar / Halaqah / Rombel
    * Mata Pelajaran $\to$ Modul / Bidang Minat / Kitab
* **Kebijakan Operasional:**
  * Penentuan jam masuk sekolah standar dan ambang batas toleransi keterlambatan (dalam menit).
  * Format penomoran dokumen otomatis (Nomor Induk Siswa, nomor surat dinas, nomor faktur tagihan).
* **Manajemen Pengguna & RBAC (8 Peran Bawaan):**
  * Kontrol akun, aktivasi/deaktivasi status pengguna, penugasan multi-peran, dan fitur *instant password reset*.
  * Matriks hak akses detail (28+ *granular permissions*) untuk 8 peran bawaan: `Superadmin`, `Admin`, `Wakil Kurikulum`, `Kepala Jurusan`, `Guru`, `Karyawan`, `Siswa`, dan `Orang Tua`.
* **Keamanan & Pemeliharaan:**
  * *Audit trail* pencatatan histori aktivitas krusial pengguna (aktor, modul, detail perubahan data, alamat IP, agen peramban, dan cap waktu).
  * Pencadangan basis data MySQL (`.sql`) instan dari panel antarmuka dengan opsi pengunduhan berkas aman.

---

## 2. Modul Admisi PPDB Online, Pipeline Trial Class & Arsitektur 5-Layer

Mengelola seluruh siklus hidup calon peserta didik dari pendaftaran, observasi trial class berjenjang, penawaran biaya, hingga konversi siswa aktif.

### A. Admisi & Pendaftaran Online (PPDB)
* **Formulir Pendaftaran Publik Mandiri:**
  * Alur pendaftaran multi-langkah dengan kolom dinamis (*custom fields*) mencakup riwayat terapi, preferensi belajar, minat khusus, dan kondisi disabilitas.
  * Unggah berkas persyaratan digital: Akta Kelahiran, Kartu Keluarga, Pas Foto, Rapor sekolah asal, dan Surat Keterangan Pendukung.
* **Pelacak Status Mandiri (`/ppdb/check`):**
  * Akses publik tanpa login menggunakan kombinasi nomor registrasi pendaftaran dan tanggal lahir pendaftar.
* **Dasbor Verifikasi Staf Admisi:**
  * Verifikasi status bertingkat (*Submitted, Under Review, Assessed, Accepted, Rejected*).
  * Fitur konversi satu klik: calon siswa diterima otomatis masuk ke Buku Induk Siswa Aktif dan rombongan belajar.

### B. Arsitektur 5-Layer Pembelajaran Berjenjang (Habibie School Architecture)
Sistem mengadopsi 5 lapisan hierarki holistik untuk menjembatani observasi calon siswa hingga capaian belajar mandiri:

```
[Layer 1] Struktur Kurikulum Berjenjang & Level Materi (SubjectTopic & TopicLevel: Dasar → Mahir)
    ↓
[Layer 2] Matriks Kompetensi Multi-Guru (TeacherCompetency: Mapel, Jenjang, Level Materi, Cabang)
    ↓
[Layer 3] Asesmen Diagnostik & Mesin Pencocokan Guru Berbobot (TeacherMatchingService)
    ↓
[Layer 4] Lembar Observasi Trial Class Digital Terpadu Habibie School (Show.tsx, OCR, Cetak PDF Coret Opsi)
    ↓
[Layer 5] Pelacakan Capaian Belajar Mandiri Berbasis Level (StudentLevelProgress & Mastery Tracking)
```

1. **Layer 1: Struktur Kurikulum Berjenjang & Level Topik (`SubjectTopic` & `TopicLevel`)**
   * Topik materi ajar terstruktur per mata pelajaran dan tingkatan kelas.
   * Empat level penguasaan terukur:
     * **Dasar (Rank 1):** Fondasi pengenalan konsep dan literasi awal.
     * **Mudah (Rank 2):** Pemahaman prinsip dasar dan latihan mandiri terbimbing.
     * **Menengah (Rank 3):** Penerapan konsep pada studi kasus variatif.
     * **Mahir (Rank 4):** Analisis mendalam, pemecahan masalah kompleks, dan kreasi proyek mandiri.
   * Dilengkapi deskripsi kompetensi minimum dan indikator ketercapaian per level.

2. **Layer 2: Profiling Kompetensi Multi-Guru (`TeacherCompetency`)**
   * Matriks pemetaan keahlian guru multi-dimensi:
     * `employee_subjects`: Penguasaan multi-bidang studi.
     * `employee_grade_levels`: Fleksibilitas rentang jenjang mengajar (TK, SD, SMP, SMA).
     * `employee_topic_levels`: Kapabilitas mengajarkan materi tingkat kesulitan spesifik (Dasar s/d Mahir).
     * `employee_branches`: Kampus/cabang tempat guru bertugas.
   * Profiling kesiapan mendampingi siswa berkebutuhan khusus (ABK), beban jam mengajar maksimal, dan catatan karakteristik pengajaran.

3. **Layer 3: Asesmen Diagnostik & Matching Engine (`TeacherMatchingService`)**
   * Form pemetaan diagnostik materi akademik awal calon siswa pada lembar trial class (default kosong dengan tombol tambah dinamis per mapel, topik, dan level materi).
   * Algoritma cerdas menghitung bobot kesesuaian guru pendamping (*Teacher Matching Score*):
     $$\text{Match Score} = w_{\text{branch}} + w_{\text{subject}} + w_{\text{grade}} + w_{\text{topic\_level}} - \text{penalty}_{\text{workload}}$$
   * Menghasilkan rekomendasi guru pendamping berperingkat (*ranked teachers*) lengkap dengan badge persentase kecocokan.

4. **Layer 4: Lembar Observasi Trial Class Digital Terpadu Habibie School**
   * Satu lembar observasi digital terpadu (`TrialClass/Show.tsx`) yang menggabungkan:
     * Evaluasi Guru Akademis dan Guru Playground (dropdown terintegrasi direktori pegawai).
     * Status kesiswaan (Sekolah / Tidak Sekolah, Shadow Teacher).
     * Catatan deskriptif: Minat & Bakat, Kemampuan Akademis Awal, Catatan Khusus Perilaku, Rekomendasi Program Belajar.
   * **Master Aspek Pengamatan Dinamis (`TrialObservationAspect`):**
     * Fleksibilitas tipe aspek: `option`, `dropdown`, `option_and_matrix`, `matrix_scale`, `heading`, `text`.
     * Judul aspek opsional (nullable): Jika judul dikosongkan, antarmuka langsung menyajikan deretan tombol opsi tanpa heading.
     * Modal manajemen aspek (`CustomAspectModal.tsx`) berdesain kontras tinggi dengan live preview dan reordering urutan tampilan.
     * Stepper tombol `−` dan `+` untuk pengisian skor matriks skala 1–5 secara cepat dan akurat.
   * **Pemindai Berkas Fisik Berbasis AI/OCR (`scanObservation`):**
     * Foto lembar observasi fisik dipindai menggunakan Google Cloud Vision / Vision AI dan otomatis diekstrak menjadi data formulir digital.
   * **Generator Ekspor & Cetak Dokumen A4 Fisik (`TrialClass/PrintObservation.tsx`):**
     * Format cetak A4 yang 100% identik dengan lembar observasi fisik resmi Habibie School.
     * **Aturan Pencoretan Otomatis (*Strikethrough*):** Untuk aspek pengamatan tipe `option`, opsi yang TIDAK dipilih dicoret garis horizontal melintang (misal: "Mandiri / ~~Perlu Bantuan~~ / ~~Menolak~~").
     * Pencoretan otomatis status calon siswa ("Sekolah / ~~Tidak Sekolah~~" dan "Shadow Teacher / ~~Tanpa Shadow Teacher~~").
     * Blok legalitas tanda tangan untuk Guru Akademis dan Guru Playground.

5. **Layer 5: Pelacakan Capaian Belajar Mandiri Berbasis Level (`StudentLevelProgress`)**
   * Layanan `StudentMasteryProgressService` otomatis menyinkronkan hasil baseline asesmen trial class ke Buku Induk Siswa saat status dikonversi menjadi siswa aktif.
   * Pelacakan penguasaan materi bertingkat (*in_progress, completed, mastered*), tanggal pencapaian, dan guru penilai.

### C. Pipeline Penawaran Biaya Pendidikan (`TrialClassOffer`)
* Generator Surat Penawaran Biaya resmi dengan rincian biaya masuk/pangkal, SPP, seragam, dan modul.
* Simulator negosiasi pembiayaan dan cicilan fleksibel (Tunai 1x, Cicilan 3x, 6x, 12x, Custom).
* Konversi 1-Klik Deal: Calon siswa otomatis aktif dan seluruh termin tagihan terbit terjadwal di Modul Billing Keuangan.
* Laman publik penawaran (`/trial-offer/{offerNumber}`) terintegrasi tombol konsultasi WhatsApp.

---

## 3. Modul Kesiswaan & Jejak Akademik (SIS)

Mengelola seluruh siklus hidup kesiswaan dari pendaftaran hingga kelulusan.

* **Buku Induk Siswa Digital:**
  * Data pokok: NISN, NIS, NIK (16 digit), tempat & tanggal lahir, jenis kelamin, agama, golongan darah, alamat domisili.
  * Data keluarga: Identitas orang tua/wali, pekerjaan, penghasilan, kontak darurat.
  * Data khusus: Profil minat/bakat, riwayat medis, alergi, dan kebutuhan khusus.
  * Klasifikasi model belajar: Reguler vs Homeschooling/Mandiri.
* **Kartu Pelajar Digital & Barcode/QR:**
  * Pembuatan otomatis kartu pelajar siap cetak standar PVC CR80 dengan foto profil, barcode, dan kode QR unik.
  * Pratinjau interaktif 3D flip card (sisi depan identitas dan sisi belakang tata tertib).
  * Lembar cetak massal A4 per rombel lengkap dengan garis potong (*crop marks*).
  * Laman publik verifikasi identitas (`/verify-student/{identifier}`).
* **Manajemen Siklus Hidup Siswa:**
  * Pelacakan status berjenjang: *Calon Siswa, Siswa Aktif, Cuti, Mutasi Keluar, Lulus (Alumni), Drop Out*.
  * Riwayat mutasi internal (kenaikan jenjang, perpindahan kelas/kluster).
* **Modul Daftar Ulang & Kenaikan Kelas (Student Re-Registration & Academic Rollover):**
  * Dasbor transisi tahun ajaran berbasis Pipeline Berjenjang 3-Tahap (Verifikasi Kelayakan / Clearance, Penempatan Rombel Kelas, dan Arsip Dispensasi).
  * **Financial Clearance Gatekeeper:** Pengecekan otomatis tunggakan tagihan SPP dan biaya tahun sebelumnya (`StudentInvoice`). Siswa tanpa tunggakan otomatis berstatus *Cleared (Siap Masuk Kelas)*.
  * **Alur Dispensasi Khusus Bersurat & Approval:** Siswa dengan tunggakan dapat diajukan dispensasi khusus dengan kewajiban upload surat komitmen orang tua, tanggal target pelunasan, dan approval resmi Kepala Sekolah / Bendahara (`approved_at`).
  * **Penempatan Rombel Massal (*Batch Class Assignment*):** Penempatan siswa yang lolos clearance ke rombel kelas tahun ajaran baru dengan validasi kapasitas kursi dan penunjukan Wali Kelas.
  * Pencatatan riwayat resmi pada `ClassEnrollment` dan pembaruan status siswa (*Naik Kelas, Tinggal Kelas, Lulus, Mutasi Keluar*).
* **Bimbingan Konseling (BK) & Kedisiplinan:**
  * Pencatatan insiden kedisiplinan dan sistem akumulasi poin pelanggaran.
  * Jurnal konseling pribadi, catatan perkembangan psikologis/sosio-emosional, dan tindak lanjut penanganan wali murid.

---

## 4. Modul Akademik, Sarana Prasarana & Penjadwalan

Mengatur kalender akademik, pencegahan bentrok fasilitas, dan matriks jadwal KBM.

* **Tahun Ajaran & Semester:**
  * Pengaturan Tahun Ajaran aktif dan Semester aktif (Ganjil/Genap).
  * Penguncian status semester untuk menjaga integritas data historis nilai.
* **Master Kurikulum & Mata Pelajaran:**
  * Pengelolaan kurikulum (Kurikulum Merdeka, K-13, atau Kurikulum Mandiri Berjenjang).
  * Master mata pelajaran: kode, nama, kelompok (Wajib, Peminatan, Mulok), dan beban JP mingguan.
* **Rombongan Belajar (Rombel / Kluster):**
  * Pembagian tingkatan kelas (Fase Fondasi, Fase A–F, atau Grade 1–12).
  * Penetapan kapasitas maksimal siswa dan penunjukan Wali Kelas.
* **Inventaris Ruang & Deteksi Bentrok (*Collision Prevention*):**
  * Master ruangan: Ruang Kelas, Laboratorium, Ruang Musik/Seni, Perpustakaan, Aula, dan Lapangan.
  * Detail fasilitas ruang (kapasitas kursi, proyektor, Wi-Fi, AC) dan status ketersediaan waktu nyata (*Live Room Occupancy*).
  * Sistem peringatan otomatis jika ada guru atau ruangan yang dialokasikan ganda pada jam yang sama.
* **Penjadwalan KBM Terintegrasi:**
  * Matriks jadwal mingguan berbasis hari, jam belajar, rombel, guru pengampu, dan ruangan.
  * Rekapitulasi beban jam mengajar mingguan per guru untuk validasi sertifikasi pendidik.

---

## 5. Modul Pembelajaran, Evaluasi Suara & Mesin Rapor

Pusat kegiatan harian belajar-mengajar guru, otomatisasi evaluasi, dan penerbitan rapor.

* **Presensi Siswa Terpadu:**
  * Pencatatan kehadiran harian atau per sesi mapel (Hadir, Terlambat, Izin, Sakit, Alpa).
  * Tombol aksi instan *Quick Mark All Present* untuk efisiensi di kelas.
  * Pemindaian kartu barcode/QR siswa via kamera atau scanner USB.
* **Jurnal Mengajar Harian:**
  * Pengisian ringkasan materi sesi, capaian modul, kendala umum, dan foto dokumentasi kelas.
* **Evaluasi Progres Siswa Berbasis Suara (*Speech-to-Text*):**
  * *Mode Suara Per Siswa:* Perekaman evaluasi lisan individual yang terkonversi menjadi teks narasi formal.
  * *Mode Narasi Kelas:* Perekaman ringkasan panjang dengan pemilahan otomatis catatan ke profil siswa yang disebut.
  * *Poin Evaluasi Terbobot (Rubrik Dinamis):* Pengelolaan rubrik terbobot oleh Admin dan kalkulasi otomatis nilai akhir terbobot (*weighted score*).
* **Hierarki Pelaporan Progres Otomatis:**
  * *Laporan Harian:* Ringkasan sesi dan catatan evaluasi suara tersinkron langsung ke linimasa portal orang tua.
  * *Laporan Mingguan & Bulanan:* Kompilasi otomatis data harian menjadi rekap modul tuntas dan tren pemahaman.
* **Buku Nilai & Mesin Rapor Fleksibel (*Grading Tree Engine*):**
  * Struktur pohon komponen penilaian bertingkat: Induk $\to$ Sub-komponen tanpa batas kedalaman.
  * Sinkronisasi otomatis nilai presensi ke dalam komponen penilaian:
    $$\text{Nilai Kehadiran} = \left(\frac{\text{Total Hadir}}{\text{Total Sesi}}\right) \times 100$$
  * Formula pendukung: Opsi pengabaian nilai terendah (*drop lowest grade*) dan generator narasi capaian otomatis.
  * Ekspor rapor digital PDF format resmi A4 dinas pendidikan serta format naratif berstempel dan berkode QR.
  * Penguncian arsip (*snapshot*) rapor lama agar tidak berubah saat kurikulum masa depan diperbarui.

---

## 6. Modul E-Learning & Pembelajaran Fleksibel (LMS & Homeschooling)

Mendukung pembelajaran campuran (*blended learning*) dan pembelajaran mandiri.

* **Repositori Bahan Ajar Digital:**
  * Manajemen berkas ajar: Dokumen PDF, slide presentasi, panduan proyek, lembar kerja siswa, dan tautan video pembelajaran.
  * Filter hak akses unduhan per tingkatan kelas atau rombel spesifik.
* **Penugasan Siswa Digital:**
  * Pembuatan tugas lengkap dengan instruksi, lampiran, bobot skor (0–100), dan batas tenggat (*due date*).
  * Pengumpulan tugas digital oleh siswa via unggahan berkas atau tautan hasil karya.
  * Panel koreksi guru: Pemeriksaan submisi, penilaian skor, dan pemberian catatan umpan balik.
* **Ujian Daring CBT (*Computer-Based Test*):**
  * Bank soal terpusat: Pilihan ganda, esai, pilihan jamak, dan menjodohkan per mata pelajaran.
  * Pelaksanaan ujian dengan hitung mundur (*countdown timer*), pengacakan soal & opsi jawaban, deteksi pindah tab, dan kunci layar penuh.
  * Koreksi otomatis untuk soal objektif yang langsung tersimpan ke Buku Nilai.
* **Program Pendidikan Individual (IEP - Individualized Education Program):**
  * Penyusunan kurikulum personal berdasarkan minat, bakat, dan kecepatan belajar spesifik anak.
  * Target capaian (*learning goals*), indikator keberhasilan, dan pelacakan status.
* **Jalur Belajar Mandiri (*Self-Paced Learning Path*):**
  * Struktur kursus: Jalur Belajar $\to$ Topik/Modul $\to$ Konten & Kuis Mandiri.
  * Mekanisme *Unlockable Progression* (materi lanjutan terkunci sebelum prasyarat tuntas).
* **Portofolio Karya Siswa & Mentoring 1-on-1:**
  * Galeri dokumentasi karya mandiri di luar kelas yang dikurasi oleh guru pembimbing.
  * Penjadwalan konsultasi personal antara fasilitator, siswa, dan orang tua beserta pencatatan notula bimbingan.

---

## 7. Modul Ekstrakurikuler, Klub & Perpustakaan (E-Library)

Wadah pengembangan potensi non-akademik dan sumber literasi belajar.

* **Katalog & Registrasi Klub/Ekskul:**
  * Pendaftaran kegiatan ekstrakurikuler (Robotik, Musik, Olahraga, Kriya, Desain).
  * Alokasi pelatih/instruktur dan manajemen kuota peserta.
* **Presensi & Jurnal Pembimbing Ekskul:**
  * Pencatatan presensi mingguan dan penilaian capaian yang otomatis terintegrasi ke lembar ekstrakurikuler rapor akhir.
* **Sirkulasi Perpustakaan & Sumber Belajar:**
  * Katalog buku fisik: ISBN, judul, penulis, penerbit, dan stok eksemplar.
  * Peminjaman dan pengembalian mandiri berbasis pemindaian kartu identitas dengan penghitungan denda keterlambatan.
  * Repositori E-Book: Koleksi berkas literatur digital (PDF) yang dapat dibaca langsung oleh siswa dari akun portal mereka.

---

## 8. Modul SDM, Kepegawaian & Penggajian (*HRIS & Payroll*)

Pengelolaan data pendidik, evaluasi performa kerja objektif, dan kompensasi terotomatisasi.

* **Direktori Pegawai & Profil Pendidik:**
  * Biodata lengkap: NIP, NUPTK, NIK, nama lengkap, gelar akademik, jenis kelamin, kontak, tanggal bergabung, status kepegawaian (Tetap, Kontrak, Honorer), dan pemetaan akun login.
  * Integrasi Matriks Profiling Kompetensi Multi-Guru (Layer 2).
* **Presensi Pegawai:**
  * Pencatatan kehadiran mandiri guru dan staf (*check-in / check-out*), status hadir, terlambat, izin, sakit, dan cuti.
  * Fitur *Quick Mark All Present* dan rekapitulasi kehadiran bulanan otomatis.
* **Penggajian Terotomatisasi (*Payroll Engine*):**
  * Skema kompensasi: Gaji pokok bulanan, honor mengajar per jam/sesi berbasis data riil jurnal KBM, tunjangan jabatan, dan insentif kegiatan.
  * Perhitungan potongan kasbon, potongan keterlambatan/absen, dan bonus performa otomatis.
  * Pembuatan dan distribusi slip gaji digital PDF langsung ke akun portal masing-masing pegawai.

---

## 9. Modul Keuangan Terpadu & Pembukuan Operasional

Penyatuan penagihan biaya pendidikan siswa dengan pencatatan beban operasional institusi.

* **Konfigurasi Tarif & Parameter Penagihan (`/finance/settings`):**
  * Pengaturan tanggal jatuh tempo bulanan default (1-28) terhubung otomatis ke penerbitan tagihan massal.
  * Template prefix nomor invoice dan kuitansi pembayaran dinamis dengan token `{YEAR}` dan `{MONTH}` serta live preview.
  * Identitas pejabat bendahara sekolah (Nama & NIP) dan catatan footer legalitas dokumen cetak.
  * Informasi rekening bank resmi institusi dan panduan transfer pembayaran untuk siswa/orang tua.
  * Parameter proyeksi keuangan: Standar alokasi BOS/siswa/tahun dan target kolektibilitas default (%).
* **Penerbitan Tagihan Siswa (*Billing*):**
  * Pembuatan faktur tagihan satuan maupun *Bulk Generate* massal untuk satu rombel/tingkatan secara instan.
  * Penomoran faktur unik dengan batas jatuh tempo (*due date*).
  * Status faktur dinamis: `belum_bayar` (*unpaid*), `sebagian` (*partially paid*), `lunas` (*fully paid*), dan `terlambat` (*overdue*).
* **Pencatatan Pembayaran, Cicilan & Kuitansi Resmi:**
  * Opsi pembayaran bertahap / parsial (preset 100%, 50%, 30%, custom) dengan kalkulator sisa piutang prediktif.
  * Modal pelacakan riwayat cicilan bertahap per invoice dan tombol cetak kuitansi per transaksi.
  * Penerbitan kuitansi resmi institusi (kop dinas dinamis, stempel validasi QR, terbilang rupiah, mode cetak Dokumen A4 / Struk Thermal).
* **Laporan Proyeksi Pendapatan & Arus Kas (`/financial-reports`):**
  * Tab analitik proyeksi pendapatan tahun ajaran (`tab=revenue_projection`).
  * 4 KPI Cards: Total Estimasi Realistis, Potensi SPP 12 Bulan + Piutang, Estimasi Dana BOS (Tahap 1 & 2), Estimasi Admisi PPDB.
  * Analisis Sensitivitas 3 Skenario Kolektibilitas: Pesimis (80%), Realistis (Target %), dan Optimis (100%).
  * Tabel Distribusi Estimasi Arus Kas Masuk 12 Bulan (Juli - Juni) dengan pelacakan realisasi kas masuk aktual.
  * Format dokumen cetak A4 dengan blok tanda tangan Kepala Sekolah dan Bendahara Sekolah.
* **Buku Kas & Pengeluaran Operasional (*General Ledger*):**
  * Pencatatan kas masuk dan kas keluar harian dengan pengelompokan pos beban (`cash_transactions`).
  * Manajemen multi-rekening kas tunai dan perbankan yayasan (`cash_accounts`).
  * Sinkronisasi otomatis penerimaan tagihan SPP ke Buku Kas Umum.
  * Penyerapan otomatis beban penggajian dari Modul Payroll ke buku kas pengeluaran.
* **RAPBS & Tutup Buku / Rekonsiliasi Kas Riil (`/budget-reconciliation`):**
  * Penetapan pagu alokasi belanja RAPBS per kategori per tahun ajaran.
  * Pelacakan penyerapan anggaran real-time dari Buku Kas Keluar (BKK) dengan indikator status otomatis (*Safe*, *Warning*, *Critical*, *Over Budget*).
  * Tutup buku kas & cash opname periodik (mingguan/bulanan/cut-off custom).
  * Deteksi selisih otomatis (*Cocok*, *Surplus*, *Defisit*) dan kunci periode transaksi (*Period Lock*).
  * Pengesahan (*Approve*) berita acara rekonsiliasi oleh Kepala Sekolah / Yayasan dengan audit log.

---

## 10. Modul Tata Usaha, Persuratan & Saluran Komunikasi

Digitalisasi administrasi persuratan, perizinan, pengelolaan aset, dan integrasi pesan instan.

* **Generator Dokumen & Surat Dinamis (E-Surat):**
  * Pembuatan otomatis surat dinas berbasis templat variabel data kesiswaan:
    * Surat Keterangan Siswa Aktif (`sk_aktif`)
    * Surat Rekomendasi Pindah / Mutasi Keluar (`sk_mutasi`)
    * Surat Dispensasi Kegiatan (`sk_dispensasi`)
    * Surat Keterangan Berkelakuan Baik (`sk_kelakuan_baik`)
  * Penempatan tanda tangan digital kepala sekolah, stempel instansi, dan kode QR verifikasi keaslian dokumen cetak via laman validasi publik (`/verify-letter/{code}`).
* **Buku Agenda Surat Masuk & Lembar Disposisi:**
  * Pencatatan kearsipan surat masuk dari dinas/lembaga luar (nomor surat asal, instansi pengirim, perihal, urgensi, tanggal terima).
  * Pengunggahan berkas pindaian scan fisik (PDF/gambar) hingga 5MB.
  * Lembar disposisi pimpinan berjenjang (tujuan disposisi, petunjuk tindak lanjut, status penyelesaian).
* **Alur Perizinan Siswa & Cuti Staf:**
  * Pengajuan izin/sakit siswa oleh orang tua (unggah foto surat dokter) yang otomatis mengubah status di presensi harian kelas.
  * Pengajuan cuti staf/guru yang terhubung ke alur persetujuan kepala sekolah serta sinkron ke presensi pegawai dan payroll.
* **Manajemen Fasilitas & Inventaris Aset:**
  * Katalog perlengkapan belajar milik sekolah (alat peraga, perangkat laboratorium, laptop, modul fisik).
  * Pencatatan peminjaman dan pengembalian barang secara mandiri.
  * Pengingat otomatis jadwal pemeliharaan berkala sarana dan fasilitas sekolah.
* **Notifikasi WhatsApp Gateway & Saluran Komunikasi Siaran:**
  * Pengiriman otomatis pengingat tagihan SPP jatuh tempo (H-3, hari H, dan status menunggak).
  * Notifikasi instan status kehadiran anak (Hadir/Terlambat/Alpa) langsung ke WhatsApp orang tua.
  * Kanal siaran pengumuman massal satu arah untuk edaran libur atau agenda penting sekolah.

---

## 11. Modul Sistem Survei, Evaluasi & Aspirasi

Menjaga kualitas layanan institusi melalui umpan balik berkala dari pemangku kepentingan.

* **Survei Evaluasi Pengajar:**
  * Kuesioner berkala bagi siswa dan orang tua untuk mengevaluasi kejelasan metode ajar, empati, dan responsivitas fasilitator.
  * Kompilasi skor survei yang terhubung otomatis sebagai salah satu indikator Modul Penilaian Kinerja Guru.
* **Kotak Aspirasi & Saran:**
  * Saluran penyampaian masukan, keluhan fasilitas, atau saran perbaikan program sekolah dari pihak orang tua ke manajemen yayasan dengan opsi identitas anonim.

---

## 12. Modul CMS & Situs Web Profil Sekolah (Portal Publik)

Halaman muka promosi institusi yang terintegrasi langsung dengan pintu masuk SaaS.

* **Situs Web Profil Resmi:**
  * Halaman publik responsif: Visi-misi institusi, model kurikulum/program unggulan, profil tenaga pendidik, galeri dokumentasi kegiatan, dan informasi kontak.
* **Integrasi Formulir Admisi:**
  * Tombol aksi pendaftaran di situs web publik yang langsung mengarahkan calon orang tua ke formulir PPDB daring & pendaftaran Trial Class.

---

## 13. Pengalaman Pengguna: Dasbor Multi-Peran Adaptif

Antarmuka beradaptasi secara otomatis menampilkan metrik dan alat kerja relevan sesuai peran saat masuk:

| Peran Pengguna | Fokus Utama Antarmuka Dasbor |
| :--- | :--- |
| **Superadmin Yayasan / Admin Sekolah** | • Ringkasan statistik total siswa, data pendaftar PPDB, rasio ruang/guru.<br>• Widget finansial: Total penerimaan kas, piutang tagihan berjalan, faktur menunggak, proyeksi kas.<br>• Pemantauan presensi harian seluruh sekolah, log audit sistem, dan status backup database. |
| **Guru / Fasilitator** | • Matriks jadwal mengajar KBM hari ini dan ruangan yang digunakan.<br>• Tombol aksi instan presensi kelas dan evaluasi naratif suara (*speech-to-text*).<br>• Rekap tugas siswa yang belum dikoreksi, jadwal mentoring IEP mendatang, dan daftar kelas binaan. |
| **Karyawan / Staf Tata Usaha** | • Tombol presensi kehadiran mandiri harian (*check-in/check-out*).<br>• Rekapitulasi permohonan surat masuk dan pengajuan izin/cuti yang menunggu persetujuan.<br>• Monitoring peminjaman inventaris sarana yang jatuh tempo pengembalian. |
| **Siswa** | • Kartu pelajar digital dengan kode QR unik.<br>• Jadwal KBM hari ini lengkap dengan jam dan ruang kelas.<br>• Daftar tugas aktif dengan hitung mundur batas waktu (*due date*).<br>• Akses unduhan materi ajar, progres level belajar mandiri, dan riwayat nilai rapor. |
| **Orang Tua** | • Fitur beralih profil multi-anak (*multi-child linking*).<br>• Linimasa (*Learning Feed*) aktivitas dan catatan evaluasi suara anak secara langsung.<br>• Informasi rincian tagihan SPP, riwayat pembayaran/kuitansi, dan jadwal observasi/mentoring. |
