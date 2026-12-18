# Design Spec: Hierarki Modul Mata Pelajaran, Tingkatan, Kategori, Materi & Level Kesulitan Multi-Cabang

**Tanggal:** 2026-11-07  
**Status:** Approved by User  
**Tipe:** Architectural

---

## 1. Latar Belakang & Tujuan
Institusi pendidikan sering kali memiliki beberapa cabang dengan karakteristik dan model pembelajaran yang berbeda-beda. Sebagai contoh:
- **Cabang Utama / Formal:** Mengikuti kurikulum nasional berjenjang kelas (Kelas 1–12), dengan kategori mata pelajaran standar (Muatan Nasional, Peminatan MIPA/IPS, dsb.).
- **Cabang Non-Formal / Tempat Les / Bimbingan Belajar / Homeschooling:** Menggunakan sistem tingkatan kursus (*Beginner, Intermediate, Advanced*), dengan kategori keterampilan khusus (Coding, Robotika, Bahasa Asing, Tahfidz).

Untuk mendukung kebutuhan tersebut, modul kurikulum dan pembelajaran dirombak menjadi struktur hierarki 6 tingkat yang fleksibel dan dapat di-custom secara mandiri oleh masing-masing cabang sekolah:
```
[1] Cabang Sekolah (SchoolBranch)
       │
       ▼
[2] Tingkatan / Jenjang (GradeLevel)
       │
       ▼
[3] Kategori Mapel (SubjectCategory)
       │
       ▼
[4] Mata Pelajaran (Subject)
       │
       ▼
[5] Materi Pembelajaran / Bab Silabus (LearningMaterial)
       │
       ▼
[6] Level Materi (MaterialDifficultyLevel & Items)
```

---

## 2. Arsitektur Data & Skema Database

### 2.1. Penyesuaian `grade_levels` (Tingkatan / Jenjang)
- **Tujuan:** Mengizinkan setiap cabang memiliki penomoran dan nama tingkatan sendiri.
- **Perubahan Skema:**
  - Menambahkan kolom `school_branch_id` (foreignId -> `school_branches`, constrained, cascadeOnDelete).
  - Mengubah index unik `level_number` dari unik global menjadi **komposit unik per cabang**: `unique(['school_branch_id', 'level_number'])`.
  - Migrasi data lama (backfill): Seluruh `grade_levels` eksisting di-assign ke Cabang ID 1 (Pusat).

### 2.2. Tabel Baru `subject_categories` (Kategori Mata Pelajaran)
- **Tujuan:** Mengelompokkan mata pelajaran dalam suatu cabang dan tingkatan (atau berlaku lintas tingkatan dalam cabang).
- **Kolom Tabel:**
  - `id`: Primary Key.
  - `school_branch_id`: Foreign key ke `school_branches` (cascadeOnDelete).
  - `grade_level_id`: Foreign key ke `grade_levels` (nullable, nullOnDelete — jika null berarti kategori umum untuk seluruh tingkatan cabang).
  - `code`: Kode unik kategori per cabang (misal: `MN`, `MIPA`, `VOK`, `CODING`).
  - `name`: Nama kategori (misal: "Muatan Nasional", "Peminatan MIPA", "Keterampilan Vokasi", "Bahasa & Sastra").
  - `description`: Deskripsi singkat tujuan kelompok mapel.
  - `order`: Integer urutan penampilan di kurikulum.
  - `is_active`: Boolean status aktif (default true).
  - `timestamps`.
  - Index unik: `unique(['school_branch_id', 'code'])`.

### 2.3. Penyesuaian `subjects` (Mata Pelajaran)
- **Perubahan Skema:**
  - Menambahkan kolom `subject_category_id`: Foreign key ke `subject_categories` (nullable, nullOnDelete).
  - Menambahkan kolom `school_branch_id`: Foreign key ke `school_branches` (nullable, nullOnDelete) untuk kemudahan filter dan indexing performa.
  - Relasi dengan `grade_levels` tetap terjaga melalui tabel pivot `subject_grade_levels` (`hours_per_week`).
  - Nilai default backfill: Mapel lama dikaitkan ke Cabang ID 1 dan kategori default "Muatan Umum".

### 2.4. Tabel Baru `material_difficulty_levels` (Master Level Kesulitan Materi)
- **Tujuan:** Menyediakan master level materi yang dapat di-custom per cabang (misal: cabang les ingin level *Beginner, Intermediate, Expert*; cabang sekolah ingin *Dasar/Mudah, Menengah/Sedang, HOTS/Sulit, Remedial, Pengayaan*).
- **Kolom Tabel:**
  - `id`: Primary Key.
  - `school_branch_id`: Foreign key ke `school_branches` (cascadeOnDelete).
  - `name`: Nama level (misal: "Dasar / Mudah", "Menengah / Sedang", "HOTS / Sulit", "Pengayaan").
  - `code`: Slug / kode (misal: `EASY`, `MEDIUM`, `HARD`, `CHALLENGE`).
  - `rank_order`: Integer urutan tingkat (1 = paling mudah, 2 = sedang, dst.).
  - `color_badge`: Pilihan warna badge antarmuka (misal: `emerald`, `blue`, `amber`, `rose`, `purple`).
  - `description`: Panduan kriteria level bagi guru.
  - `is_active`: Boolean status aktif (default true).
  - `timestamps`.
  - Index unik: `unique(['school_branch_id', 'code'])`.

