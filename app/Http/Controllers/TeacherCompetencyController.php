<?php

namespace App\Http\Controllers;

use App\Http\Requests\MatchTeacherCompetencyRequest;
use App\Http\Requests\UpdateTeacherCompetencyRequest;
use App\Models\Employee;
use App\Services\TeacherCompetencyService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class TeacherCompetencyController extends Controller
{
    public function __construct(
        protected TeacherCompetencyService $competencyService
    ) {}

    /**
     * Get competencies data for an employee.
     */
    public function show(Employee $employee): JsonResponse
    {
        $data = $this->competencyService->getTeacherCompetencies($employee);

        return response()->json($data);
    }

    /**
     * Update competencies for an employee.
     */
    public function update(UpdateTeacherCompetencyRequest $request, Employee $employee): RedirectResponse
    {
        $this->competencyService->syncCompetencies($employee, $request->validated());

        return redirect()->back()->with('success', 'Profil keahlian guru berhasil diperbarui.');
    }

    /**
     * Query matching teachers based on subject, grade, and topic level.
     */
    public function matchQuery(MatchTeacherCompetencyRequest $request): JsonResponse
    {
        $validated = $request->validated();

        $matches = $this->competencyService->findEligibleTeachers($validated);

        return response()->json([
            'matches' => $matches,
            'total_candidates' => $matches->count(),
        ]);
    }
}

