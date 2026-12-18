<?php

namespace App\Http\Controllers;

use App\Http\Requests\UpdateStudentLevelProgressRequest;
use App\Models\Student;
use App\Services\StudentMasteryProgressService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;

class StudentMasteryProgressController extends Controller
{
    public function __construct(
        protected StudentMasteryProgressService $progressService
    ) {}

    /**
     * Get learning progress and mastery summary for a student.
     */
    public function show(Student $student): JsonResponse
    {
        $report = $this->progressService->getStudentProgressReport($student);

        return response()->json($report);
    }

    /**
     * Update or record mastery progress for a specific level.
     */
    public function update(UpdateStudentLevelProgressRequest $request, Student $student): RedirectResponse
    {
        $this->progressService->updateLevelProgress(
            $student,
            $request->input('topic_level_id'),
            $request->validated()
        );

        return redirect()->back()->with('success', 'Progress penguasaan level materi berhasil diperbarui.');
    }
}

