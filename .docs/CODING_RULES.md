# Standar & Aturan Penulisan Kode (Coding Rules)

Aturan ini wajib dipatuhi oleh seluruh kontributor dan AI Assistant saat menambahkan atau mengubah kode pada proyek ini.

---

## 1. Prinsip Distribusi & Multi-Sekolah (Wajib)

* **Larangan Cabang Kode Khusus Sekolah (*No Per-School Code Fork*):**
  * Proyek ini digunakan oleh banyak sekolah dengan sistem yang berbeda-beda (Reguler, Homeschooling, PKBM, Pesantren), namun **wajib menggunakan satu basis kode tunggal**.
  * Dilarang keras menulis logika `if ($schoolName === 'Sekolah X')` di dalam kode. Seluruh perbedaan istilah, fitur aktif, skala nilai, dan alur kerja antar-sekolah wajib dikendalikan melalui konfigurasi di tabel `settings` (`SettingService`).
* **Migrasi Basis Data Bersifat Non-Destruktif (*Additive Migrations*):**
  * Karena setiap sekolah menjalankan instalasi di server masing-masing dan dapat diperbarui kapan saja, **dilarang mengubah atau menghapus file migrasi yang sudah pernah dibuat**.
  * Setiap perubahan skema tabel wajib menggunakan file migrasi baru yang aman dijalankan pada basis data yang sudah berisi data produksi (`php artisan migrate --force`).
* **Kompatibilitas Server & Shared Hosting:**
  * Jangan mewajibkan layanan eksternal berat seperti Redis atau daemon khusus agar aplikasi tetap dapat berjalan di VPS ringan maupun *shared hosting* milik sekolah.
  * Gunakan kompatibilitas SQL standar yang berjalan mulus di **MySQL 8.0+ / MariaDB** maupun **SQLite** (untuk pengujian otomatis PHPUnit). Hindari sintaks spesifik seperti `LIMIT` di dalam subquery `IN (...)` atau fungsi tanggal yang hanya jalan di satu mesin database.

---

## 2. Aturan Backend (Laravel / PHP)

* **Controller Ramping (*Thin Controllers*) & Pemanfaatan `app/Services/`:**
  * Dilarang menulis kueri SQL mentah atau manipulasi data multi-langkah di dalam Controller. Tempatkan logika bisnis di dalam kelas `app/Services/*Service.php`.
  * Validasi wajib menggunakan class `FormRequest` (`app/Http/Requests/*`), bukan `$request->validate()` langsung di dalam Controller.
* **Larangan `Model::all()` atau `get()` Tanpa Batas:**
  * Hindari pemanggilan `Model::all()` atau `Model::get()` tanpa pembatasan kolom/scope.
  * Selalu batasi kolom yang diambil untuk kebutuhan *dropdown* atau referensi menggunakan `select(['id', 'name', ...])`, terapkan filter status aktif (`where('is_active', true)`), atau gunakan `limit()` / `paginate()`.
* **Standar Penamaan:**
  * Model: Singular PascalCase (`Student`, `AcademicYear`, `FeeTariff`, `CbtExam`).
  * Tabel: Plural snake_case (`students`, `academic_years`, `fee_tariffs`, `cbt_exams`).
  * Kolom Foreign Key: `singular_table_id` (`student_id`, `school_class_id`).
  * Controller: Singular PascalCase + Controller (`StudentController`, `CbtController`).
  * Service: Singular PascalCase + Service (`StudentService`, `BillingPaymentService`, `CbtService`).
* **Integritas Data & Transaksi:**
  * Wajib menetapkan relasi Eloquent (`belongsTo`, `hasMany`, `belongsToMany`) secara eksplisit lengkap dengan *return type hint*.
  * Operasi simpan/ubah yang melibatkan lebih dari satu tabel atau perhitungan stok/saldo (misal: konversi PPDB/Trial Class ke Siswa, pencatatan pembayaran SPP + mutasi Buku Kas Umum, peminjaman buku perpustakaan, pengumpulan ujian CBT) wajib dibungkus dalam `DB::transaction()` dan menggunakan `lockForUpdate()` saat memeriksa kuota atau stok.
