# Rincian Fitur & Spesifikasi Modul Lengkap Sistem Manajemen Sekolah

Dokumen ini memuat arsitektur, rincian modul, sub-modul, skema data, rute endpoints, dan fitur operasional platform **Sistem Manajemen Sekolah Terpadu (Habibie School Architecture)**, mengintegrasikan sistem yang **telah aktif diimplementasikan pada basis kode saat ini** dengan spesifikasi fitur pengembangan lanjutan.

---

## 1. Fondasi Sistem, Konfigurasi Sekolah & Multi-Cabang (System Core)

Mengatur parameter operasional, identitas sekolah, multi-cabang/kampus, keamanan data, dan adaptabilitas sistem antar-institusi.

* **Multi-Role RBAC (Role-Based Access Control) [STATUS: TERIMPLEMENTASI]**
  * Mendukung 8 peran bawaan: `Superadmin`, `Admin`, `Wakil Kurikulum`, `Kepala Jurusan`, `Guru`, `Karyawan`, `Siswa`, dan `Orang Tua`.
  * Matriks izin granular dengan 28+ jenis permission mencakup seluruh lini modul akademik, kesiswaan, kepegawaian, keuangan, dan sistem.
  * Perlindungan peran Superadmin dari pengubahan atau penghapusan (*Superadmin Lock*).
* **Struktur Multi-Cabang / Kampus (`school_branches`) [STATUS: TERIMPLEMENTASI]**
  * Pengelolaan multi-kampus/unit pendidikan dalam satu instalasi mandiri.
  * Pemetaan jenjang kelas, ruangan, pendidik, dan pendaftar berdasarkan cabang sekolah.
* **Manajemen Pengguna (User Management) [STATUS: TERIMPLEMENTASI]**
  * Pengelolaan akun login terpadu: CRUD akun, penetapan satu atau multi-peran, aktivasi/deaktivasi akun pengguna, dan fitur reset password instan.
* **Pengaturan CMS Dinamis (Dynamic System Settings Engine) [STATUS: TERIMPLEMENTASI]**
  * **White-Label Branding:** Kustomisasi nama institusi, NPSN/SK Izin Operasional PKBM, alamat domisili, email resmi, telepon kontak, kop surat resmi dinamis, serta logo sekolah.
  * **Feature Toggles:** Sakelar on/off modular secara instan untuk modul LMS, Homeschooling, Keuangan/Billing, Portal Orang Tua, Bimbingan Konseling, dan Audit Log tanpa mengubah kode sumber.
  * **Kebijakan Operasional:** Penentuan batas toleransi keterlambatan (menit) dan jam masuk sekolah default.
* **Audit Log & Jejak Aktivitas [STATUS: TERIMPLEMENTASI]**
  * Pencatatan otomatis setiap aksi penting dalam sistem (aktor pengguna, modul, aksi, payload data, IP address, user agent, dan timestamp).
  * Panel riwayat audit log dengan filter pencarian dan opsi pembersihan log usang (*clear old logs*).
* **Pencadangan Sistem (Database Backup & Restore) [STATUS: TERIMPLEMENTASI]**
  * Pembuatan snapshot basis data MySQL (`.sql`) secara instan langsung dari antarmuka web.
  * Pengunduhan berkas backup aman dan riwayat pencadangan data.
* **Arsitektur Satu Sekolah Satu Instalasi & Preset Sistem Sekolah [STATUS: TERIMPLEMENTASI]**
  * Model *Single-Instance per School* (mendukung server VPS yang dikelola penyedia maupun server/hosting mandiri milik sekolah) dengan isolasi database fisik penuh.
  * Preset jenis sekolah (*Reguler Formal SD/SMP/SMA, Homeschooling, PKBM Paket A/B/C, Pesantren*) beserta Installer & Updater mandiri (`school:install` & `school:update`).
* **Kamus Istilah Dinamis (Dynamic Terminology Engine) [STATUS: TERIMPLEMENTASI]**
  * Kustomisasi label antarmuka sesuai kultur institusi: Guru $\to$ Fasilitator / Mentor / Ustadz, Siswa $\to$ Learner / Santri, Kelas $\to$ Kluster / Halaqah, dsb.

