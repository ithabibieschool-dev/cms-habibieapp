<?php

namespace App\Http\Controllers;

use App\Http\Requests\ImportEmployeeExcelRequest;
use App\Http\Requests\StoreEmployeeRequest;
use App\Models\Employee;
use App\Services\EmployeeExcelSyncService;
use App\Services\EmployeeService;
use App\Services\SubjectService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class EmployeeController extends Controller
{
    public function __construct(
        protected EmployeeService $employeeService,
        protected SubjectService $subjectService
    ) {}

    /**
     * Display the employee directory list.
     */
    public function index(Request $request): Response
    {
        $type = $request->query('type', 'semua');
        $search = $request->query('search');

        $employees = $this->employeeService->getEmployees($type, $search);
        $subjects = $this->subjectService->getSubjects();
        $gradeLevels = \App\Models\GradeLevel::with(['topics.levels'])->orderBy('level_number')->get();
        $allSubjectsWithTopics = \App\Models\Subject::with(['topics.levels'])->orderBy('name')->get();

        return Inertia::render('Employee/Index', [
            'employees' => $employees,
            'subjects' => $subjects,
            'gradeLevels' => $gradeLevels,
            'allSubjectsWithTopics' => $allSubjectsWithTopics,
            'filters' => [
                'type' => $type,
                'search' => $search,
            ],
        ]);
    }

    /**
     * Display the specified employee full profile details.
     */
    public function show(Employee $employee): Response
    {
        $employee->load([
            'user.roles',
            'branches',
            'subjects',
            'gradeLevels.topics.levels',
            'topicLevels.topic.subject',
            'homeroomClass.gradeLevel',
            'homeroomClass.students',
            'schedules' => function ($q) {
                $q->where('is_active', true)
                    ->with(['schoolClass.gradeLevel', 'subject', 'roomDetail', 'academicYear'])
                    ->orderBy('day_of_week')
                    ->orderBy('start_time');
            },
            'attendances' => function ($q) {
                $q->latest('date')->limit(30);
            },
            'leaves' => function ($q) {
                $q->latest()->limit(10);
            },
            'teacherEvaluations.academicYear',
            'teacherEvaluations.semester',
        ]);

        $mentoredProgress = \App\Models\StudentLevelProgress::where('employee_id', $employee->id)
            ->with(['student.currentClass.gradeLevel', 'subject', 'gradeLevel', 'topic', 'level'])
            ->latest('updated_at')
            ->get();

        // Calculate statistics & summary metrics
        $uniqueClassIds = $employee->schedules->pluck('school_class_id')->unique()->filter()->count();
        $uniqueMentoredStudentIds = $mentoredProgress->pluck('student_id')->unique()->count();
        $passedProgressCount = $mentoredProgress->where('status', 'tuntas')->count();
        $inProgressCount = $mentoredProgress->where('status', 'sedang_belajar')->count();

        $attendancesRecent = $employee->attendances;
        $totalAttendanceCount = $attendancesRecent->count();
        $presentCount = $attendancesRecent->where('status', 'hadir')->count();
        $attendanceRate = $totalAttendanceCount > 0 ? round(($presentCount / $totalAttendanceCount) * 100, 1) : 100.0;

        $avgEvaluationScore = $employee->teacherEvaluations->avg('average_score');

        $stats = [
            'total_active_schedules' => $employee->schedules->count(),
            'total_classes_taught' => $uniqueClassIds,
            'total_mentored_students' => $uniqueMentoredStudentIds,
            'total_passed_topics' => $passedProgressCount,
            'total_in_progress_topics' => $inProgressCount,
            'attendance_rate' => $attendanceRate,
            'present_count' => $presentCount,
            'sick_count' => $attendancesRecent->where('status', 'sakit')->count(),
            'permit_count' => $attendancesRecent->where('status', 'izin')->count(),
            'absent_count' => $attendancesRecent->where('status', 'alpa')->count(),
            'average_evaluation_score' => $avgEvaluationScore ? round((float) $avgEvaluationScore, 2) : null,
        ];

        // Master data for modals or contextual actions
        $gradeLevels = \App\Models\GradeLevel::with(['topics.levels'])->orderBy('level_number')->get();
        $allSubjectsWithTopics = \App\Models\Subject::with(['topics.levels'])->orderBy('name')->get();
        $subjects = $this->subjectService->getSubjects();

        return Inertia::render('Employee/Show', [
            'employee' => $employee,
            'mentoredProgress' => $mentoredProgress,
            'stats' => $stats,
            'gradeLevels' => $gradeLevels,
            'allSubjectsWithTopics' => $allSubjectsWithTopics,
            'subjects' => $subjects,
        ]);
    }

    /**
     * Store a newly created employee.
     */
    public function store(StoreEmployeeRequest $request): RedirectResponse
    {
        $this->employeeService->createEmployee($request->validated());

        return redirect()->back()->with('success', 'Data pegawai baru berhasil ditambahkan.');
    }

    /**
     * Update the specified employee.
     */
    public function update(StoreEmployeeRequest $request, Employee $employee): RedirectResponse
    {
        $this->employeeService->updateEmployee($employee->id, $request->validated());

        return redirect()->back()->with('success', 'Data pegawai berhasil diperbarui.');
    }

    /**
     * Remove the specified employee.
     */
    public function destroy(Employee $employee): RedirectResponse
    {
        $this->employeeService->deleteEmployee($employee->id);

        return redirect()->back()->with('success', 'Data pegawai berhasil dihapus.');
    }

    /**
     * Download template Excel (.xlsx) kosong atau export data pegawai eksisting.
     */
    public function templateExcel(Request $request, EmployeeExcelSyncService $excelSyncService): \Symfony\Component\HttpFoundation\BinaryFileResponse
    {
        $withExisting = $request->query('mode') === 'export';
        $filePath = $excelSyncService->generateTemplateXlsx($withExisting);
        $fileName = $withExisting
            ? 'data-pegawai-' . now()->format('Y-m-d') . '.xlsx'
            : 'template-data-pegawai.xlsx';

        return response()->download($filePath, $fileName, [
            'Content-Type' => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        ])->deleteFileAfterSend(true);
    }

    /**
     * Preview isi file Excel (.xlsx / .csv) sebelum disimpan ke database.
     */
    public function previewExcel(ImportEmployeeExcelRequest $request, EmployeeExcelSyncService $excelSyncService): \Illuminate\Http\JsonResponse
    {
        $preview = $excelSyncService->previewImport(
            $request->file('file'),
            (string) $request->input('match_by', 'auto')
        );

        return response()->json($preview);
    }

    /**
     * Upload & sinkronisasi data Pendidik & Pegawai dari file Excel (.xlsx / .csv).
     */
    public function syncExcel(ImportEmployeeExcelRequest $request, EmployeeExcelSyncService $excelSyncService): RedirectResponse
    {
        $result = $excelSyncService->importAndSync(
            $request->file('file'),
            (string) $request->input('match_by', 'auto')
        );

        if (! empty($result['errors']) && $result['created'] === 0 && $result['updated'] === 0) {
            return back()->withErrors(['file' => implode(' ', $result['errors'])]);
        }

        $message = "Sinkronisasi Excel selesai: {$result['created']} pegawai baru ditambahkan, {$result['updated']} pegawai diperbarui, {$result['skipped']} baris dilewati.";
        if (! empty($result['errors'])) {
            $message .= ' Catatan: ' . implode(' | ', array_slice($result['errors'], 0, 3));
        }

        return back()->with('success', $message);
    }
}
