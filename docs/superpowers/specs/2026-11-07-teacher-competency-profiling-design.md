# Spesifikasi Desain: Layer 2 - Profiling Keahlian Guru (Multi-Mapel, Multi-Tingkatan, & Level Materi yang Diajarkan)

## 1. Pendahuluan & Latar Belakang
Pada Layer 1, sistem telah berhasil membangun **Struktur Akademik Berjenjang**:
$$\text{Tingkatan Akademik (Grade Level)} \longrightarrow \text{Kategori Pembelajaran} \longrightarrow \text{Mata Pelajaran} \longrightarrow \text{Pembagian Materi (Subject Topic)} \longrightarrow \text{Level Pembagian Materi (Topic Level)}$$

Pada **Layer 2 (Profiling Keahlian Guru)**, sistem memperluas modul Guru/Pegawai (`Employee`) agar setiap tenaga pengajar memiliki profil kompetensi yang presisi:
1. **Mata Pelajaran yang Dikuasai**: Seorang guru dapat menguasai satu atau lebih mata pelajaran (misal: Matematika & Fisika).
2. **Tingkatan Kelas yang Diajar**: Seorang guru dapat mengajar di beberapa tingkatan (misal: 10 SMP, 11 SMP, atau lintas jenjang).
3. **Level Pembagian Materi yang Diajarkan**: Seorang guru dapat memegang level materi tertentu pada topik yang diajarkannya (misal: Guru A hanya mengajar Level Mudah & Sedang untuk materi Bilangan 10 SMP, sedangkan Guru B mengajar Level Sedang & Sukar/Olimpiade).
4. **Karakteristik & Gaya Ajar**: Catatan spesialisasi (remedial, akselerasi, penanganan khusus) dan gaya pengajaran untuk mendukung *matching engine* pada Layer 3 (Rekomendasi Guru bagi Siswa).

---

## 2. Skema Basis Data

### 2.1. Tabel Pivot `employee_grade_levels`
Menghubungkan guru dengan tingkatan kelas yang sanggup/diizinkan untuk diajar:
- `id`: Primary key.
- `employee_id`: Foreign key ke `employees` (cascadeOnDelete).
- `grade_level_id`: Foreign key ke `grade_levels` (cascadeOnDelete).
- `timestamps`.
- Index unik: `unique(['employee_id', 'grade_level_id'])`.

### 2.2. Tabel Pivot `employee_topic_levels`
Menghubungkan guru dengan spesifik level materi yang dapat diajarkan:
- `id`: Primary key.
- `employee_id`: Foreign key ke `employees` (cascadeOnDelete).
- `topic_level_id`: Foreign key ke `topic_levels` (cascadeOnDelete).
- `notes`: Catatan khusus penguasaan level (nullable).
- `timestamps`.
- Index unik: `unique(['employee_id', 'topic_level_id'])`.

### 2.3. Perluasan Tabel `employees` / Profil Spesialisasi Guru
Menambahkan kolom atribut profil kualitatif pada tabel `employees`:
- `specialization_notes`: Text, catatan spesialisasi guru (misal: *"Spesialisasi penguatan konsep dasar, siswa dyscalculia, dan pendekatan visual"*).
- `teaching_styles`: JSON / Array string (misal: `["Visual", "Kinestetik", "Sabar & Bertahap", "Struktur Konseptual"]`).
- `max_student_capacity`: Integer nullable (kapasitas maksimum bimbingan/murid per periode).

*(Catatan: Relasi `employee_subjects` sudah ada pada sistem untuk memetakan guru dengan mata pelajaran).*

---

## 3. Relasi Eloquent pada Model `Employee`
- `subjects()`: `BelongsToMany(Subject::class, 'employee_subjects')` (sudah ada).
- `gradeLevels()`: `BelongsToMany(GradeLevel::class, 'employee_grade_levels')`.
- `topicLevels()`: `BelongsToMany(TopicLevel::class, 'employee_topic_levels')->withPivot('notes')`.
- Scope `scopeTeachingSubject($query, $subjectId)`.
- Scope `scopeTeachingGrade($query, $gradeLevelId)`.
- Scope `scopeTeachingTopicLevel($query, $topicLevelId)`.

---

## 4. Service Layer: `TeacherProfileService`
Menyediakan method:
1. `getTeacherProfile(Employee $employee): array`: Mengambil data profil lengkap, daftar mapel, jenjang kelas, dan level materi yang dikuasai.
2. `syncCompetencies(Employee $employee, array $data): Employee`:
   - Sinkronisasi `subjects` (array subject_ids).
   - Sinkronisasi `gradeLevels` (array grade_level_ids).
   - Sinkronisasi `topicLevels` (array topic_level_ids).
   - Update `specialization_notes`, `teaching_styles`, `max_student_capacity`.
3. `findEligibleTeachers(array $filters): Collection`:
   - Algoritma pencocokan fleksibel untuk menemukan guru yang cocok:
     - Filter `subject_id` (opsional)
     - Filter `grade_level_id` (opsional)
     - Filter `topic_level_id` (opsional)
     - Filter `branch_id` (opsional)
   - Menghasilkan daftar kandidat guru dengan indikator skor kecocokan (*match score*).

---

## 5. Controller & Web Routing
- Prefix: `/academic/teachers`
- `GET /academic/teachers/{employee}/competencies`: Menampilkan data profil keahlian guru.
- `POST /academic/teachers/{employee}/competencies`: Menyimpan/memperbarui profil keahlian guru.
- `GET /academic/teachers/match-query`: Endpoint pencarian guru rekomendasi berdasarkan mapel, tingkatan, dan level materi.

---

## 6. Antarmuka Pengguna (UI)
1. Tab / Modal **"Profil Keahlian Guru"** pada halaman Master Guru / Detail Karyawan:
   - Checkbox / Chip selector Mata Pelajaran yang dikuasai.
   - Checkbox / Chip selector Tingkatan Kelas yang diajar.
   - Tree / Checklist Level Pembagian Materi (berdasarkan mapel & tingkatan yang dipilih).
   - Input Tag / Multi-select Gaya Ajar & Catatan Spesialisasi.
2. Badge ringkasan keahlian pada tabel daftar guru.