---

## 2. Modul Admisi PPDB Online, Pipeline Trial Class & Arsitektur 5-Layer

Mengelola siklus pendaftaran calon siswa, observasi trial class berjenjang, penawaran biaya, hingga penerbitan kartu siswa.

### A. Admisi & Pendaftaran Online (PPDB) [STATUS: TERIMPLEMENTASI]
* **Formulir Mandiri Publik (`/ppdb`):** Multi-step wizard dengan *custom fields* riwayat terapi, alergi, dan kebutuhan khusus.
* **Pelacak Status Publik (`/ppdb/check`):** Verifikasi nomor registrasi dan tanggal lahir pendaftar.
* **Dasbor Verifikasi Staf Admisi (`/admissions`):** Pemantauan status pendaftar dan konversi instan ke Buku Induk Siswa Aktif.

### B. Arsitektur 5-Layer Pembelajaran Berjenjang (Habibie School Architecture) [STATUS: TERIMPLEMENTASI]
Arsitektur holistik 5 lapisan yang menghubungkan kurikulum materi berjenjang, profil guru, observasi calon siswa, hingga pelacakan capaian belajar mandiri:

#### 1. Layer 1: Kurikulum Berjenjang & Level Materi (`SubjectTopic` & `TopicLevel`)
* **Tabel `subject_topics`:** Menyimpan bab/topik materi terstruktur per mata pelajaran dan tingkat kelas (`subject_id`, `grade_level_id`, `name`, `code`, `description`, `order_index`).
* **Tabel `topic_levels`:** Menyimpan 4 tingkatan penguasaan per topik materi:
  * `teaching_scope`: `dasar` (Rank 1), `mudah` (Rank 2), `menengah` (Rank 3), `mahir` (Rank 4).
  * Indikator kelulusan (`passing_criteria`) dan tujuan instruksional per level.

#### 2. Layer 2: Matriks Kompetensi Multi-Guru (`TeacherCompetency`)
* Menyimpan profiling kemampuan guru secara granular:
  * `employee_subjects`: Spesialisasi multi-mata pelajaran yang diampu.
  * `employee_grade_levels`: Fleksibilitas rentang jenjang kelas (TK/SD/SMP/SMA).
  * `employee_topic_levels`: Kompetensi tingkat kesulitan materi (Dasar s/d Mahir).
  * `employee_branches`: Lokasi penugasan multi-cabang/kampus.
  * Profil kesiapan mendampingi anak berkebutuhan khusus (ABK) dan beban jam mengajar maksimal.

#### 3. Layer 3: Asesmen Diagnostik & Mesin Pencocokan Guru (`TeacherMatchingService`)
* **Tabel `trial_class_diagnostics`:** Menyimpan asesmen diagnostik awal calon siswa saat trial class (`trial_class_id`, `subject_topic_id`, `topic_level_id`, `mastery_score`, `notes`).
* **Form Pemetaan Diagnostik Dinamis:** Di lembar kerja trial class, form pemetaan diagnostik default kosong dengan tombol tambah dinamis per mata pelajaran, topik materi, dan level.
* **Teacher Matching Algorithm:** Menghitung skor kecocokan guru pendamping berdasarkan bobot cabang kampus (30%), mata pelajaran (30%), jenjang kelas (20%), level materi (20%), dikurangi penalti beban ajar berjalan. Menampilkan rekomendasi guru berperingkat (*ranked teachers*) dengan persentase kecocokan.

#### 4. Layer 4: Lembar Observasi Trial Class Digital Terpadu Habibie School
* **Halaman Kerja Satu Pintu (`TrialClass/Show.tsx`):**
  * Dropdown pemilihan **Guru Akademis** dan **Guru Playground** dari direktori pendidik aktif.
  * Status calon siswa: Sekolah / Tidak Sekolah, Shadow Teacher.
  * Observasi Minat & Bakat, Karakteristik Interaksi Sosial, Gaya Belajar, dan Diagnostik Akademis.
