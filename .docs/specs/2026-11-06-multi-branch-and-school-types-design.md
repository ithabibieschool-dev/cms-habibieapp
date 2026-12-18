# Spesifikasi Arsitektur: Multi-Cabang & Fleksibilitas Jenis Sekolah / Tempat Les

**Dokumen:** Arsitektur & Desain Sistem Multi-Cabang  
**Tanggal:** 2026-11-06  
**Status:** Rancangan (Draft Spec for Approval)  

---

## 1. Latar Belakang & Tujuan
Institusi pendidikan memiliki model operasional yang beragam:
1. **Sekolah Tunggal (*Single Campus*)**: Beroperasi di satu lokasi fisik tanpa cabang.
2. **Sekolah Multi-Cabang (*Multi-Branch*)**: Memiliki Kampus Pusat (*Head Office*) dan beberapa cabang/kampus regional (misal: Cabang Bandung, Cabang Surabaya, dsb). Setiap cabang dapat memiliki rombel, kurikulum mandiri atau turunan dari pusat, serta fasilitas masing-masing.
3. **Sekolah Terpadu + Unit Les / Bimbingan Belajar (*School & Tutoring Center*)**: Menyelenggarakan kegiatan sekolah formal/homeschooling sekaligus unit bimbingan belajar/kursus privat (misal: Unit Bimbel Masuk PTN, Kursus Coding & Robotik, Les Privat).
4. **Kebutuhan Mobilitas SDM & Siswa**:
   - Guru dapat ditugaskan di satu cabang tertentu atau ditugaskan lintas cabang (*multi-branch assignment*).
   - Siswa terdaftar pada satu cabang utama dan dapat mengajukan mutasi/pindah cabang (*branch transfer*) melalui mekanisme persetujuan (*approval*).

Tujuan tahap ini adalah membangun **fondasi arsitektural jenis sekolah dan manajemen cabang/unit** tanpa merusak data yang telah berjalan (*100% backward-compatible*).

---

## 2. Arsitektur Data & Model Database

```mermaid
erDiagram
    school_branches ||--o{ branch_employee : "has assigned"
    employees ||--o{ branch_employee : "assigned to"
    school_branches ||--o{ school_classes : "contains"
    school_branches ||--o{ students : "enrolled in"
    school_branches ||--o{ student_branch_transfers : "source/target"
    students ||--o{ student_branch_transfers : "requests"

    school_branches {
        bigint id PK
        string name
        string code UK
        enum type "pusat, cabang_sekolah, tempat_les, kampus_satelit"
        enum curriculum_mode "shared_from_center, independent"
        string address
        string phone
        string email
        string head_name
        boolean is_active
        timestamps timestamps
    }

    branch_employee {
        bigint id PK
        bigint school_branch_id FK
        bigint employee_id FK
        boolean is_primary
        string role_in_branch
        timestamps timestamps
    }

    student_branch_transfers {
        bigint id PK
        bigint student_id FK
        bigint source_branch_id FK
        bigint target_branch_id FK
        string reason
        enum status "pending, approved, rejected, cancelled"
        bigint requested_by FK
        bigint approved_by FK
        timestamp approved_at
        text notes
        timestamps timestamps
    }
```

### 2.1. Tabel `school_branches` (Data Cabang & Unit Lembaga)
Menampung unit operasional sekolah dan tempat les.
* `id`: Primary key.
* `name`: Nama Cabang / Unit (Contoh: *"Kampus Pusat Merdeka"*, *"Cabang Dago Bandung"*, *"Unit Bimbel Prestasi & Les Privat"*).
* `code`: Kode unik cabang (Contoh: `PST`, `BDG`, `LES01`).
* `type`: ENUM(`'pusat'`, `'cabang_sekolah'`, `'tempat_les'`, `'kampus_satelit'`).
* `curriculum_mode`: ENUM(`'shared_from_center'`, `'independent'`) — Menentukan apakah cabang ini mengadopsi materi/kurikulum pusat atau menyusun materi & jadwal mandiri.
* `address`, `phone`, `email`: Lokasi & informasi kontak.
* `head_name`: Kepala Cabang / Koordinator Unit Les.
* `is_active`: Status aktif unit.
* `timestamps`.

> **Catatan Backward Compatibility:**  
> Saat migrasi dijalankan, sistem secara otomatis membuat 1 record cabang utama:
> `name`: Berdasarkan `school_name` dari `settings` (atau 'Kampus Utama'), `code`: 'PST', `type`: 'pusat'.
> Seluruh data yang sudah ada (rombel, siswa, pegawai) otomatis terasosiasi ke cabang utama ini.

### 2.2. Tabel Pivot `branch_employee` (Penugasan Guru/Karyawan Multi-Cabang)
Memungkinkan seorang guru/karyawan ditugaskan di satu cabang saja atau mengajar di dua/lebih cabang (misal di Sekolah Utama + Tempat Les).
* `id`: Primary Key.
* `school_branch_id`: Foreign key ke `school_branches`.
* `employee_id`: Foreign key ke `employees`.
* `is_primary`: Boolean (Cabang induk utama pegawai).
* `role_in_branch`: Nullable string (misal: "Wali Kelas 10", "Tutor Les Fisika", "Instruktur").
* `timestamps`.

