<?php

namespace App\Http\Controllers;

use App\Http\Requests\GrantExamDispensationRequest;
use App\Http\Requests\SaveExamScheduleRequest;
use App\Http\Requests\StoreExamTypeRequest;
use App\Http\Requests\UpdateExamAttendanceRequest;
use App\Http\Requests\UpdateExamTypeRequest;
use App\Models\AcademicYear;
use App\Models\CbtExam;
use App\Models\Employee;
use App\Models\ExamParticipant;
use App\Models\ExamSchedule;
use App\Models\ExamType;
use App\Models\Room;
use App\Models\SchoolClass;
use App\Models\Semester;
use App\Models\Student;
use App\Models\Subject;
use App\Services\ExamScheduleService;
use App\Services\SchoolBranchService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ExamScheduleController extends Controller
{
    public function __construct(
        protected ExamScheduleService $examScheduleService
    ) {}

    /**
     * Menampilkan halaman manajemen Jadwal Ujian (per kelas & per siswa), jenis ujian, dan validasi kelayakan peserta.
     */
    public function index(Request $request): Response
    {
        $this->examScheduleService->ensureDefaultExamTypes();

        $academicYearId = $request->query('academic_year_id');
        $branchId = $request->query('branch_id');

        $activeAcademicYear = $academicYearId
            ? AcademicYear::find($academicYearId)
            : (AcademicYear::where('is_active', true)->first() ?? AcademicYear::latest('id')->first());

        $examSchedules = $this->examScheduleService->getExamSchedules([
            'academic_year_id' => $activeAcademicYear?->id,
            'branch_id' => $branchId,
            'exam_type_id' => $request->query('exam_type_id'),
            'target_type' => $request->query('target_type'),
            'status' => $request->query('status'),
        ]);

        $examTypes = ExamType::orderBy('name')->get();
        $academicYears = AcademicYear::orderByDesc('is_active')->orderByDesc('name')->get();
        $semesters = Semester::orderByDesc('is_active')->orderBy('name')->get(['id', 'name', 'academic_year_id', 'is_active']);
        $branches = app(SchoolBranchService::class)->getAllBranches();

        $classes = SchoolClass::with('gradeLevel:id,name')
            ->when(!empty($branchId), fn ($q) => $q->where('school_branch_id', $branchId))
            ->orderBy('name')
            ->get(['id', 'name', 'grade_level_id', 'school_branch_id']);

        $students = Student::whereIn('status', ['aktif', 'belum_ada_kelas'])
            ->with('currentClass:id,name')
            ->when(!empty($branchId), fn ($q) => $q->where('school_branch_id', $branchId))
            ->orderBy('name')
            ->get(['id', 'name', 'nis', 'learning_type', 'current_class_id', 'school_branch_id']);

        $subjects = Subject::where('is_active', true)->orderBy('name')->get(['id', 'name', 'code']);
        $supervisors = Employee::where('is_active', true)
            ->whereIn('type', ['guru', 'kepala_sekolah', 'konselor_bk', 'staf'])
            ->orderBy('name')
            ->get(['id', 'name', 'nip', 'type']);

        $rooms = Room::where('is_active', true)
            ->when(!empty($branchId), fn ($q) => $q->where('school_branch_id', $branchId))
            ->orderBy('name')
            ->get(['id', 'name', 'code', 'type', 'capacity', 'school_branch_id']);

        $cbtExams = CbtExam::orderByDesc('id')->get(['id', 'title', 'subject_id', 'school_class_id', 'status']);

        return Inertia::render('ExamSchedule/Index', [
            'examSchedules' => $examSchedules,
            'examTypes' => $examTypes,
            'academicYears' => $academicYears,
            'activeAcademicYear' => $activeAcademicYear,
            'semesters' => $semesters,
            'branches' => $branches,
            'classes' => $classes,
            'students' => $students,
            'subjects' => $subjects,
            'supervisors' => $supervisors,
            'rooms' => $rooms,
            'cbtExams' => $cbtExams,
            'filters' => [
                'academic_year_id' => $activeAcademicYear?->id,
                'branch_id' => $branchId ?? '',
                'exam_type_id' => $request->query('exam_type_id', ''),
                'target_type' => $request->query('target_type', ''),
                'status' => $request->query('status', 'semua'),
            ],
        ]);
    }

    public function storeType(StoreExamTypeRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        ExamType::create($validated);

        return back()->with('success', 'Jenis ujian berhasil ditambahkan.');
    }

    public function updateType(UpdateExamTypeRequest $request, ExamType $examType): RedirectResponse
    {
        $validated = $request->validated();

        $examType->update($validated);

        return back()->with('success', 'Jenis ujian berhasil diperbarui.');
    }

    public function destroyType(ExamType $examType): RedirectResponse
    {
        if ($examType->examSchedules()->exists()) {
            return back()->with('error', 'Jenis ujian tidak dapat dihapus karena masih digunakan oleh jadwal ujian.');
        }

        $examType->delete();

        return back()->with('success', 'Jenis ujian berhasil dihapus.');
    }

    public function store(SaveExamScheduleRequest $request): RedirectResponse
    {
        $validated = $request->validated();
        $this->examScheduleService->createExamSchedule($validated, $request->user()?->id);

        return back()->with('success', 'Jadwal ujian berhasil ditambahkan dan daftar peserta telah disinkronkan.');
    }

    public function update(SaveExamScheduleRequest $request, ExamSchedule $examSchedule): RedirectResponse
    {
        $validated = $request->validated();
        $this->examScheduleService->updateExamSchedule($examSchedule, $validated);

        return back()->with('success', 'Jadwal ujian berhasil diperbarui.');
    }

    public function destroy(ExamSchedule $examSchedule): RedirectResponse
    {
        $examSchedule->delete();

        return back()->with('success', 'Jadwal ujian berhasil dihapus.');
    }

    public function syncParticipants(ExamSchedule $examSchedule): RedirectResponse
    {
        $this->examScheduleService->syncParticipants($examSchedule);

        return back()->with('success', 'Status pembayaran & kelayakan peserta ujian berhasil disinkronkan ulang.');
    }

    public function grantDispensation(GrantExamDispensationRequest $request, ExamParticipant $participant): RedirectResponse
    {
        $validated = $request->validated();

        $this->examScheduleService->grantDispensation(
            $participant,
            $validated['dispensation_reason'],
            $validated['dispensation_target_date'] ?? null,
            (int) $request->user()->id
        );

        return back()->with('success', 'Dispensasi ujian berhasil diberikan kepada siswa.');
    }

    public function revokeDispensation(ExamParticipant $participant): RedirectResponse
    {
        $this->examScheduleService->revokeDispensation($participant);

        return back()->with('success', 'Dispensasi ujian dicabut dan status kelayakan dihitung ulang.');
    }

    public function updateAttendance(UpdateExamAttendanceRequest $request, ExamSchedule $examSchedule): RedirectResponse
    {
        $validated = $request->validated();

        $this->examScheduleService->updateAttendance($examSchedule, $validated['participants']);

        return back()->with('success', 'Kehadiran peserta ujian berhasil disimpan.');
    }
}