* **Master Aspek Pengamatan Dinamis (`TrialObservationAspect`):**
  * Tabel `trial_observation_aspects` (`name`, `title`, `type`, `options`, `default_score`, `category`, `order_index`, `is_active`).
  * Tipe aspek fleksibel: `option`, `dropdown`, `option_and_matrix`, `matrix_scale`, `heading`, `text`.
  * **Judul Aspek Opsional (Nullable):** Apabila judul dikosongkan, UI langsung me-render tombol opsi perilaku secara rapi tanpa judul/heading.
  * **Modal Kustomisasi Aspek (`CustomAspectModal.tsx`):** Antarmuka berdesain kontras tinggi, navigasi tab per kategori, live preview komponen, tambah/edit/hapus aspek, dan reordering nomor urut.
  * **Stepper Skor Matriks:** Input nilai skala 1–5 dilengkapi tombol `−` (minus) di sisi kiri dan `+` (plus) di sisi kanan untuk UX pengisian cepat.
* **Pemindai OCR Lembar Fisik (`scanObservation`):**
  * Integrasi Google Cloud Vision AI untuk memindai foto/scan lembar observasi fisik kertas dan memetakannya otomatis ke formulir digital.
* **Generator Dokumen Cetak A4 & Ekspor PDF (`TrialClass/PrintObservation.tsx`):**
  * Tata letak dokumen cetak A4 yang 100% identik dengan lembar observasi fisik resmi Habibie School.
  * **Aturan Pencoretan Otomatis (*Strikethrough*):** Untuk aspek bertipe `option`, opsi yang TIDAK dipilih dicoret garis horizontal melintang secara otomatis (misal: "Opsi Terpilih / ~~Opsi B~~ / ~~Opsi C~~").
  * Pencoretan otomatis status calon siswa ("Sekolah / ~~Tidak Sekolah~~" dan "Shadow Teacher / ~~Tanpa Shadow Teacher~~").
  * Lembar legalitas tanda tangan Guru Akademis dan Guru Playground.

#### 5. Layer 5: Pelacakan Capaian Belajar Mandiri Berbasis Level (`StudentLevelProgress`)
* **Tabel `student_level_progress`:** Merekam status penguasaan materi siswa aktif (`student_id`, `subject_topic_id`, `topic_level_id`, `status`, `assessed_by`, `completed_at`, `notes`).
* **Layanan `StudentMasteryProgressService`:** Menyinkronkan baseline diagnostik trial class ke Buku Induk Siswa secara otomatis saat status dikonversi menjadi siswa aktif.
* Menampilkan buku rekam capaian level (Mastery Dashboard) di portal guru dan orang tua.

### C. Pipeline Penawaran Biaya Pendidikan (`TrialClassOffer`) [STATUS: TERIMPLEMENTASI]
* Penerbitan Surat Penawaran Biaya resmi dengan rincian biaya uang pangkal, SPP, seragam, dan modul.
* Simulator negosiasi pembiayaan dan cicilan bertahap (Tunai 1x, Cicilan 3x, 6x, 12x, Custom).
* Konversi 1-Klik Deal: Calon siswa otomatis aktif dan seluruh tagihan termin cicilan terbit otomatis terjadwal di Modul Billing Keuangan.
* Laman publik penawaran (`/trial-offer/{offerNumber}`) terintegrasi tombol diskusi WhatsApp.

### D. Kartu Pelajar Digital & Barcode/QR [STATUS: TERIMPLEMENTASI]
* Generator otomatis kartu pelajar siap cetak berstandar kartu PVC CR80 (85.6mm × 54mm) dengan foto profil siswa, barcode, dan kode QR unik.
* Pratinjau interaktif 3D flip card (sisi depan identitas dan sisi belakang tata tertib).
* Lembar cetak massal A4 per rombel lengkap dengan garis potong (*crop marks*).
* Laman publik verifikasi identitas resmi (`/verify-student/{identifier}`).

---

## 3. Master Data Akademik, Sarana Prasarana & Penjadwalan

Fondasi struktur kurikulum, fasilitas fisik, alokasi pengajar, dan penjadwalan KBM.

* **Tahun Ajaran & Semester [STATUS: TERIMPLEMENTASI]**
  * Konfigurasi kalender akademik aktif, penandaan semester ganjil/genap, dan penguncian data historis untuk menjamin integritas nilai lama.
