# Spesifikasi Desain: Layer 3 - Asesmen Diagnostik Siswa Saat Trial Class & Rekomendasi Multi-Guru

## 1. Pendahuluan
Pada Layer 1 (Struktur Akademik Berjenjang) dan Layer 2 (Profiling Keahlian Guru), sistem telah memiliki:
- Struktur kurikulum dari tingkatan hingga ke unit kompetensi terkecil (`SubjectTopic` & `TopicLevel`).
- Database profil keahlian guru yang menguasai multi-mapel, multi-tingkatan, dan spesifik level materi yang sanggup diajarkan.

Pada **Layer 3**, sistem mengintegrasikan kedua layer tersebut ke dalam siklus **Trial Class & Observasi Diagnostik Calon Siswa**:
1. Menilai kondisi riil kemampuan calon siswa (level saat ini) dan menentukan tingkatan serta level materi yang paling cocok untuk dipelajari.
2. Memberikan rekomendasi multi-guru yang cocok berdasarkan profil kompetensi guru pada Layer 2.

---

## 2. Skema Basis Data

### 2.1. Tabel Baru `trial_class_diagnostics`
- `id`: Primary key.
- `trial_class_id`: Foreign key ke `trial_classes` (cascadeOnDelete).
- `subject_id`: Foreign key ke `subjects` (cascadeOnDelete).
- `current_grade_level_id`: Foreign key ke `grade_levels` (nullable - jenjang usia/sekolah saat ini).
- `recommended_grade_level_id`: Foreign key ke `grade_levels` (jenjang/tingkatan materi yang cocok dipelajari).
- `subject_topic_id`: Foreign key ke `subject_topics` (pembagian materi yang diobservasi).
- `current_topic_level_id`: Foreign key ke `topic_levels` (level penguasaan anak saat ini).
- `recommended_topic_level_id`: Foreign key ke `topic_levels` (level materi yang direkomendasikan untuk diajarkan).
- `diagnostic_score`: Float/decimal nullable (skor asesmen 0-100).
- `observer_notes`: Text nullable (catatan observasi guru/konselor).
- `timestamps`.

### 2.2. Tabel Baru `trial_class_teacher_recommendations`
- `id`: Primary key.
- `trial_class_id`: Foreign key ke `trial_classes` (cascadeOnDelete).
- `employee_id`: Foreign key ke `employees` (cascadeOnDelete).
- `subject_id`: Foreign key ke `subjects` (nullable).
- `match_score`: Integer (persentase kecocokan 0-100).
- `match_reasons`: JSON/text (alasan kecocokan penguasaan mapel, tingkatan, level materi, & gaya ajar).
- `is_selected`: Boolean (default false - apakah guru ini ditetapkan sebagai pengajar siswa).
- `notes`: Text nullable.
- `timestamps`.
- Index unik: `unique(['trial_class_id', 'employee_id', 'subject_id'], 'tc_rec_unique')`.

---

## 3. Relasi Eloquent

### Pada Model `TrialClass`:
- `diagnostics(): HasMany(TrialClassDiagnostic::class)`
- `teacherRecommendations(): HasMany(TrialClassTeacherRecommendation::class)`
- `selectedTeachers(): BelongsToMany(Employee::class, 'trial_class_teacher_recommendations')->wherePivot('is_selected', true)`

### Pada Model `TrialClassDiagnostic`:
- `trialClass(): BelongsTo(TrialClass::class)`
- `subject(): BelongsTo(Subject::class)`
- `currentGradeLevel(): BelongsTo(GradeLevel::class, 'current_grade_level_id')`
- `recommendedGradeLevel(): BelongsTo(GradeLevel::class, 'recommended_grade_level_id')`
- `topic(): BelongsTo(SubjectTopic::class, 'subject_topic_id')`
- `currentTopicLevel(): BelongsTo(TopicLevel::class, 'current_topic_level_id')`
- `recommendedTopicLevel(): BelongsTo(TopicLevel::class, 'recommended_topic_level_id')`

---

## 4. Service Layer: `TrialClassDiagnosticService`
- `recordDiagnostics(TrialClass $trialClass, array $items): Collection`:
  - Menyimpan data observasi per mata pelajaran.
  - Memanggil `TeacherCompetencyService::findEligibleTeachers()` untuk mencari guru-guru yang paling cocok.
  - Menyimpan hasil rekomendasi ke tabel `trial_class_teacher_recommendations`.
  - Mengupdate status `TrialClass` menjadi `'selesai'`.
- `selectTeacher(TrialClass $trialClass, int $employeeId, ?int $subjectId = null): TrialClass`:
  - Mengatur `is_selected = true` pada rekomendasi yang bersangkutan.
  - Memperbarui `assigned_teacher_id` pada `TrialClass`.
- `getDiagnosticReport(TrialClass $trialClass): array`:
  - Mengembalikan rekap komprehensif diagnostik & rekomendasi multi-guru.

---

## 5. Controller & Web Routing
- `POST /trial-classes/{trialClass}/diagnostics`: Endpoint simpan observasi diagnostik & kalkulasi rekomendasi multi-guru.
- `POST /trial-classes/{trialClass}/select-teacher`: Endpoint pemilihan guru rekomendasi.
- `GET /trial-classes/{trialClass}/diagnostics`: Endpoint data JSON diagnostik & rekomendasi guru.

