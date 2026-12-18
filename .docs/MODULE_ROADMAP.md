# Roadmap Pengembangan Aplikasi & Checklist Modul

Peta jalan pengembangan platform **SaaS Manajemen Sekolah Terpadu (Habibie School)** memadukan capaian fitur yang telah selesai dibangun pada basis kode saat ini dengan target pengembangan fitur lanjutan berdasarkan dokumen spesifikasi.

---

## Ringkasan Progres Sistem

```
[FASE 1: Fondasi Sistem, RBAC & CMS]           ████████████████████  100% [SELESAI]
[FASE 2: Master Akademik, Sarpras & SDM]       ████████████████████  100% [SELESAI]
  ├── Layer 1: Kurikulum Berjenjang & Level Topik
  └── Layer 2: Matriks Kompetensi Multi-Guru
[FASE 3: Kesiswaan & Penilaian Reguler]        ████████████████████  100% [SELESAI]
[FASE 4: E-Learning & Homeschooling]           ████████████████████  100% [SELESAI]
  └── Layer 5: Pelacakan Capaian Level Siswa (Mastery Tracking)
[FASE 5: Keuangan Billing & Portal Peran]      ████████████████████  100% [SELESAI]
[FASE 6: Admisi PPDB Online, Kartu QR & TU]    ████████████████████  100% [SELESAI]
  ├── Layer 3: Diagnostik & Mesin Pencocokan Guru
  └── Layer 4: Lembar Observasi Trial Class Terpadu & Cetak PDF Coret Opsi
[FASE 7: Evaluasi Suara, Payroll & Buku Kas]   ████████████████████  100% [SELESAI]
[FASE 8: Ekskul, E-Library, CBT, WA & Preset]  ████████████████████  100% [SELESAI]
```

---

## FASE 1: Fondasi Sistem, RBAC & CMS Dinamis [SELESAI]

Fokus pada arsitektur perangkat lunak, sistem hak akses, dan manajemen konfigurasi mandiri.

- [x] Instalasi & Arsitektur Monolith Modular Laravel 11/12 + Inertia.js + React 18 + Tailwind CSS
- [x] Konfigurasi Database MySQL, Indexing, & Migrasi Sesi/Cache
- [x] Multi-peran RBAC menggunakan Spatie Permission (8 Peran Bawaan & 28 Granular Permissions)
- [x] Perlindungan Peran Inti (*Superadmin Lock* dari penghapusan atau mutasi ilegal)
- [x] Manajemen Akun & Pengguna Sistem (User Management CRUD, Reset Password Instan, Role Assignment)
- [x] Manajemen Peran & Izin Dinamis (Granular RBAC Permission Matrix & deskripsi hak akses)
- [x] Dynamic Settings Engine (Tabel `settings` + `SettingService` berbasis cache)
- [x] UI Pengaturan Sistem (CMS Settings Page) untuk konfigurasi identitas sekolah (*White-label*) & jam operasional
- [x] *Feature Toggles* Dinamis (Sakelar on/off instan modul LMS, Homeschooling, Billing, BK, dan Audit)
- [x] Log Audit Aktivitas Sistem (*Audit Trail* pencatatan aktor, modul, aksi, IP, dan timestamp)
- [x] Cadangan Data Basis Data (*Database Backup* snapshot `.sql` instan & unduhan file langsung)
- [x] Dukungan Multi-Kampus / Cabang Sekolah (`school_branches`)

---

## FASE 2: Master Data Akademik, Sarana Prasarana & Manajemen SDM [SELESAI]

Fokus pada struktur kalender akademik, inventaris ruang belajar, ketenagakerjaan sekolah, serta arsitektur kurikulum & profiling kompetensi guru.

