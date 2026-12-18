<?php

namespace App\Services;

use App\Models\AcademicYear;
use App\Models\SchoolClass;
use App\Models\Student;
use App\Models\StudentAttendance;
use App\Models\StudentLeave;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;

class StudentLeaveService
{
    /**
     * Get paginated/filtered student leave list along with stats.
     */
    public function getLeaveList(array $filters = [], ?User $user = null): array
    {
        $query = StudentLeave::with(['student', 'schoolClass', 'approver', 'submittedBy'])
            ->latest('created_at');

        // Otorisasi: Batasi akses data sesuai peran pengguna (Admin/Kesiswaan, Wali Kelas, Orang Tua, Siswa)
        $canManageAll = $user && (
            $user->hasAnyRole(['Superadmin', 'Super Admin', 'Kepala Sekolah', 'Admin']) ||
            $user->can('students.manage')
        );

        if ($user && !$canManageAll) {
            $employee = $user->employee;
            if ($employee && $employee->homeroomClass) {
                $query->where('school_class_id', $employee->homeroomClass->id);
            } elseif ($user->hasRole('Orang Tua')) {
                $childIds = $user->children()->pluck('students.id')->toArray();
                $query->whereIn('student_id', !empty($childIds) ? $childIds : [0]);
            } elseif ($user->hasRole('Siswa')) {
                $studentId = Student::where('user_id', $user->id)->value('id');
                $query->where('student_id', $studentId ?? 0);
            } else {
                $query->whereRaw('1 = 0');
            }
        } elseif (!empty($filters['school_class_id']) && $filters['school_class_id'] !== 'all') {
            $query->where('school_class_id', $filters['school_class_id']);
        }

        // Filter status
        if (!empty($filters['status']) && $filters['status'] !== 'all') {
            $query->where('status', $filters['status']);
        }

        // Filter tipe izin
        if (!empty($filters['permission_type']) && $filters['permission_type'] !== 'all') {
            $query->where('permission_type', $filters['permission_type']);
        }

        // Filter tahun
        $year = !empty($filters['year']) ? (int) $filters['year'] : Carbon::today()->year;
        $query->whereYear('start_date', $year);

        // Search siswa
        if (!empty($filters['search'])) {
            $search = $filters['search'];
            $query->whereHas('student', function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('nisn', 'like', "%{$search}%")
                  ->orWhere('nis', 'like', "%{$search}%");
            });
        }

        $items = $query->paginate(15)->withQueryString();

        // Statistik
        $today = Carbon::today()->toDateString();
        $statsBase = StudentLeave::query()->whereYear('start_date', $year);

        if ($user && !$canManageAll) {
            $employee = $user->employee;
            if ($employee && $employee->homeroomClass) {
                $statsBase->where('school_class_id', $employee->homeroomClass->id);
            } elseif ($user->hasRole('Orang Tua')) {
                $childIds = $user->children()->pluck('students.id')->toArray();
                $statsBase->whereIn('student_id', !empty($childIds) ? $childIds : [0]);
            } elseif ($user->hasRole('Siswa')) {
                $studentId = Student::where('user_id', $user->id)->value('id');
                $statsBase->where('student_id', $studentId ?? 0);
            } else {
                $statsBase->whereRaw('1 = 0');
            }
        } elseif (!empty($filters['school_class_id']) && $filters['school_class_id'] !== 'all') {
            $statsBase->where('school_class_id', $filters['school_class_id']);
        }

        $pendingCount = (clone $statsBase)->where('status', StudentLeave::STATUS_PENDING)->count();
        $approvedMonthCount = (clone $statsBase)
            ->where('status', StudentLeave::STATUS_APPROVED)
            ->whereMonth('start_date', Carbon::today()->month)
            ->count();
        $onLeaveTodayCount = StudentLeave::where('status', StudentLeave::STATUS_APPROVED)
            ->where('start_date', '<=', $today)
            ->where('end_date', '>=', $today)
            ->count();
        $totalThisYear = (clone $statsBase)->count();