### 2.5. Penyesuaian `learning_materials` & Sub-Item Level
- **Tujuan:** `learning_materials` bertindak sebagai Bab / Pokok Bahasan Utama (misal: Bab 1 Aljabar).
- **Perubahan Skema `learning_materials`:**
  - Menambahkan kolom `school_branch_id` (nullable, nullOnDelete).
  - Kolom `chapter_number` / `order` untuk urutan bab.
- **Tabel Baru `learning_material_items` (Konten Berdasarkan Level Kesulitan):**
  - `id`: Primary Key.
  - `learning_material_id`: Foreign key ke `learning_materials` (cascadeOnDelete).
  - `material_difficulty_level_id`: Foreign key ke `material_difficulty_levels` (cascadeOnDelete).
  - `title`: Judul sub-materi / modul / lembar aktivitas.
  - `description`: Deskripsi instruksi ajar.
  - `type`: Enum (`dokumen`, `video`, `artikel`, `tautan`, `kuis_latihan`).
  - `file_path`, `file_name`, `file_type`, `file_size`, `external_url`, `content`.
  - `order`: Urutan sub-materi dalam level tersebut.
  - `requires_previous_level`: Boolean (jika true, siswa diwajibkan menyelesaikan level sebelumnya sebelum membuka level ini - *Progression Mode*).
  - `is_published`: Boolean (default true).
  - `timestamps`.

---

## 3. Logika Bisnis & Service Layer

1. **`GradeLevelService` / `AcademicService`**:
   - Mendukung filter `branch_id`.
   - Mengatur urutan tingkatan (`level_number`) per cabang tanpa tabrakan antar cabang.
2. **`SubjectCategoryService`**:
   - CRUD Kategori Mapel per Cabang.
   - Auto-seed kategori default saat cabang baru dibuat.
   - Proteksi hapus kategori jika masih memiliki mata pelajaran aktif.
3. **`SubjectService`**:
   - Penambahan mata pelajaran dengan pengikatan `school_branch_id` dan `subject_category_id`.
   - Filter daftar mapel berdasarkan cabang dan kategori.
4. **`LearningMaterialService`**:
   - Manajemen Bab Materi (`LearningMaterial`) dan item konten berjenjang (`LearningMaterialItem`).
   - Validasi upload dokumen/video sesuai level kesulitan.
   - Pengecekan prasyarat progres (*progression check*) saat siswa mengakses materi dengan `requires_previous_level = true`.

---

## 4. Antarmuka Pengguna (UI/UX)

### 4.1. Manajemen Kurikulum & Mata Pelajaran (`Curriculum/Index.tsx` atau `Subject/Index.tsx`)
- **Cabang Switcher di Atas:** Filter instan berdasarkan cabang institusi yang aktif.
- **Tabbed Interface:**
  1. **Tab Mata Pelajaran:** Menampilkan daftar mapel yang dikelompokkan secara accordion/tabel berdasarkan Kategori dan Tingkatan.
  2. **Tab Kategori Mapel:** Kelola kategori (Tambah, Edit, Urutkan, Hapus).
  3. **Tab Tingkatan Kelas:** Kelola jenjang tingkat khusus cabang bersangkutan.
  4. **Tab Master Level Materi:** Konfigurasi nama dan badge tingkat kesulitan (Mudah, Sedang, Sulit, dsb.).

### 4.2. Repositori Materi Ajar & LMS (`LMS/Material/Index.tsx` & `Show.tsx`)
- Guru memilih Mapel -> melihat daftar Bab Materi.
- Pada setiap Bab Materi, terdapat kartu sub-materi berjenjang yang dikelompokkan berdasarkan **Level Kesulitan**:
  - Badge visual (Hijau: Mudah, Biru: Sedang, Merah: Sulit/HOTS).
  - Indikator kunci (*locked/unlocked*) jika menerapkan mode prasyarat bertahap.
  - Modal tambah konten materi dengan pemilih Level Kesulitan.

---

## 5. Rencana Pengujian (Testing Strategy)
1. **Unit & Feature Tests:**
   - Multi-branch grade level isolation (nomor level yang sama di cabang berbeda tidak bentrok).
   - CRUD `SubjectCategory` dan proteksi penghapusan jika terikat mapel.
   - Pengelompokan `Subject` berdasarkan `SubjectCategory` per cabang.
   - Pembuatan materi pembelajaran bertingkat (`LearningMaterialItem` dengan `MaterialDifficultyLevel`).
   - Pengujian pembatasan prasyarat progression (*requires_previous_level*).
2. **TypeScript & Build Verification:**
   - Penambahan interface type definition lengkap di `resources/js/types/index.d.ts`.
   - `npm run build` sukses bersih tanpa TypeScript error.

