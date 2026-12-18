# Design Spec: Struktur Akademik Berjenjang (Tingkatan -> Kategori -> Mata Pelajaran -> Pembagian Materi -> Level yang Diajarkan)

**Tanggal:** 2026-11-07  
**Status:** Approved by User  
**Tipe:** Architectural (Sub-Proyek 1 dari 4)

---

## 1. Latar Belakang & Tujuan
Institusi pendidikan adaptif, homeschooling, dan sekolah berbasis diferensiasi membutuhkan struktur akademik yang terstandardisasi hingga ke unit kompetensi terkecil. 
Struktur akademik tidak hanya berhenti pada nama mata pelajaran, melainkan dirinci berdasarkan:
1. **Tingkatan Akademik** (misal: Kelas 10 SMP, 11 SMP).
2. **Kategori Pembelajaran** (misal: Pelajaran Umum, Lifeskill, Vokasi).
3. **Mata Pelajaran** (misal: Matematika, Bahasa Inggris, Bahasa Indonesia, PKn).
4. **Pembagian Materi** (Topic / Strand materi per mata pelajaran di tingkatan tersebut: misal Bilangan, Aljabar, Geometri, Uang, Membaca, Menulis, Berbicara).
5. **Level Pembagian Materi yang Diajarkan** (Level penguasaan custom per materi: misal Level Mudah, Level Sedang, Level Sulit beserta materi apa yang diajarkan dan indikator pencapaian).

Pondasi ini dirancang untuk mendukung lapisan-lapisan selanjutnya:
- **Layer 2:** Profiling keahlian guru (mata pelajaran yang dikuasai, tingkatan kelas, dan level materi yang diajarkan).
- **Layer 3:** Asesmen diagnostik saat Trial Class (mengetahui level awal anak di tiap materi) serta rekomendasi guru yang cocok.
- **Layer 4:** Laporan progres belajar mengajar (Mastery Learning Report).

---

## 2. Arsitektur Data & Skema Database

```mermaid
graph TD
    Branch["SchoolBranch (Cabang Sekolah)"] --> GradeLevel["GradeLevel (Tingkatan Akademik: 10 SMP, 11 SMP)"]
    GradeLevel --> Category["SubjectCategory (Kategori: Umum, Lifeskill)"]
    Category --> Subject["Subject (Mata Pelajaran: Matematika, B. Indo)"]
    Subject --> Topic["SubjectTopic (Pembagian Materi: Bilangan, Membaca)"]
    Topic --> Level["TopicLevel (Level yang Diajarkan: Level Mudah, Sedang)"]
```

### 2.1. Penyesuaian `subject_categories` & `subjects`
- Menjamin `subject_categories` terikat dengan `grade_level_id` (opsional jika kategori global, atau terikat pada tingkatan kelas tertentu seperti 10 SMP).
- `subjects` memiliki relasi `category()` (`subject_category_id`) dan `gradeLevels()` (pivot `subject_grade_levels`).

### 2.2. Tabel Baru `subject_topics` (Pembagian Materi)
- **Tujuan:** Menyimpan pembagian materi per mata pelajaran untuk tingkatan kelas tertentu.
- **Kolom Tabel:**
  - `id`: Primary Key.
  - `subject_id`: Foreign key ke `subjects` (cascadeOnDelete).
  - `grade_level_id`: Foreign key ke `grade_levels` (cascadeOnDelete) — memastikan pembagian materi spesifik per tingkatan kelas.
  - `name`: Nama pembagian materi (misal: "Bilangan", "Aljabar", "Geometri", "Uang", "Membaca", "Menulis", "Berbicara").
  - `code`: Kode topik singkat (misal: "BIL", "ALJ", "GEO", "BAC", "TUL").
  - `description`: Penjelasan cakupan pokok bahasan (nullable).
  - `order`: Integer urutan pembelajaran.
  - `is_active`: Boolean (default true).
  - `timestamps`.
  - Index unik: `unique(['subject_id', 'grade_level_id', 'code'])`.

