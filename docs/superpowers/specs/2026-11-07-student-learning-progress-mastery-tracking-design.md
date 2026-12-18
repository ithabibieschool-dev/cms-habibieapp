# Spesifikasi Desain: Layer 4 - Report Progress Belajar Mengajar Siswa (Mastery Learning Progress Tracking)

## 1. Pendahuluan
Melengkapi Layer 1 (Struktur Akademik Berjenjang), Layer 2 (Profiling Keahlian Guru), dan Layer 3 (Asesmen Diagnostik Trial Class & Rekomendasi Guru), **Layer 4** hadir sebagai sistem pelaporan dan pelacakan perkembangan belajar mengajar siswa (*Mastery Learning Tracking*):
1. Melacak penguasaan setiap unit kompetensi materi (`TopicLevel`) untuk setiap siswa terdaftar.
2. Mencatat guru yang mengampu/memverifikasi ketercapaian, tanggal tuntas, nilai skor evaluasi, dan catatan kualitatif perkembangan.
3. Mengintegrasikan hasil asesmen awal saat trial class menjadi *baseline* penguasaan materi siswa.
4. Menyediakan visualisasi pohon penguasaan materi (*Mastery Tree*) di profil siswa (`Student/Show.tsx`) yang transparan bagi guru, wali kelas, dan orang tua.

---

## 2. Skema Basis Data

### Tabel Baru `student_level_progress`
- `id`: Primary key.
- `student_id`: Foreign key ke `students` (cascadeOnDelete).
- `subject_id`: Foreign key ke `subjects` (cascadeOnDelete).
- `grade_level_id`: Foreign key ke `grade_levels` (cascadeOnDelete).
- `subject_topic_id`: Foreign key ke `subject_topics` (cascadeOnDelete).
- `topic_level_id`: Foreign key ke `topic_levels` (cascadeOnDelete).
- `employee_id`: Foreign key ke `employees` (nullable - guru pengajar/verifikator level).
- `academic_year_id`: Foreign key ke `academic_years` (nullable).
- `status`: Enum (`belum_mulai`, `sedang_belajar`, `tuntas`, `remedial`) - default `sedang_belajar`.
- `mastery_score`: Decimal(5,2) nullable (0 - 100).
- `started_at`: Date nullable.
- `completed_at`: Date nullable.
- `teacher_notes`: Text nullable (catatan perkembangan materi dari guru).
- `timestamps`.
- Index unik komposit: `unique(['student_id', 'topic_level_id'], 'stu_topic_lvl_uniq')`.

---

## 3. Relasi Eloquent

### Pada Model `Student`:
- `levelProgress(): HasMany(StudentLevelProgress::class)`
- `scopeMasteredLevels($query)`: Filter level berstatus `tuntas`.
- `scopeInProgressLevels($query)`: Filter level berstatus `sedang_belajar`.

### Pada Model `StudentLevelProgress`:
- `student(): BelongsTo(Student::class)`
- `subject(): BelongsTo(Subject::class)`
- `gradeLevel(): BelongsTo(GradeLevel::class)`
- `topic(): BelongsTo(SubjectTopic::class, 'subject_topic_id')`
- `level(): BelongsTo(TopicLevel::class, 'topic_level_id')`
- `teacher(): BelongsTo(Employee::class, 'employee_id')`
- `academicYear(): BelongsTo(AcademicYear::class)`

---

## 4. Service Layer: `StudentMasteryProgressService`
- `getStudentProgressReport(Student $student): array`:
  - Mengambil data ringkasan KPI penguasaan materi:
    - Total level tuntas.
    - Total level sedang dipelajari.
    - Persentase tuntas per mata pelajaran.
    - Rata-rata skor evaluasi.
  - Mengelompokkan materi per mata pelajaran dan topik beserta status levelnya.
- `updateLevelProgress(Student $student, int $topicLevelId, array $data): StudentLevelProgress`:
  - Membuat atau mengupdate record progress siswa untuk suatu level materi (`status`, `mastery_score`, `completed_at`, `teacher_notes`, `employee_id`).
- `initializeBaselineFromTrialClass(Student $student, TrialClass $trialClass): void`:
  - Mengonversi data diagnostik trial class:
    - Level saat trial diobservasi $\rightarrow$ status `tuntas` (baseline).
    - Level rekomendasi $\rightarrow$ status `sedang_belajar` dengan penugasan `employee_id` guru terpilih.

---

## 5. Controller & Web Routing
- `GET /students/{student}/mastery-progress`: Endpoint data JSON laporan progress penguasaan materi siswa.
- `POST /students/{student}/mastery-progress`: Endpoint simpan/update status penguasaan level materi oleh guru.

---

## 6. Antarmuka Pengguna (UI)
- Tab baru **"🌳 Progres Materi"** pada halaman profil detail siswa (`resources/js/Pages/Student/Show.tsx`):
  - Ringkasan KPI cards (Level Tuntas, Sedang Belajar, Rata-rata Skor).
  - Peta Pohon Kurikulum & Penguasaan (Mastery Tree) per Mapel & Topik.
  - Modal Interaktif bagi Guru/Wali Kelas untuk memperbarui status level materi, memberikan nilai, dan mengisi catatan capaian.

