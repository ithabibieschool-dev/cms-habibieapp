<?php

namespace App\Http\Controllers;

use App\Http\Requests\ConvertAdmissionToStudentRequest;
use App\Http\Requests\StoreAdmissionBatchRequest;
use App\Http\Requests\UpdateAdmissionStatusRequest;
use App\Models\AdmissionApplication;
use App\Models\AdmissionBatch;
use App\Models\GradeLevel;
use App\Models\SchoolClass;
use App\Services\AdmissionService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AdmissionController extends Controller
{
    public function __construct(
        protected AdmissionService $admissionService
    ) {}

    /**
     * Menampilkan dasbor antrean seleksi pendaftaran dan konfigurasi gelombang PPDB.
     */
    public function index(Request $request): Response
    {
        $filters = $request->only([
            'search',
            'batch_id',
            'status',
            'learning_type',
            'grade_level_id',
            'tab',
        ]);

        return Inertia::render('Administration/Admissions/Index', [
            'applications' => $this->admissionService->getApplications($filters),
            'batches' => $this->admissionService->getAllBatches(),
            'classes' => SchoolClass::with('gradeLevel')->orderBy('name')->get(['id', 'name', 'grade_level_id', 'capacity']),
            'gradeLevels' => GradeLevel::orderBy('level_number')->get(['id', 'name', 'level_number']),
            'stats' => $this->admissionService->getStats(),
            'filters' => $filters,
        ]);
    }

    /**
     * Membuat gelombang pendaftaran baru.
     */
    public function storeBatch(StoreAdmissionBatchRequest $request): RedirectResponse
    {
        $batch = AdmissionBatch::create($request->validated());

        return back()->with('success', "Gelombang '{$batch->name}' berhasil dibuat.");
    }

    /**
     * Memperbarui data gelombang pendaftaran.
     */
    public function updateBatch(StoreAdmissionBatchRequest $request, AdmissionBatch $batch): RedirectResponse
    {
        $batch->update($request->validated());

        return back()->with('success', "Gelombang '{$batch->name}' berhasil diperbarui.");
    }

    /**
     * Mengubah status aktif/nonaktif gelombang pendaftaran.
     */
    public function toggleBatch(AdmissionBatch $batch): RedirectResponse
    {
        $batch->update(['is_active' => !$batch->is_active]);

        $statusText = $batch->is_active ? 'diaktifkan' : 'dinonaktifkan';

        return back()->with('success', "Gelombang '{$batch->name}' berhasil {$statusText}.");
    }

    /**
     * Memperbarui status verifikasi berkas atau penilaian asesmen pendaftar.
     */
    public function updateStatus(UpdateAdmissionStatusRequest $request, AdmissionApplication $application): RedirectResponse
    {
        $validated = $request->validated();

        $this->admissionService->updateApplicationStatus(
            $application,
            $validated,
            $request->user()?->id
        );

        return back()->with('success', "Status pendaftaran {$application->name} berhasil diperbarui menjadi " . strtoupper($validated['status']) . ".");
    }

    /**
     * 1-Klik Konversi Calon Siswa Diterima ke Buku Induk Siswa Aktif.
     */
    public function convertToStudent(ConvertAdmissionToStudentRequest $request, AdmissionApplication $application): RedirectResponse
    {
        $validated = $request->validated();

        $student = $this->admissionService->convertToStudent($application, $validated);

        return back()->with('success', "Selamat! Calon siswa '{$student->name}' berhasil resmi dikonversi menjadi Siswa Aktif di Buku Induk.");
    }

    /**
     * Menghapus pendaftaran calon siswa.
     */
    public function destroy(AdmissionApplication $application): RedirectResponse
    {
        if ($application->converted_to_student_id) {
            return back()->with('error', 'Pendaftar yang sudah dikonversi menjadi siswa aktif tidak dapat dihapus.');
        }

        $name = $application->name;
        $this->admissionService->deleteApplication($application);

        return back()->with('success', "Berkas pendaftaran calon siswa '{$name}' berhasil dihapus.");
    }
}
