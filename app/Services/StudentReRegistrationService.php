<?php

namespace App\Services;

use App\Models\AcademicYear;
use App\Models\AuditLog;
use App\Models\ClassEnrollment;
use App\Models\SchoolClass;
use App\Models\Student;
use App\Models\StudentInvoice;
use App\Models\StudentReRegistration;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class StudentReRegistrationService
{
    /**
     * Menginisiasi atau menyinkronkan data pendaftaran ulang siswa antar tahun ajaran.
     * Melakukan audit otomatis kewajiban keuangan dari tahun ajaran asal.
     */
    public function initiateReRegistration(
        int $fromYearId,
        int $toYearId,
        ?int $gradeLevelId = null,
        ?int $fromClassId = null
    ): array {
        // Ambil siswa yang terdaftar aktif di tahun ajaran asal
        $query = Student::where('status', 'aktif')
            ->where(function ($sub) use ($fromYearId, $fromClassId) {
                $sub->whereHas('enrollments', function ($q) use ($fromYearId, $fromClassId) {
                    $q->where('academic_year_id', $fromYearId)
                        ->where('status', 'aktif');
                    if ($fromClassId) {
                        $q->where('school_class_id', $fromClassId);
                    }
                })->orWhereHas('currentClass', function ($q) use ($fromYearId, $fromClassId) {
                    $q->where('academic_year_id', $fromYearId);
                    if ($fromClassId) {
                        $q->where('id', $fromClassId);
                    }
                });
            });

        if ($gradeLevelId) {
            $query->whereHas('currentClass', function ($q) use ($gradeLevelId) {
                $q->where('grade_level_id', $gradeLevelId);
            });
        }

        $students = $query->with(['currentClass'])->get();
        $studentIds = $students->pluck('id')->all();

        $existingByStudent = StudentReRegistration::whereIn('student_id', $studentIds)
            ->where('to_academic_year_id', $toYearId)
            ->get()
            ->keyBy('student_id');

        $unpaidInvoicesByStudent = empty($studentIds)
            ? collect()
            : StudentInvoice::whereIn('student_id', $studentIds)
                ->where(function ($q) use ($fromYearId) {
                    $q->where('academic_year_id', $fromYearId)
                        ->orWhereNull('academic_year_id');
                })
                ->whereNotIn('status', ['lunas', 'batal', 'paid', 'cancelled'])
                ->where('remaining_amount', '>', 0)
                ->get(['id', 'student_id', 'remaining_amount'])
                ->groupBy('student_id');

        $records = [];

        DB::transaction(function () use ($students, $fromYearId, $toYearId, $existingByStudent, $unpaidInvoicesByStudent, &$records) {
            foreach ($students as $student) {
                $studentUnpaid = $unpaidInvoicesByStudent->get($student->id, collect());
                $audit = [
                    'unpaid_count' => $studentUnpaid->count(),
                    'total_arrears' => (float) $studentUnpaid->sum('remaining_amount'),
                ];
                $existing = $existingByStudent->get($student->id);

                $financialStatus = 'pending';
                $registrationStatus = 'draft';

                if ($audit['total_arrears'] <= 0) {
                    $financialStatus = 'cleared';
                    $registrationStatus = ($existing && $existing->registration_status === 'completed')
                        ? 'completed'
                        : 'ready_for_class';
                } else {
                    // Jika memiliki dispensasi yang sudah disetujui sebelumnya
                    if ($existing && $existing->financial_status === 'dispensation' && $existing->approved_at) {
                        $financialStatus = 'dispensation';
                        $registrationStatus = ($existing->registration_status === 'completed')
                            ? 'completed'
                            : 'ready_for_class';
                    }
                }

                $reReg = StudentReRegistration::updateOrCreate(
                    [
                        'student_id' => $student->id,
                        'to_academic_year_id' => $toYearId,
                    ],
                    [
                        'from_academic_year_id' => $fromYearId,
                        'from_class_id' => $student->current_class_id,
                        'academic_status' => $existing?->academic_status ?? 'naik_kelas',
                        'financial_status' => $financialStatus,
                        'unpaid_invoices_count' => $audit['unpaid_count'],
                        'total_arrears_amount' => $audit['total_arrears'],
                        'registration_status' => $registrationStatus,
                    ]
                );

                $records[] = $reReg;
            }
        });

        return $records;
    }

    /**
     * Mengaudit sisa tagihan belum lunas siswa pada suatu tahun ajaran.
     */
    public function auditStudentFinancialClearance(int $studentId, int $academicYearId): array
    {
        $invoices = StudentInvoice::where('student_id', $studentId)
            ->where(function ($q) use ($academicYearId) {
                $q->where('academic_year_id', $academicYearId)
                    ->orWhereNull('academic_year_id');
            })
            ->whereNotIn('status', ['lunas', 'batal', 'paid', 'cancelled'])
            ->where('remaining_amount', '>', 0)
            ->get();

        return [
            'unpaid_count' => $invoices->count(),
            'total_arrears' => (float) $invoices->sum('remaining_amount'),
        ];
    }

    /**
     * Mengajukan formulir dispensasi khusus dengan unggahan surat komitmen wali murid.
     */
    public function submitDispensation(
        StudentReRegistration $reReg,
        array $data,
        ?UploadedFile $documentFile,
        int $userId
    ): StudentReRegistration {
        $documentPath = $reReg->dispensation_document;

        if ($documentFile && $documentFile->isValid()) {
            $documentPath = $documentFile->store('re-registrations/dispensations', 'public');
        }

        $reReg->update([
            'dispensation_reason' => $data['dispensation_reason'] ?? $reReg->dispensation_reason,
            'dispensation_target_date' => $data['dispensation_target_date'] ?? $reReg->dispensation_target_date,
            'dispensation_document' => $documentPath,
            'notes' => $data['notes'] ?? $reReg->notes,
        ]);

        AuditLog::record(
            'UPDATE',
            'Akademik',
            "Mengajukan dispensasi daftar ulang siswa {$reReg->student?->name} (Target: {$reReg->dispensation_target_date})"
        );

        return $reReg;
    }

    /**
     * Pejabat berwenang (Kepala Sekolah / Bendahara) menyetujui dispensasi.
     */
    public function approveDispensation(StudentReRegistration $reReg, int $approverId): StudentReRegistration
    {
        $reReg->update([
            'financial_status' => 'dispensation',
            'registration_status' => ($reReg->registration_status === 'completed') ? 'completed' : 'ready_for_class',
            'approved_by' => $approverId,
            'approved_at' => now(),
        ]);

        AuditLog::record(
            'APPROVE',
            'Akademik',
            "Menyetujui dispensasi daftar ulang siswa {$reReg->student?->name} dengan tunggakan Rp " . number_format($reReg->total_arrears_amount, 0, ',', '.')
        );

        return $reReg;
    }

    /**
     * Menempatkan siswa yang telah lolos clearance (lunas atau dispensasi disetujui) ke rombel kelas baru.
     * Mendukung single assignment maupun batch assignment multi-siswa.
     */
    public function assignClass(
        array $reRegistrationIds,
        int $toClassId,
        string $academicStatus,
        int $userId
    ): array {
        return DB::transaction(function () use ($reRegistrationIds, $toClassId, $academicStatus, $userId) {
            $targetClass = SchoolClass::with('gradeLevel')->findOrFail($toClassId);

            $reRegistrations = StudentReRegistration::with(['student', 'fromClass'])
                ->whereIn('id', $reRegistrationIds)
                ->get();

            if ($reRegistrations->isEmpty()) {
                throw ValidationException::withMessages([
                    're_registration_ids' => 'Tidak ada siswa yang dipilih untuk penempatan kelas.',
                ]);
            }

            // 1. Verifikasi kelayakan keuangan tiap siswa
            foreach ($reRegistrations as $reReg) {
                if ($reReg->financial_status === 'pending' && $reReg->registration_status !== 'ready_for_class') {
                    throw ValidationException::withMessages([
                        're_registration_ids' => "Siswa {$reReg->student?->name} belum dapat ditempatkan di kelas karena masih memiliki tunggakan Rp " . number_format($reReg->total_arrears_amount, 0, ',', '.') . " dan belum memiliki dispensasi resmi yang disetujui.",
                    ]);
                }
            }

            // 2. Verifikasi kuota kapasitas kelas tujuan
            $currentEnrolledCount = ClassEnrollment::where('school_class_id', $toClassId)
                ->where('academic_year_id', $targetClass->academic_year_id)
                ->where('status', 'aktif')
                ->count();

            $newAssignmentsCount = $reRegistrations->count();
            if ($targetClass->capacity && ($currentEnrolledCount + $newAssignmentsCount) > $targetClass->capacity) {
                $availableSeats = max(0, $targetClass->capacity - $currentEnrolledCount);
                throw ValidationException::withMessages([
                    'to_class_id' => "Kapasitas kelas {$targetClass->name} tidak mencukupi. Kapasitas: {$targetClass->capacity}, Terisi saat ini: {$currentEnrolledCount}, Sisa kursi: {$availableSeats}, Siswa yang ingin dimasukkan: {$newAssignmentsCount}.",
                ]);
            }

            // 3. Proses penempatan kelas dan rekam histori enrollment
            $assignedCount = 0;
            foreach ($reRegistrations as $reReg) {
                if (in_array($academicStatus, ['lulus', 'mutasi_keluar'])) {
                    $reReg->update([
                        'academic_status' => $academicStatus,
                        'registration_status' => ($academicStatus === 'lulus' ? 'completed' : 'cancelled'),
                        'completed_at' => now(),
                        'processed_by' => $userId,
                    ]);

                    $reReg->student->update([
                        'status' => ($academicStatus === 'lulus' ? 'lulus' : 'mutasi'),
                    ]);
                } else {
                    // Buat atau perbarui ClassEnrollment aktif di tahun ajaran baru
                    ClassEnrollment::updateOrCreate(
                        [
                            'student_id' => $reReg->student_id,
                            'academic_year_id' => $reReg->to_academic_year_id,
                        ],
                        [
                            'school_class_id' => $toClassId,
                            'status' => 'aktif',
                            'notes' => "Daftar ulang tahun ajaran baru dari kelas {$reReg->fromClass?->name} ({$academicStatus})",
                        ]
                    );

                    // Update kelas berjalan siswa
                    $reReg->student->update([
                        'current_class_id' => $toClassId,
                        'status' => 'aktif',
                    ]);

                    $reReg->update([
                        'to_class_id' => $toClassId,
                        'academic_status' => $academicStatus,
                        'registration_status' => 'completed',
                        'completed_at' => now(),
                        'processed_by' => $userId,
                    ]);

                    $assignedCount++;
                }
            }

            AuditLog::record(
                'UPDATE',
                'Akademik',
                "Menempatkan {$assignedCount} siswa ke rombel kelas {$targetClass->name} untuk tahun ajaran baru"
            );

            return [
                'assigned_count' => $assignedCount,
                'target_class' => $targetClass,
            ];
        });
    }

    /**
     * Membatalkan penempatan kelas siswa dan mengembalikan status ke 'ready_for_class'.
     */
    public function resetClassAssignment(StudentReRegistration $reReg, int $userId): void
    {
        DB::transaction(function () use ($reReg, $userId) {
            // Hapus enrollment tahun ajaran tujuan jika ada
            ClassEnrollment::where('student_id', $reReg->student_id)
                ->where('academic_year_id', $reReg->to_academic_year_id)
                ->delete();

            // Kembalikan current class siswa ke kelas asal
            $reReg->student->update([
                'current_class_id' => $reReg->from_class_id,
            ]);

            $reReg->update([
                'to_class_id' => null,
                'registration_status' => ($reReg->financial_status === 'pending') ? 'draft' : 'ready_for_class',
                'completed_at' => null,
                'processed_by' => $userId,
            ]);

            AuditLog::record(
                'UPDATE',
                'Akademik',
                "Membatalkan penempatan kelas daftar ulang siswa {$reReg->student?->name}"
            );
        });
    }

    /**
     * Mengambil metrik statistik KPI untuk halaman dasbor daftar ulang.
     */
    public function getDashboardStats(int $fromYearId, int $toYearId): array
    {
        $baseQuery = StudentReRegistration::where('from_academic_year_id', $fromYearId)
            ->where('to_academic_year_id', $toYearId);

        $totalStudents = (clone $baseQuery)->count();
        $clearedCount = (clone $baseQuery)->where('financial_status', 'cleared')->count();
        $pendingCount = (clone $baseQuery)->where('financial_status', 'pending')->count();
        $dispensationCount = (clone $baseQuery)->where('financial_status', 'dispensation')->count();
        $completedCount = (clone $baseQuery)->where('registration_status', 'completed')->count();
        $readyForClassCount = (clone $baseQuery)->where('registration_status', 'ready_for_class')->count();

        $totalArrears = (float) (clone $baseQuery)->where('financial_status', '!=', 'cleared')->sum('total_arrears_amount');

        return [
            'total_students' => $totalStudents,
            'cleared_count' => $clearedCount,
            'pending_count' => $pendingCount,
            'dispensation_count' => $dispensationCount,
            'completed_count' => $completedCount,
            'ready_for_class_count' => $readyForClassCount,
            'total_arrears_amount' => $totalArrears,
        ];
    }
}