- [x] Skema tabel Tahun Ajaran (`academic_years`), Semester Aktif, dan Tingkat Kelas (`grade_levels`)
- [x] Penguncian status semester untuk menjamin integritas nilai historis
- [x] Manajemen Mata Pelajaran (`subjects`) dan Struktur Kurikulum (Wajib, Peminatan, Mulok)
- [x] **Layer 1: Struktur Kurikulum Berjenjang & Level Materi [SELESAI]:**
  - [x] Model Topik Materi (`SubjectTopic`) terstruktur per mata pelajaran dan jenjang kelas
  - [x] Model Level Penguasaan (`TopicLevel`) bertingkat: *Dasar (Rank 1), Mudah (Rank 2), Menengah (Rank 3), Mahir (Rank 4)*
  - [x] Manajemen CRUD topik dan level materi lengkap dengan deskripsi capaian dan indikator kelulusan
  - [x] Database seeder materi akademik standar percontohan
- [x] Direktori Pegawai & Guru / HRIS (Biodata, NIP, NIK, status tetap/kontrak/honorer, kontak, pemetaan akun)
- [x] **Layer 2: Matriks Kompetensi Multi-Guru (`TeacherCompetency`) [SELESAI]:**
  - [x] Pemetaan spesialisasi multi-mata pelajaran (`employee_subjects`)
  - [x] Pemetaan multi-jenjang tingkat kelas yang dikuasai (`employee_grade_levels`)
  - [x] Pemetaan spesialisasi level topik materi (`employee_topic_levels`)
  - [x] Alokasi multi-cabang kampus tempat mengajar (`employee_branches`)
  - [x] Profiling kapasitas beban ajar, kesiapan penanganan siswa berkebutuhan khusus, dan catatan preferensi
  - [x] Halaman profil detail guru dan modal kustomisasi kompetensi guru terpadu
- [x] Manajemen Rombongan Belajar (`classes`) untuk jalur Reguler dan Homeschooling
- [x] Penunjukan Wali Kelas (*Homeroom Teacher*) dan pengaturan kapasitas kursi kelas
- [x] Modul Ruang & Fasilitas Sarpras (Ruang Kelas, Lab IPA/Komputer, Aula, Lapangan, Perpustakaan)
- [x] Informasi kapasitas kursi, fasilitas ruangan (AC, Proyektor, Wi-Fi), dan status operasional ruang
- [x] **Live Room Occupancy & Collision Prevention:** Deteksi pemakaian ruangan real-time dan pencegahan bentrok ganda jadwal KBM guru & ruang
- [x] Presensi Harian Guru & Staf (Status Hadir, Terlambat, Izin, Sakit, Alpa, jam *check-in*, catatan alasan)
- [x] Fitur *Quick Mark All Present* pada presensi pegawai
- [x] Penjadwalan KBM Mingguan & Penghitungan Beban Jam Mengajar Guru per minggu

---

## FASE 3: Kesiswaan & Penilaian Akademik Reguler (SIS) [SELESAI]

Fokus pada digitalisasi rekam jejak siswa, kehadiran harian, serta pengolahan nilai rapor.

