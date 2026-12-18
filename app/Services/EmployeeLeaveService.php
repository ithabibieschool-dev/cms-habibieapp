<?php

namespace App\Services;

use App\Models\Employee;
use App\Models\EmployeeAttendance;
use App\Models\EmployeeLeave;
use Carbon\Carbon;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class EmployeeLeaveService
{
    /**
     * Get paginated/filtered employee leaves and statistical metrics.
     */
    public function getLeaveList(array $filters = [], ?int $employeeId = null, bool $canManage = false): array
    {
        $query = EmployeeLeave::with(['employee', 'substituteTeacher', 'approver'])
            ->latest('created_at');

        // Jika staf biasa (bukan HRD/Kepsek), hanya tampilkan pengajuan miliknya atau di mana ia menjadi guru inval
        if (!$canManage) {
            if ($employeeId) {
                $query->where(function ($q) use ($employeeId) {
                    $q->where('employee_id', $employeeId)
                      ->orWhere('substitute_teacher_id', $employeeId);
                });
            } else {
                $query->where('employee_id', 0);
            }
        } elseif (!empty($filters['employee_id'])) {
            $query->where('employee_id', $filters['employee_id']);
        }

        // Filter status
        if (!empty($filters['status']) && $filters['status'] !== 'all') {
            $query->where('status', $filters['status']);
        }

        // Filter tipe cuti
        if (!empty($filters['leave_type']) && $filters['leave_type'] !== 'all') {
            $query->where('leave_type', $filters['leave_type']);
        }

        // Filter tahun
        $year = !empty($filters['year']) ? (int) $filters['year'] : Carbon::today()->year;
        $query->whereYear('start_date', $year);

        // Search pegawai
        if (!empty($filters['search'])) {
            $search = $filters['search'];
            $query->whereHas('employee', function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('nip', 'like', "%{$search}%");
            });
        }

        $items = $query->paginate(15)->withQueryString();

        // Statistik
        $today = Carbon::today()->toDateString();
        $statsQuery = EmployeeLeave::query()->whereYear('start_date', $year);
        if (!$canManage) {
            $statsQuery->where('employee_id', $employeeId ?? 0);
        }

        $pendingCount = (clone $statsQuery)->where('status', EmployeeLeave::STATUS_PENDING)->count();
        $approvedMonthCount = (clone $statsQuery)
            ->where('status', EmployeeLeave::STATUS_APPROVED)
            ->whereMonth('start_date', Carbon::today()->month)
            ->count();
        $onLeaveTodayCount = EmployeeLeave::where('status', EmployeeLeave::STATUS_APPROVED)
            ->where('start_date', '<=', $today)
            ->where('end_date', '>=', $today)
            ->count();
        $totalThisYear = (clone $statsQuery)->count();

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
     * Submit a new employee leave request.
     */
    public function createLeave(array $data, ?UploadedFile $attachment = null): EmployeeLeave
    {
        return DB::transaction(function () use ($data, $attachment) {
            $startDate = Carbon::parse($data['start_date']);
            $endDate = Carbon::parse($data['end_date']);

            // Hitung hari kerja (Senin - Sabtu, melewati Minggu)
            $workingDays = 0;
            for ($date = $startDate->copy(); $date->lte($endDate); $date->addDay()) {
                if (!$date->isSunday()) {
                    $workingDays++;
                }
            }
            $totalDays = max(1, $workingDays);

            $attachmentPath = null;
            if ($attachment) {
                $attachmentPath = $attachment->store('employee_leaves', 'public');
            }

            return EmployeeLeave::create([
                'employee_id' => $data['employee_id'],
                'leave_type' => $data['leave_type'],
                'start_date' => $startDate->toDateString(),
                'end_date' => $endDate->toDateString(),
                'total_days' => $totalDays,
                'reason' => $data['reason'],
                'attachment_path' => $attachmentPath,
                'substitute_teacher_id' => !empty($data['substitute_teacher_id']) ? $data['substitute_teacher_id'] : null,
                'substitute_notes' => $data['substitute_notes'] ?? null,
                'status' => EmployeeLeave::STATUS_PENDING,
            ]);
        });
    }

    /**
     * Approve leave and auto-synchronize to employee attendance table.
     */
    public function approveLeave(EmployeeLeave $leave, int $approverUserId): EmployeeLeave
    {
        return DB::transaction(function () use ($leave, $approverUserId) {
            $leave->update([
                'status' => EmployeeLeave::STATUS_APPROVED,
                'approved_by_id' => $approverUserId,
                'approved_at' => Carbon::now(),
                'rejection_reason' => null,
            ]);

            // Sinkronisasi otomatis ke tabel employee_attendances
            $startDate = Carbon::parse($leave->start_date);
            $endDate = Carbon::parse($leave->end_date);
            $status = $leave->leave_type === EmployeeLeave::TYPE_SAKIT ? 'sakit' : 'izin';
            $notes = "Cuti/Izin [{$leave->leave_type_label}]: {$leave->reason}";

            for ($date = $startDate->copy(); $date->lte($endDate); $date->addDay()) {
                // Jangan catat di hari libur (Minggu)
                if ($date->isSunday()) {
                    continue;
                }

                EmployeeAttendance::updateOrCreate(
                    [
                        'employee_id' => $leave->employee_id,
                        'date' => $date->toDateString(),
                    ],
                    [
                        'status' => $status,
                        'notes' => $notes,
                        'check_in' => null,
                        'check_out' => null,
                    ]
                );
            }

            return $leave->fresh();
        });
    }

    /**
     * Reject leave request with mandatory reason.
     */
    public function rejectLeave(EmployeeLeave $leave, int $approverUserId, string $reason): EmployeeLeave
    {
        return DB::transaction(function () use ($leave, $approverUserId, $reason) {
            // Jika sebelumnya pernah disetujui, bersihkan presensi yang disinkronkan
            if ($leave->status === EmployeeLeave::STATUS_APPROVED) {
                $startDate = Carbon::parse($leave->start_date);
                $endDate = Carbon::parse($leave->end_date);
                $notes = "Cuti/Izin [{$leave->leave_type_label}]";

                EmployeeAttendance::where('employee_id', $leave->employee_id)
                    ->whereBetween('date', [$startDate->toDateString(), $endDate->toDateString()])
                    ->where('notes', 'like', "%{$notes}%")
                    ->delete();
            }

            $leave->update([
                'status' => EmployeeLeave::STATUS_REJECTED,
                'approved_by_id' => $approverUserId,
                'approved_at' => Carbon::now(),
                'rejection_reason' => $reason,
            ]);

            return $leave->fresh();
        });
    }

    /**
     * Cancel pending leave request.
     */
    public function cancelLeave(EmployeeLeave $leave): EmployeeLeave
    {
        if ($leave->status !== EmployeeLeave::STATUS_PENDING) {
            throw new \DomainException('Hanya pengajuan cuti berstatus menunggu persetujuan yang dapat dibatalkan.');
        }

        $leave->update([
            'status' => EmployeeLeave::STATUS_CANCELLED,
        ]);

        return $leave->fresh();
    }
}
