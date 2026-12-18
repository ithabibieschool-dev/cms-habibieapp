<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreGradeLevelRequest;
use App\Http\Requests\UpdateGradeLevelRequest;
use App\Models\GradeLevel;
use App\Services\AcademicService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class GradeLevelController extends Controller
{
    public function __construct(
        protected AcademicService $academicService
    ) {}

    /**
     * Store a newly created grade level.
     */
    public function store(StoreGradeLevelRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        $this->academicService->createGradeLevel($validated);

        return redirect()->back()->with('success', 'Jenjang/Tingkat kelas berhasil ditambahkan.');
    }

    /**
     * Update the specified grade level.
     */
    public function update(UpdateGradeLevelRequest $request, GradeLevel $gradeLevel): RedirectResponse
    {
        $validated = $request->validated();

        $this->academicService->updateGradeLevel($gradeLevel->id, $validated);

        return redirect()->back()->with('success', 'Jenjang/Tingkat kelas berhasil diperbarui.');
    }

    /**
     * Remove the specified grade level.
     */
    public function destroy(GradeLevel $gradeLevel): RedirectResponse
    {
        try {
            $this->academicService->deleteGradeLevel($gradeLevel->id);

            return redirect()->back()->with('success', 'Jenjang/Tingkat kelas berhasil dihapus.');
        } catch (\Exception $e) {
            return redirect()->back()->with('error', $e->getMessage());
        }
    }
}

