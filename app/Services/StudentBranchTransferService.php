<?php

namespace App\Services;

use App\Models\ClassEnrollment;
use App\Models\SchoolBranch;
use App\Models\SchoolClass;
use App\Models\Student;
use App\Models\StudentBranchTransfer;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;

class StudentBranchTransferService
{
    /**
     * Mengambil daftar mutasi dengan filter dan pagination.
     *
     * @param array<string, mixed> $filters
     */
    public function getTransfers(array $filters = [], int $perPage = 15): LengthAwarePaginator
    {
        $query = StudentBranchTransfer::with([
            'student.currentClass',
            'fromBranch',
            'toBranch',
            'fromClass',
            'toClass',
            'academicYear',
            'requester',
            'originApprover',
            'destinationApprover',
            'centralApprover',
        ])->orderByDesc('id');

        if (!empty($filters['status']) && $filters['status'] !== 'semua') {
            $query->where('status', $filters['status']);
        }

        if (!empty($filters['from_branch_id'])) {
            $query->where('from_branch_id', $filters['from_branch_id']);
        }

        if (!empty($filters['to_branch_id'])) {
            $query->where('to_branch_id', $filters['to_branch_id']);
        }

        if (!empty($filters['branch_id'])) {
            $branchId = $filters['branch_id'];
            $query->where(function (Builder $q) use ($branchId) {
                $q->where('from_branch_id', $branchId)
                    ->orWhere('to_branch_id', $branchId);
            });
        }

        if (!empty($filters['student_id'])) {
            $query->where('student_id', $filters['student_id']);
        }

        if (!empty($filters['search'])) {
            $search = $filters['search'];
            $query->where(function (Builder $q) use ($search) {
                $q->where('transfer_number', 'like', "%{$search}%")
                    ->orWhereHas('student', function (Builder $sq) use ($search) {
                        $sq->where('name', 'like', "%{$search}%")
                            ->orWhere('nisn', 'like', "%{$search}%")
                            ->orWhere('nis', 'like', "%{$search}%");
                    });
            });
        }

        return $query->paginate($perPage)->withQueryString();
    }

