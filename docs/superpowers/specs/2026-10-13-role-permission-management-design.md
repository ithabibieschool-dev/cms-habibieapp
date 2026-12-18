# Spesifikasi Desain: Manajemen Peran & Izin Pengguna (Role-Based Access Control)

**Tanggal:** 2026-10-13  
**Status:** Disetujui (Approved)  
**Tipe:** Architectural

---

## 1. Latar Belakang & Tujuan
Sistem Manajemen Sekolah saat ini memiliki multi-peran pengguna (Superadmin, Admin, Guru, Karyawan, Siswa, Orang Tua) menggunakan Spatie Laravel Permission, namun perizinan masih bersifat implisit dan belum memiliki matriks hak akses terpusat maupun antarmuka konfigurasi perizinan.

Tujuan dari modul ini:
1. Menetapkan taksonomi izin (*permissions*) yang terstruktur untuk seluruh modul sekolah (Akademik, Kesiswaan, LMS, Keuangan, Portal, dan Sistem).
2. Mengamankan endpoint backend dengan otorisasi Gate/Middleware Spatie serta Superadmin global bypass.
3. Menyediakan halaman antarmuka **Manajemen Peran & Izin** (`/roles`) agar Superadmin dapat mengatur hak akses masing-masing peran secara dinamis.
4. Menyesuaikan antarmuka frontend (navigasi sidebar dan tautan modul) secara adaptif sesuai peran dan izin pengguna yang sedang aktif.

---

## 2. Arsitektur & Taksonomi Izin (Permissions Taxonomy)

### 2.1 Taksonomi Izin per Kelompok Modul
Setiap izin memiliki nama unik dalam format `modul.aksi` dengan label yang mudah dipahami:

1. **Akademik & SDM (`academic`)**
   - `academic.manage`: Kelola Tahun Ajaran, Kelas, Rombel, Mata Pelajaran.
   - `staff.view`: Lihat direktori guru & karyawan.
   - `staff.manage`: Tambah, edit, dan kelola data kepegawaian.
   - `staff.attendance`: Akses presensi harian guru & staf.

2. **Kesiswaan & Penilaian (`students`)**
   - `students.view`: Lihat direktori & buku induk siswa.
   - `students.manage`: Pendaftaran siswa baru (PPDB) & mutasi data siswa.
   - `attendance.manage`: Pengelolaan absensi harian dan per sesi kelas.
   - `grades.manage`: Input dan kelola buku nilai formatif/sumatif.
   - `report_cards.generate`: Cetak dan rilis rapor digital.
   - `counseling.manage`: Modul bimbingan konseling & catatan kedisiplinan.

3. **LMS & Pembelajaran Fleksibel (`lms`)**
   - `lms.materials.view`: Lihat materi pembelajaran.
   - `lms.materials.manage`: Unggah & kelola materi belajar.
   - `lms.assignments.manage`: Buat & kelola tugas siswa.
   - `lms.assignments.grade`: Koreksi & beri umpan balik tugas.
   - `lms.self_paced.manage`: Kelola jalur belajar mandiri & prasyarat bab.
   - `lms.iep.manage`: Rencana pendidikan individual (IEP).
   - `lms.portfolio.manage`: Kelola portofolio karya mandiri.
   - `lms.mentoring.manage`: Jadwal & catatan sesi konsultasi mentoring.

4. **Keuangan & SPP (`finance`)**
   - `fees.manage`: Pengaturan struktur tarif tagihan & komponen biaya.
   - `payments.view`: Melihat data tagihan & rekapitulasi pembayaran.
   - `payments.record`: Mencatat transaksi pembayaran siswa.

5. **Portal Khusus (`portals`)**
   - `parent_portal.access`: Akses ke dashboard pemantauan wali murid.
   - `student_portal.access`: Akses ke dasbor belajar siswa mandiri.

6. **Sistem & Administrasi (`system`)**
   - `users.manage`: Manajemen akun pengguna (buat, ubah, reset sandi, hapus).
   - `roles.manage`: Konfigurasi peran & matriks izin hak akses.
   - `settings.manage`: Konfigurasi sistem CMS & profil sekolah.
   - `audit_logs.view`: Melihat riwayat aktivitas & audit log.
   - `backups.manage`: Kelola cadangan database & unduh backup.

---

## 3. Desain Backend & Otorisasi

### 3.1 Global Bypass Superadmin
Di `app/Providers/AppServiceProvider.php`, `Gate::before` didaftarkan:
```php
Gate::before(function ($user, $ability) {
    return $user->hasRole('Superadmin') ? true : null;
});
```