### 2.3. Tabel Baru `topic_levels` (Level Pembagian Materi yang Diajarkan)
- **Tujuan:** Menyimpan level-level penguasaan yang diajarkan pada topik materi tersebut.
- **Kolom Tabel:**
  - `id`: Primary Key.
  - `subject_topic_id`: Foreign key ke `subject_topics` (cascadeOnDelete).
  - `name`: Nama level (misal: "Level Mudah", "Level Sedang", "Level Sulit / Tantangan").
  - `code`: Kode level (misal: "LVL-1", "LVL-2", "EASY", "MEDIUM").
  - `rank_order`: Integer urutan berjenjang (1, 2, 3, dst.).
  - `teaching_scope`: Uraian rincian materi/konsep yang diajarkan pada level ini (text).
  - `mastery_indicators`: Kriteria atau indikator penguasaan yang harus dicapai siswa (text/nullable).
  - `is_active`: Boolean (default true).
  - `timestamps`.
  - Index unik: `unique(['subject_topic_id', 'code'])`.

---

## 3. Logika Bisnis & Service Layer

1. **`SubjectTopicService`**:
   - `getTopicsBySubjectAndGrade(int $subjectId, int $gradeLevelId)`: Mengambil daftar topik materi beserta level-levelnya.
   - `createTopic(array $data)`: Membuat pembagian materi baru.
   - `updateTopic(SubjectTopic $topic, array $data)`: Mengubah informasi pembagian materi.
   - `deleteTopic(SubjectTopic $topic)`: Safe delete guard (menolak penghapusan jika level materi sudah digunakan dalam profiling guru atau observasi siswa).

2. **`TopicLevelService`**:
   - `createLevel(array $data)`: Membuat level yang diajarkan untuk pembagian materi tertentu.
   - `updateLevel(TopicLevel $level, array $data)`: Mengubah cakupan materi ajar atau indikator capaian.
   - `deleteLevel(TopicLevel $level)`: Safe delete guard.
   - `seedDefaultTopicLevels(int $topicId)`: Opsi cepat untuk membuat level default (Level Mudah & Level Sedang).

---

## 4. Antarmuka Pengguna (UI/UX)

1. **Halaman Master Struktur Kurikulum (`Curriculum/Index.tsx` atau Tab Khusus "Struktur Akademik Berjenjang")**:
   - **Tingkatan Selector (Filter)**: Pilih Tingkatan (misal: *10 SMP*).
   - **Accordion / Tree View**:
     - *Kategori:* Pelajaran Umum
       - *Mata Pelajaran:* Matematika
         - *Pembagian Materi:* Bilangan ➔ [Level Mudah: Operasi Dasar & Pecahan], [Level Sedang: FPB, KPK & Desimal]
         - *Pembagian Materi:* Aljabar ➔ [Level Mudah: Variabel Tunggal], [Level Sedang: Persamaan Linier Dua Variabel]
     - *Kategori:* Lifeskill
       - *Mata Pelajaran:* Bahasa Indonesia
         - *Pembagian Materi:* Membaca ➔ [Level Mudah: Membaca Lancar], [Level Sedang: Memahami Inti Teks]
         - *Pembagian Materi:* Menulis ➔ [Level Mudah: Menulis Kalimat Efektif]
2. **Modal Interaktif**:
   - Modal Tambah/Edit Pembagian Materi.
   - Modal Tambah/Edit Level yang Diajarkan (dengan input uraian materi yang diajarkan & indikator keberhasilan).

---

## 5. Rencana Pengujian
1. **Database & Relation Tests**:
   - Memastikan `SubjectTopic` terikat pada `Subject` dan `GradeLevel`.
   - Memastikan `TopicLevel` terikat pada `SubjectTopic` dan urutan rank berjenjang.
2. **Service & Controller Tests**:
   - Operasi CRUD Topik Materi dan Level Materi.
   - Proteksi safe-delete dan validasi kode unik per topik.
3. **Frontend Compilation**:
   - TypeScript typing di `resources/js/types/index.d.ts` dan build Vite tanpa error.

