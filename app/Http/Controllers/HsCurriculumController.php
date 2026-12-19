<?php

namespace App\Http\Controllers;

use App\Http\Requests\SaveClassHsCurriculumDefaultRequest;
use App\Http\Requests\SaveStudentHsActionRequest;
use App\Http\Requests\SaveStudentHsCurriculumRequest;
use App\Models\HsCurriculumAssignment;
use App\Models\SchoolClass;
use App\Models\Student;
use App\Services\HsCurriculumService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class HsCurriculumController extends Controller
{
    public function __construct(
        protected HsCurriculumService $hsCurriculumService
    ) {}

    /**
     * Tampilkan halaman pengaturan HS Curriculum & Action.
     */
    public function index(Request $request): Response
    {
        $this->authorize('viewAny', HsCurriculumAssignment::class);

        $academicYearId = $request->query('academic_year_id')
            ? (int) $request->query('academic_year_id')
            : null;

        $data = $this->hsCurriculumService->getWorkspaceData(
            $request->user(),
            $academicYearId
        );

        return Inertia::render('HsCurriculum/Index', $data);
    }

    /**
     * Simpan pemetaan HS Curriculum (kurikulum, kategori, mapel, dan topik materi) untuk siswa.
     */
    public function syncStudent(SaveStudentHsCurriculumRequest $request, Student $student): RedirectResponse
    {
        $this->authorize('manageStudent', [HsCurriculumAssignment::class, $student]);

        $validated = $request->validated();

        $this->hsCurriculumService->syncStudentCurriculum(
            $student,
            (int) $validated['academic_year_id'],
            $validated['assignments'],
            (int) $request->user()->id
        );

        return redirect()->back()->with('success', "Pemetaan HS Curriculum untuk {$student->name} berhasil disimpan.");
    }

    /**
     * Simpan default HS Curriculum untuk kelas, dan opsional terapkan ke siswa di kelas tersebut.
     */
    public function syncClassDefault(SaveClassHsCurriculumDefaultRequest $request, SchoolClass $schoolClass): RedirectResponse
    {
        $this->authorize('manageClass', [HsCurriculumAssignment::class, $schoolClass]);

        $validated = $request->validated();

        $appliedCount = $this->hsCurriculumService->syncClassDefault(
            $schoolClass,
            (int) $validated['academic_year_id'],
            $validated['assignments'],
            $validated['apply_mode'],
            (int) $request->user()->id
        );

        $message = match ($validated['apply_mode']) {
            'missing_only' => "Default HS Curriculum kelas {$schoolClass->name} disimpan & diterapkan ke {$appliedCount} siswa yang belum diatur.",
            'overwrite' => "Default HS Curriculum kelas {$schoolClass->name} disimpan & diterapkan ke seluruh {$appliedCount} siswa di kelas.",
            default => "Default HS Curriculum untuk kelas {$schoolClass->name} berhasil disimpan.",
        };

        return redirect()->back()->with('success', $message);
    }

    /**
     * Simpan pilihan modul HS Action siswa berdasarkan HS Curriculum yang telah ditetapkan.
     */
    public function syncStudentAction(SaveStudentHsActionRequest $request, Student $student): RedirectResponse
    {
        $this->authorize('manageStudent', [HsCurriculumAssignment::class, $student]);

        $validated = $request->validated();

        $this->hsCurriculumService->syncStudentAction(
            $student,
            (int) $validated['academic_year_id'],
            $validated['actions'],
            (int) $request->user()->id
        );

        return redirect()->back()->with('success', "Pemetaan modul HS Action untuk {$student->name} berhasil disimpan.");
    }
}