- [x] Registrasi & Buku Induk Siswa Digital (NISN, NIS, NIK, alamat, riwayat medis, kontak darurat, orang tua)
- [x] Penelusuran status kesiswaan multi-siklus (`calon_siswa`, `aktif`, `lulus`, `mutasi`, `dropout`)
- [x] Klasifikasi model belajar siswa (`reguler` vs `homeschooling`)
- [x] Presensi Harian Siswa & Presensi Per Sesi Mata Pelajaran
- [x] Fitur *Quick Mark All Present* pada presensi kesiswaan dan pencatatan notula KBM
- [x] Otorisasi ketat presensi (Guru hanya berhak mengisi kelas yang tercantum pada jadwal mengajarnya)
- [x] Buku Nilai Digital / Gradebook (Formatif, Sumatif, STS, SAS) dengan pembobotan dinamis
- [x] Lembar input nilai massal (*batch score entry*) dengan kalkulasi rata-rata otomatis & indikator KKM
- [x] Mesin Pembuat Rapor Digital format standar A4 siap cetak & ekspor PDF
- [x] Modul Bimbingan Konseling (BK) & Catatan Kedisiplinan Siswa (Poin pelanggaran, jurnal konseling)
- [x] **Modul Daftar Ulang & Kenaikan Kelas (Student Re-Registration & Academic Rollover):**
  - [x] Inisiasi transisi siswa antar tahun ajaran berbasis audit otomatis tunggakan keuangan (`cleared`, `pending`, `dispensation`)
  - [x] Alur pengajuan dispensasi bersyarat dengan dokumen komitmen wali murid dan persetujuan pimpinan (Kepsek / Bendahara)
  - [x] Penempatan rombel kelas baru satuan maupun massal (*batch assign*) dengan validasi kuota kursi dan pencatatan wali kelas
  - [x] Pembaruan status kesiswaan (*Naik Kelas, Tinggal Kelas, Lulus, Mutasi*) dan riwayat `ClassEnrollment`

---

## FASE 4: E-Learning & Pembelajaran Fleksibel (LMS & Homeschooling) [SELESAI]

Fokus pada pembelajaran campuran (*blended learning*), kurikulum personal anak mandiri, dan pelacakan capaian level.

- [x] Repositori Materi Ajar Digital (Upload berkas PDF, slide presentasi, link video YouTube/Drive)
- [x] Filter kelas bertingkat pada materi ajar (Target seluruh jenjang atau rombel spesifik)
- [x] Manajemen Tugas Siswa Digital (Instruksi tugas, berkas lampiran panduan, skor maks, tenggat waktu)
- [x] Pengumpulan tugas daring oleh siswa dengan unggahan dokumen dan catatan submisi
- [x] Panel koreksi guru untuk penilaian tugas, skor numerik, dan evaluasi umpan balik (*feedback*)
- [x] Modul Jalur Belajar Mandiri (*Self-Paced Learning Courses*)
- [x] Mekanisme **Unlockable Progression** (Materi bab lanjutan terkunci otomatis sebelum bab prasyarat tuntas)
- [x] Modul IEP (*Individualized Education Plan*) untuk siswa berkebutuhan khusus & homeschooling
- [x] Penetapan target kompetensi IEP (*Learning Goals*), indikator keberhasilan, dan status capaian
- [x] Jurnal Portofolio Karya Mandiri Siswa & Kurasi Nilai oleh Guru Pembimbing
- [x] Modul Reservasi & Notula Sesi Konsultasi / Mentoring 1-on-1 bersama Guru
- [x] **Layer 5: Pelacakan Capaian Belajar Mandiri Berbasis Level (Mastery Progress Tracking) [SELESAI]:**
  - [x] Model Progres Level Siswa (`StudentLevelProgress`) yang mencatat penguasaan per topik dan tingkatan level
  - [x] Layanan Sinkronisasi Baseline (`StudentMasteryProgressService`) dari hasil asesmen trial class ke buku induk siswa saat dikonversi menjadi siswa aktif
  - [x] Pelacakan status berjenjang (*in_progress, completed, mastered*), tanggal tuntas, dan guru verifikator
  - [x] Lembar evaluasi kemajuan level materi untuk portal orang tua dan guru pendamping

---

## FASE 5: Keuangan Siswa (Billing) & Portal Multi-Peran [SELESAI]

Fokus pada penerbitan faktur tagihan sekolah dan personalisasi dasbor kerja pengguna.