* **Tingkat & Rombongan Belajar (Classes / Clusters) [STATUS: TERIMPLEMENTASI]**
  * Manajemen kelas berjenjang untuk jalur Reguler dan Homeschooling.
  * Penetapan kapasitas maksimal kelas dan penunjukan Wali Kelas / Fasilitator Utama.
* **Master Mata Pelajaran & Kurikulum [STATUS: TERIMPLEMENTASI]**
  * Manajemen mata pelajaran: kode mapel, nama mapel, kelompok (Wajib, Peminatan, Mulok), dan beban JP mingguan.
  * Terhubung langsung ke modul topik berjenjang Layer 1 (`subject_topics`).
* **Modul Ruang & Fasilitas Sarpras (Room Management) [STATUS: TERIMPLEMENTASI]**
  * Detail fasilitas ruang (kapasitas kursi, proyektor, Wi-Fi, AC) dan status ketersediaan.
  * **Live Room Occupancy & Collision Prevention:** Deteksi pemakaian ruangan secara real-time dan validasi otomatis pencegahan jadwal ganda guru maupun ruang saat penjadwalan.
* **Penjadwalan KBM & Beban Mengajar Guru [STATUS: TERIMPLEMENTASI]**
  * Matriks jadwal pelajaran mingguan berdasarkan hari (Senin–Sabtu), rentang jam mulai - selesai, kelas, guru pengampu, mata pelajaran, dan ruangan.
  * Perhitungan beban jam mengajar mingguan per guru.
* **Modul Daftar Ulang & Kenaikan Kelas (Student Re-Registration & Academic Rollover) [STATUS: TERIMPLEMENTASI]**
  * Pipeline transisi tahun ajaran baru berbasis audit kelayakan 3-tahap (Financial Clearance, Class Assignment, dan Monitoring Dispensasi).
  * **Financial Clearance Gatekeeper:** Pengecekan otomatis tunggakan tagihan SPP dan biaya tahun sebelumnya (`StudentInvoice`). Siswa tanpa tunggakan otomatis berstatus *Cleared (Siap Masuk Kelas)*.
  * **Alur Dispensasi Khusus Bersurat & Approval:** Siswa dengan tunggakan dapat diajukan dispensasi khusus dengan kewajiban upload surat perjanjian/komitmen orang tua bermeterai, tanggal target pelunasan, dan approval resmi Kepala Sekolah / Bendahara.
  * **Penempatan Rombel Massal (*Batch Class Assignment*):** Penempatan siswa yang lolos clearance ke rombel kelas tahun ajaran baru dengan validasi kapasitas kursi dan penunjukan Wali Kelas.
  * Pembaruan status akademik (*Naik Kelas*, *Tinggal Kelas*, *Lulus*, *Mutasi Keluar*) dan pencatatan riwayat resmi pada `ClassEnrollment`.

---

## 4. Modul Pembelajaran, Evaluasi Berbasis Suara & Mesin Rapor

Pusat kegiatan harian belajar mengajar guru, evaluasi progres, dan penerbitan lembar hasil belajar.

* **Presensi Siswa Harian & Per Sesi KBM [STATUS: TERIMPLEMENTASI]**
  * Pencatatan presensi per sesi mapel maupun harian (Hadir, Terlambat, Izin, Sakit, Alpa).
  * Tombol aksi cepat *Quick Mark All Present* dan pemindaian QR kartu pelajar.
* **Buku Nilai Digital (Gradebook) & Rapor Standar A4 [STATUS: TERIMPLEMENTASI]**
  * Skema pembobotan nilai fleksibel: Formatif, Sumatif, STS, dan SAS.
  * Lembar input nilai massal (*batch score entry*) dengan kalkulasi nilai akhir otomatis dan indikator KKM/KKTP.
  * Kompilasi rapor berstandar dinas pendidikan format A4 siap cetak dan ekspor PDF.
* **Jurnal Mengajar Harian Terstruktur [STATUS: TERIMPLEMENTASI]**
  * Pengisian materi sesi, capaian bab, kendala belajar, dan unggahan foto kelas.
