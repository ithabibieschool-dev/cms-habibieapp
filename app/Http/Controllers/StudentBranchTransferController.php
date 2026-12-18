<?php

namespace App\Http\Controllers;

use App\Http\Requests\ApproveCentralBranchTransferRequest;
use App\Http\Requests\ApproveDestinationBranchTransferRequest;
use App\Http\Requests\ApproveOriginBranchTransferRequest;
use App\Http\Requests\CancelStudentBranchTransferRequest;
use App\Http\Requests\RejectStudentBranchTransferRequest;
use App\Http\Requests\StoreStudentBranchTransferRequest;
use App\Models\AcademicYear;
use App\Models\SchoolBranch;
use App\Models\SchoolClass;
use App\Models\Student;
use App\Models\StudentBranchTransfer;
use App\Services\SchoolBranchService;
use App\Services\StudentBranchTransferService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class StudentBranchTransferController extends Controller
{
    public function __construct(
        protected StudentBranchTransferService $transferService,
        protected SchoolBranchService $branchService
    ) {}

    /**
     * Menampilkan daftar permohonan mutasi cabang siswa.
     */
    public function index(Request $request): Response
    {
        $filters = [
            'status' => $request->query('status', 'semua'),
            'branch_id' => $request->query('branch_id'),
            'from_branch_id' => $request->query('from_branch_id'),
            'to_branch_id' => $request->query('to_branch_id'),
            'search' => $request->query('search', ''),
        ];

        $transfers = $this->transferService->getTransfers($filters);
        $metrics = $this->transferService->getSummaryMetrics($filters['branch_id'] ? (int) $filters['branch_id'] : null);
        $branches = $this->branchService->getAllBranches();
        $academicYears = AcademicYear::orderByDesc('name')->get();

        // Daftar rombel per cabang untuk opsi rombel tujuan
        $classes = SchoolClass::with(['branch', 'gradeLevel'])
            ->orderBy('name')
            ->get();

        return Inertia::render('Student/BranchTransfers', [
            'transfers' => $transfers,
            'metrics' => $metrics,
            'branches' => $branches,
            'classes' => $classes,
            'academicYears' => $academicYears,
            'filters' => $filters,
        ]);
    }

    /**
     * Mengajukan mutasi cabang siswa baru.
     */
    public function store(StoreStudentBranchTransferRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        $transfer = $this->transferService->requestTransfer($validated, $request->user());

        return redirect()->back()->with('success', "Permohonan mutasi cabang #{$transfer->transfer_number} berhasil diajukan dan sedang menunggu verifikasi.");
    }

    /**
     * Persetujuan Verifikasi Cabang Asal.
     */
    public function approveOrigin(ApproveOriginBranchTransferRequest $request, StudentBranchTransfer $transfer): RedirectResponse
    {
        $validated = $request->validated();

        $this->transferService->approveByOrigin($transfer, $request->user(), $validated['origin_notes'] ?? null);

        return redirect()->back()->with('success', "Permohonan mutasi #{$transfer->transfer_number} telah diverifikasi oleh cabang asal dan diteruskan ke cabang tujuan.");
    }

    /**
     * Persetujuan Cabang Tujuan & Penentuan Rombel.
     */
    public function approveDestination(ApproveDestinationBranchTransferRequest $request, StudentBranchTransfer $transfer): RedirectResponse
    {
        $validated = $request->validated();

        $this->transferService->approveByDestination(
            $transfer,
            $request->user(),
            !empty($validated['to_class_id']) ? (int) $validated['to_class_id'] : null,
            $validated['destination_notes'] ?? null
        );

        return redirect()->back()->with('success', "Permohonan mutasi #{$transfer->transfer_number} disetujui cabang tujuan dan kini menunggu pengesahan pusat.");
    }

    /**
     * Pengesahan Pusat / Finalisasi Mutasi Siswa.
     */
    public function approveCentral(ApproveCentralBranchTransferRequest $request, StudentBranchTransfer $transfer): RedirectResponse
    {
        $validated = $request->validated();

        $this->transferService->approveByCentral(
            $transfer,
            $request->user(),
            !empty($validated['to_class_id']) ? (int) $validated['to_class_id'] : null,
            $validated['central_notes'] ?? null
        );

        return redirect()->back()->with('success', "Mutasi #{$transfer->transfer_number} telah disahkan resmi! Siswa berhasil dipindahkan ke cabang tujuan.");
    }

    /**
     * Menolak permohonan mutasi siswa.
     */
    public function reject(RejectStudentBranchTransferRequest $request, StudentBranchTransfer $transfer): RedirectResponse
    {
        $validated = $request->validated();

        $this->transferService->rejectTransfer($transfer, $request->user(), $validated['rejection_reason']);

        return redirect()->back()->with('success', "Permohonan mutasi #{$transfer->transfer_number} telah ditolak.");
    }

    /**
     * Membatalkan permohonan mutasi siswa.
     */
    public function cancel(CancelStudentBranchTransferRequest $request, StudentBranchTransfer $transfer): RedirectResponse
    {
        $validated = $request->validated();

        $this->transferService->cancelTransfer($transfer, $request->user(), $validated['cancellation_reason'] ?? null);

        return redirect()->back()->with('success', "Permohonan mutasi #{$transfer->transfer_number} telah dibatalkan.");
    }
}