- [x] Konfigurasi Tarif Tagihan Pendidikan (SPP Bulanan, Uang Masuk, Modul/Buku, Ujian, Praktikum)
- [x] Sakelar aktif/nonaktif pos tarif tagihan
- [x] Penerbitan Tagihan Siswa (Invoice satuan & *Bulk Generate* massal per rombel secara instan)
- [x] Penomoran faktur tagihan unik dengan tanggal jatuh tempo (*due date*)
- [x] Status tagihan dinamis (`belum_bayar`, `sebagian`, `lunas`, `terlambat`)
- [x] Pencatatan Pembayaran Siswa (Setoran tunai, transfer, rekonsiliasi manual, kalkulasi sisa piutang)
- [x] Skema Pembayaran Cicilan & Kuitansi Resmi Siap Cetak:
  - [x] Opsi pembayaran bertahap / parsial (preset 100%, 50%, 30%, custom) dengan kalkulator sisa piutang prediktif
  - [x] Modal pelacakan riwayat cicilan bertahap per invoice dan tombol cetak kuitansi per transaksi
  - [x] Bukti kuitansi resmi institusi (kop dinas dinamis, stempel validasi QR, terbilang rupiah, mode cetak Dokumen A4 / Struk Kasir)
- [x] Rekapitulasi total penerimaan kas SPP dan total tunggakan siswa
- [x] **Pengaturan Keuangan & Format Penagihan (`/finance/settings`) [SELESAI]:**
  - [x] Konfigurasi tanggal jatuh tempo bulanan default (1-28) terhubung otomatis ke penerbitan tagihan massal
  - [x] Template prefix nomor invoice dan kuitansi pembayaran dinamis dengan token `{YEAR}` dan `{MONTH}` serta live preview
  - [x] Identitas pejabat bendahara sekolah (Nama & NIP) dan catatan footer legalitas dokumen cetak
  - [x] Informasi rekening bank resmi institusi dan panduan transfer pembayaran untuk siswa/orang tua
  - [x] Parameter proyeksi keuangan: Standar alokasi BOS/siswa/tahun dan target kolektibilitas default (%)
- [x] **Laporan Proyeksi Pendapatan & Forecasting Arus Kas (`/financial-reports`) [SELESAI]:**
  - [x] Tab analitik proyeksi pendapatan tahun ajaran (`tab=revenue_projection`)
  - [x] 4 KPI Cards: Total Estimasi Realistis, Potensi SPP 12 Bulan + Piutang, Estimasi Dana BOS (Tahap 1 & 2), Estimasi Admisi PPDB
  - [x] Analisis Sensitivitas 3 Skenario Kolektibilitas: Pesimis (80%), Realistis (Target %), dan Optimis (100%)
  - [x] Tabel Distribusi Estimasi Arus Kas Masuk 12 Bulan (Juli - Juni) dengan pelacakan realisasi kas masuk aktual
  - [x] Format dokumen cetak A4 dengan blok tanda tangan Kepala Sekolah dan Bendahara Sekolah
- [x] Dasbor Multi-Peran Adaptif:
  - [x] **Dasbor Superadmin/Admin:** Statistik siswa, guru, rombel, keuangan SPP, log aktivitas, backup
  - [x] **Dasbor Guru:** Jadwal mengajar mingguan terintegrasi ruangan, rombel binaan, tugas pending, mentoring
  - [x] **Dasbor Karyawan:** Presensi mandiri hari ini, rekap absensi bulanan, status rekan staf
  - [x] **Dasbor Siswa:** Kartu siswa, jadwal KBM hari ini, daftar tugas pending, materi baru, nilai, progres IEP
  - [x] **Dasbor Orang Tua:** Beralih profil multi-anak (*multi-child linking*), pantau absensi, nilai, SPP, bimbingan

---

## FASE 6: Admisi PPDB Online, Kartu Digital QR, Tata Usaha & Lembar Observasi Trial Class [SELESAI]

Fokus pada digitalisasi gerbang pendaftaran, trial class berjenjang, persuratan resmi, dan generator cetak dokumen fisik.