* **Evaluasi Progres Berbasis Suara (Speech-to-Text) & Rubrik Terbobot [STATUS: TERIMPLEMENTASI]**
  * *Mode Suara Per Siswa & Narasi Kelas:* Perekaman suara guru via mikrofon yang otomatis dikonversi menjadi narasi formal rapi untuk orang tua.
  * *Poin Evaluasi Terbobot:* Rubrik kriteria penilaian fleksibel yang dikelola Admin dengan persentase bobot (%) dan kalkulasi otomatis skor akhir terbobot (*weighted score*).
* **Hierarki Pelaporan Progres Otomatis [STATUS: TERIMPLEMENTASI]**
  * Laporan Harian (feed linimasa orang tua), Laporan Mingguan (rekap modul), dan Laporan Bulanan (grafik kehadiran & portofolio).
* **Grading Tree Engine & Kunci Arsip (Snapshot) [STATUS: TERIMPLEMENTASI]**
  * Struktur pohon penilaian tak terbatas dengan formula kehadiran otomatis:
    $$\text{Nilai Kehadiran} = \left(\frac{\text{Total Hadir}}{\text{Total Sesi}}\right) \times 100$$
  * Penguncian arsip (*snapshot*) agar histori nilai semester lampau tidak mengalami perubahan saat struktur kurikulum masa depan diperbarui.

---

## 5. Modul E-Learning & LMS Terintegrasi (Reguler)

Platform penunjang pembelajaran campuran (*blended learning*) dan kelas daring.

* **Repositori Materi Belajar Digital [STATUS: TERIMPLEMENTASI]**
  * Pengunggahan materi multi-format (PDF, presentasi slide, panduan, tautan video).
  * Pembatasan visibilitas per tingkatan kelas atau rombel tertentu.
* **Manajemen Penugasan Belajar (Assignments) [STATUS: TERIMPLEMENTASI]**
  * Pembuatan tugas lengkap dengan instruksi, lampiran berkas, bobot nilai, dan batas tenggat (*due date*).
  * Panel koreksi guru untuk memeriksa submisi dokumen, input skor, dan umpan balik (*feedback*).
* **Ujian Daring CBT (Computer-Based Test) [STATUS: TERIMPLEMENTASI]**
  * Bank soal multi-format: Pilihan ganda, esai, pilihan jamak, menjodohkan.
  * Fitur anti-curang: Countdown timer, pengacakan soal/opsi, deteksi pindah tab browser, dan full-screen lock.
  * Koreksi otomatis untuk soal objektif yang tersinkron langsung ke Buku Nilai.

---

## 6. Modul Pembelajaran Fleksibel & Homeschooling

Dukungan penuh untuk model pendidikan mandiri, minat bakat khusus, dan anak berkebutuhan khusus.

* **Program Pendidikan Individual (IEP - Individualized Education Plan) [STATUS: TERIMPLEMENTASI]**
  * Penetapan target capaian kompetensi khusus (*learning goals*), indikator keberhasilan, dan pelacakan status (*belum mulai, dalam proses, tercapai*).
* **Jalur Belajar Mandiri (Self-Paced Courses) [STATUS: TERIMPLEMENTASI]**
  * Struktur kurikulum berbasis Kursus $\to$ Bab/Topik $\to$ Materi & Kuis Mandiri.
  * Mekanisme **Unlockable Progression**: topik lanjutan terkunci sebelum prasyarat tuntas.
* **Jurnal Portofolio Karya Mandiri [STATUS: TERIMPLEMENTASI]**
  * Wadah dokumentasi karya mandiri di luar sekolah (proyek sains, seni, coding, riset).
  * Kurasi dan validasi karya oleh guru pembimbing untuk dikonversi menjadi kredit nilai akademik.
* **Sesi Bimbingan & Mentoring 1-on-1 [STATUS: TERIMPLEMENTASI]**
  * Penjadwalan konsultasi akademik antara mentor, siswa, dan orang tua beserta pencatatan notula bimbingan.

---

## 7. Modul Ekstrakurikuler, Klub & Perpustakaan (E-Library)

Wadah pengembangan potensi non-akademik dan sumber literasi belajar.

