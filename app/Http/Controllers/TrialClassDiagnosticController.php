<?php

namespace App\Http\Controllers;

use App\Http\Requests\SelectTrialDiagnosticTeacherRequest;
use App\Http\Requests\StoreTrialClassDiagnosticRequest;
use App\Models\TrialClass;
use App\Services\TrialClassDiagnosticService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class TrialClassDiagnosticController extends Controller
{
    public function __construct(
        protected TrialClassDiagnosticService $diagnosticService
    ) {}

    /**
     * Get diagnostic results and teacher recommendations for a trial class.
     */
    public function show(TrialClass $trialClass): JsonResponse
    {
        $data = $this->diagnosticService->getDiagnosticsWithRecommendations($trialClass);

        return response()->json($data);
    }

    /**
     * Store or update diagnostic observation items and auto-generate teacher recommendations.
     */
    public function store(StoreTrialClassDiagnosticRequest $request, TrialClass $trialClass): RedirectResponse
    {
        $this->diagnosticService->recordDiagnostics($trialClass, $request->input('diagnostics'));

        return redirect()->back()->with('success', 'Hasil observasi diagnostik dan rekomendasi guru berhasil diperbarui.');
    }

    /**
     * Select a recommended teacher as the official instructor for the student.
     */
    public function selectTeacher(SelectTrialDiagnosticTeacherRequest $request, TrialClass $trialClass): RedirectResponse
    {
        $validated = $request->validated();

        $this->diagnosticService->selectRecommendedTeacher(
            $trialClass,
            $validated['employee_id'],
            $validated['subject_id'] ?? null
        );

        return redirect()->back()->with('success', 'Guru pengajar berhasil ditetapkan untuk calon siswa ini.');
    }
}