- [x] **Portal Admisi / PPDB Online Mandiri [SELESAI]:**
  - [x] Formulir pendaftaran publik mandiri dengan kolom dinamis (*custom fields* riwayat terapi/minat/kesehatan)
  - [x] Fitur unggah berkas pendaftar digital (Akta Kelahiran, Kartu Keluarga, Pas Foto, Rapor sekolah asal, Surat Rekomendasi)
  - [x] Pelacak status pendaftaran publik mandiri (`/ppdb/check`) dengan verifikasi nomor registrasi dan tanggal lahir
  - [x] Dasbor verifikasi berkas oleh staf admisi (*Submitted, Under Review, Assessed, Accepted, Rejected*)
  - [x] Fitur konversi instan satu klik: Calon siswa berstatus *Accepted* otomatis masuk ke Buku Induk Siswa Aktif dan terdaftar di rombel kelas
- [x] **Trial Class & Admissions Pipeline Terpadu [SELESAI]:**
  - [x] Formulir publik pendaftaran trial mandiri (`/trial-class`) dengan pemetaan minat/kebutuhan khusus anak
  - [x] Penjadwalan sesi trial class dan penugasan guru pendamping adaptif
  - [x] **Layer 3: Asesmen Diagnostik & Mesin Pencocokan Guru (`TeacherMatchingService`) [SELESAI]:**
    - [x] Form pemetaan diagnostik materi akademik berjenjang (default kosong dengan tombol tambah dinamis)
    - [x] Pencatatan diagnostik trial class (`TrialClassDiagnostic`) per mapel, topik, dan level kesulitan
    - [x] Algoritma pencocokan cerdas menghitung skor kesesuaian berdasarkan cabang, mapel, jenjang kelas, dan spesialisasi materi guru
    - [x] Daftar rekomendasi guru pendamping berperingkat (*ranked teachers*) dengan persentase kecocokan
  - [x] **Layer 4: Lembar Observasi Trial Class Digital Terpadu Habibie School [SELESAI]:**
    - [x] Antarmuka observasi satu pintu (`TrialClass/Show.tsx`) menyatukan catatan guru akademis & playground
    - [x] Dropdown pemilihan Guru Akademis & Guru Playground dari master data pegawai aktif
    - [x] Pemindai OCR/AI lembar observasi fisik (`scanObservation`) dengan ekstraksi otomatis ke formulir digital
    - [x] **Master Aspek Pengamatan Dinamis (`TrialObservationAspect`):**
      - [x] Dukungan tipe aspek: `option`, `dropdown`, `option_and_matrix`, `matrix_scale`, `heading`, `text`
      - [x] Judul aspek opsional (nullable); aspek tanpa judul langsung me-render opsi perilaku secara rapi
      - [x] Modal kustomisasi aspek (`CustomAspectModal.tsx`) dengan tab navigasi, styling kontras tinggi, live preview, tambah/edit/hapus, dan reordering
      - [x] Stepper tombol `−` dan `+` untuk pengisian poin matriks 1–5 secara ergonomis
    - [x] **Generator Dokumen Cetak A4 & Ekspor PDF (`TrialClass/PrintObservation.tsx`) [SELESAI]:**
      - [x] Format dokumen cetak A4 yang 100% identik dengan lembar observasi fisik resmi Habibie School
      - [x] Aturan pencoretan opsi otomatis (*strikethrough*): untuk aspek tipe `option`, opsi yang TIDAK dipilih dicoret melintang secara otomatis
      - [x] Otomatisasi coret status kesiswaan: "Sekolah / Tidak Sekolah" dan status "Shadow Teacher"
      - [x] Blok tanda tangan legalitas untuk Guru Akademis dan Guru Playground
  - [x] Generator Surat Penawaran Biaya Pendidikan resmi (`TrialClassOffer`) dengan kop dinas, rincian biaya (Pangkal, SPP, Seragam, Buku), masa berlaku, dan format cetak A4
  - [x] Modul negosiasi pembiayaan interaktif & simulasi kalkulator cicilan bertahap (Tunai 1x, Cicilan 3x, 6x, 12x, atau Custom)
  - [x] Konversi 1-Klik Deal: Calon siswa otomatis masuk ke Buku Induk Siswa Aktif dan seluruh invoice tagihan termin cicilan terbit otomatis terjadwal di Modul Billing Keuangan
  - [x] Laman digital surat penawaran ramah wali murid (`/trial-offer/{offerNumber}`) dengan tombol diskusi WhatsApp langsung