### 3.2 Seeder Default Preset
Memperbarui `database/seeders/RolePermissionSeeder.php` untuk:
1. Membuat seluruh daftar `Permission` dengan guard `web`.
2. Menghubungkan izin default ke masing-masing peran:
   - **Superadmin:** Semua izin.
   - **Admin:** `academic.*`, `staff.*`, `students.*`, `attendance.*`, `grades.*`, `report_cards.*`, `counseling.*`, `fees.*`, `payments.*`, `users.manage`.
   - **Guru:** `staff.view`, `staff.attendance`, `students.view`, `attendance.manage`, `grades.manage`, `report_cards.generate`, `counseling.manage`, `lms.*`.
   - **Karyawan:** `staff.attendance`, `staff.view`.
   - **Siswa:** `student_portal.access`, `lms.materials.view`.
   - **Orang Tua:** `parent_portal.access`.

### 3.3 Service & Controller
1. **`app/Services/RoleService.php`**
   - `getRolesWithPermissions()`: Mengambil seluruh peran beserta izin yang sedang aktif dan deskripsinya.
   - `getGroupedPermissions()`: Mengambil daftar seluruh izin terkelompok rapi per modul.
   - `syncRolePermissions(Role $role, array $permissionNames)`: Memperbarui izin peran, dengan validasi proteksi peran `Superadmin`.
   - Mencatat setiap pembaruan izin peran ke `AuditLog`.
2. **`app/Http/Controllers/RoleController.php`**
   - `index()`: Merender halaman Inertia `System/Roles/Index`.
   - `update(Request $request, Role $role)`: Menyimpan matriks izin yang diperbarui.
3. **`routes/web.php`**
   - Endpoint `GET /roles` dan `PUT /roles/{role}` dengan proteksi middleware `auth` dan hak akses `roles.manage`.

### 3.4 Data Sharing ke Frontend
Di `app/Http/Middleware/HandleInertiaRequests.php`:
- Memperluas objek `auth` agar memuat peran dan daftar izin user yang sedang aktif:
  ```php
  'auth' => [
      'user' => $user ? array_merge($user->toArray(), [
          'roles' => $user->getRoleNames(),
          'permissions' => $user->getAllPermissions()->pluck('name'),
      ]) : null,
  ],
  ```

---

## 4. Desain Frontend (UI/UX)

### 4.1 Halaman Manajemen Peran (`resources/js/Pages/System/Roles/Index.tsx`)
- **Header:** Judul "Manajemen Peran & Hak Akses", sub-deskripsi, dan tombol reset ke default preset jika diperlukan.
- **Selector Peran (Tabs/Cards):** Pilihan memilih peran yang sedang dikonfigurasi (Superadmin, Admin, Guru, Karyawan, Siswa, Orang Tua) beserta lencana warna dan keterangan fungsinya.
- **Matriks Izin Modul (Permission Matrix):**
  - Accordion / Kartu per grup modul (Akademik, Kesiswaan, LMS, Keuangan, Portal, Sistem).
  - Checkbox per izin dengan deskripsi singkat tentang apa yang diizinkan.
  - Tombol aksi cepat per grup: "Pilih Semua" (*Check All*) dan "Batal Pilih" (*Uncheck All*).
  - Proteksi peran Superadmin: Checkbox ditampilkan tercentang penuh dan terkunci (*disabled*) dengan keterangan bahwa Superadmin memegang otoritas absolut.
- **Footer Aksi:** Tombol "Simpan Perubahan Hak Akses" dengan indikator status/loading.

### 4.2 Helper Otorisasi Frontend (`resources/js/types/index.d.ts` & Helper)
- Menyediakan helper praktis untuk pengecekan hak akses di React:
  - `hasRole(user, 'Admin')`
  - `can(user, 'students.manage')`
- Navigasi sidebar pada `resources/js/Layouts/AuthenticatedLayout.tsx` disaring secara dinamis:
  - Item menu Akademik, SDM, Kesiswaan, LMS, Keuangan, dan Sistem hanya dirender jika user memiliki izin atau peran terkait.

---

## 5. Rencana Pengujian & Verifikasi
1. **Verifikasi Seeder:** Menjalankan seeder dan memastikan seluruh izin dan relasi peran tersimpan di database.
2. **Pengujian Bypass Superadmin:** Memastikan user Superadmin tetap dapat mengakses semua endpoint.
3. **Pengujian Mutasi Izin:** Menguji update izin pada peran Guru/Admin melalui UI dan memverifikasi sinkronisasi di database serta log audit.
4. **Verifikasi Tampilan Sidebar:** Menguji simulasi login antar-peran (misal Guru vs Siswa vs Admin) untuk memastikan menu yang tidak diizinkan otomatis tersembunyi.
5. **Kualitas Kode:** Menjalankan `php -l` pada file PHP dan `npm run build` untuk memverifikasi kompilasi TypeScript & JSX.
