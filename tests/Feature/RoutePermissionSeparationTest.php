<?php

namespace Tests\Feature;

use App\Models\AcademicYear;
use App\Models\Employee;
use App\Models\EmployeeLeave;
use App\Models\Student;
use App\Models\StudentReRegistration;
use App\Models\User;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class RoutePermissionSeparationTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolePermissionSeeder::class);
    }

    public function test_read_only_payments_view_user_cannot_mutate_finance_endpoints(): void
    {
        $viewer = User::factory()->create();
        $viewer->givePermissionTo('payments.view');

        $this->actingAs($viewer)->get(route('billing.index'))->assertOk();
        $this->actingAs($viewer)->get(route('cash-book.index'))->assertOk();

        $this->actingAs($viewer)->post(route('billing.store'), [])->assertForbidden();
        $this->actingAs($viewer)->post(route('cash-book.store'), [])->assertForbidden();
        $this->actingAs($viewer)->post(route('cash-book.transfer'), [])->assertForbidden();
        $this->actingAs($viewer)->post(route('budget-reconciliation.budgets.store'), [])->assertForbidden();
        $this->actingAs($viewer)->put(route('finance.settings.update'), [])->assertForbidden();
    }

    public function test_read_only_re_registration_view_user_cannot_mutate_re_registration_endpoints(): void
    {
        $viewer = User::factory()->create();
        $viewer->givePermissionTo('re_registration.view');

        $yearFrom = AcademicYear::create([
            'name' => '2025/2026',
            'start_date' => '2025-07-01',
            'end_date' => '2026-06-30',
            'is_active' => false,
        ]);
        $yearTo = AcademicYear::create([
            'name' => '2026/2027',
            'start_date' => '2026-07-01',
            'end_date' => '2027-06-30',
            'is_active' => true,
        ]);
        $student = Student::create([
            'name' => 'Siswa Daftar Ulang',
            'gender' => 'L',
            'nis' => '88001',
            'learning_type' => 'reguler',
            'status' => 'aktif',
        ]);
        $reReg = StudentReRegistration::create([
            'student_id' => $student->id,
            'from_academic_year_id' => $yearFrom->id,
            'to_academic_year_id' => $yearTo->id,
            'academic_status' => 'naik_kelas',
            'financial_status' => 'pending',
            'registration_status' => 'draft',
        ]);

        $this->actingAs($viewer)->get(route('student-re-registrations.index'))->assertOk();

        $this->actingAs($viewer)->post(route('student-re-registrations.initiate'), [])->assertForbidden();
        $this->actingAs($viewer)->post(route('student-re-registrations.assign-class'), [])->assertForbidden();
        $this->actingAs($viewer)->post(route('student-re-registrations.dispensation', $reReg->id), [])->assertForbidden();
        $this->actingAs($viewer)->patch(route('student-re-registrations.approve-dispensation', $reReg->id), [])->assertForbidden();
        $this->actingAs($viewer)->delete(route('student-re-registrations.reset-class', $reReg->id))->assertForbidden();
    }

    public function test_read_only_staff_view_user_cannot_approve_or_reject_employee_leaves(): void
    {
        $viewer = User::factory()->create();
        $viewer->givePermissionTo('staff.view');

        $empUser = User::factory()->create();
        $employee = Employee::create([
            'user_id' => $empUser->id,
            'nip' => 'EMP8801',
            'name' => 'Staf Uji',
            'gender' => 'L',
            'type' => 'guru',
            'is_active' => true,
        ]);
        $leave = EmployeeLeave::create([
            'employee_id' => $employee->id,
            'leave_type' => EmployeeLeave::TYPE_CUTI_TAHUNAN,
            'start_date' => '2026-12-10',
            'end_date' => '2026-12-11',
            'total_days' => 2,
            'reason' => 'Urusan keluarga',
            'status' => EmployeeLeave::STATUS_PENDING,
        ]);

        $this->actingAs($viewer)->get(route('employee-leaves.index'))->assertOk();
        $this->actingAs($viewer)->patch(route('employee-leaves.approve', $leave->id), [])->assertForbidden();
        $this->actingAs($viewer)->patch(route('employee-leaves.reject', $leave->id), [])->assertForbidden();
    }
}