* **Katalog & Registrasi Klub/Ekskul [STATUS: TERIMPLEMENTASI]**
  * Pendaftaran kegiatan ekstrakurikuler (Robotik, Musik, Olahraga, Kriya, Tahfidz).
  * Alokasi pelatih/instruktur dan presensi mingguan yang otomatis terintegrasi ke rapor.
* **Sirkulasi Perpustakaan & Sumber Belajar [STATUS: TERIMPLEMENTASI]**
  * Katalog buku fisik: Nomor ISBN, judul, pengarang, penerbit, dan jumlah stok eksemplar.
  * Peminjaman dan pengembalian mandiri berbasis pemindaian kartu identitas dengan penghitungan denda keterlambatan.
  * Repositori E-Book: Koleksi berkas literatur digital (PDF) yang dapat dibaca langsung oleh siswa dari akun portal mereka.

---

## 8. Modul SDM, Kepegawaian & Penggajian (HRIS & Payroll)

Pengelolaan data pendidik, evaluasi performa kerja objektif, dan kompensasi terotomatisasi.

* **Buku Induk Pegawai & Guru [STATUS: TERIMPLEMENTASI]**
  * Biodata lengkap pendidik dan staf: NIP, NUPTK, NIK, jenis kelamin, kontak, tanggal bergabung, status kepegawaian (Tetap, Kontrak, Honorer), dan pemetaan akun login.
  * Terintegrasi dengan Matriks Profiling Kompetensi Multi-Guru Layer 2.
* **Presensi Kehadiran Pegawai [STATUS: TERIMPLEMENTASI]**
  * Pencatatan kehadiran harian guru dan staf dengan status: Hadir, Terlambat, Izin, Sakit, atau Alpa.
  * Pencatatan jam *check-in*, catatan alasan izin/sakit, dan rekapitulasi bulanan.
* **Penggajian Terotomatisasi (Payroll Engine) [STATUS: TERIMPLEMENTASI]**
  * Skema kompensasi fleksibel: Gaji pokok bulanan, honor mengajar per jam/sesi berbasis data riil jurnal KBM, tunjangan jabatan, dan insentif kegiatan.
  * Perhitungan potongan kasbon, potongan keterlambatan/absen, dan bonus performa otomatis.
  * Pembuatan dan distribusi berkas slip gaji digital berformat PDF langsung ke akun portal masing-masing pegawai.

---

## 9. Modul Keuangan Terpadu, Penagihan & Pembukuan Operasional

Integrasi penagihan biaya pendidikan siswa dengan pencatatan beban operasional sekolah.

* **Pengaturan Keuangan & Format Penagihan (`/finance/settings`) [STATUS: TERIMPLEMENTASI]:**
  * Konfigurasi tanggal jatuh tempo bulanan default (1-28) terhubung otomatis ke penerbitan tagihan massal.
  * Template prefix nomor invoice dan kuitansi pembayaran dinamis dengan token `{YEAR}` dan `{MONTH}` serta live preview.
  * Identitas pejabat bendahara sekolah (Nama & NIP) dan catatan footer legalitas dokumen cetak.
  * Informasi rekening bank resmi institusi dan panduan transfer pembayaran untuk siswa/orang tua.
  * Parameter proyeksi keuangan: Standar alokasi BOS/siswa/tahun dan target kolektibilitas default (%).
* **Penerbitan Invoice & Billing Siswa [STATUS: TERIMPLEMENTASI]**
  * Pembuatan tagihan per siswa maupun *Bulk Generate* massal untuk satu rombel/tingkatan secara instan.
  * Penomoran faktur unik dengan batas jatuh tempo (*due date*).
  * Status faktur dinamis: `belum_bayar` (*unpaid*), `sebagian` (*partially paid*), `lunas` (*fully paid*), dan `terlambat` (*overdue*).
* **Skema Pembayaran Cicilan & Kuitansi Elektronik [STATUS: TERIMPLEMENTASI]**
  * Opsi termin pembayaran bertahap / cicilan parsial (preset 100%, 50%, 30%, nominal kustom) dengan kalkulator sisa tunggakan real-time.
  * Modal pelacakan riwayat cicilan per invoice yang merinci seluruh transaksi kuitansi.
  * Penerbitan bukti kuitansi pembayaran resmi elektronik siap cetak / PDF dengan kop dinas sekolah dinamis, QR code verifikasi digital, huruf terbilang bahasa Indonesia, status cap sah, tanda tangan kasir, serta sakelar format Dokumen A4 dan Struk Thermal Mini.
