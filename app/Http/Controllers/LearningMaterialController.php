<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreLearningMaterialRequest;
use App\Http\Requests\UpdateLearningMaterialRequest;
use App\Models\GradeLevel;
use App\Models\LearningMaterial;
use App\Models\SchoolClass;
use App\Models\Subject;
use App\Services\LearningMaterialService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class LearningMaterialController extends Controller
{
    public function __construct(
        protected LearningMaterialService $materialService
    ) {}

    /**
     * Display a listing of the learning materials.
     */
    public function index(Request $request): Response
    {
        $filters = [
            'search' => $request->query('search'),
            'subject_id' => $request->query('subject_id'),
            'type' => $request->query('type'),
            'grade_level_id' => $request->query('grade_level_id'),
            'school_class_id' => $request->query('school_class_id'),
        ];

        $materials = $this->materialService->getMaterials($filters);
        $stats = $this->materialService->getStats(
            $filters['subject_id'] ? (int) $filters['subject_id'] : null
        );

        $subjects = Subject::where('is_active', true)->orderBy('name')->get(['id', 'name', 'code']);
        $gradeLevels = GradeLevel::orderBy('level_number')->get(['id', 'name', 'level_number']);
        $classes = SchoolClass::with('gradeLevel')->orderBy('name')->get(['id', 'name', 'grade_level_id']);

        return Inertia::render('LMS/Material/Index', [
            'materials' => $materials,
            'stats' => $stats,
            'subjects' => $subjects,
            'gradeLevels' => $gradeLevels,
            'classes' => $classes,
            'filters' => $filters,
        ]);
    }

    /**
     * Display the specified learning material for interactive study.
     */
    public function show(LearningMaterial $learningMaterial): Response
    {
        $learningMaterial->load([
            'subject.category',
            'schoolClass.gradeLevel',
            'gradeLevel',
            'uploader',
            'branch',
            'items.difficultyLevel',
        ]);

        $branchId = $learningMaterial->school_branch_id
            ?? $learningMaterial->subject?->school_branch_id
            ?? \App\Models\SchoolBranch::first()?->id;

        $difficultyLevels = \App\Models\MaterialDifficultyLevel::where('school_branch_id', $branchId)
            ->where('is_active', true)
            ->orderBy('rank_order')
            ->get();

        return Inertia::render('LMS/Material/Show', [
            'material' => $learningMaterial,
            'difficultyLevels' => $difficultyLevels,
        ]);
    }

    /**
     * Download the attached learning material file safely.
     */
    public function download(LearningMaterial $learningMaterial)
    {
        if (!$learningMaterial->file_path) {
            abort(404, 'Materi pembelajaran ini tidak memiliki berkas lampiran.');
        }

        if (Storage::disk('public')->exists($learningMaterial->file_path)) {
            return Storage::disk('public')->download(
                $learningMaterial->file_path,
                $learningMaterial->file_name ?? basename($learningMaterial->file_path)
            );
        }

        abort(404, 'Berkas fisik materi ajar tidak ditemukan di server.');
    }

    /**
     * Store a newly created learning material in storage.
     */
    public function store(StoreLearningMaterialRequest $request): RedirectResponse
    {
        $this->materialService->createMaterial(
            $request->validated(),
            $request->file('file'),
            $request->user()->id
        );

        return redirect()->back()->with('success', 'Materi ajar berhasil ditambahkan ke repositori.');
    }

    /**
     * Update the specified learning material in storage.
     */
    public function update(UpdateLearningMaterialRequest $request, LearningMaterial $learningMaterial): RedirectResponse
    {
        $this->materialService->updateMaterial(
            $learningMaterial,
            $request->validated(),
            $request->file('file')
        );

        return redirect()->back()->with('success', 'Materi ajar berhasil diperbarui.');
    }

    /**
     * Remove the specified learning material from storage.
     */
    public function destroy(LearningMaterial $learningMaterial): RedirectResponse
    {
        $this->materialService->deleteMaterial($learningMaterial);

        return redirect()->back()->with('success', 'Materi ajar berhasil dihapus dari repositori.');
    }
}
