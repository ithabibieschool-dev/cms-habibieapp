<?php

namespace App\Services;

use App\Models\AcademicYear;
use App\Models\Employee;
use App\Models\EvaluationCriterion;
use App\Models\Schedule;
use App\Models\SchoolClass;
use App\Models\Student;
use App\Models\StudentEvaluationScore;
use App\Models\StudentPortfolio;
use App\Models\StudentProgressEvaluation;
use App\Models\Subject;
use App\Models\TeachingJournal;
use Carbon\Carbon;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class TeachingJournalService
{
    public const TAG_SCORES = [
        'sangat_aktif' => 95,
        'paham_mandiri' => 85,
        'perlu_bimbingan' => 65,
    ];

    public const MONTH_NAMES = [
        1 => 'Januari',
        2 => 'Februari',
        3 => 'Maret',
        4 => 'April',
        5 => 'Mei',
        6 => 'Juni',
        7 => 'Juli',
        8 => 'Agustus',
        9 => 'September',
        10 => 'Oktober',
        11 => 'November',
        12 => 'Desember',
    ];

    /**
     * Mengambil data halaman Jurnal Mengajar & Evaluasi Suara untuk guru atau admin.
     */
    public function getPageData(?Employee $employee, bool $isAdmin, array $filters = []): array
    {
        $academicYear = AcademicYear::where('is_active', true)->first()
            ?? AcademicYear::latest('id')->first();

        $classesQuery = SchoolClass::with('gradeLevel:id,name')->orderBy('name');
        $allowedClassIds = [];
        if (!$isAdmin) {
            $allowedClassIds = $employee ? $employee->getAuthorizedClassIds($academicYear?->id) : [];
            $classesQuery->whereIn('id', $allowedClassIds ?: [0]);
        }
        $classes = $classesQuery->get(['id', 'academic_year_id', 'grade_level_id', 'homeroom_teacher_id', 'name']);

        $requestedClassId = isset($filters['school_class_id']) && $filters['school_class_id'] !== ''
            ? (int) $filters['school_class_id']
            : null;

        if (!$isAdmin && $requestedClassId !== null && !in_array($requestedClassId, $allowedClassIds, true)) {
            abort(403, 'Anda tidak memiliki jadwal mengajar atau otorisasi pada kelas ini.');
        }

        $selectedClassId = $requestedClassId ?? ($classes->first()?->id ?? null);

        $subjectsQuery = Subject::where('is_active', true)->orderBy('name');
        if (!$isAdmin && $employee && $selectedClassId) {
            $allowedSubjectIds = $employee->getAuthorizedSubjectIds($selectedClassId, $academicYear?->id);
            $subjectsQuery->whereIn('id', $allowedSubjectIds ?: [0]);
        }
        $subjects = $subjectsQuery->get(['id', 'code', 'name']);

        $selectedSubjectId = isset($filters['subject_id']) && $filters['subject_id'] !== ''
            ? (int) $filters['subject_id']
            : ($subjects->first()?->id ?? null);

        $isLocked = !empty($filters['lock_class']) || !empty($filters['teaching_schedule_id']);
        if ($isLocked && $selectedClassId) {
            $classes = $classes->where('id', $selectedClassId)->values();
            if ($selectedSubjectId && $subjects->contains('id', $selectedSubjectId)) {
                $subjects = $subjects->where('id', $selectedSubjectId)->values();
            }
        }

        $lockedSession = [
            'is_locked' => $isLocked && $selectedClassId !== null,
            'teaching_schedule_id' => !empty($filters['teaching_schedule_id']) ? (int) $filters['teaching_schedule_id'] : null,
        ];

        $selectedDate = $filters['journal_date'] ?? Carbon::today()->toDateString();

        if ($selectedClassId && $selectedSubjectId) {
            $participantIds = app(AcademicPlacementService::class)->getParticipantStudentIdsForClassSubject(
                $selectedClassId,
                $selectedSubjectId,
                $academicYear?->id
            );
            $students = Student::whereIn('id', $participantIds ?: [0])
                ->where('status', 'aktif')
                ->orderBy('name')
                ->get(['id', 'nis', 'nisn', 'name', 'gender']);
        } elseif ($selectedClassId) {
            $students = Student::where('current_class_id', $selectedClassId)
                ->where('status', 'aktif')
                ->orderBy('name')
                ->get(['id', 'nis', 'nisn', 'name', 'gender']);
        } else {
            $students = collect();
        }

        $journalsQuery = TeachingJournal::with([
            'schoolClass:id,name',
            'subject:id,code,name',
            'employee:id,name',
            'evaluations.student:id,name,nis',
            'evaluations.criteriaScores.criterion:id,name,code,weight',
        ])
            ->latest('journal_date')
            ->latest('id');

        if ($selectedClassId) {
            $journalsQuery->where('school_class_id', $selectedClassId);
        }
        if (!$isAdmin && $employee) {
            $journalsQuery->where('employee_id', $employee->id);
        }

        $recentJournals = $journalsQuery->limit(25)->get()->map(function (TeachingJournal $j) {
            return array_merge($j->toArray(), [
                'documentation_photo_url' => $j->documentation_photo
                    ? Storage::disk('public')->url($j->documentation_photo)
                    : null,
            ]);
        });

        // Kriteria Evaluasi Siswa (Semua untuk Admin agar dapat dikelola, atau hanya aktif untuk Guru)
        $criteriaQuery = EvaluationCriterion::orderBy('order')->orderBy('id');
        if (!$isAdmin) {
            $criteriaQuery->where('is_active', true);
        }
        $evaluationCriteria = $criteriaQuery->get();

        // Kompilasi hierarki laporan untuk siswa yang dipilih atau siswa pertama di kelas
        $previewStudentId = isset($filters['student_id']) && $filters['student_id'] !== ''
            ? (int) $filters['student_id']
            : ($students->first()?->id ?? null);
        $previewStudent = $previewStudentId
            ? ($students->firstWhere('id', $previewStudentId) ?? $students->first())
            : null;
        $classReportPreview = $previewStudent
            ? $this->getStudentProgressHierarchy($previewStudent->id)
            : ['daily_feed' => [], 'weekly_compilation' => [], 'monthly_summary' => []];

        return [
            'classes' => $classes,
            'subjects' => $subjects,
            'students' => $students,
            'recentJournals' => $recentJournals,
            'classReportPreview' => $classReportPreview,
            'previewStudent' => $previewStudent,
            'evaluationCriteria' => $evaluationCriteria,
            'lockedSession' => $lockedSession,
            'filters' => [
                'school_class_id' => $selectedClassId,
                'subject_id' => $selectedSubjectId,
                'journal_date' => $selectedDate,
                'student_id' => $previewStudent?->id,
            ],
        ];
    }

    /**
     * Mengambil data halaman Jurnal Mengajar khusus untuk 1 sesi jadwal mengajar ("Buka Kelas").
     */
    public function getScheduleJournalPageData(Schedule $schedule, string $sessionDate, ?int $studentId = null, bool $isAdmin = false): array
    {
        $schedule->load(['schoolClass.gradeLevel:id,name', 'subject:id,code,name', 'employee:id,name']);

        $classes = $schedule->schoolClass ? collect([$schedule->schoolClass]) : collect();
        $subjects = $schedule->subject ? collect([$schedule->subject]) : collect();

        $participantIds = app(AcademicPlacementService::class)->getParticipantStudentIdsForClassSubject(
            (int) $schedule->school_class_id,
            (int) $schedule->subject_id,
            $schedule->academic_year_id
        );

        $students = Student::whereIn('id', $participantIds ?: [0])
            ->where('status', 'aktif')
            ->orderBy('name')
            ->get(['id', 'nis', 'nisn', 'name', 'gender']);

        $recentJournals = TeachingJournal::with([
            'schoolClass:id,name',
            'subject:id,code,name',
            'employee:id,name',
            'evaluations.student:id,name,nis',
            'evaluations.criteriaScores.criterion:id,name,code,weight',
        ])
            ->where('school_class_id', $schedule->school_class_id)
            ->where('subject_id', $schedule->subject_id)
            ->where(function ($q) use ($schedule) {
                $q->where('teaching_schedule_id', $schedule->id)
                    ->orWhere('employee_id', $schedule->employee_id);
            })
            ->latest('journal_date')
            ->latest('id')
            ->limit(25)
            ->get()
            ->map(function (TeachingJournal $j) {
                return array_merge($j->toArray(), [
                    'documentation_photo_url' => $j->documentation_photo
                        ? Storage::disk('public')->url($j->documentation_photo)
                        : null,
                ]);
            });

        $criteriaQuery = EvaluationCriterion::orderBy('order')->orderBy('id');
        if (!$isAdmin) {
            $criteriaQuery->where('is_active', true);
        }
        $evaluationCriteria = $criteriaQuery->get();

        $previewStudent = $studentId
            ? ($students->firstWhere('id', $studentId) ?? $students->first())
            : $students->first();
        $classReportPreview = $previewStudent
            ? $this->getStudentProgressHierarchy($previewStudent->id)
            : ['daily_feed' => [], 'weekly_compilation' => [], 'monthly_summary' => []];

        $scheduleLabel = trim(
            ucfirst((string) $schedule->day_of_week)
            . ' ' . substr((string) $schedule->start_time, 0, 5)
            . '-' . substr((string) $schedule->end_time, 0, 5)
        );

        return [
            'classes' => $classes,
            'subjects' => $subjects,
            'students' => $students,
            'recentJournals' => $recentJournals,
            'classReportPreview' => $classReportPreview,
            'previewStudent' => $previewStudent,
            'evaluationCriteria' => $evaluationCriteria,
            'lockedSession' => [
                'is_locked' => true,
                'teaching_schedule_id' => $schedule->id,
                'schedule_label' => $scheduleLabel,
                'teacher_name' => $schedule->employee?->name,
            ],
            'filters' => [
                'school_class_id' => (int) $schedule->school_class_id,
                'subject_id' => (int) $schedule->subject_id,
                'journal_date' => $sessionDate,
                'student_id' => $previewStudent?->id,
            ],
        ];
    }

    /**
     * Menyimpan Jurnal Mengajar Harian beserta Evaluasi Progres Suara Siswa.
     */
    public function storeJournal(array $data, Employee $teacher, ?UploadedFile $photo = null): TeachingJournal
    {
        return DB::transaction(function () use ($data, $teacher, $photo) {
            $academicYear = AcademicYear::where('is_active', true)->first()
                ?? AcademicYear::latest('id')->firstOrFail();

            $photoPath = null;
            if ($photo && $photo->isValid()) {
                $photoPath = $photo->store('teaching-journals', 'public');
            }

            $journal = TeachingJournal::create([
                'academic_year_id' => $academicYear->id,
                'school_class_id' => (int) $data['school_class_id'],
                'subject_id' => (int) $data['subject_id'],
                'employee_id' => $teacher->id,
                'teaching_schedule_id' => $data['teaching_schedule_id'] ?? null,
                'journal_date' => $data['journal_date'],
                'start_time' => $data['start_time'] ?? null,
                'end_time' => $data['end_time'] ?? null,
                'duration_hours' => (float) ($data['duration_hours'] ?? 1.0),
                'topic' => $data['topic'],
                'module_achievement' => $data['module_achievement'] ?? null,
                'class_obstacles' => $data['class_obstacles'] ?? null,
                'documentation_photo' => $photoPath,
                'class_narrative_raw' => $data['class_narrative_raw'] ?? null,
                'is_published_to_parents' => isset($data['is_published_to_parents'])
                    ? (bool) $data['is_published_to_parents']
                    : true,
            ]);

            $evaluations = $data['evaluations'] ?? [];
            if (!empty($evaluations)) {
                $studentIds = array_column($evaluations, 'student_id');
                $studentNamesById = Student::whereIn('id', $studentIds)->pluck('name', 'id');

                foreach ($evaluations as $evalItem) {
                    $studentId = (int) $evalItem['student_id'];
                    $studentName = $studentNamesById[$studentId] ?? 'Siswa';
                    $rawVoice = trim((string) ($evalItem['raw_voice_transcript'] ?? ''));
                    $tag = $evalItem['achievement_tag'] ?? ($rawVoice !== '' ? $this->inferAchievementTagFromText($rawVoice) : 'paham_mandiri');

                    $formal = trim((string) ($evalItem['formal_narrative'] ?? ''));
                    if ($formal === '') {
                        $formal = $this->cleanSpokenToFormalNarrative($rawVoice, $studentName, $tag);
                    }

                    $score = isset($evalItem['comprehension_score'])
                        ? (int) $evalItem['comprehension_score']
                        : (self::TAG_SCORES[$tag] ?? 85);

                    // Kalkulasi skor terbobot dan kompilasi narasi per poin evaluasi kriteria
                    $criteriaScoresData = $evalItem['criteria_scores'] ?? [];
                    if (!empty($criteriaScoresData)) {
                        $critIds = array_filter(array_map('intval', array_column($criteriaScoresData, 'evaluation_criterion_id')));
                        $criteriaMap = EvaluationCriterion::whereIn('id', $critIds)->get()->keyBy('id');

                        $totalWeighted = 0.0;
                        $totalWeight = 0.0;
                        $pointNarratives = [];

                        foreach ($criteriaScoresData as $cs) {
                            $cId = (int) ($cs['evaluation_criterion_id'] ?? 0);
                            $cScore = max(0, min(100, (int) ($cs['score'] ?? 0)));
                            $weight = isset($criteriaMap[$cId]) ? (float) $criteriaMap[$cId]->weight : 1.0;
                            $critObj = $criteriaMap[$cId] ?? null;

                            $totalWeighted += ($cScore * $weight);
                            $totalWeight += $weight;

                            $narrative = trim((string) ($cs['narrative'] ?? ''));
                            if ($narrative === '' && $critObj) {
                                $narrative = $this->generateCriterionNarrative($critObj, $cScore, $studentName);
                            }

                            if ($narrative !== '') {
                                $critName = $critObj?->name ?? 'Kriteria';
                                $pointNarratives[] = "[{$critName}]: {$narrative}";
                            }
                        }

                        if ($totalWeight > 0) {
                            $score = (int) round($totalWeighted / $totalWeight);

                            if (!isset($evalItem['achievement_tag']) || $evalItem['achievement_tag'] === '') {
                                if ($score >= 90) {
                                    $tag = 'sangat_aktif';
                                } elseif ($score >= 75) {
                                    $tag = 'paham_mandiri';
                                } else {
                                    $tag = 'perlu_bimbingan';
                                }
                            }
                        }

                        // Jika narasi per poin diisi, kompilasikan sebagai narasi formal terpadu
                        if (!empty($pointNarratives) && (empty($formal) || $formal === $this->cleanSpokenToFormalNarrative('', $studentName, $tag))) {
                            $formal = implode(' ', $pointNarratives);
                        }
                    }

                    $progressEval = StudentProgressEvaluation::updateOrCreate(
                        [
                            'teaching_journal_id' => $journal->id,
                            'student_id' => $studentId,
                        ],
                        [
                            'achievement_tag' => $tag,
                            'raw_voice_transcript' => $rawVoice ?: null,
                            'formal_narrative' => $formal,
                            'comprehension_score' => $score,
                        ]
                    );

                    if (!empty($criteriaScoresData)) {
                        $progressEval->criteriaScores()->delete();

                        foreach ($criteriaScoresData as $cs) {
                            $cId = (int) ($cs['evaluation_criterion_id'] ?? 0);
                            if ($cId > 0) {
                                $cScore = max(0, min(100, (int) ($cs['score'] ?? 0)));
                                $critObj = $criteriaMap[$cId] ?? null;
                                $narrative = trim((string) ($cs['narrative'] ?? ''));
                                if ($narrative === '' && $critObj) {
                                    $narrative = $this->generateCriterionNarrative($critObj, $cScore, $studentName);
                                }

                                $progressEval->criteriaScores()->create([
                                    'evaluation_criterion_id' => $cId,
                                    'score' => $cScore,
                                    'narrative' => $narrative ?: null,
                                    'notes' => $cs['notes'] ?? null,
                                ]);
                            }
                        }
                    }
                }
            }

            return $journal->load(['evaluations.student', 'evaluations.criteriaScores.criterion']);
        });
    }

    /**
     * Membersihkan transkrip bahasa lisan menjadi narasi evaluasi formal yang rapi untuk laporan orang tua.
     */
    public function cleanSpokenToFormalNarrative(string $rawTranscript, ?string $studentName = null, string $achievementTag = 'paham_mandiri'): string
    {
        $clean = trim($rawTranscript);
        $displayName = $studentName ? trim($studentName) : 'Siswa';

        if ($clean === '') {
            return match ($achievementTag) {
                'sangat_aktif' => "Ananda {$displayName} mengikuti kegiatan pembelajaran dengan sangat aktif, antusias, dan mampu menguasai materi dengan sangat baik.",
                'perlu_bimbingan' => "Ananda {$displayName} mengikuti sesi pembelajaran dengan baik, namun masih memerlukan bimbingan dan pendampingan lebih lanjut untuk memperdalam pemahaman materi.",
                default => "Ananda {$displayName} telah memahami materi pembelajaran secara mandiri dan menuntaskan latihan dengan baik.",
            };
        }

        // 1. Hapus kata pengisi lisan (filler words)
        $fillerPatterns = [
            '/\b(eh|ehm|hmm|umm|anu|gitu|kayak|sih|dong|deh|nih|tuh|kok)\b/iu',
        ];
        $clean = preg_replace($fillerPatterns, '', $clean) ?? $clean;

        // 2. Konversi frasa dan kata tidak baku menjadi bahasa Indonesia formal
        $replacements = [
            '/\b(ngerti|paham)\s+banget\b/iu' => 'memahami materi dengan sangat baik',
            '/\baktif\s+banget\b/iu' => 'sangat aktif',
            '/\bcepat\s+banget\b/iu' => 'sangat cepat',
            '/\b(udah|sdh|udh)\b/iu' => 'telah',
            '/\b(belom|blm)\b/iu' => 'belum',
            '/\b(nggak|gak|ga|enggak|kagak)\b/iu' => 'tidak',
            '/\b(banget|bgt)\b/iu' => 'sangat',
            '/\b(bikin|buat)\s+(percobaan|eksperimen|proyek|tugas|karya)\b/iu' => 'membuat $2',
            '/\b(bikin)\b/iu' => 'membuat',
            '/\b(nanya|tanya-tanya)\b/iu' => 'bertanya',
            '/\b(ngerti)\b/iu' => 'memahami',
            '/\b(pakai|pake)\b/iu' => 'menggunakan',
            '/\b(hitung|ngitung)\b/iu' => 'menghitung',
            '/\b(ngerjain|kerjain)\b/iu' => 'mengerjakan',
            '/\b(gimana)\b/iu' => 'bagaimana',
            '/\b(kalo|kalau)\b/iu' => 'apabila',
            '/\b(sama)\b/iu' => 'dengan',
            '/\b(udah\s+bisa)\b/iu' => 'telah mampu',
        ];

        foreach ($replacements as $pattern => $replacement) {
            $clean = preg_replace($pattern, $replacement, $clean) ?? $clean;
        }

        // Bersihkan spasi berlebih dan kata penghubung awal kalimat seperti "sedangkan", "lalu"
        $clean = preg_replace('/\s+/', ' ', $clean) ?? $clean;
        $clean = trim($clean, " \t\n\r\0\x0B,;-");
        $clean = preg_replace('/^(sedangkan|sementara\s+itu|lalu|kemudian|terus|dan)\s+/iu', '', $clean) ?? $clean;

        // Pastikan sapaan formal "Ananda [Nama]" di awal kalimat
        $firstName = explode(' ', $displayName)[0];
        if (!preg_match('/^ananda\b/iu', $clean)) {
            if (preg_match('/^' . preg_quote($firstName, '/') . '\b/iu', $clean)) {
                $clean = preg_replace('/^' . preg_quote($firstName, '/') . '\b/iu', "Ananda {$displayName}", $clean, 1) ?? $clean;
            } else {
                $clean = "Ananda {$displayName} " . lcfirst($clean);
            }
        }

        $clean = ucfirst(trim($clean));
        if (!preg_match('/[\.\!\?]$/', $clean)) {
            $clean .= '.';
        }

        return $clean;
    }

    /**
     * Mendeteksi tag capaian cepat (Quick Tag) berdasarkan kata kunci di dalam transkrip suara.
     */
    public function inferAchievementTagFromText(string $text): string
    {
        $lower = mb_strtolower($text);

        if (preg_match('/\b(perlu\s+bimbingan|belum|belom|blm|kesulitan|kurang|bingung|dibantu|masih\s+perlu)\b/u', $lower)) {
            return 'perlu_bimbingan';
        }

        if (preg_match('/\b(sangat\s+aktif|aktif|antusias|bertanya|nanya|cepat|unggul|kritis)\b/u', $lower)) {
            return 'sangat_aktif';
        }

        return 'paham_mandiri';
    }

    /**
     * Mode Narasi Kelas: Memilah rekaman narasi panjang kelas menjadi evaluasi per siswa secara otomatis.
     */
    public function parseClassNarrativeToStudents(int $classId, string $narrative): array
    {
        $students = Student::where('current_class_id', $classId)
            ->where('status', 'aktif')
            ->orderBy('name')
            ->get(['id', 'name', 'nis']);

        // Pecah narasi berdasarkan titik, titik koma, baris baru, atau kata "sedangkan" / "sementara"
        $normalized = preg_replace('/\b(sedangkan|sementara\s+itu)\b/iu', '. $1', $narrative) ?? $narrative;
        $clauses = preg_split('/[\.\;\!\?\n]+/u', $normalized) ?: [];
        $clauses = array_values(array_filter(array_map('trim', $clauses), fn ($c) => $c !== ''));

        $mapped = [];

        foreach ($students as $student) {
            $nameParts = array_values(array_filter(
                explode(' ', strtolower($student->name)),
                fn ($part) => strlen($part) >= 3
            ));

            $matchedClauses = [];
            foreach ($clauses as $clause) {
                $lowerClause = strtolower($clause);
                foreach ($nameParts as $token) {
                    if (preg_match('/\b' . preg_quote($token, '/') . '\b/u', $lowerClause)) {
                        $matchedClauses[] = $clause;
                        break;
                    }
                }
            }

            if (!empty($matchedClauses)) {
                $rawCombined = implode('. ', $matchedClauses);
                $tag = $this->inferAchievementTagFromText($rawCombined);
                $formal = $this->cleanSpokenToFormalNarrative($rawCombined, $student->name, $tag);

                $mapped[] = [
                    'student_id' => $student->id,
                    'student_name' => $student->name,
                    'achievement_tag' => $tag,
                    'raw_voice_transcript' => $rawCombined,
                    'formal_narrative' => $formal,
                    'comprehension_score' => self::TAG_SCORES[$tag] ?? 85,
                ];
            }
        }

        return $mapped;
    }

    /**
     * Menghasilkan Hierarki Pelaporan Progres Otomatis (Harian, Mingguan, Bulanan) untuk seorang siswa.
     */
    public function getStudentProgressHierarchy(int $studentId): array
    {
        $evaluations = StudentProgressEvaluation::with([
            'teachingJournal.subject:id,code,name',
            'teachingJournal.employee:id,name',
            'teachingJournal.schoolClass:id,name',
            'criteriaScores.criterion:id,name,code,weight',
        ])
            ->where('student_id', $studentId)
            ->whereHas('teachingJournal', fn ($q) => $q->where('is_published_to_parents', true))
            ->get()
            ->sortByDesc(fn (StudentProgressEvaluation $e) => $e->teachingJournal?->journal_date?->format('Y-m-d') . '_' . $e->id)
            ->values();

        // 1. LAPORAN HARIAN (Daily Feed)
        $dailyFeed = $evaluations->take(30)->map(function (StudentProgressEvaluation $eval) {
            $journal = $eval->teachingJournal;
            $dateStr = $journal?->journal_date instanceof Carbon
                ? $journal->journal_date->format('Y-m-d')
                : (string) $journal?->journal_date;

            return [
                'id' => $eval->id,
                'journal_id' => $journal?->id,
                'journal_date' => $dateStr,
                'subject_name' => $journal?->subject?->name ?? 'Umum',
                'teacher_name' => $journal?->employee?->name ?? 'Fasilitator',
                'class_name' => $journal?->schoolClass?->name ?? '-',
                'topic' => $journal?->topic ?? '-',
                'module_achievement' => $journal?->module_achievement,
                'documentation_photo_url' => $journal?->documentation_photo
                    ? Storage::disk('public')->url($journal->documentation_photo)
                    : null,
                'achievement_tag' => $eval->achievement_tag,
                'formal_narrative' => $eval->formal_narrative,
                'comprehension_score' => (int) $eval->comprehension_score,
                'criteria_scores' => $eval->criteriaScores->map(fn ($cs) => [
                    'criterion_id' => $cs->evaluation_criterion_id,
                    'criterion_name' => $cs->criterion?->name ?? 'Kriteria',
                    'criterion_code' => $cs->criterion?->code,
                    'weight' => (float) ($cs->criterion?->weight ?? 0),
                    'score' => (int) $cs->score,
                    'narrative' => $cs->narrative,
                    'notes' => $cs->notes,
                ])->values()->all(),
            ];
        })->values()->all();

        // 2. LAPORAN MINGGUAN (Weekly Compilation: Rekap Materi Tuntas & Grafik Pemahaman)
        $weeklyGroups = $evaluations->groupBy(function (StudentProgressEvaluation $eval) {
            $date = Carbon::parse($eval->teachingJournal?->journal_date ?? now());
            return $date->format('o-\WW');
        });

        $weeklyCompilation = [];
        foreach ($weeklyGroups->take(8) as $weekKey => $items) {
            $firstDate = Carbon::parse($items->first()->teachingJournal?->journal_date ?? now());
            $weekStart = $firstDate->copy()->startOfWeek()->format('d M Y');
            $weekEnd = $firstDate->copy()->endOfWeek()->format('d M Y');

            $completedModules = $items->map(function (StudentProgressEvaluation $e) {
                $mod = $e->teachingJournal?->module_achievement ?: $e->teachingJournal?->topic;
                $subj = $e->teachingJournal?->subject?->name;
                return $mod ? "{$subj}: {$mod}" : null;
            })->filter()->unique()->values()->all();

            $avgComprehension = (int) round($items->avg('comprehension_score') ?? 85);

            $weeklyCompilation[] = [
                'week_key' => $weekKey,
                'week_label' => "Pekan {$weekStart} – {$weekEnd}",
                'total_sessions' => $items->count(),
                'completed_modules' => $completedModules,
                'average_comprehension' => $avgComprehension,
                'tags_breakdown' => [
                    'sangat_aktif' => $items->where('achievement_tag', 'sangat_aktif')->count(),
                    'paham_mandiri' => $items->where('achievement_tag', 'paham_mandiri')->count(),
                    'perlu_bimbingan' => $items->where('achievement_tag', 'perlu_bimbingan')->count(),
                ],
            ];
        }

        // 3. LAPORAN BULANAN (Monthly Comprehensive Summary: Perkembangan Kompetensi & Portofolio)
        $monthlyGroups = $evaluations->groupBy(function (StudentProgressEvaluation $eval) {
            $date = Carbon::parse($eval->teachingJournal?->journal_date ?? now());
            return $date->format('Y-m');
        });

        $portfoliosByMonth = StudentPortfolio::where('student_id', $studentId)
            ->get(['id', 'title', 'category', 'activity_date', 'status'])
            ->groupBy(fn ($p) => Carbon::parse($p->activity_date ?? now())->format('Y-m'));

        $monthlySummary = [];
        foreach ($monthlyGroups->take(6) as $ym => $items) {
            [$y, $m] = explode('-', $ym);
            $monthName = self::MONTH_NAMES[(int) $m] ?? $m;
            $avgComp = (int) round($items->avg('comprehension_score') ?? 85);
            $monthPortfolios = $portfoliosByMonth->get($ym, collect());

            $subjectBreakdown = $items->groupBy(fn ($e) => $e->teachingJournal?->subject?->name ?? 'Umum')
                ->map(fn ($subItems, $subName) => [
                    'subject' => $subName,
                    'sessions_count' => $subItems->count(),
                    'comprehension_score' => (int) round($subItems->avg('comprehension_score') ?? 85),
                ])->values()->all();

            $monthlySummary[] = [
                'month_key' => $ym,
                'month_label' => "{$monthName} {$y}",
                'total_sessions' => $items->count(),
                'average_comprehension' => $avgComp,
                'subject_competencies' => $subjectBreakdown,
                'portfolios_count' => $monthPortfolios->count(),
                'portfolio_titles' => $monthPortfolios->pluck('title')->all(),
                'executive_summary' => sprintf(
                    'Sepanjang bulan %s %s, Ananda telah mengikuti %d sesi pembelajaran terstruktur dengan rata-rata indeks pemahaman %d%% dan menghasilkan %d karya portofolio.',
                    $monthName,
                    $y,
                    $items->count(),
                    $avgComp,
                    $monthPortfolios->count()
                ),
            ];
        }

        return [
            'daily_feed' => $dailyFeed,
            'weekly_compilation' => $weeklyCompilation,
            'monthly_summary' => $monthlySummary,
        ];
    }

    /**
     * Menghasilkan teks narasi evaluasi per kriteria secara otomatis berdasarkan skor dan templat kriteria.
     */
    public function generateCriterionNarrative(EvaluationCriterion $criterion, int $score, string $studentName = 'Siswa'): string
    {
        $displayName = trim($studentName) ?: 'Siswa';
        $template = trim((string) ($criterion->default_narrative_template ?? ''));

        if ($template !== '') {
            $replaced = str_replace(
                [':student', '{student}', ':criterion', '{criterion}', ':score', '{score}'],
                [$displayName, $displayName, $criterion->name, $criterion->name, (string) $score, (string) $score],
                $template
            );
            return $replaced;
        }

        // Templat dinamis bawaan berdasarkan skor capaian
        if ($score >= 90) {
            return "Ananda {$displayName} menunjukkan capaian {$criterion->name} yang sangat baik, konsisten, dan melampaui target pembelajaran.";
        }

        if ($score >= 75) {
            return "Ananda {$displayName} menunjukkan capaian {$criterion->name} yang baik dan memenuhi standar kompetensi yang diharapkan.";
        }

        return "Ananda {$displayName} masih memerlukan pendampingan dan latihan tambahan untuk meningkatkan aspek {$criterion->name}.";
    }
}