* **Laporan Proyeksi Pendapatan & Forecasting Arus Kas (`/financial-reports`) [STATUS: TERIMPLEMENTASI]:**
  * Tab analitik proyeksi pendapatan tahun ajaran (`tab=revenue_projection`).
  * 4 KPI Cards: Total Estimasi Realistis, Potensi SPP 12 Bulan + Piutang, Estimasi Dana BOS (Tahap 1 & 2), Estimasi Admisi PPDB.
  * Analisis Sensitivitas 3 Skenario Kolektibilitas: Pesimis (80%), Realistis (Target %), dan Optimis (100%).
  * Tabel Distribusi Estimasi Arus Kas Masuk 12 Bulan (Juli - Juni) dengan pelacakan realisasi kas masuk aktual.
  * Format dokumen cetak A4 dengan blok tanda tangan Kepala Sekolah dan Bendahara Sekolah.
* **Buku Kas & Pengeluaran Operasional (General Ledger) [STATUS: TERIMPLEMENTASI]**
  * Pencatatan kas masuk dan kas keluar harian dengan pengelompokan pos beban operasional (`cash_transactions`).
  * Manajemen multi-rekening kas tunai dan perbankan yayasan (`cash_accounts`).
  * Sinkronisasi otomatis penerimaan setoran SPP siswa ke dalam Buku Kas Umum dan saldo rekening.
  * Penyerapan otomatis beban penggajian dari Modul Payroll ke buku kas pengeluaran.
* **RAPBS & Tutup Buku / Rekonsiliasi Kas Riil (`/budget-reconciliation`) [STATUS: TERIMPLEMENTASI]:**
  * Penetapan pagu alokasi belanja RAPBS per kategori per tahun ajaran.
  * Pelacakan penyerapan anggaran real-time dari Buku Kas Keluar (BKK) dengan indikator status otomatis (*Safe*, *Warning*, *Critical*, *Over Budget*).
  * Tutup buku kas & cash opname periodik (mingguan/bulanan/cut-off custom).
  * Deteksi selisih otomatis (*Cocok*, *Surplus*, *Defisit*) dan kunci periode transaksi (*Period Lock*).
  * Pengesahan (*Approve*) berita acara rekonsiliasi oleh Kepala Sekolah / Yayasan dengan audit log.

---

## 10. Modul Tata Usaha, Persuratan & Saluran Komunikasi

Digitalisasi administrasi persuratan, perizinan terintegrasi, dan notifikasi pesan instan.

* **Generator E-Surat Dinamis & Verifikasi QR [STATUS: TERIMPLEMENTASI]**
  * Pembuatan otomatis surat dinas resmi sekolah: Surat Keterangan Siswa Aktif, Surat Rekomendasi Mutasi, Surat Dispensasi, Surat Keterangan Berkelakuan Baik.
  * Penempatan tanda tangan digital kepala sekolah, stempel instansi, kop dinas dinamis (`systemSettings`), dan kode QR verifikasi keaslian via laman publik (`/verify-letter/{code}`).
* **Buku Agenda Surat Masuk & Lembar Disposisi [STATUS: TERIMPLEMENTASI]**
  * Pencatatan surat masuk dari dinas/lembaga luar lengkap dengan lampiran pindaian fisik (PDF/gambar).
  * Lembar disposisi pimpinan berjenjang (tujuan disposisi, petunjuk tindak lanjut, dan pembaruan status penyelesaian).
* **Alur Perizinan Siswa & Cuti Staf [STATUS: TERIMPLEMENTASI]**
  * Pengajuan izin/sakit siswa oleh orang tua (unggah bukti surat dokter) yang otomatis mengubah status di presensi harian kelas.
  * Pengajuan cuti staf/guru yang terhubung ke persetujuan kepala sekolah serta sinkron ke presensi dan payroll.