- [x] **Kartu Pelajar Digital [SELESAI]:**
  - [x] Desain kartu pelajar digital otomatis siap cetak rasio PVC CR80 dengan foto profil, barcode, dan kode QR unik siswa
  - [x] Pratinjau interaktif 3D flip card (sisi depan dan tata tertib belakang) serta cetak kartu tunggal
  - [x] Cetak massal lembar A4 per rombel kelas dengan panduan garis potong (*crop marks*)
  - [x] Laman publik verifikasi keaslian identitas siswa (`/verify-student/{identifier}`) saat kode QR kartu dipindai kamera smartphone
- [x] **Pemindai QR Presensi Cepat [SELESAI]:**
  - [x] Pemindaian kode QR kartu pelajar untuk presensi harian / sesi mapel otomatis via kamera atau barcode scanner USB
- [x] **Generator Persuratan Digital (E-Surat) & Buku Agenda Masuk [SELESAI]:**
  - [x] Generator dokumen dinamis: Surat Keterangan Siswa Aktif, Surat Rekomendasi/Mutasi, Surat Dispensasi, Surat Kelakuan Baik
  - [x] Penempatan tanda tangan digital kepala sekolah, stempel resmi, kop dinas dinamis (`systemSettings`), dan kode QR verifikasi dokumen cetak A4
  - [x] Laman publik validasi keaslian dokumen (`/verify-letter/{code}`) saat kode QR surat dipindai kamera smartphone tanpa login
  - [x] Buku agenda persuratan surat masuk dengan pencatatan nomor surat asal, pengirim, urgensi, berkas pindaian scan fisik, dan alur disposisi pimpinan
- [x] **Alur Perizinan Siswa & Cuti Staf [SELESAI]:**
  - [x] Pengajuan izin/sakit siswa oleh orang tua (unggah foto surat dokter) yang otomatis mengubah status di presensi harian kelas
  - [x] Pengajuan cuti staf/guru (cuti tahunan, sakit, dinas luar, melahirkan, alasan penting) terhubung ke persetujuan kepala sekolah, delegasi guru pengganti (inval), serta sinkron ke presensi pegawai
- [x] **Inventaris & Aset Fasilitas [SELESAI]:**
  - [x] Katalog perlengkapan belajar & inventaris sekolah (alat lab, proyektor, laptop, buku referensi)
  - [x] Pencatatan peminjaman dan pengembalian mandiri barang inventaris
  - [x] Notifikasi pengingat pemeliharaan berkala sarana dan fasilitas sekolah

---

## FASE 7: Evaluasi Berbasis Suara, Payroll & Akuntansi Sekolah [SELESAI]

Fokus pada otomatisasi kerja guru melalui pengenal suara dan akuntansi operasional institusi.

- [x] **Jurnal Mengajar Terstruktur & Dokumentasi Kelas [SELESAI]:**
  - [x] Form input jurnal KBM harian guru (ringkasan topik materi, capaian modul, kendala umum di kelas)
  - [x] Unggahan foto dokumentasi aktivitas pembelajaran harian
