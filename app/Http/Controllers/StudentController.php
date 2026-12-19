<?php

namespace App\Http\Controllers;

use App\Http\Requests\ImportStudentExcelRequest;
use App\Http\Requests\StoreStudentRequest;
use App\Http\Requests\StoreStudentSubjectEnrollmentRequest;
use App\Http\Requests\UpdateStudentRequest;
use App\Models\AdmissionApplication;
use App\Models\ReportCardSubjectGrade;
use App\Models\SchoolClass;
use App\Models\Semester;
use App\Models\Student;
use App\Models\StudentGrade;
use App\Models\StudentProgressEvaluation;
use App\Models\StudentReport;
use App\Models\TrialClass;
use App\Models\TrialClassOffer;
use App\Services\ReportCardService;
use App\Services\StudentCardService;
use App\Services\StudentExcelSyncService;
use App\Services\StudentService;
use Carbon\Carbon;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class StudentController extends Controller
{
    public function __construct(
        protected StudentService $studentService
    ) {}

    /**
     * Display a listing of students (Buku Induk & PPDB).
     */
    public function index(Request $request): Response
    {
        $filters = [
            'search' => $request->query('search', ''),
            'status' => $request->query('status', ''),
            'learning_type' => $request->query('learning_type', ''),
            'class_id' => $request->query('class_id', ''),
            'branch_id' => $request->query('branch_id', ''),
        ];

        $students = $this->studentService->getStudents($filters, 15);
        $stats = $this->studentService->getStats();

        $classes = SchoolClass::with(['gradeLevel', 'branch'])
            ->orderBy('name')
            ->get(['id', 'name', 'grade_level_id', 'school_branch_id']);

        $branches = app(\App\Services\SchoolBranchService::class)->getAllBranches();
        $gradeLevels = \App\Models\GradeLevel::orderBy('level_number')->get(['id', 'name', 'level_number']);

        return Inertia::render('Student/Index', [
            'students' => $students,
            'stats' => $stats,
            'classes' => $classes,
            'gradeLevels' => $gradeLevels,
            'branches' => $branches,
            'filters' => $filters,
        ]);
    }

    /**
     * Store a newly created student in storage.
     */
    public function store(StoreStudentRequest $request): RedirectResponse
    {
        $this->studentService->createStudent($request->validated());

        return redirect()->route('students.index')->with('success', 'Data siswa berhasil didaftarkan ke Buku Induk.');
    }

    /**
     * Display the specified student profile.
     */
    public function show(Request $request, Student $student, StudentCardService $cardService, ReportCardService $reportCardService): Response
    {
        $this->authorize('view', $student);

        $student->load([
            'currentClass.gradeLevel',
            'currentClass.homeroomTeacher.user',
            'gradeLevel',
            'branch',
            'user',
            'parents',
        ]);

        $classes = SchoolClass::with('gradeLevel')
            ->orderBy('name')
            ->get(['id', 'name', 'grade_level_id']);

        // 1. Data kartu pelajar
        $cardData = $cardService->getSingleCardData($student);

        // 2. Riwayat Pendaftaran Asal (Trial Class atau PPDB Online)
        $trialOffer = TrialClassOffer::where('converted_student_id', $student->id)
            ->with([
                'trialClass.assignedTeacher.user',
                'trialClass.assignedTeacher2.user',
                'trialClass.targetGradeLevel',
                'trialClass.room',
                'trialClass.diagnostics.subject',
                'trialClass.diagnostics.topic',
                'trialClass.diagnostics.currentTopicLevel',
                'trialClass.diagnostics.recommendedTopicLevel',
                'trialClass.teacherRecommendations.employee',
                'trialClass.academicYear',
                'creator',
            ])
            ->first();

        $trialClass = $trialOffer?->trialClass;

        if (!$trialClass) {
            $trialClass = TrialClass::where('student_name', $student->name)
                ->orWhere(function ($q) use ($student) {
                    if ($student->phone) $q->where('parent_phone', $student->phone);
                    if ($student->father_phone) $q->orWhere('parent_phone', $student->father_phone);
                    if ($student->email) $q->orWhere('parent_email', $student->email);
                })
                ->with([
                    'assignedTeacher.user',
                    'assignedTeacher2.user',
                    'targetGradeLevel',
                    'room',
                    'diagnostics.subject',
                    'diagnostics.topic',
                    'diagnostics.currentTopicLevel',
                    'diagnostics.recommendedTopicLevel',
                    'teacherRecommendations.employee',
                    'academicYear',
                    'latestOffer.creator',
                ])
                ->latest('id')
                ->first();

            if ($trialClass && !$trialOffer) {
                $trialOffer = $trialClass->latestOffer;
            }
        }

        $admissionApp = AdmissionApplication::where('converted_to_student_id', $student->id)
            ->with(['batch.academicYear', 'targetGradeLevel', 'reviewer'])
            ->first();

        // Format data observasi lembar fisik jika ada
        $obsSheet = $trialClass?->observation_sheet_data ?? [];

        $registration = null;
        if ($trialOffer || $trialClass) {
            $registration = [
                'type' => 'trial_class',
                'type_label' => 'Trial Class & Observasi',
                'offer_number' => $trialOffer?->offer_number,
                'issue_date' => $trialOffer?->issue_date?->format('Y-m-d'),
                'valid_until' => $trialOffer?->valid_until?->format('Y-m-d'),
                'deal_date' => $trialOffer?->deal_date?->format('Y-m-d'),
                'negotiation_status' => $trialOffer?->negotiation_status,
                'payment_scheme' => $trialOffer?->payment_scheme,
                'installment_count' => $trialOffer?->installment_count,
                'down_payment' => (float) ($trialOffer?->down_payment ?? 0),
                'standard_entrance_fee' => (float) ($trialOffer?->standard_entrance_fee ?? 0),
                'standard_monthly_spp' => (float) ($trialOffer?->standard_monthly_spp ?? 0),
                'negotiated_entrance_fee' => (float) ($trialOffer?->negotiated_entrance_fee ?? 0),
                'negotiated_monthly_spp' => (float) ($trialOffer?->negotiated_monthly_spp ?? 0),
                'discount_amount' => (float) ($trialOffer?->discount_amount ?? 0),
                'discount_notes' => $trialOffer?->discount_notes,
                'installment_details' => $trialOffer?->installment_details,
                'contract_file_url' => $trialOffer?->contract_file_url,
                'payment_receipt_urls' => $trialOffer?->payment_receipt_urls,
                'initial_payment_notes' => $trialOffer?->initial_payment_notes,
                'creator_name' => $trialOffer?->creator?->name,
                'trial_class' => $trialClass ? [
                    'id' => $trialClass->id,
                    'registration_number' => $trialClass->registration_number,
                    'trial_date' => ($trialClass->scheduled_date ?? $trialClass->trial_date)?->format('Y-m-d'),
                    'scheduled_time' => ($trialClass->scheduled_time_start ? substr($trialClass->scheduled_time_start, 0, 5) : '') . ($trialClass->scheduled_time_end ? ' - ' . substr($trialClass->scheduled_time_end, 0, 5) : ''),
                    'session_type' => $trialClass->session_type,
                    'status' => $trialClass->status,
                    'recommendation' => $trialClass->recommendation,
                    'teacher_name' => $trialClass->assignedTeacher?->name,
                    'teacher_academic' => $trialClass->assignedTeacher ? [
                        'id' => $trialClass->assignedTeacher->id,
                        'name' => $trialClass->assignedTeacher->name,
                        'nip' => $trialClass->assignedTeacher->nip,
                    ] : null,
                    'teacher_playground' => $trialClass->assignedTeacher2 ? [
                        'id' => $trialClass->assignedTeacher2->id,
                        'name' => $trialClass->assignedTeacher2->name,
                        'nip' => $trialClass->assignedTeacher2->nip,
                    ] : null,
                    'room_name' => $trialClass->room?->name,
                    'observation_notes' => $trialClass->teacher_feedback_notes ?? $trialClass->observation_notes,
                    'observation_score' => $trialClass->observation_score,
                    'follow_up_notes' => $trialClass->location_notes ?? $trialClass->follow_up_notes,
                    'target_grade' => $trialClass->targetGradeLevel?->name,
                    'child_interests_notes' => $trialClass->child_interests_notes,
                    'observation_sheet_data' => [
                        'school_status' => $obsSheet['school_status'] ?? null,
                        'shadow_teacher' => !empty($obsSheet['shadow_teacher']),
                        'summary_interests' => $obsSheet['summary_interests'] ?? null,
                        'summary_academic' => $obsSheet['summary_academic'] ?? null,
                        'summary_behavior' => $obsSheet['summary_behavior'] ?? null,
                        'aspects' => $obsSheet['aspects'] ?? [],
                    ],
                    'diagnostics' => $trialClass->diagnostics->map(fn ($d) => [
                        'id' => $d->id,
                        'subject_name' => $d->subject?->name ?? 'Mata Pelajaran',
                        'topic_name' => $d->topic?->name ?? '-',
                        'current_level_name' => $d->currentTopicLevel?->name ?? 'Dasar',
                        'current_level_rank' => $d->currentTopicLevel?->rank_order ?? 1,
                        'recommended_level_name' => $d->recommendedTopicLevel?->name ?? '-',
                        'recommended_level_rank' => $d->recommendedTopicLevel?->rank_order ?? 1,
                        'diagnostic_score' => $d->diagnostic_score,
                        'observer_notes' => $d->observer_notes,
                    ])->values()->toArray(),
                    'recommendations' => $trialClass->teacherRecommendations->map(fn ($r) => [
                        'id' => $r->id,
                        'teacher_name' => $r->employee?->name ?? 'Guru',
                        'match_score' => $r->match_score,
                        'match_reasons' => $r->match_reasons ?? [],
                        'is_selected' => (bool) $r->is_selected,
                    ])->values()->toArray(),
                    'print_url' => route('trial-classes.print-observation', $trialClass->id),
                ] : null,
            ];
        } elseif ($admissionApp) {
            $registration = [
                'type' => 'ppdb',
                'type_label' => 'PPDB Online (Pendaftaran Reguler)',
                'registration_number' => $admissionApp->registration_number,
                'batch_name' => $admissionApp->batch?->name,
                'academic_year' => $admissionApp->batch?->academicYear?->name,
                'target_grade' => $admissionApp->targetGradeLevel?->name,
                'previous_school' => $admissionApp->previous_school,
                'assessment_score' => $admissionApp->assessment_score,
                'reviewer_name' => $admissionApp->reviewer?->name,
                'review_notes' => $admissionApp->review_notes,
                'status' => $admissionApp->status,
                'documents' => $admissionApp->documents,
                'custom_fields' => $admissionApp->custom_fields,
            ];
        }

        // 3. Riwayat Kelas / Rombel (Enrollment History)
        $enrollments = $student->enrollments()
            ->with(['schoolClass.gradeLevel', 'schoolClass.homeroomTeacher', 'academicYear'])
            ->latest('id')
            ->get();

        // 4. Evaluasi & Perkembangan (Jurnal Mengajar Guru + Catatan BK + IEP)
        $evaluations = StudentProgressEvaluation::where('student_id', $student->id)
            ->with([
                'teachingJournal.employee',
                'teachingJournal.subject',
                'teachingJournal.schoolClass',
                'criteriaScores.criterion',
            ])
            ->latest('id')
            ->take(20)
            ->get();

        $counselingRecords = $student->counselingRecords()
            ->with(['academicYear', 'reporter'])
            ->latest('incident_date')
            ->take(15)
            ->get();

        $ieps = $student->ieps()
            ->latest('created_at')
            ->take(5)
            ->get();

        // 5. Presensi & Izin
        $attendanceStats = $student->attendances()
            ->selectRaw('status, count(*) as count')
            ->groupBy('status')
            ->pluck('count', 'status')
            ->toArray();

        $recentAttendances = $student->attendances()
            ->with(['schoolClass', 'subject'])
            ->latest('date')
            ->take(15)
            ->get();

        $recentLeaves = $student->leaves()
            ->with('approver')
            ->latest('start_date')
            ->take(10)
            ->get();

        // 6. Keuangan & Tagihan
        $invoices = $student->invoices()
            ->with(['feeTariff', 'academicYear', 'cashAccount', 'payments'])
            ->latest('invoice_date')
            ->take(20)
            ->get();

        $customTariffs = $student->customTariffs()
            ->with('feeTariff')
            ->latest('id')
            ->get();

        $branchTransfers = $student->branchTransfers()
            ->with(['fromBranch', 'toBranch', 'fromClass', 'toClass', 'requester', 'originApprover', 'destinationApprover', 'centralApprover'])
            ->get();

        // 7. Laporan Progress Belajar Mengajar & Mastery Tracking (Layer 4)
        $masteryReport = app(\App\Services\StudentMasteryProgressService::class)->getStudentProgressReport($student);
        $allSubjectsWithTopics = \App\Models\Subject::with(['topics.levels'])->orderBy('name')->get();
        $teachers = \App\Models\Employee::where('type', 'guru')->where('is_active', true)->orderBy('name')->get(['id', 'name', 'nip']);

        // 8. Struktur Riwayat & Linimasa Perkembangan Siswa Terpadu (Growth Journey)
        $levelProgressRecords = $student->levelProgress()
            ->with(['subject', 'gradeLevel', 'topic', 'level', 'teacher'])
            ->orderBy('started_at')
            ->get();

        $baselineTrialClass = $trialClass ? [
            'id' => $trialClass->id,
            'registration_number' => $trialClass->registration_number,
            'date' => ($trialClass->scheduled_date ?? $trialClass->trial_date)?->format('Y-m-d'),
            'time' => ($trialClass->scheduled_time_start ? substr($trialClass->scheduled_time_start, 0, 5) : '') . ($trialClass->scheduled_time_end ? ' - ' . substr($trialClass->scheduled_time_end, 0, 5) : ''),
            'session_type' => $trialClass->session_type,
            'status' => $trialClass->status,
            'academic_teacher' => $trialClass->assignedTeacher?->name,
            'playground_teacher' => $trialClass->assignedTeacher2?->name,
            'room' => $trialClass->room?->name,
            'target_grade' => $trialClass->targetGradeLevel?->name,
            'interests_notes' => $trialClass->child_interests_notes,
            'school_status' => $obsSheet['school_status'] ?? null,
            'shadow_teacher' => !empty($obsSheet['shadow_teacher']),
            'summary_interests' => $obsSheet['summary_interests'] ?? null,
            'summary_academic' => $obsSheet['summary_academic'] ?? null,
            'summary_behavior' => $obsSheet['summary_behavior'] ?? null,
            'aspects' => $obsSheet['aspects'] ?? [],
            'observation_sheet' => [
                'school_status' => $obsSheet['school_status'] ?? null,
                'shadow_teacher' => !empty($obsSheet['shadow_teacher']),
                'summary_interests' => $obsSheet['summary_interests'] ?? null,
                'summary_academic' => $obsSheet['summary_academic'] ?? null,
                'summary_behavior' => $obsSheet['summary_behavior'] ?? null,
                'aspects' => $obsSheet['aspects'] ?? [],
            ],
            'diagnostics' => $trialClass->diagnostics->map(fn ($d) => [
                'id' => $d->id,
                'subject_name' => $d->subject?->name ?? 'Mapel',
                'topic_name' => $d->topic?->name ?? 'Topik',
                'current_level' => $d->currentTopicLevel?->name ?? 'Dasar',
                'current_scope' => $d->currentTopicLevel?->teaching_scope ?? 'dasar',
                'current_rank' => $d->currentTopicLevel?->rank_order ?? 1,
                'recommended_level' => $d->recommendedTopicLevel?->name ?? '-',
                'recommended_scope' => $d->recommendedTopicLevel?->teaching_scope ?? '-',
                'recommended_rank' => $d->recommendedTopicLevel?->rank_order ?? 1,
                'diagnostic_score' => $d->diagnostic_score,
                'observer_notes' => $d->observer_notes,
            ])->values()->toArray(),
            'recommendations' => $trialClass->teacherRecommendations->map(fn ($r) => [
                'id' => $r->id,
                'teacher_name' => $r->employee?->name,
                'match_score' => $r->match_score,
                'match_reasons' => $r->match_reasons,
                'is_selected' => (bool) $r->is_selected,
            ])->values()->toArray(),
            'offer' => $trialOffer ? [
                'offer_number' => $trialOffer->offer_number,
                'deal_date' => $trialOffer->deal_date?->format('Y-m-d'),
                'payment_scheme' => $trialOffer->payment_scheme,
                'installment_count' => $trialOffer->installment_count,
                'down_payment' => (float) $trialOffer->down_payment,
                'standard_entrance_fee' => (float) ($trialOffer->standard_entrance_fee ?? 0),
                'standard_monthly_spp' => (float) ($trialOffer->standard_monthly_spp ?? 0),
                'negotiated_entrance_fee' => (float) $trialOffer->negotiated_entrance_fee,
                'negotiated_monthly_spp' => (float) $trialOffer->negotiated_monthly_spp,
                'discount_amount' => (float) ($trialOffer->discount_amount ?? 0),
                'discount_notes' => $trialOffer->discount_notes,
                'installment_details' => $trialOffer->installment_details,
                'contract_file_url' => $trialOffer->contract_file_url,
                'payment_receipt_urls' => $trialOffer->payment_receipt_urls,
                'initial_payment_notes' => $trialOffer->initial_payment_notes,
                'status' => $trialOffer->negotiation_status,
            ] : null,
            'print_url' => route('trial-classes.print-observation', $trialClass->id),
        ] : null;

        $admissionMilestone = [
            'type' => $trialClass ? 'trial_class' : ($admissionApp ? 'ppdb' : 'manual'),
            'label' => $trialClass ? 'Trial Class & Observasi' : ($admissionApp ? 'PPDB Online' : 'Pendaftaran Langsung'),
            'registered_at' => ($trialClass?->created_at ?? $admissionApp?->created_at ?? $student->admission_date ?? $student->created_at)?->format('Y-m-d'),
            'registration_number' => $trialClass?->registration_number ?? $admissionApp?->registration_number ?? $student->nis ?? '-',
            'parent_name' => $trialClass?->parent_name ?? $admissionApp?->parent_name ?? $student->father_name ?? $student->mother_name,
            'parent_phone' => $trialClass?->parent_phone ?? $admissionApp?->parent_phone ?? $student->phone,
            'interests' => $trialClass?->child_interests_notes ?? $student->medical_history,
            'admission_date' => $student->admission_date ? Carbon::parse($student->admission_date)->format('Y-m-d') : $student->created_at?->format('Y-m-d'),
            'batch_name' => $admissionApp?->batch?->name,
            'academic_year' => $admissionApp?->batch?->academicYear?->name,
            'target_grade' => $admissionApp?->targetGradeLevel?->name ?? $trialClass?->targetGradeLevel?->name,
            'previous_school' => $admissionApp?->previous_school,
            'assessment_score' => $admissionApp?->assessment_score,
            'review_notes' => $admissionApp?->review_notes,
            'reviewer_name' => $admissionApp?->reviewer?->name,
        ];

        $masteryTimeline = $levelProgressRecords->map(fn ($lp) => [
            'id' => $lp->id,
            'subject_name' => $lp->subject?->name ?? 'Mapel',
            'topic_name' => $lp->topic?->name ?? 'Topik',
            'level_name' => $lp->level?->name ?? 'Level',
            'level_scope' => $lp->level?->teaching_scope ?? 'dasar',
            'level_rank' => $lp->level?->rank_order ?? 1,
            'status' => $lp->status,
            'mastery_score' => $lp->mastery_score,
            'started_at' => $lp->started_at ? Carbon::parse($lp->started_at)->format('Y-m-d') : null,
            'completed_at' => $lp->completed_at ? Carbon::parse($lp->completed_at)->format('Y-m-d') : null,
            'teacher_name' => $lp->teacher?->name,
            'teacher_notes' => $lp->teacher_notes,
        ])->values()->toArray();

        $enrolledDays = 0;
        if ($student->admission_date) {
            $enrolledDays = max(0, Carbon::parse($student->admission_date)->diffInDays(now()));
        } elseif ($student->created_at) {
            $enrolledDays = max(0, $student->created_at->diffInDays(now()));
        }

        $developmentHistory = [
            'admission' => $admissionMilestone,
            'trial_class' => $baselineTrialClass,
            'mastery_timeline' => $masteryTimeline,
            'summary' => [
                'enrolled_days' => $enrolledDays,
                'baseline_diagnostics_count' => $trialClass ? $trialClass->diagnostics->count() : 0,
                'total_mastered_levels' => $levelProgressRecords->where('status', 'tuntas')->count(),
                'total_in_progress_levels' => $levelProgressRecords->where('status', 'sedang_belajar')->count(),
                'average_mastery_score' => $levelProgressRecords->whereNotNull('mastery_score')->count() > 0 
                    ? round($levelProgressRecords->whereNotNull('mastery_score')->avg('mastery_score'), 1) 
                    : 0,
                'total_evaluations' => $evaluations->count(),
            ],
        ];

        // 9. Dossier Nilai, Ujian & Rapor Lengkap (Football Manager Style)
        $allSemesters = Semester::with('academicYear')->orderByDesc('id')->get();
        $activeSemester = $allSemesters->firstWhere('is_active', true) ?? $allSemesters->first();
        $requestedSemesterId = $request->query('semester_id');
        $selectedSemester = $requestedSemesterId
            ? ($allSemesters->firstWhere('id', (int) $requestedSemesterId) ?? $activeSemester)
            : $activeSemester;
        $selectedSemesterId = $selectedSemester?->id;

        // Semua asesmen & nilai yang pernah didapat siswa
        $studentGrades = StudentGrade::where('student_id', $student->id)
            ->with([
                'assessment.subject',
                'assessment.semester.academicYear',
                'assessment.schoolClass',
                'assessment.teacher'
            ])
            ->get()
            ->sortByDesc(fn ($g) => $g->assessment?->date ?? $g->created_at);

        $assessmentHistory = $studentGrades->map(function ($g) {
            $asm = $g->assessment;
            $maxScore = (float) ($asm?->max_score ?? 100);
            $passingScore = (float) ($asm?->passing_score ?? 75);
            $score = $g->score !== null ? (float) $g->score : null;

            return [
                'id' => $g->id,
                'assessment_id' => $asm?->id,
                'title' => $asm?->name ?? 'Asesmen',
                'type' => $asm?->type ?? 'formatif',
                'subject_name' => $asm?->subject?->name ?? '-',
                'subject_code' => $asm?->subject?->code ?? '-',
                'score' => $score,
                'max_score' => $maxScore,
                'passing_score' => $passingScore,
                'weight' => (float) ($asm?->weight ?? 0),
                'date' => $asm?->date?->format('Y-m-d') ?? $g->created_at?->format('Y-m-d'),
                'semester_name' => $asm?->semester?->name ?? '-',
                'teacher_name' => $asm?->teacher?->name,
                'feedback' => $g->feedback,
                'is_passed' => $score !== null && $score >= $passingScore,
            ];
        })->values()->toArray();

        // Riwayat Arsip Rapor Siswa
        $studentReports = StudentReport::where('student_id', $student->id)
            ->with(['semester.academicYear'])
            ->latest('id')
            ->get();

        $currentReport = null;
        if ($selectedSemesterId) {
            try {
                $currentReport = $reportCardService->generateStudentReport(
                    $student->id,
                    $selectedSemesterId,
                    false,
                    $studentReports->firstWhere('semester_id', $selectedSemesterId)?->format_type ?? 'nasional',
                    $studentReports->firstWhere('semester_id', $selectedSemesterId)?->paper_size ?? 'A4'
                );
            } catch (\Throwable $e) {
                $currentReport = null;
            }
        }

        // Hitung statistik FM
        $scoresCollection = collect($currentReport['subjects'] ?? [])->whereNotNull('final_score');
        $highestSubject = $scoresCollection->sortByDesc('final_score')->first();
        $lowestSubject = $scoresCollection->sortBy('final_score')->first();

        $overallAverage = (float) ($currentReport['overall_average'] ?? 0);
        $totalGraded = $scoresCollection->count();
        $totalSubjects = count($currentReport['subjects'] ?? []);

        $reportArchive = $studentReports->map(function ($rep) use ($student) {
            $snap = $rep->snapshot_data;
            return [
                'id' => $rep->id,
                'semester_id' => $rep->semester_id,
                'semester_name' => $rep->semester?->name ?? 'Semester',
                'academic_year_name' => $rep->semester?->academicYear?->name ?? '-',
                'status' => $rep->status,
                'format_type' => $rep->format_type ?? 'nasional',
                'paper_size' => $rep->paper_size ?? 'A4',
                'is_locked' => (bool) $rep->is_locked,
                'overall_average' => (float) ($snap['overall_average'] ?? 0),
                'issued_date' => $rep->issued_date?->format('Y-m-d') ?? $rep->created_at?->format('Y-m-d'),
                'homeroom_notes' => $rep->homeroom_notes,
                'print_url_nasional' => route('report-cards.show', [
                    'student' => $student->id,
                    'semester_id' => $rep->semester_id,
                    'format' => 'nasional',
                    'paper' => $rep->paper_size ?? 'A4',
                ]),
                'print_url_sekolah' => route('report-cards.show', [
                    'student' => $student->id,
                    'semester_id' => $rep->semester_id,
                    'format' => 'sekolah',
                    'paper' => $rep->paper_size ?? 'A4',
                ]),
            ];
        })->values()->toArray();

        $academicDossier = [
            'active_semester' => $selectedSemester ? [
                'id' => $selectedSemester->id,
                'name' => $selectedSemester->name,
                'academic_year' => $selectedSemester->academicYear?->name,
                'is_active' => (bool) $selectedSemester->is_active,
            ] : null,
            'semesters' => $allSemesters->map(fn ($s) => [
                'id' => $s->id,
                'name' => $s->name,
                'academic_year' => $s->academicYear?->name,
                'is_active' => (bool) $s->is_active,
            ])->values()->toArray(),
            'current_report' => $currentReport,
            'overall_average' => $overallAverage,
            'total_graded_subjects' => $totalGraded,
            'total_subjects' => $totalSubjects,
            'highest_subject' => $highestSubject ? [
                'name' => $highestSubject['name'],
                'score' => $highestSubject['final_score'],
                'predicate' => $highestSubject['predicate'],
            ] : null,
            'lowest_subject' => $lowestSubject ? [
                'name' => $lowestSubject['name'],
                'score' => $lowestSubject['final_score'],
                'predicate' => $lowestSubject['predicate'],
            ] : null,
            'assessments' => $assessmentHistory,
            'report_archive' => $reportArchive,
            'quick_print_url' => $selectedSemesterId ? route('report-cards.show', [
                'student' => $student->id,
                'semester_id' => $selectedSemesterId,
                'format' => 'nasional',
                'paper' => 'A4',
            ]) : null,
            'quick_print_url_sekolah' => $selectedSemesterId ? route('report-cards.show', [
                'student' => $student->id,
                'semester_id' => $selectedSemesterId,
                'format' => 'sekolah',
                'paper' => 'A4',
            ]) : null,
        ];

        $placementService = app(\App\Services\AcademicPlacementService::class);
        $activeAcademicYearId = \App\Models\AcademicYear::where('is_active', true)->value('id');
        $effectiveSubjects = $placementService->getEffectiveSubjectsForStudent($student, $activeAcademicYearId)->map(fn ($row) => [
            'subject_id' => $row['subject_id'],
            'subject_name' => $row['subject']?->name ?? 'Mapel',
            'subject_code' => $row['subject']?->code ?? '-',
            'category_name' => $row['subject']?->category?->name,
            'curriculum_category_name' => $row['subject']?->category?->curriculumCategory?->name,
            'school_class_id' => $row['school_class_id'],
            'school_class_name' => $row['school_class']?->name ?? '-',
            'grade_level_id' => $row['grade_level_id'],
            'grade_level_name' => $row['grade_level']?->name,
            'hours_per_week' => $row['hours_per_week'],
            'is_override' => (bool) $row['is_override'],
            'enrollment_id' => $row['enrollment']?->id,
            'replaced_subject_name' => $row['enrollment']?->replacedSubject?->name,
            'notes' => $row['enrollment']?->notes,
        ])->values();

        $subjectEnrollments = $student->subjectEnrollments()
            ->with(['replacedSubject:id,name,code', 'subject:id,name,code', 'targetSchoolClass:id,name', 'targetGradeLevel:id,name'])
            ->when($activeAcademicYearId, fn ($q) => $q->where('academic_year_id', $activeAcademicYearId))
            ->latest('id')
            ->get();

        $availableClassesWithSubjects = \App\Models\SchoolClass::with([
            'gradeLevels:id,name,level_number',
            'classSubjects' => fn ($q) => $q->where('is_active', true)->with('subject:id,name,code,hours_per_week'),
        ])
            ->when($activeAcademicYearId, fn ($q) => $q->where('academic_year_id', $activeAcademicYearId))
            ->orderBy('name')
            ->get(['id', 'name', 'grade_level_id']);

        return Inertia::render('Student/Show', [
            'student' => $student,
            'classes' => $classes,
            'gradeLevels' => \App\Models\GradeLevel::orderBy('level_number')->get(['id', 'name', 'level_number']),
            'branches' => app(\App\Services\SchoolBranchService::class)->getAllBranches(),
            'branchTransfers' => $branchTransfers,
            'masteryReport' => $masteryReport,
            'allSubjectsWithTopics' => $allSubjectsWithTopics,
            'teachers' => $teachers,
            'developmentHistory' => $developmentHistory,
            'cardData' => $cardData,
            'academicDossier' => $academicDossier,
            'academicPlacement' => [
                'effective_subjects' => $effectiveSubjects,
                'subject_enrollments' => $subjectEnrollments,
                'available_classes' => $availableClassesWithSubjects,
            ],
            'registration' => $registration,
            'enrollments' => $enrollments,
            'evaluations' => $evaluations,
            'counselingRecords' => $counselingRecords,
            'ieps' => $ieps,
            'attendances' => [
                'summary' => [
                    'hadir' => $attendanceStats['hadir'] ?? 0,
                    'sakit' => $attendanceStats['sakit'] ?? 0,
                    'izin' => $attendanceStats['izin'] ?? 0,
                    'alpa' => $attendanceStats['alpa'] ?? 0,
                    'terlambat' => $attendanceStats['terlambat'] ?? 0,
                    'total' => array_sum($attendanceStats),
                ],
                'recent' => $recentAttendances,
                'leaves' => $recentLeaves,
            ],
            'finances' => [
                'invoices' => $invoices,
                'customTariffs' => $customTariffs,
            ],
        ]);
    }

    /**
     * Update the specified student in storage.
     */
    public function update(UpdateStudentRequest $request, Student $student): RedirectResponse
    {
        $this->authorize('update', $student);

        $this->studentService->updateStudent($student, $request->validated());

        return back()->with('success', 'Data buku induk siswa berhasil diperbarui.');
    }

    /**
     * Remove the specified student from storage.
     */
    public function destroy(Student $student): RedirectResponse
    {
        $this->authorize('delete', $student);

        $this->studentService->deleteStudent($student);

        $previousUrl = url()->previous();
        if ($previousUrl && ! preg_match('#/students/\d+($|\?)#', $previousUrl)) {
            return redirect()->back()->with('success', 'Data siswa berhasil dihapus.');
        }

        return redirect()->route('students.index')->with('success', 'Data siswa berhasil dihapus.');
    }

    /**
     * Tambah pengecualian penempatan mapel siswa (lintas kelas / ganti mapel / bebas mapel).
     */
    public function storeSubjectEnrollment(StoreStudentSubjectEnrollmentRequest $request, Student $student): RedirectResponse
    {
        $this->authorize('update', $student);

        $validated = $request->validated();

        app(\App\Services\AcademicPlacementService::class)->storeStudentEnrollment($student, $validated);

        return back()->with('success', 'Penempatan mata pelajaran khusus siswa berhasil disimpan.');
    }

    /**
     * Hapus pengecualian penempatan mapel siswa (kembali ke default kelas induk).
     */
    public function destroySubjectEnrollment(Student $student, \App\Models\StudentSubjectEnrollment $enrollment): RedirectResponse
    {
        $this->authorize('update', $student);

        if ($enrollment->student_id !== $student->id) {
            abort(404);
        }

        $enrollment->delete();

        return back()->with('success', 'Pengecualian mata pelajaran siswa dihapus dan dikembalikan ke default kelas.');
    }

    /**
     * Unduh template Excel (.xlsx) Buku Induk Siswa (kosong dengan contoh atau berisi data siswa eksisting).
     */
    public function downloadExcelTemplate(Request $request, StudentExcelSyncService $excelSyncService)
    {
        $this->authorize('viewAny', Student::class);

        $withExisting = $request->query('mode') === 'export';
        $filePath = $excelSyncService->generateTemplateXlsx($withExisting);
        $fileName = $withExisting
            ? 'data-buku-induk-siswa-' . now()->format('Y-m-d') . '.xlsx'
            : 'template-buku-induk-siswa.xlsx';

        return response()->download($filePath, $fileName, [
            'Content-Type' => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        ])->deleteFileAfterSend(true);
    }

    /**
     * Preview isi file Excel (.xlsx / .csv) sebelum disimpan ke database.
     */
    public function previewExcel(ImportStudentExcelRequest $request, StudentExcelSyncService $excelSyncService): \Illuminate\Http\JsonResponse
    {
        $this->authorize('create', Student::class);

        $preview = $excelSyncService->previewImport(
            $request->file('file'),
            (string) $request->input('match_by', 'auto')
        );

        return response()->json($preview);
    }

    /**
     * Upload & sinkronisasi data Buku Induk Siswa dari file Excel (.xlsx / .csv).
     */
    public function syncExcel(ImportStudentExcelRequest $request, StudentExcelSyncService $excelSyncService): RedirectResponse
    {
        $this->authorize('create', Student::class);

        $result = $excelSyncService->importAndSync(
            $request->file('file'),
            (string) $request->input('match_by', 'auto')
        );

        if (! empty($result['errors']) && $result['created'] === 0 && $result['updated'] === 0) {
            return back()->withErrors(['file' => implode(' ', $result['errors'])]);
        }

        $message = "Sinkronisasi Excel selesai: {$result['created']} siswa baru ditambahkan, {$result['updated']} siswa diperbarui, {$result['skipped']} baris dilewati.";
        if (! empty($result['errors'])) {
            $message .= ' Catatan: ' . implode(' | ', array_slice($result['errors'], 0, 3));
        }

        return back()->with('success', $message);
    }
}
