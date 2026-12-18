<?php

namespace App\Http\Controllers;

use App\Http\Requests\EvaluateExtracurricularMemberRequest;
use App\Http\Requests\SaveExtracurricularRequest;
use App\Http\Requests\StoreExtracurricularAttendanceRequest;
use App\Http\Requests\StoreExtracurricularMemberRequest;
use App\Models\AuditLog;
use App\Models\Extracurricular;
use App\Models\ExtracurricularMember;
use App\Services\ExtracurricularService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ExtracurricularController extends Controller
{
    public function __construct(
        protected ExtracurricularService $extracurricularService
    ) {}

    public function index(Request $request): Response
    {
        $semesterId = $request->integer('semester_id') ?: null;
        $clubId = $request->integer('club_id') ?: null;
        $attendanceDate = $request->input('date');

        $data = $this->extracurricularService->getDashboardData($semesterId, $clubId, $attendanceDate);

        return Inertia::render('Extracurricular/Index', array_merge($data, [
            'filters' => [
                'semester_id' => $data['activeSemester']?->id,
                'club_id' => $data['selectedClub']?->id,
                'date' => $attendanceDate ?: now()->toDateString(),
            ],
        ]));
    }

    public function store(SaveExtracurricularRequest $request): RedirectResponse
    {
        $validated = $request->validatedPayload();

        $club = $this->extracurricularService->createClub($validated);

        AuditLog::record('CREATE', 'Ekstrakurikuler', "Menambahkan klub ekstrakurikuler: {$club->name}");

        return redirect()->back()->with('success', "Klub ekstrakurikuler {$club->name} berhasil ditambahkan.");
    }

    public function update(SaveExtracurricularRequest $request, Extracurricular $extracurricular): RedirectResponse
    {
        $validated = $request->validatedPayload();

        $this->extracurricularService->updateClub($extracurricular, $validated);

        return redirect()->back()->with('success', "Data ekstrakurikuler {$extracurricular->name} berhasil diperbarui.");
    }

    public function destroy(Extracurricular $extracurricular): RedirectResponse
    {
        $name = $extracurricular->name;
        $this->extracurricularService->deleteClub($extracurricular);

        return redirect()->back()->with('success', "Klub ekstrakurikuler {$name} berhasil dihapus.");
    }

    public function storeMember(StoreExtracurricularMemberRequest $request, Extracurricular $extracurricular): RedirectResponse
    {
        $validated = $request->validated();

        $this->extracurricularService->enrollStudent(
            $extracurricular,
            (int) $validated['student_id'],
            (int) $validated['semester_id'],
            $validated
        );

        return redirect()->back()->with('success', 'Siswa berhasil didaftarkan ke klub ekstrakurikuler.');
    }

    public function destroyMember(ExtracurricularMember $member): RedirectResponse
    {
        $this->extracurricularService->removeMember($member);

        return redirect()->back()->with('success', 'Keanggotaan siswa pada klub berhasil dihapus.');
    }

    public function evaluateMember(EvaluateExtracurricularMemberRequest $request, ExtracurricularMember $member): RedirectResponse
    {
        $validated = $request->validated();

        $this->extracurricularService->evaluateMember($member, $validated);

        return redirect()->back()->with('success', 'Nilai predikat dan capaian ekstrakurikuler berhasil disimpan untuk rapor.');
    }

    public function storeAttendance(StoreExtracurricularAttendanceRequest $request, Extracurricular $extracurricular): RedirectResponse
    {
        $validated = $request->validated();

        $this->extracurricularService->recordBulkAttendance(
            $extracurricular,
            (int) $validated['semester_id'],
            $validated['date'],
            $validated['topic'] ?? null,
            $validated['attendances'],
            $request->user()?->id
        );

        return redirect()->back()->with('success', 'Presensi latihan mingguan ekstrakurikuler berhasil disimpan.');
    }
}