    /**
     * Mengambil ringkasan metrik statistik mutasi siswa.
     *
     * @return array<string, int>
     */
    public function getSummaryMetrics(?int $branchId = null): array
    {
        $query = StudentBranchTransfer::query();

        if ($branchId) {
            $query->where(function (Builder $q) use ($branchId) {
                $q->where('from_branch_id', $branchId)
                    ->orWhere('to_branch_id', $branchId);
            });
        }

        $stats = $query->selectRaw("
            COUNT(*) as total_transfers,
            COALESCE(SUM(CASE WHEN status IN ('menunggu_persetujuan_asal', 'menunggu_persetujuan_tujuan', 'menunggu_persetujuan_pusat') THEN 1 ELSE 0 END), 0) as pending_transfers,
            COALESCE(SUM(CASE WHEN status = 'disetujui' THEN 1 ELSE 0 END), 0) as approved_transfers,
            COALESCE(SUM(CASE WHEN status = 'ditolak' THEN 1 ELSE 0 END), 0) as rejected_transfers
        ")->first();

        return [
            'total_transfers' => (int) ($stats->total_transfers ?? 0),
            'pending_transfers' => (int) ($stats->pending_transfers ?? 0),
            'approved_transfers' => (int) ($stats->approved_transfers ?? 0),
            'rejected_transfers' => (int) ($stats->rejected_transfers ?? 0),
        ];
    }

    /**
     * Mengajukan permohonan mutasi cabang siswa baru.
     *
     * @param array<string, mixed> $data
     */
    public function requestTransfer(array $data, User $requestedBy): StudentBranchTransfer
    {
        return DB::transaction(function () use ($data, $requestedBy) {
            $student = Student::with(['branch', 'currentClass'])->findOrFail($data['student_id']);

            $fromBranchId = $student->school_branch_id ?? SchoolBranch::where('type', 'pusat')->value('id');
            $toBranchId = (int) $data['to_branch_id'];

            if ($fromBranchId === $toBranchId) {
                throw ValidationException::withMessages([
                    'to_branch_id' => 'Cabang tujuan tidak boleh sama dengan cabang siswa saat ini.',
                ]);
            }

            // Pastikan tidak ada mutasi aktif yang masih pending untuk siswa ini
            $activePending = StudentBranchTransfer::where('student_id', $student->id)
                ->pending()
                ->first();

            if ($activePending) {
                throw ValidationException::withMessages([
                    'student_id' => "Siswa {$student->name} masih memiliki permohonan mutasi aktif ({$activePending->transfer_number}) yang sedang dalam proses peninjauan.",
                ]);
            }

            // Upload berkas pendukung bila ada
            $documentPath = null;
            if (isset($data['supporting_document']) && $data['supporting_document'] instanceof UploadedFile) {
                $documentPath = $data['supporting_document']->store('transfer_documents', 'public');
            }

            $transferNumber = $this->generateTransferNumber();

            return StudentBranchTransfer::create([
                'transfer_number' => $transferNumber,
                'student_id' => $student->id,
                'from_branch_id' => $fromBranchId,
                'to_branch_id' => $toBranchId,
                'from_class_id' => $student->currentClass?->id,
                'to_class_id' => $data['to_class_id'] ?? null,
                'academic_year_id' => $data['academic_year_id'] ?? $student->currentClass?->academic_year_id,
                'effective_date' => $data['effective_date'] ?? Carbon::now()->toDateString(),
                'reason' => $data['reason'],
                'supporting_document_path' => $documentPath,
                'status' => 'menunggu_persetujuan_asal',
                'notes' => $data['notes'] ?? null,
                'requested_by' => $requestedBy->id,
            ]);
        });
    }

    /**
     * Approval Tahap 1: Verifikasi & Rekomendasi Kepala Cabang Asal.
     */
    public function approveByOrigin(StudentBranchTransfer $transfer, User $user, ?string $notes = null): StudentBranchTransfer
    {
        if ($transfer->status !== 'menunggu_persetujuan_asal') {
            throw ValidationException::withMessages([
                'status' => 'Permohonan mutasi ini tidak dalam status menunggu verifikasi cabang asal.',
            ]);
        }

        $transfer->update([
            'status' => 'menunggu_persetujuan_tujuan',
            'origin_approved_by' => $user->id,
            'origin_approved_at' => Carbon::now(),
            'origin_notes' => $notes,
        ]);

        return $transfer;
    }

    /**
     * Approval Tahap 2: Persetujuan Kepala Cabang Tujuan & Penentuan Rombel.
     */
    public function approveByDestination(
        StudentBranchTransfer $transfer,
        User $user,
        ?int $targetClassId = null,
        ?string $notes = null
    ): StudentBranchTransfer {
        if ($transfer->status !== 'menunggu_persetujuan_tujuan') {
            throw ValidationException::withMessages([
                'status' => 'Permohonan mutasi ini tidak dalam status menunggu persetujuan cabang tujuan.',
            ]);
        }

        if ($targetClassId) {
            $targetClass = SchoolClass::findOrFail($targetClassId);
            if ((int) $targetClass->school_branch_id !== (int) $transfer->to_branch_id) {
                throw ValidationException::withMessages([
                    'to_class_id' => 'Rombel tujuan yang dipilih tidak terdaftar di cabang tujuan mutasi.',
                ]);
            }
            $transfer->to_class_id = $targetClassId;
        }

        $transfer->destination_approved_by = $user->id;
        $transfer->destination_approved_at = Carbon::now();
        $transfer->destination_notes = $notes;

        // Cek apakah institusi mengaktifkan pengesahan pusat atau langsung disahkan
        $transfer->status = 'menunggu_persetujuan_pusat';
        $transfer->save();

        return $transfer;
    }

    /**
     * Approval Tahap 3 / Final: Pengesahan Pusat / Yayasan & Eksekusi Pindah Rombel.
     */
    public function approveByCentral(
        StudentBranchTransfer $transfer,
        User $user,
        ?int $targetClassId = null,
        ?string $notes = null
    ): StudentBranchTransfer {
        if (!in_array($transfer->status, ['menunggu_persetujuan_pusat', 'menunggu_persetujuan_tujuan'])) {
            throw ValidationException::withMessages([
                'status' => 'Permohonan mutasi ini belum memenuhi syarat untuk disahkan oleh pusat.',
            ]);
        }

        return DB::transaction(function () use ($transfer, $user, $targetClassId, $notes) {
            if ($targetClassId) {
                $transfer->to_class_id = $targetClassId;
            }

            $transfer->central_approved_by = $user->id;
            $transfer->central_approved_at = Carbon::now();
            $transfer->central_notes = $notes;
            $transfer->status = 'disetujui';
            $transfer->save();

            // Eksekusi Pindah Cabang Siswa
            $student = $transfer->student;
            if ($student) {
                $student->school_branch_id = $transfer->to_branch_id;

                // Jika ditentukan rombel tujuan baru di cabang tujuan:
                if ($transfer->to_class_id) {
                    $student->current_class_id = $transfer->to_class_id;
                    $academicYearId = $transfer->academic_year_id
                        ?? \App\Models\AcademicYear::where('is_active', true)->value('id');

                    // 1. Nonaktifkan enrollment lama di cabang asal
                    if ($transfer->from_class_id && $academicYearId) {
                        ClassEnrollment::where('student_id', $student->id)
                            ->where('school_class_id', $transfer->from_class_id)
                            ->where('academic_year_id', $academicYearId)
                            ->update(['status' => 'mutasi']);
                    }

                    // 2. Buat enrollment baru di rombel cabang tujuan
                    ClassEnrollment::updateOrCreate(
                        [
                            'student_id' => $student->id,
                            'school_class_id' => $transfer->to_class_id,
                            'academic_year_id' => $academicYearId,
                        ],
                        [
                            'status' => 'aktif',
                        ]
                    );
                }

                $student->save();
            }

            return $transfer;
        });
    }

    /**
     * Menolak permohonan mutasi siswa.
     */
    public function rejectTransfer(StudentBranchTransfer $transfer, User $user, string $rejectionReason): StudentBranchTransfer
    {
        if (in_array($transfer->status, ['disetujui', 'ditolak', 'dibatalkan'])) {
            throw ValidationException::withMessages([
                'status' => 'Permohonan mutasi yang sudah selesai atau ditolak tidak dapat diubah lagi.',
            ]);
        }

        $transfer->update([
            'status' => 'ditolak',
            'rejected_by' => $user->id,
            'rejected_at' => Carbon::now(),
            'rejection_reason' => $rejectionReason,
        ]);

        return $transfer;
    }

    /**
     * Membatalkan permohonan mutasi oleh pemohon atau admin.
     */
    public function cancelTransfer(StudentBranchTransfer $transfer, User $user, ?string $reason = null): StudentBranchTransfer
    {
        if ($transfer->status === 'disetujui') {
            throw ValidationException::withMessages([
                'status' => 'Permohonan mutasi yang sudah disetujui resmi tidak dapat dibatalkan.',
            ]);
        }

        $transfer->update([
            'status' => 'dibatalkan',
            'notes' => $reason ? "{$transfer->notes}\n[Dibatalkan]: {$reason}" : $transfer->notes,
        ]);

        return $transfer;
    }

    /**
     * Generate nomor surat / registrasi mutasi unik.
     */
    protected function generateTransferNumber(): string
    {
        $year = Carbon::now()->format('Y');
        $month = Carbon::now()->format('m');
        $prefix = "MUT/{$year}/{$month}/";

        $latest = StudentBranchTransfer::where('transfer_number', 'like', "{$prefix}%")
            ->orderByDesc('id')
            ->value('transfer_number');

        if ($latest) {
            $lastSeq = (int) substr($latest, strlen($prefix));
            $newSeq = str_pad((string) ($lastSeq + 1), 4, '0', STR_PAD_LEFT);
        } else {
            $newSeq = '0001';
        }

        return $prefix . $newSeq;
    }
}
