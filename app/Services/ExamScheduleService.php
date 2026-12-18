<?php

namespace App\Services;

use App\Models\ExamParticipant;
use App\Models\ExamSchedule;
use App\Models\ExamType;
use App\Models\Room;
use App\Models\SchoolClass;
use App\Models\Student;
use App\Models\StudentInvoice;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class ExamScheduleService
{
    public function __construct(
        protected AcademicPlacementService $placementService
    ) {}

    /**
     * Memastikan master jenis ujian bawaan tersedia bila tabel masih kosong.
     */
    public function ensureDefaultExamTypes(): void
    {
        if (ExamType::exists()) {
            return;
        }

        $defaults = [
            [
                'name' => 'Penilaian Tengah Semester (PTS / UTS)',
                'code' => 'PTS',
                'scope_default' => 'class',
                'requires_financial_clearance' => true,
                'description' => 'Ujian tengah semester terjadwal per rombongan belajar dengan syarat administrasi.',
            ],
            [
                'name' => 'Penilaian Akhir Semester (PAS / UAS)',
                'code' => 'PAS',
                'scope_default' => 'class',
                'requires_financial_clearance' => true,
                'description' => 'Ujian akhir semester terjadwal per rombongan belajar dengan syarat lunas SPP/kewajiban.',
            ],
            [
                'name' => 'Ujian Praktik',
                'code' => 'PRAKTIK',
                'scope_default' => 'both',
                'requires_financial_clearance' => false,
                'description' => 'Ujian praktik laboratorium atau keterampilan per kelas maupun individual.',
            ],
            [
                'name' => 'Ujian Susulan',
                'code' => 'SUSULAN',
                'scope_default' => 'student',
                'requires_financial_clearance' => true,
                'description' => 'Ujian pengganti khusus untuk siswa tertentu.',
            ],
            [
                'name' => 'Remedial / Perbaikan Nilai',
                'code' => 'REMEDIAL',
                'scope_default' => 'student',
                'requires_financial_clearance' => false,
                'description' => 'Ujian remedial per siswa atau kelompok kecil.',
            ],
            [
                'name' => 'Asesmen / Ujian Homeschooling',
                'code' => 'HS-UJIAN',
                'scope_default' => 'student',
                'requires_financial_clearance' => true,
                'description' => 'Jadwal ujian individual untuk siswa jalur homeschooling.',
            ],
        ];

        foreach ($defaults as $item) {
            ExamType::firstOrCreate(['code' => $item['code']], $item);
        }
    }

    /**
     * Mengambil daftar jadwal ujian beserta relasi dan peserta.
     *
     * @param array<string, mixed> $filters
     */
    public function getExamSchedules(array $filters = []): Collection
    {
        $query = ExamSchedule::with([
            'academicYear:id,name,is_active',
            'semester:id,name',
            'branch:id,name,code',
            'examType:id,name,code,scope_default,requires_financial_clearance',
            'schoolClass:id,name,grade_level_id,school_branch_id',
            'schoolClass.gradeLevel:id,name',
            'student:id,name,nis,learning_type,current_class_id',
            'subject:id,name,code',
            'supervisor:id,name,nip',
            'roomDetail:id,name,code,type',
            'participants.student:id,name,nis,learning_type',
            'participants.approver:id,name',
        ]);

        if (!empty($filters['academic_year_id'])) {
            $query->where('academic_year_id', (int) $filters['academic_year_id']);
        }
        if (!empty($filters['branch_id'])) {
            $query->where('school_branch_id', (int) $filters['branch_id']);
        }
        if (!empty($filters['exam_type_id'])) {
            $query->where('exam_type_id', (int) $filters['exam_type_id']);
        }
        if (!empty($filters['target_type']) && in_array($filters['target_type'], ['class', 'student'], true)) {
            $query->where('target_type', $filters['target_type']);
        }
        if (!empty($filters['status']) && $filters['status'] !== 'semua') {
            $query->where('status', $filters['status']);
        }

        return $query->orderBy('exam_date')
            ->orderBy('start_time')
            ->get();
    }

    /**
     * Membuat jadwal ujian baru dan otomatis menyinkronkan peserta & status kelayakannya.
     *
     * @param array<string, mixed> $data
     */
    public function createExamSchedule(array $data, ?int $userId = null): ExamSchedule
    {
        return DB::transaction(function () use ($data, $userId) {
            $prepared = $this->prepareSchedulePayload($data);
            $this->validateConflict($prepared);

            $prepared['created_by'] = $userId;
            $examSchedule = ExamSchedule::create($prepared);
            $this->syncParticipants($examSchedule);

            return $examSchedule->fresh(['participants']);
        });
    }

    /**
     * Memperbarui jadwal ujian dan menyinkronkan ulang pesertanya.
     *
     * @param array<string, mixed> $data
     */
    public function updateExamSchedule(ExamSchedule $examSchedule, array $data): ExamSchedule
    {
        return DB::transaction(function () use ($examSchedule, $data) {
            $prepared = $this->prepareSchedulePayload($data, $examSchedule);
            $this->validateConflict($prepared, $examSchedule->id);

            $examSchedule->update($prepared);
            $this->syncParticipants($examSchedule->fresh());

            return $examSchedule->fresh(['participants']);
        });
    }

    /**
     * Menyinkronkan peserta ujian beserta status kelayakan pembayaran (SPP/tagihan).
     */
    public function syncParticipants(ExamSchedule $examSchedule): void
    {
        $studentIds = [];

        if ($examSchedule->target_type === 'student') {
            if ($examSchedule->student_id) {
                $studentIds = [(int) $examSchedule->student_id];
            }
        } else {
            if ($examSchedule->school_class_id) {
                $studentIds = $this->placementService->getParticipantStudentIdsForClassSubject(
                    (int) $examSchedule->school_class_id,
                    (int) $examSchedule->subject_id,
                    (int) $examSchedule->academic_year_id
                );

                if (empty($studentIds)) {
                    $studentIds = Student::where('current_class_id', $examSchedule->school_class_id)
                        ->whereIn('status', ['aktif', 'belum_ada_kelas'])
                        ->pluck('id')
                        ->all();
                }
            }
        }

        $studentIds = array_values(array_unique(array_map('intval', $studentIds)));

        if (empty($studentIds)) {
            $examSchedule->participants()->delete();
            return;
        }

        $examSchedule->participants()->whereNotIn('student_id', $studentIds)->delete();

        $unpaidTotals = StudentInvoice::whereIn('student_id', $studentIds)
            ->whereNotIn('status', ['lunas', 'batal'])
            ->where('remaining_amount', '>', 0)
            ->selectRaw('student_id, COALESCE(SUM(remaining_amount), 0) as total_unpaid')
            ->groupBy('student_id')
            ->pluck('total_unpaid', 'student_id');

        $existingParticipants = $examSchedule->participants()
            ->get()
            ->keyBy('student_id');

        foreach ($studentIds as $idx => $studentId) {
            $unpaid = (float) ($unpaidTotals[$studentId] ?? 0);
            /** @var ExamParticipant|null $existing */
            $existing = $existingParticipants->get($studentId);

            if ($existing && $existing->financial_status === 'dispensasi' && $unpaid > 0) {
                $financialStatus = 'dispensasi';
            } else {
                $financialStatus = $unpaid > 0 ? 'belum_lunas' : 'lunas';
            }

            $isEligible = !$examSchedule->requires_financial_clearance
                || in_array($financialStatus, ['lunas', 'dispensasi'], true);

            $payload = [
                'financial_status' => $financialStatus,
                'unpaid_amount' => $unpaid,
                'is_eligible' => $isEligible,
            ];

            if ($unpaid <= 0 && $existing && $existing->financial_status === 'dispensasi') {
                $payload['dispensation_reason'] = null;
                $payload['dispensation_target_date'] = null;
                $payload['dispensation_approved_by'] = null;
                $payload['dispensation_approved_at'] = null;
            }

            if (!$existing) {
                $payload['attendance_status'] = 'belum';
                $payload['seat_number'] = str_pad((string) ($idx + 1), 2, '0', STR_PAD_LEFT);
            }

            ExamParticipant::updateOrCreate(
                [
                    'exam_schedule_id' => $examSchedule->id,
                    'student_id' => $studentId,
                ],
                $payload
            );
        }
    }

    /**
     * Memberikan dispensasi ujian kepada peserta yang masih memiliki tunggakan.
     */
    public function grantDispensation(
        ExamParticipant $participant,
        string $reason,
        ?string $targetDate,
        int $approverId
    ): ExamParticipant {
        $participant->update([
            'financial_status' => 'dispensasi',
            'is_eligible' => true,
            'dispensation_reason' => trim($reason),
            'dispensation_target_date' => $targetDate ?: null,
            'dispensation_approved_by' => $approverId,
            'dispensation_approved_at' => now(),
        ]);

        return $participant->fresh(['student', 'approver']);
    }

    /**
     * Mencabut dispensasi peserta dan menghitung ulang kelayakan dari tagihan riil.
     */
    public function revokeDispensation(ExamParticipant $participant): ExamParticipant
    {
        $unpaid = (float) StudentInvoice::where('student_id', $participant->student_id)
            ->whereNotIn('status', ['lunas', 'batal'])
            ->where('remaining_amount', '>', 0)
            ->sum('remaining_amount');

        $financialStatus = $unpaid > 0 ? 'belum_lunas' : 'lunas';
        $requiresClearance = (bool) $participant->examSchedule?->requires_financial_clearance;

        $participant->update([
            'financial_status' => $financialStatus,
            'unpaid_amount' => $unpaid,
            'is_eligible' => !$requiresClearance || $financialStatus === 'lunas',
            'dispensation_reason' => null,
            'dispensation_target_date' => null,
            'dispensation_approved_by' => null,
            'dispensation_approved_at' => null,
        ]);

        return $participant->fresh(['student']);
    }

    /**
     * Memperbarui status kehadiran & nomor kursi peserta saat ujian berlangsung.
     *
     * @param array<int, array{id:int, attendance_status:string, seat_number?:string|null, notes?:string|null}> $items
     */
    public function updateAttendance(ExamSchedule $examSchedule, array $items): void
    {
        DB::transaction(function () use ($examSchedule, $items) {
            foreach ($items as $item) {
                ExamParticipant::where('exam_schedule_id', $examSchedule->id)
                    ->where('id', (int) $item['id'])
                    ->update([
                        'attendance_status' => $item['attendance_status'],
                        'seat_number' => $item['seat_number'] ?? null,
                        'notes' => $item['notes'] ?? null,
                    ]);
            }
        });
    }

    /**
     * Menyiapkan payload jadwal ujian termasuk cabang & nama ruangan.
     *
     * @param array<string, mixed> $data
     * @return array<string, mixed>
     */
    protected function prepareSchedulePayload(array $data, ?ExamSchedule $existing = null): array
    {
        $targetType = $data['target_type'] ?? ($existing?->target_type ?? 'class');
        $classId = $targetType === 'class' && !empty($data['school_class_id']) ? (int) $data['school_class_id'] : null;
        $studentId = $targetType === 'student' && !empty($data['student_id']) ? (int) $data['student_id'] : null;

        if ($targetType === 'class' && !$classId) {
            throw ValidationException::withMessages([
                'school_class_id' => 'Silakan pilih rombel kelas untuk jadwal ujian per kelas.',
            ]);
        }
        if ($targetType === 'student' && !$studentId) {
            throw ValidationException::withMessages([
                'student_id' => 'Silakan pilih siswa untuk jadwal ujian individual.',
            ]);
        }

        $branchId = !empty($data['school_branch_id']) ? (int) $data['school_branch_id'] : null;
        if (!$branchId && $classId) {
            $branchId = SchoolClass::where('id', $classId)->value('school_branch_id');
        } elseif (!$branchId && $studentId) {
            $branchId = Student::where('id', $studentId)->value('school_branch_id');
        }

        $roomId = !empty($data['room_id']) ? (int) $data['room_id'] : null;
        $roomName = !empty($data['room']) ? trim((string) $data['room']) : null;
        if ($roomId) {
            $roomModel = Room::find($roomId);
            if ($roomModel) {
                $roomName = $roomModel->name;
            }
        }

        return [
            'academic_year_id' => (int) ($data['academic_year_id'] ?? $existing?->academic_year_id),
            'semester_id' => !empty($data['semester_id']) ? (int) $data['semester_id'] : null,
            'school_branch_id' => $branchId,
            'exam_type_id' => (int) ($data['exam_type_id'] ?? $existing?->exam_type_id),
            'target_type' => $targetType,
            'school_class_id' => $classId,
            'student_id' => $studentId,
            'subject_id' => (int) ($data['subject_id'] ?? $existing?->subject_id),
            'supervisor_id' => !empty($data['supervisor_id']) ? (int) $data['supervisor_id'] : null,
            'room_id' => $roomId,
            'room' => $roomName ?: '-',
            'cbt_exam_id' => !empty($data['cbt_exam_id']) ? (int) $data['cbt_exam_id'] : null,
            'title' => !empty($data['title']) ? trim((string) $data['title']) : null,
            'exam_date' => $data['exam_date'] ?? $existing?->exam_date?->toDateString(),
            'start_time' => substr((string) ($data['start_time'] ?? $existing?->start_time), 0, 5),
            'end_time' => substr((string) ($data['end_time'] ?? $existing?->end_time), 0, 5),
            'delivery_mode' => $data['delivery_mode'] ?? ($existing?->delivery_mode ?? 'tatap_muka'),
            'requires_financial_clearance' => array_key_exists('requires_financial_clearance', $data)
                ? (bool) $data['requires_financial_clearance']
                : ($existing?->requires_financial_clearance ?? false),
            'status' => $data['status'] ?? ($existing?->status ?? 'terjadwal'),
            'notes' => $data['notes'] ?? null,
        ];
    }

    /**
     * Validasi bentrok ruangan, pengawas, kelas, atau siswa pada tanggal & jam ujian yang sama.
     *
     * @param array<string, mixed> $data
     */
    protected function validateConflict(array $data, ?int $excludeId = null): void
    {
        if (($data['status'] ?? 'terjadwal') === 'dibatalkan') {
            return;
        }

        $examDate = $data['exam_date'];
        $startTime = $data['start_time'];
        $endTime = $data['end_time'];

        if ($startTime >= $endTime) {
            throw ValidationException::withMessages([
                'end_time' => 'Jam selesai ujian harus lebih besar daripada jam mulai.',
            ]);
        }

        $overlapFilter = function ($q) use ($startTime, $endTime) {
            $q->where('start_time', '<', $endTime)->where('end_time', '>', $startTime);
        };

        if (!empty($data['room_id'])) {
            $roomConflict = ExamSchedule::where('room_id', $data['room_id'])
                ->whereDate('exam_date', $examDate)
                ->where('status', '!=', 'dibatalkan')
                ->when($excludeId, fn ($q) => $q->where('id', '!=', $excludeId))
                ->where($overlapFilter)
                ->with(['subject', 'schoolClass', 'student'])
                ->first();

            if ($roomConflict) {
                $targetLabel = $roomConflict->schoolClass?->name
                    ? "Kelas {$roomConflict->schoolClass->name}"
                    : ($roomConflict->student?->name ?? 'Peserta');
                throw ValidationException::withMessages([
                    'room_id' => "Bentrok Ruangan Ujian: Ruangan sudah dipakai untuk {$roomConflict->subject?->name} ({$targetLabel}) pukul {$roomConflict->start_time}-{$roomConflict->end_time}.",
                ]);
            }
        }

        if (!empty($data['supervisor_id'])) {
            $supConflict = ExamSchedule::where('supervisor_id', $data['supervisor_id'])
                ->whereDate('exam_date', $examDate)
                ->where('status', '!=', 'dibatalkan')
                ->when($excludeId, fn ($q) => $q->where('id', '!=', $excludeId))
                ->where($overlapFilter)
                ->with(['subject'])
                ->first();

            if ($supConflict) {
                throw ValidationException::withMessages([
                    'supervisor_id' => "Bentrok Pengawas Ujian: Pengawas sudah bertugas pada {$supConflict->subject?->name} pukul {$supConflict->start_time}-{$supConflict->end_time}.",
                ]);
            }
        }

        if ($data['target_type'] === 'class' && !empty($data['school_class_id'])) {
            $classConflict = ExamSchedule::where('target_type', 'class')
                ->where('school_class_id', $data['school_class_id'])
                ->whereDate('exam_date', $examDate)
                ->where('status', '!=', 'dibatalkan')
                ->when($excludeId, fn ($q) => $q->where('id', '!=', $excludeId))
                ->where($overlapFilter)
                ->with(['subject'])
                ->first();

            if ($classConflict) {
                throw ValidationException::withMessages([
                    'school_class_id' => "Bentrok Jadwal Kelas: Kelas ini sudah memiliki ujian {$classConflict->subject?->name} pukul {$classConflict->start_time}-{$classConflict->end_time}.",
                ]);
            }
        }

        if ($data['target_type'] === 'student' && !empty($data['student_id'])) {
            $studentConflict = ExamSchedule::where('target_type', 'student')
                ->where('student_id', $data['student_id'])
                ->whereDate('exam_date', $examDate)
                ->where('status', '!=', 'dibatalkan')
                ->when($excludeId, fn ($q) => $q->where('id', '!=', $excludeId))
                ->where($overlapFilter)
                ->with(['subject'])
                ->first();

            if ($studentConflict) {
                throw ValidationException::withMessages([
                    'student_id' => "Bentrok Jadwal Siswa: Siswa ini sudah dijadwalkan ujian {$studentConflict->subject?->name} pukul {$studentConflict->start_time}-{$studentConflict->end_time}.",
                ]);
            }
        }
    }
}