* **Keamanan Berkas & Pemisahan Rute RBAC (`*.view` vs `*.manage`):**
  * Pisahkan grup rute baca (`GET`) dan grup rute mutasi (`POST`, `PUT`, `PATCH`, `DELETE`) di `routes/web.php`.
  * Rute baca menggunakan middleware `permission:modul.view|modul.manage`, sedangkan rute mutasi wajib dilindungi secara ketat dengan `permission:modul.manage`.
  * Patuhi pembatasan kontekstual `$user->isRestrictedTeacher()` untuk modul akademik/kesiswaan agar guru hanya mengakses kelas atau mata pelajaran ampuannya.
  * Simpan berkas privat (E-Book PDF, dokumen siswa, backup database) pada disk privat (`local`) atau lindungi pengunduhannya melalui Controller terautentikasi, jangan pernah menaruh dokumen rahasia di folder publik yang bisa ditebak URL-nya tanpa login.

---

## 3. Aturan Frontend (Inertia + React + TypeScript + Tailwind)

* **TypeScript Strictness:**
  * Hindari penggunaan tipe `any` (termasuk pada `usePage<PageProps>().props`). Definisikan interface untuk seluruh props yang diterima dari Inertia.
  * Tempatkan tipe data entitas bersama di [`resources/js/types/index.d.ts`](../resources/js/types/index.d.ts).
* **Gunakan Utilitas Pemformatan & Otorisasi Terpusat:**
  * Wajib menggunakan fungsi `formatCurrency()`, `formatDate()`, dan `terbilang()` dari [`resources/js/Utils/formatters.ts`](../resources/js/Utils/formatters.ts) untuk menampilkan nominal Rupiah, tanggal Bahasa Indonesia, dan teks terbilang kuitansi/penawaran. Jangan menduplikasi fungsi `new Intl.NumberFormat` di setiap halaman.
  * Wajib menggunakan fungsi `can()`, `canAny()`, dan `hasRole()` dari [`resources/js/Utils/authorization.ts`](../resources/js/Utils/authorization.ts) untuk menyembunyikan/menampilkan tombol aksi sesuai izin pengguna.
* **Deklarasi Sub-Komponen di Luar Render Body (React Performance):**
  * **Dilarang mendeklarasikan komponen fungsi React di dalam tubuh komponen lain** (contoh anti-pattern: mendeklarasikan `const SidebarContent = () => ...` di dalam `Authenticated()`). Hal tersebut menyebabkan React melakukan *unmount* dan *remount* ulang seluruh pohon DOM setiap kali state induk berubah, menghilangkan posisi *scroll* dan fokus input.
  * Deklarasikan sub-komponen di luar komponen utama dan gunakan `React.memo` bila menerima banyak props.
* **Desain & Styling (Tailwind):**
  * Hindari menulis inline CSS. Gunakan utility class Tailwind CSS.
  * Untuk halaman cetak dokumen resmi (Rapor A4, Kartu Pelajar, Kuitansi, E-Surat, Slip Gaji, Offering Letter), gunakan utilitas `print:` Tailwind dan sembunyikan elemen navigasi dengan `print:hidden`.
* **Formulir:**
  * Gunakan `useForm` dari `@inertiajs/react` untuk mengelola state form, penanganan validasi error per field, dan indikator loading (`processing`).

---

## 4. Git & Kualitas Kode

* **Verifikasi Sebelum Klaim Selesai / Commit:**
  * TypeScript: Jalankan `npx.cmd tsc --noEmit` dan pastikan 0 error.
  * Pengujian Backend: Jalankan `php artisan test` dan pastikan seluruh pengujian lulus (100% hijau).
  * Format Kode PHP: Jalankan `./vendor/bin/pint`.
* **Format Pesan Commit (Conventional Commits):**
  * `feat(modul): deskripsi penambahan fitur baru`
  * `fix(modul): perbaikan bug spesifik`
  * `refactor(modul): pembersihan struktur tanpa mengubah fungsi`
  * `docs(readme): pembaruan dokumentasi teknis`