### 2.3. Field `branch_id` pada `school_classes` & `students`
* Pada `school_classes`: Menandai kepemilikan rombel/kelas pada cabang tertentu.
* Pada `students`: Menandai cabang utama tempat siswa belajar.

### 2.4. Tabel `student_branch_transfers` (Alur Mutasi Siswa Antar Cabang)
* `student_id`: Relasi ke siswa yang mengajukan perpindahan cabang.
* `source_branch_id`: Cabang asal.
* `target_branch_id`: Cabang tujuan.
* `reason`: Alasan mutasi/pindah cabang.
* `status`: `pending` (menunggu persetujuan), `approved` (disetujui & cabang siswa langsung diperbarui), `rejected` (ditolak), `cancelled` (dibatalkan).
* `requested_by`: User ID pemohon (Admin/Staf/Orang Tua).
* `approved_by`: User ID pejabat yang menyetujui.
* `approved_at`: Tanggal/waktu persetujuan.
* `notes`: Catatan review atau alasan penolakan.

---

## 3. Konfigurasi Global Jenis Sekolah (Settings)

Kunci konfigurasi baru di tabel `settings`:
1. `institution_structure_type`:
   - `single`: Sekolah Tunggal (UI disederhanakan tanpa switcher cabang).
   - `multi_branch`: Sekolah Multi-Cabang.
   - `school_and_tutoring`: Sekolah Terpadu + Tempat Les / Bimbel.
   - `hybrid_group`: Yayasan Terpadu (Multi-Cabang + Tempat Les).
2. `enable_branch_switcher`: Boolean (menampilkan dropdown filter cabang di topbar untuk peran Admin/Pusat).
3. `allow_cross_branch_teaching`: Boolean (membolehkan guru ditugaskan lintas cabang).
4. `allow_student_branch_transfer`: Boolean (mengaktifkan alur approval mutasi cabang siswa).

---

## 4. Rencana Antarmuka (UI/UX) Tahap 1

Halaman Pengaturan Jenis Sekolah & Cabang terintegrasi di menu **Pengaturan Lembaga & Cabang** (`/settings/school-branches`):

1. **Card Pengaturan Struktur Lembaga**:
   * Pilihan visual model institusi:
     - [ ] **Sekolah Mandiri (Tunggal)**: 1 lokasi, simpel, tanpa pembagian cabang.
     - [ ] **Sekolah Multi-Cabang**: Pusat & cabang operasional dengan pelaporan terpadu.
     - [ ] **Sekolah + Unit Les / Bimbel**: Kombinasi sekolah formal/homeschooling dan program kursus/les.
     - [ ] **Konsorsium Yayasan (Lengkap)**: Gabungan cabang sekolah dan beberapa unit les mandiri.
   * Toggle sakelar: *Izinkan Guru Mengajar Lintas Cabang* dan *Izinkan Pengajuan Mutasi Siswa*.

2. **Daftar & Manajemen Cabang/Unit**:
   * Tabel daftar cabang menampilkan:
     - Kode Cabang (Badge)
     - Nama Cabang & Alamat
     - Tipe Unit (Pusat, Cabang Sekolah, Tempat Les / Kursus)
     - Mode Materi (Ikut Pusat / Mandiri)
     - Kepala Cabang / Koordinator
     - Jumlah Rombel & Siswa Terdaftar
     - Aksi (Edit, Nonaktifkan, Hapus)
   * Modal Tambah & Edit Cabang dengan validasi kode unik dan proteksi agar Cabang Pusat tidak dapat dihapus sembarangan.

3. **Indikator / Filter Konteks Cabang**:
   * Di dashboard dan modul akademik, pengguna dengan peran Admin Pusat dapat memilih melihat seluruh cabang atau cabang spesifik.
   * Staf/Guru yang hanya terdaftar di satu cabang terkunci otomatis pada cabang mereka.

---

## 5. Rencana Tahapan Pelaksanaan

* **Tahap 1 (Fokus Permintaan Saat Ini)**:
  1. Migrasi tabel `school_branches` dan relasi awal dengan auto-seeding cabang pusat dari pengaturan yang ada.
  2. Service layer `SchoolBranchService` dan controller untuk konfigurasi jenis sekolah & CRUD cabang.
  3. Antarmuka UI Pengaturan Jenis Sekolah & Cabang di React Inertia.
  4. Pengujian otomatis (Feature tests) untuk validasi, perlindungan integritas data, dan konfigurasi jenis sekolah.

* **Tahap 2 (Implementasi Lanjutan)**:
  1. Pengikatan `branch_id` pada rombel kelas & buku induk siswa.
  2. Implementasi penugasan guru multi-cabang (`branch_employee`).
  3. Alur mutasi siswa antar cabang dengan approval (`student_branch_transfers`).

