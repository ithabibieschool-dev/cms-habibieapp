<?php

namespace App\Services;

use App\Models\Employee;
use App\Models\EmployeeAttendance;
use Illuminate\Support\Collection;

class EmployeeAttendanceService
{
    /**
     * Get employees and their attendance records for a specific date, along with summary statistics.
     */
    public function getDailyAttendance(string $date, ?string $type = null, ?string $search = null): array
    {
        $query = Employee::query()->where('is_active', true);

        if ($type && in_array($type, ['guru', 'staf'])) {
            $query->where('type', $type);
        }

        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('nip', 'like', "%{$search}%")
                  ->orWhere('nuptk', 'like', "%{$search}%");
            });
        }

        $employees = $query->with(['attendances' => function ($q) use ($date) {
            $q->where('date', $date);
        }])->orderBy('name')->get();

        // Calculate statistics based on all active employees (unfiltered by search, but filtered by type if provided)
        $statsBaseQuery = Employee::query()->where('is_active', true);
        if ($type && in_array($type, ['guru', 'staf'])) {
            $statsBaseQuery->where('type', $type);
        }
        $totalEmployees = $statsBaseQuery->count();

        $attendanceCounts = EmployeeAttendance::where('date', $date)
            ->whereHas('employee', function ($q) use ($type) {
                $q->where('is_active', true);
                if ($type && in_array($type, ['guru', 'staf'])) {
                    $q->where('type', $type);
                }
            })
            ->selectRaw('status, COUNT(*) as total')
            ->groupBy('status')
            ->pluck('total', 'status');

        $hadirCount = (int) ($attendanceCounts['hadir'] ?? 0);
        $terlambatCount = (int) ($attendanceCounts['terlambat'] ?? 0);
        $izinCount = (int) ($attendanceCounts['izin'] ?? 0);
        $sakitCount = (int) ($attendanceCounts['sakit'] ?? 0);
        $alpaCount = (int) ($attendanceCounts['alpa'] ?? 0);
        $recordedCount = (int) $attendanceCounts->sum();
        $unrecordedCount = max(0, $totalEmployees - $recordedCount);

        $presentTotal = $hadirCount + $terlambatCount;
        $attendanceRate = $totalEmployees > 0 ? round(($presentTotal / $totalEmployees) * 100, 1) : 0;

        // Transform collection to include clean attendance property
        $items = $employees->map(function ($emp) {
            $attendance = $emp->attendances->first();
            return [
                'id' => $emp->id,
                'name' => $emp->name,
                'nip' => $emp->nip,
                'nuptk' => $emp->nuptk,
                'type' => $emp->type,
                'employment_status' => $emp->employment_status,
                'attendance' => $attendance ? [
                    'id' => $attendance->id,
                    'status' => $attendance->status,
                    'check_in' => $attendance->check_in ? substr($attendance->check_in, 0, 5) : null,
                    'check_out' => $attendance->check_out ? substr($attendance->check_out, 0, 5) : null,
                    'notes' => $attendance->notes,
                ] : null,
            ];
        });

        return [
            'items' => $items,
            'stats' => [
                'total_employees' => $totalEmployees,
                'hadir' => $hadirCount,
                'terlambat' => $terlambatCount,
                'izin' => $izinCount,
                'sakit' => $sakitCount,
                'alpa' => $alpaCount,
                'belum_absen' => $unrecordedCount,
                'attendance_rate' => $attendanceRate,
            ],
        ];
    }

    /**
     * Record or update single employee attendance.
     */
    public function recordAttendance(array $data): EmployeeAttendance
    {
        return EmployeeAttendance::updateOrCreate(
            [
                'employee_id' => $data['employee_id'],
                'date' => $data['date'],
            ],
            [
                'status' => $data['status'],
                'check_in' => $data['check_in'] ?? null,
                'check_out' => $data['check_out'] ?? null,
                'notes' => $data['notes'] ?? null,
            ]
        );
    }

    /**
     * Mark all active employees who haven't attended yet as present.
     */
    public function markAllPresent(string $date, ?string $checkIn = '07:00:00'): int
    {
        $activeEmployees = Employee::where('is_active', true)->get(['id']);
        $existingEmployeeIds = EmployeeAttendance::where('date', $date)
            ->pluck('employee_id')
            ->flip();
        $updatedCount = 0;

        foreach ($activeEmployees as $emp) {
            if (!$existingEmployeeIds->has($emp->id)) {
                EmployeeAttendance::create([
                    'employee_id' => $emp->id,
                    'date' => $date,
                    'status' => 'hadir',
                    'check_in' => $checkIn,
                    'check_out' => null,
                    'notes' => 'Presensi otomatis terpadu',
                ]);
                $updatedCount++;
            }
        }

        return $updatedCount;
    }
}