        return [
            'leaves' => $items,
            'stats' => [
                'pending_count' => $pendingCount,
                'approved_month_count' => $approvedMonthCount,
                'on_leave_today_count' => $onLeaveTodayCount,
                'total_year' => $totalThisYear,
            ],
        ];
    }

    /**
     * Submit a student leave request.
     */
    public function createLeave(array $data, ?UploadedFile $attachment = null, ?int $submittedByUserId = null): StudentLeave
    {
        return DB::transaction(function () use ($data, $attachment, $submittedByUserId) {
            $student = Student::with(['currentClass', 'enrollments' => function ($q) {
                $q->where('status', 'aktif')->latest();
            }])->findOrFail($data['student_id']);

            $activeEnrollment = $student->enrollments->first();
            $schoolClassId = $student->current_class_id ?? $activeEnrollment?->school_class_id;

            $academicYearId = null;
            if ($schoolClassId) {
                $schoolClass = SchoolClass::find($schoolClassId);
                $academicYearId = $schoolClass?->academic_year_id;
            }
            if (!$academicYearId) {
                $activeAcademicYear = AcademicYear::where('is_active', true)->first();
                $academicYearId = $activeAcademicYear?->id;
            }

            $startDate = Carbon::parse($data['start_date']);
            $endDate = Carbon::parse($data['end_date']);

            // Hitung hari kerja (Senin - Sabtu, lewati Minggu)
            $workingDays = 0;
            for ($date = $startDate->copy(); $date->lte($endDate); $date->addDay()) {
                if (!$date->isSunday()) {
                    $workingDays++;
                }
            }
            $totalDays = max(1, $workingDays);

            $attachmentPath = null;
            if ($attachment) {
                $attachmentPath = $attachment->store('student_leaves', 'public');
            }

            return StudentLeave::create([
                'student_id' => $student->id,
                'school_class_id' => $schoolClassId,
                'academic_year_id' => $academicYearId,
                'permission_type' => $data['permission_type'],
                'start_date' => $startDate->toDateString(),
                'end_date' => $endDate->toDateString(),
                'total_days' => $totalDays,
                'reason' => $data['reason'],
                'attachment_path' => $attachmentPath,
                'submitted_by_user_id' => $submittedByUserId,
                'applicant_name' => $data['applicant_name'] ?? ($student->parent_name ?: 'Orang Tua / Wali'),
                'applicant_phone' => $data['applicant_phone'] ?? $student->parent_phone,
                'status' => StudentLeave::STATUS_PENDING,
            ]);
        });
    }

    /**
     * Approve student leave and auto-synchronize to student attendance table.
     */
    public function approveLeave(StudentLeave $leave, int $approverUserId): StudentLeave
    {
        return DB::transaction(function () use ($leave, $approverUserId) {
            $leave->update([
                'status' => StudentLeave::STATUS_APPROVED,
                'approved_by_id' => $approverUserId,
                'approved_at' => Carbon::now(),
                'rejection_reason' => null,
            ]);

            // Auto-sync ke tabel student_attendances
            $startDate = Carbon::parse($leave->start_date);
            $endDate = Carbon::parse($leave->end_date);
            $status = $leave->permission_type === StudentLeave::TYPE_SAKIT ? 'sakit' : 'izin';
            $notes = "Izin/Sakit [{$leave->permission_type_label}]: {$leave->reason}";

            for ($date = $startDate->copy(); $date->lte($endDate); $date->addDay()) {
                if ($date->isSunday()) {
                    continue;
                }

                StudentAttendance::updateOrCreate(
                    [
                        'student_id' => $leave->student_id,
                        'date' => $date->toDateString(),
                        'attendance_type' => 'harian',
                    ],
                    [
                        'school_class_id' => $leave->school_class_id,
                        'academic_year_id' => $leave->academic_year_id,
                        'status' => $status,
                        'notes' => $notes,
                        'recorded_by_id' => $approverUserId,
                    ]
                );
            }

            return $leave->fresh();
        });
    }

    /**
     * Reject student leave and revert any synchronized attendance.
     */
    public function rejectLeave(StudentLeave $leave, int $approverUserId, string $reason): StudentLeave
    {
        return DB::transaction(function () use ($leave, $approverUserId, $reason) {
            if ($leave->status === StudentLeave::STATUS_APPROVED) {
                $startDate = Carbon::parse($leave->start_date);
                $endDate = Carbon::parse($leave->end_date);
                $notes = "Izin/Sakit [{$leave->permission_type_label}]";

                StudentAttendance::where('student_id', $leave->student_id)
                    ->whereBetween('date', [$startDate->toDateString(), $endDate->toDateString()])
                    ->where('attendance_type', 'harian')
                    ->where('notes', 'like', "%{$notes}%")
                    ->delete();
            }

            $leave->update([
                'status' => StudentLeave::STATUS_REJECTED,
                'approved_by_id' => $approverUserId,
                'approved_at' => Carbon::now(),
                'rejection_reason' => $reason,
            ]);

            return $leave->fresh();
        });
    }

    /**
     * Cancel pending student leave request.
     */
    public function cancelLeave(StudentLeave $leave): StudentLeave
    {
        if ($leave->status !== StudentLeave::STATUS_PENDING) {
            throw new \DomainException('Hanya permohonan yang berstatus menunggu persetujuan yang dapat dibatalkan.');
        }

        $leave->update([
            'status' => StudentLeave::STATUS_CANCELLED,
        ]);

        return $leave->fresh();
    }
}
