<?php

namespace App\Http\Controllers;

use App\Http\Requests\RespondAspirationRequest;
use App\Http\Requests\StoreAspirationRequest;
use App\Http\Requests\StoreTeacherEvaluationRequest;
use App\Models\AspirationBox;
use App\Models\AuditLog;
use App\Services\SurveyAspirationService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SurveyAspirationController extends Controller
{
    public function __construct(
        protected SurveyAspirationService $surveyService
    ) {}

    public function index(Request $request): Response
    {
        $tab = $request->query('tab', 'teacher_evaluations');
        $semesterId = $request->integer('semester_id') ?: null;
        $employeeId = $request->integer('employee_id') ?: null;

        $surveyData = $this->surveyService->getTeacherSurveyDashboardData(
            $semesterId,
            $employeeId,
            $request->user()
        );

        $aspirationFilters = [
            'status' => $request->query('aspiration_status'),
            'category' => $request->query('aspiration_category'),
        ];

        $aspirationData = $this->surveyService->getAspirationsDashboardData(
            $aspirationFilters,
            $request->user()
        );

        return Inertia::render('Surveys/Index', [
            'activeTab' => $tab,
            'surveyData' => $surveyData,
            'aspirationData' => $aspirationData,
        ]);
    }

    public function storeTeacherEvaluation(StoreTeacherEvaluationRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        $eval = $this->surveyService->storeTeacherEvaluation($validated, $request->user());

        AuditLog::create([
            'user_id' => $request->user()?->id,
            'action' => 'create',
            'module' => 'surveys',
            'description' => 'Mengisi survei evaluasi kinerja pengajar (Skor: ' . $eval->average_score . ')',
            'ip_address' => $request->ip(),
        ]);

        return redirect()->back()->with('success', 'Terima kasih! Evaluasi dan umpan balik Anda untuk pengajar berhasil disimpan.');
    }

    public function storeAspiration(StoreAspirationRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        $aspiration = $this->surveyService->storeAspiration(
            $validated,
            $request->file('attachment'),
            $request->user()
        );

        return redirect()->back()->with(
            'success',
            "Aspirasi / saran Anda berhasil dikirim dengan Nomor Tiket: {$aspiration->ticket_number}. Tim manajemen akan meninjau masukan Anda."
        );
    }

    public function respondAspiration(RespondAspirationRequest $request, AspirationBox $aspiration): RedirectResponse
    {
        $validated = $request->validated();

        $this->surveyService->respondAspiration($aspiration, $validated, $request->user());

        AuditLog::create([
            'user_id' => $request->user()?->id,
            'action' => 'update',
            'module' => 'aspirations',
            'description' => "Menanggapi tiket aspirasi {$aspiration->ticket_number} (Status: {$aspiration->status})",
            'ip_address' => $request->ip(),
        ]);

        return redirect()->back()->with('success', "Tanggapan resmi untuk tiket {$aspiration->ticket_number} berhasil disimpan.");
    }
}
