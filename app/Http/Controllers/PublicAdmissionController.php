<?php

namespace App\Http\Controllers;

use App\Http\Requests\QueryPublicAdmissionStatusRequest;
use App\Http\Requests\StoreAdmissionApplicationRequest;
use App\Models\GradeLevel;
use App\Services\AdmissionService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PublicAdmissionController extends Controller
{
    public function __construct(
        protected AdmissionService $admissionService
    ) {}

    /**
     * Menampilkan laman formulir pendaftaran PPDB publik mandiri.
     */
    public function index(): Response
    {
        $batches = $this->admissionService->getActiveBatches();
        $gradeLevels = GradeLevel::orderBy('level_number')->get(['id', 'name', 'level_number']);

        return Inertia::render('Public/Admission/Register', [
            'batches' => $batches,
            'gradeLevels' => $gradeLevels,
        ]);
    }

    /**
     * Menerima formulir pendaftaran baru dari calon orang tua / siswa.
     */
    public function store(StoreAdmissionApplicationRequest $request): RedirectResponse
    {
        $application = $this->admissionService->registerApplicant(
            $request->validated(),
            $request->file('files') ?: []
        );

        return redirect()->route('ppdb.check', [
            'reg' => $application->registration_number,
            'dob' => $application->birth_date->toDateString(),
        ])->with('success', "Pendaftaran berhasil! Nomor Registrasi Anda: {$application->registration_number}. Harap simpan nomor ini untuk memantau status seleksi.");
    }

    /**
     * Menampilkan laman pengecekan status pendaftaran PPDB.
     */
    public function checkStatus(Request $request): Response
    {
        $regNumber = $request->query('reg');
        $dob = $request->query('dob');

        $application = null;
        if ($regNumber && $dob) {
            $application = $this->admissionService->queryApplicantStatus($regNumber, $dob);
        }

        return Inertia::render('Public/Admission/CheckStatus', [
            'application' => $application,
            'initialQuery' => [
                'registration_number' => $regNumber,
                'birth_date' => $dob,
            ],
        ]);
    }

    /**
     * Memproses query status pendaftaran.
     */
    public function queryStatus(QueryPublicAdmissionStatusRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        return redirect()->route('ppdb.check', [
            'reg' => trim($validated['registration_number']),
            'dob' => $validated['birth_date'],
        ]);
    }
}