- [x] **Evaluasi Progres Siswa Berbasis Suara (Speech-to-Text) & Poin Evaluasi Terbobot [SELESAI]:**
  - [x] Integrasi perekaman audio mikrofon pada kartu siswa di kelas (Web Speech API / Whisper Engine)
  - [x] Konversi suara guru menjadi teks catatan evaluasi harian secara instan
  - [x] Pembersihan bahasa lisan menjadi narasi evaluasi formal yang rapi untuk laporan orang tua
  - [x] Mode narasi kelas: Perekaman ringkasan panjang yang otomatis memetakan catatan ke nama siswa yang disebut
  - [x] Tombol penanda capaian cepat (*Paham Mandiri, Perlu Bimbingan, Sangat Aktif*)
  - [x] **Poin Evaluasi Siswa Terbobot (Admin Rubric Management):** Pengelolaan poin kriteria oleh Admin (Kedisiplinan, Keaktifan, Pemahaman, Kolaborasi, dll.) lengkap dengan bobot (%) dan deskripsi panduan penilaian
  - [x] Pengisian nilai per kriteria oleh guru dengan kalkulasi otomatis nilai akhir terbobot (*weighted score*) dan rincian skor di Portal Orang Tua
- [x] **Hierarki Pelaporan Progres Otomatis [SELESAI]:**
  - [x] *Laporan Harian:* Ringkasan sesi dan catatan evaluasi suara terbit langsung di *feed* portal orang tua
  - [x] *Laporan Mingguan:* Kompilasi otomatis data harian menjadi rekap materi tuntas dan grafik pemahaman
  - [x] *Laporan Bulanan:* Rekapitulasi komprehensif perkembangan kompetensi dan portofolio anak
- [x] **Grading Tree Engine & Kunci Arsip (Snapshot) [SELESAI]:**
  - [x] Struktur pohon penilaian tak terbatas (Komponen Induk $\to$ Sub-komponen)
  - [x] Sinkronisasi otomatis persentase kehadiran ke dalam komponen penilaian
  - [x] Penguncian arsip (*snapshot*) rapor lama agar tidak berubah saat kurikulum masa depan dimodifikasi
- [x] **Penggajian Terotomatisasi (Payroll Engine) [SELESAI]:**
  - [x] Skema kompensasi: Gaji pokok bulanan, honor sesi per jam dari data riil jadwal/jurnal KBM, dan tunjangan
  - [x] Perhitungan otomatis potongan kasbon, keterlambatan/absen, dan bonus performa
  - [x] Penerbitan dan distribusi slip gaji digital PDF ke akun portal masing-masing guru & staf
- [x] **Pembukuan Kas & Akuntansi Operasional (General Ledger) [SELESAI]:**
  - [x] Pencatatan kas masuk dan kas keluar harian dengan pengelompokan pos beban operasional (`cash_transactions`)
  - [x] Manajemen multi-rekening kas tunai dan perbankan yayasan (`cash_accounts`)
  - [x] Sinkronisasi otomatis penerimaan tagihan SPP ke Buku Kas Umum
  - [x] Laporan Laba Rugi real-time (Pendapatan SPP/Lainnya vs Beban Operasional)
  - [x] Laporan Arus Kas (*Cash Flow*) dengan saldo awal dan saldo akhir berjalan
  - [x] Neraca Sederhana (Kas/Bank + Piutang SPP Siswa vs Ekuitas Bersih)
  - [x] Rencana Anggaran Biaya (RAB) vs Realisasi Pengeluaran Belanja Riil
  - [x] Penyerapan beban penggajian otomatis dari Modul Payroll ke buku besar kas pengeluaran
  - [x] **RAPBS & Tutup Buku / Rekonsiliasi Kas Riil (`/budget-reconciliation`) [SELESAI]:**
    - [x] Penetapan pagu alokasi belanja RAPBS per kategori per tahun ajaran
    - [x] Pelacakan penyerapan anggaran real-time dari Buku Kas Keluar (BKK) dengan indikator status otomatis (*Safe*, *Warning*, *Critical*, *Over Budget*)
    - [x] Tutup buku kas & cash opname periodik (mingguan/bulanan/cut-off custom)
    - [x] Sinkronisasi saldo riil fisik/rekening koran dengan saldo sistem
    - [x] Upload berkas bukti fisik (PDF/gambar rekening koran / slip saldo bank)
    - [x] Deteksi selisih otomatis (*Cocok*, *Surplus*, *Defisit*)
    - [x] Kunci periode transaksi (*Period Lock*): Menolak mutasi backdate jika tanggal $\le$ tanggal rekonsiliasi yang terkunci
    - [x] Pengesahan (*Approve*) berita acara rekonsiliasi oleh Kepala Sekolah / Yayasan dengan audit log transaksi