* **Manajemen Fasilitas & Inventaris Aset [STATUS: TERIMPLEMENTASI]**
  * Katalog perlengkapan belajar (alat peraga, komputer lab, modul fisik) dan pencatatan peminjaman/pengembalian mandiri.
* **Notifikasi WhatsApp Gateway & Saluran Siaran [STATUS: TERIMPLEMENTASI]**
  * Pengiriman otomatis pengingat tagihan SPP jatuh tempo (H-3, hari H, dan status menunggak).
  * Notifikasi instan kehadiran anak (Hadir/Terlambat/Alpa) langsung ke WhatsApp orang tua.
  * Kanal siaran pengumuman massal satu arah untuk edaran libur atau agenda penting yayasan.

---

## 11. Modul Sistem Survei, Evaluasi & Aspirasi

Menjaga kualitas layanan institusi melalui umpan balik berkala dari pemangku kepentingan.

* **Survei Evaluasi Pengajar [STATUS: TERIMPLEMENTASI]**
  * Kuesioner berkala bagi siswa dan orang tua untuk mengevaluasi kejelasan metode ajar, empati, dan responsivitas fasilitator.
  * Kompilasi skor survei yang terhubung otomatis sebagai salah satu indikator Modul Penilaian Kinerja Guru.
* **Kotak Aspirasi & Saran [STATUS: TERIMPLEMENTASI]**
  * Saluran penyampaian masukan, keluhan fasilitas, atau saran perbaikan program sekolah dari pihak orang tua ke manajemen yayasan dengan opsi identitas anonim.

---

## 12. Modul CMS & Situs Web Profil Sekolah (Portal Publik)

Halaman muka promosi institusi yang terintegrasi langsung dengan pintu masuk SaaS.

* **Situs Web Profil Resmi Sekolah [STATUS: TERIMPLEMENTASI]**
  * Halaman publik responsif: Visi-misi institusi, model kurikulum/program unggulan, profil tenaga pendidik, galeri dokumentasi kegiatan, dan informasi kontak.
* **Integrasi Formulir Admisi Publik [STATUS: TERIMPLEMENTASI]**
  * Tombol aksi pendaftaran di situs web publik yang langsung mengarahkan calon orang tua ke formulir PPDB daring & pendaftaran Trial Class.

---

## 13. Portal Pengguna Terpersonalisasi (Adaptive Role Dashboards)

* **Dasbor Admin & Manajemen Eksekutif [STATUS: TERIMPLEMENTASI]**
  * Metrik statistik menyeluruh: total siswa aktif, calon siswa (PPDB), rasio guru/staf aktif, total rombel, rasio kehadiran harian, grafik sisa piutang SPP, faktur overdue, log audit terbaru, dan status cadangan data database.
* **Dasbor Guru & Tenaga Pendidik [STATUS: TERIMPLEMENTASI]**
  * Jadwal mengajar mingguan dan jadwal hari ini terintegrasi nama rombel dan ruangan.
  * Ringkasan tugas siswa yang belum dikoreksi (*pending submissions*), informasi kelas binaan (wali kelas), total materi ajar yang diunggah, dan jadwal mentoring mendatang.
* **Dasbor Karyawan / Staf Administrasi [STATUS: TERIMPLEMENTASI]**
  * Status kehadiran mandiri hari ini, rekapitulasi kehadiran bulanan (total hadir, sakit, izin/cuti), dan statistik kehadiran rekan kerja staf hari ini.
* **Dasbor Siswa (Student Portal) [STATUS: TERIMPLEMENTASI]**
  * Profil siswa, rombel aktif, jadwal pelajaran hari ini, riwayat presensi 30 hari terakhir, daftar tugas aktif yang harus dikerjakan dengan batas tenggat waktu, materi belajar baru, nilai tugas terkini, dan progres capaian level belajar mandiri.
* **Dasbor Orang Tua (Parent Portal) [STATUS: TERIMPLEMENTASI]**
  * Akun orang tua yang terhubung ke satu atau beberapa anak (*multi-child linking*).
  * Pantauan presensi harian anak, status tagihan SPP, hasil rapor belajar, dan jadwal mentoring anak secara transparan.
