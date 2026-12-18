<?php

namespace Tests\Feature;

use App\Models\Employee;
use App\Models\EmployeeAttendance;
use App\Models\EmployeeLeave;
use App\Models\User;
use App\Services\EmployeeLeaveService;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class EmployeeLeaveTest extends TestCase
{
    use RefreshDatabase;

    public function test_can_create_employee_leave_and_calculate_days(): void
    {
        $user = User::factory()->create();
        $employee = Employee::create([
            'user_id' => $user->id,
            'nip' => 'TEST' . rand(1000, 9999),
            'name' => 'Guru Pengetesan',
            'gender' => 'L',
            'type' => 'guru',
            'is_active' => true,
        ]);

        $service = app(EmployeeLeaveService::class);

        // Ajukan cuti Senin s/d Rabu (3 hari kerja)
        $leave = $service->createLeave([
            'employee_id' => $employee->id,
            'leave_type' => EmployeeLeave::TYPE_CUTI_TAHUNAN,
            'start_date' => '2026-11-02', // Monday
            'end_date' => '2026-11-04',   // Wednesday
            'reason' => 'Keperluan keluarga penting',
        ]);

        $this->assertEquals(EmployeeLeave::STATUS_PENDING, $leave->status);
        $this->assertEquals(3, $leave->total_days);

        // Approve leave
        $approver = User::factory()->create();
        $approved = $service->approveLeave($leave, $approver->id);

        $this->assertEquals(EmployeeLeave::STATUS_APPROVED, $approved->status);
        $this->assertEquals($approver->id, $approved->approved_by_id);

        // Cek sinkronisasi ke employee_attendances
        $attendances = EmployeeAttendance::where('employee_id', $employee->id)
            ->whereBetween('date', ['2026-11-02', '2026-11-04'])
            ->get();

        $this->assertCount(3, $attendances);
        foreach ($attendances as $attendance) {
            $this->assertEquals('izin', $attendance->status);
        }

        // Test penolakan jika sebelumnya disetujui, absensi harus dibersihkan
        $rejected = $service->rejectLeave($approved, $approver->id, 'Tidak ada guru pengganti yang siap.');
        $this->assertEquals(EmployeeLeave::STATUS_REJECTED, $rejected->status);
        $this->assertEquals('Tidak ada guru pengganti yang siap.', $rejected->rejection_reason);

        $revertedAttendances = EmployeeAttendance::where('employee_id', $employee->id)
            ->whereBetween('date', ['2026-11-02', '2026-11-04'])
            ->get();
        $this->assertCount(0, $revertedAttendances);
    }

    public function test_can_cancel_pending_leave(): void
    {
        $user = User::factory()->create();
        $employee = Employee::create([
            'user_id' => $user->id,
            'nip' => 'TEST' . rand(1000, 9999),
            'name' => 'Staf Administrasi',
            'gender' => 'P',
            'type' => 'staf',
            'is_active' => true,
        ]);

        $service = app(EmployeeLeaveService::class);
        $leave = $service->createLeave([
            'employee_id' => $employee->id,
            'leave_type' => EmployeeLeave::TYPE_IZIN_PENTING,
            'start_date' => '2026-11-05',
            'end_date' => '2026-11-05',
            'reason' => 'Urusan pribadi mendesak',
        ]);

        $cancelled = $service->cancelLeave($leave);
        $this->assertEquals(EmployeeLeave::STATUS_CANCELLED, $cancelled->status);
    }
}