---

## FASE 8: Ekstrakurikuler, E-Library, CBT, Integrasi Gateway & Mesin Konfigurasi Sekolah [SELESAI]

Fokus pada pengayaan layanan siswa, otomatisasi ujian, notifikasi pesan instan, serta mesin konfigurasi adaptif multi-sistem sekolah (*Single-Instance per School*).

- [x] **Modul Ekstrakurikuler & Klub:**
  - [x] Katalog pendaftaran klub minat bakat (Robotik, Musik, Olahraga, Kriya, Tahfidz)
  - [x] Alokasi instruktur/pelatih, presensi latihan mingguan, dan integrasi nilai predikat ke lembar rapor
- [x] **Perpustakaan & Sumber Belajar (E-Library):**
  - [x] Katalog buku fisik (ISBN, pengarang, stok) dengan pelacakan peminjaman mandiri & denda
  - [x] Repositori E-Book: Koleksi berkas literatur digital (PDF) yang dapat dibaca langsung oleh siswa
- [x] **Ujian Daring CBT (Computer-Based Test):**
  - [x] Bank soal multi-format: Pilihan ganda, esai, pilihan jamak, dan menjodohkan per mapel
  - [x] Pelaksanaan ujian dengan hitung mundur (*countdown timer*), pengacakan soal & opsi jawaban
  - [x] Fitur anti-curang: Deteksi perpindahan tab browser dan penguncian layar penuh (*fullscreen*)
  - [x] Koreksi otomatis untuk soal objektif yang langsung tersimpan ke Buku Nilai
- [x] **Sistem Survei & Kotak Aspirasi:**
  - [x] Kuesioner evaluasi metode ajar guru oleh siswa dan orang tua (terhubung ke metrik kinerja guru)
  - [x] Kotak aspirasi dan masukan fasilitas sekolah untuk yayasan (opsi anonim)
- [x] **Integrasi WhatsApp Gateway & Saluran Siaran:**
  - [x] Notifikasi otomatis pengingat jatuh tempo SPP (H-3, hari H, dan status menunggak) via WhatsApp
  - [x] Notifikasi instan status absensi anak (Hadir/Terlambat/Alpa) langsung ke nomor orang tua
  - [x] Pengiriman siaran pengumuman (*broadcast*) satu arah untuk agenda penting sekolah
- [x] **CMS Profil & Situs Web Sekolah Publik:**
  - [x] Landing page publik resmi: Visi-misi, keunggulan kurikulum, profil pengajar, galeri kegiatan, kontak
  - [x] Tombol pendaftaran publik yang terhubung langsung ke formulir Admisi PPDB daring & Trial Class
- [x] **Mesin Konfigurasi & Preset Sistem Sekolah + Installer Mandiri:**
  - [x] Preset jenis sekolah (*Reguler Formal SD/SMP/SMA, Homeschooling, PKBM Paket A/B/C, Pesantren*) untuk penyesuaian sistem otomatis tanpa ubah kode
  - [x] Kamus istilah dinamis (*Dynamic Terminology*) untuk penyesuaian label UI (Guru/Fasilitator/Ustadz, Siswa/Learner/Santri, Kelas/Kluster/Halaqah)
  - [x] Perintah/Wizard pemasangan & pembaruan satu klik (`school:install` & `school:update`) untuk mendukung server mandiri tiap sekolah
