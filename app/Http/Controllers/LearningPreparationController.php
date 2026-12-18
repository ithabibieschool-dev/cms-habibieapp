<?php

namespace App\Http\Controllers;

use App\Http\Requests\AssignStudentsToClassRequest;
use App\Models\AcademicYear;
use App\Models\ClassEnrollment;
use App\Models\Employee;
use App\Models\Room;
use App\Models\SchoolClass;
use App\Models\Student;
use App\Models\StudentInvoice;
use App\Models\StudentReRegistration;
use App\Models\Subject;
use App\Services\AcademicPlacementService;
use App\Services\ScheduleService;
use App\Services\SchoolBranchService;
use App\Services\SettingService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class LearningPreparationController extends Controller
{
    public function __construct(
        protected ScheduleService $scheduleService
    ) {}

    /**
     * Halaman pusat persiapan pembelajaran: guru, wali kelas, jadwal, dan penempatan kelas murid.
     */
    public function index(Request $request): Response
    {
        $academicYearId = $request->query('academic_year_id');
        $branchId = $request->query('branch_id');

        $activeAcademicYear = $academicYearId
            ? AcademicYear::find($academicYearId)
            : (AcademicYear::where('is_active', true)->first() ?? AcademicYear::latest('id')->first());

        $schedules = $this->scheduleService->getSchedules([
            'academic_year_id' => $activeAcademicYear?->id,
            'branch_id' => $branchId,
        ]);

        $workloadSummary = $this->scheduleService->getTeacherWorkloadSummary($activeAcademicYear?->id);

        $teachers = Employee::where('is_active', true)
            ->whereIn('type', ['guru', 'kepala_sekolah', 'konselor_bk'])
            ->with(['subjects', 'homeroomClass.gradeLevel', 'homeroomClasses.gradeLevel', 'branches'])
            ->orderBy('name')
            ->get();

        $classesQuery = SchoolClass::with([
            'branch',
            'gradeLevel',
            'gradeLevels',
            'homeroomTeacher',
            'academicYear',
            'classSubjects' => fn ($q) => $q->where('is_active', true)->with(['subject:id,name,code,hours_per_week', 'gradeLevel:id,name']),
        ])
            ->withCount(['students' => fn ($q) => $q->where('status', 'aktif')])
            ->orderBy('name');
        if (!empty($branchId)) {
            $classesQuery->where('school_branch_id', $branchId);
        }
        $classes = $classesQuery->get();

        $subjects = Subject::where('is_active', true)->orderBy('name')->get();
        $academicYears = AcademicYear::orderByDesc('is_active')->orderByDesc('name')->get();
        $branches = app(SchoolBranchService::class)->getAllBranches();

        $roomsQuery = Room::where('is_active', true)->with('branch')->orderBy('type')->orderBy('name');
        if (!empty($branchId)) {
            $roomsQuery->where('school_branch_id', $branchId);
        }
        $rooms = $roomsQuery->get();

        $students = Student::whereIn('status', ['aktif', 'belum_ada_kelas'])
            ->with([
                'currentClass:id,name,grade_level_id,school_branch_id',
                'currentClass.gradeLevel:id,name',
                'gradeLevel:id,name',
            ])
            ->when(!empty($branchId), fn ($q) => $q->where('school_branch_id', $branchId))
            ->orderBy('name')
            ->get(['id', 'name', 'nis', 'gender', 'status', 'learning_type', 'current_class_id', 'grade_level_id', 'school_branch_id']);

        $studentIds = $students->pluck('id')->all();

        $unpaidInvoicesByStudent = StudentInvoice::whereIn('student_id', $studentIds)
            ->whereNotIn('status', ['lunas', 'batal'])
            ->where('remaining_amount', '>', 0)
            ->orderBy('due_date')
            ->get(['id', 'student_id', 'invoice_number', 'title', 'total_amount', 'paid_amount', 'remaining_amount', 'status', 'due_date'])
            ->groupBy('student_id');

        $reRegByStudent = StudentReRegistration::whereIn('student_id', $studentIds)
            ->when($activeAcademicYear, fn ($q) => $q->where('to_academic_year_id', $activeAcademicYear->id))
            ->get(['student_id', 'registration_status'])
            ->keyBy('student_id');

        $placementService = app(AcademicPlacementService::class);
        $effectiveSubjectsByStudent = $placementService->getEffectiveSubjectsForStudents($students, $activeAcademicYear?->id);
        $studentsPayload = $students->map(function (Student $st) use ($unpaidInvoicesByStudent, $reRegByStudent, $effectiveSubjectsByStudent) {
            $unpaidList = $unpaidInvoicesByStudent->get($st->id, collect());
            $unpaidTotal = $unpaidList->sum(fn ($inv) => max(0, (float) ($inv->remaining_amount ?? ((float) $inv->total_amount - (float) ($inv->paid_amount ?? 0)))));
            $reReg = $reRegByStudent->get($st->id);
            $effectiveSubjects = $effectiveSubjectsByStudent->get($st->id, collect())
                ->map(function (array $row) {
                    $subject = $row['subject'] ?? null;
                    $schoolClass = $row['school_class'] ?? null;
                    $gradeLevel = $row['grade_level'] ?? null;
                    $enrollment = $row['enrollment'] ?? null;

                    return [
                        'subject_id' => $row['subject_id'],
                        'subject_name' => $subject?->name ?? '-',
                        'subject_code' => $subject?->code ?? '-',
                        'category_name' => $subject?->category?->name,
                        'curriculum_category_name' => $subject?->category?->curriculumCategory?->name,
                        'school_class_id' => $row['school_class_id'],
                        'school_class_name' => $schoolClass?->name ?? '-',
                        'grade_level_id' => $row['grade_level_id'],
                        'grade_level_name' => $gradeLevel?->name,
                        'hours_per_week' => $row['hours_per_week'] ?? 2,
                        'is_override' => (bool) ($row['is_override'] ?? false),
                        'enrollment_id' => $enrollment?->id,
                        'replaced_subject_name' => $enrollment?->replacedSubject?->name,
                        'notes' => $enrollment?->notes,
                    ];
                })
                ->values()
                ->all();

            return [
                'id' => $st->id,
                'name' => $st->name,
                'nis' => $st->nis,
                'gender' => $st->gender,
                'status' => $st->status,
                'learning_type' => $st->learning_type,
                'current_class_id' => $st->current_class_id,
                'grade_level_id' => $st->grade_level_id,
                'school_branch_id' => $st->school_branch_id,
                'current_class' => $st->currentClass,
                'unpaid_invoices_count' => $unpaidList->count(),
                'unpaid_total_amount' => $unpaidTotal,
                'unpaid_invoices' => $unpaidList->take(3)->map(fn ($inv) => [
                    'id' => $inv->id,
                    'title' => $inv->title ?: $inv->invoice_number,
                    'remaining' => max(0, (float) ($inv->remaining_amount ?? ((float) $inv->total_amount - (float) ($inv->paid_amount ?? 0)))),
                    'status' => $inv->status,
                ])->values()->all(),
                're_registration_status' => $reReg?->registration_status,
                'effective_subjects' => $effectiveSubjects,
            ];
        })->values()->all();

        return Inertia::render('LearningPreparation/Index', [
            'schedules' => $schedules,
            'workloadSummary' => $workloadSummary,
            'teachers' => $teachers,
            'classes' => $classes,
            'subjects' => $subjects,
            'students' => $studentsPayload,
            'academicYears' => $academicYears,
            'activeAcademicYear' => $activeAcademicYear,
            'branches' => $branches,
            'rooms' => $rooms,
            'jpSettings' => app(SettingService::class)->getScheduleJpSettings(),
            'filters' => [
                'branch_id' => $branchId ?? '',
                'academic_year_id' => $activeAcademicYear?->id,
            ],
        ]);
    }

    /**
     * Menempatkan atau memindahkan satu/banyak murid ke rombel/kelas tujuan.
     */
    public function assignStudentsToClass(AssignStudentsToClassRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        $targetClass = !empty($validated['school_class_id'])
            ? SchoolClass::find($validated['school_class_id'])
            : null;

        if ($targetClass) {
            if (empty($validated['verified_obligations'])) {
                throw ValidationException::withMessages([
                    'verified_obligations' => 'Silakan centang verifikasi kewajiban siswa terlebih dahulu sebelum menempatkan ke kelas.',
                ]);
            }

            $hasUnpaid = StudentInvoice::whereIn('student_id', $validated['student_ids'])
                ->whereNotIn('status', ['lunas', 'batal'])
                ->where('remaining_amount', '>', 0)
                ->exists();

            if ($hasUnpaid && empty($validated['allow_dispensation'])) {
                throw ValidationException::withMessages([
                    'allow_dispensation' => 'Terdapat siswa dengan tagihan SPP/kewajiban yang belum lunas. Lunasi terlebih dahulu atau aktifkan opsi Dispensasi.',
                ]);
            }

            if ($hasUnpaid && !empty($validated['allow_dispensation']) && empty(trim((string) ($validated['dispensation_reason'] ?? '')))) {
                throw ValidationException::withMessages([
                    'dispensation_reason' => 'Alasan dispensasi wajib diisi jika menempatkan siswa yang masih memiliki tunggakan.',
                ]);
            }
        }

        $enrollmentNote = !empty($validated['allow_dispensation']) && !empty($validated['dispensation_reason'])
            ? 'Dispensasi penempatan: ' . trim((string) $validated['dispensation_reason'])
            : 'Penempatan kelas fase persiapan';

        DB::transaction(function () use ($validated, $targetClass, $enrollmentNote) {
            Student::whereIn('id', $validated['student_ids'])->update([
                'current_class_id' => $targetClass?->id,
            ]);

            if ($targetClass) {
                Student::whereIn('id', $validated['student_ids'])
                    ->where('status', 'belum_ada_kelas')
                    ->update(['status' => 'aktif']);
            } else {
                Student::whereIn('id', $validated['student_ids'])
                    ->where('status', 'aktif')
                    ->update(['status' => 'belum_ada_kelas']);
            }

            if ($targetClass && $targetClass->academic_year_id) {
                foreach ($validated['student_ids'] as $studentId) {
                    ClassEnrollment::where('student_id', $studentId)
                        ->where('academic_year_id', $targetClass->academic_year_id)
                        ->where('status', 'aktif')
                        ->update(['status' => 'pindah']);

                    ClassEnrollment::updateOrCreate(
                        [
                            'student_id' => $studentId,
                            'school_class_id' => $targetClass->id,
                            'academic_year_id' => $targetClass->academic_year_id,
                        ],
                        [
                            'status' => 'aktif',
                            'notes' => $enrollmentNote,
                        ]
                    );
                }
            } else {
                ClassEnrollment::whereIn('student_id', $validated['student_ids'])
                    ->where('status', 'aktif')
                    ->update(['status' => 'pindah']);
            }
        });

        $count = count($validated['student_ids']);
        $msg = $targetClass
            ? "{$count} murid berhasil ditempatkan ke kelas {$targetClass->name}."
            : "{$count} murid berhasil dikeluarkan dari rombel kelas.";

        return back()->with('success', $msg);
    }
}
