<?php

namespace Tests\Feature;

use App\Models\AcademicYear;
use App\Models\CashAccount;
use App\Models\CashTransaction;
use App\Models\Employee;
use App\Models\EmployeeAttendance;
use App\Models\EmployeeCashAdvance;
use App\Models\EmployeePayrollConfig;
use App\Models\ExpenseCategory;
use App\Models\PayrollRun;
use App\Models\PayrollSlip;
use App\Models\Schedule;
use App\Models\SchoolClass;
use App\Models\Subject;
use App\Models\User;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PayrollEngineTest extends TestCase
{
    use RefreshDatabase;

    protected User $admin;
    protected User $teacherUser1;
    protected User $teacherUser2;
    protected Employee $teacher1;
    protected Employee $teacher2;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(RolePermissionSeeder::class);

        $this->admin = User::factory()->create();
        $this->admin->assignRole('Admin');

        $this->teacherUser1 = User::factory()->create(['name' => 'Budi Santoso, S.Pd.']);
        $this->teacherUser1->assignRole('Guru');

        $this->teacherUser2 = User::factory()->create(['name' => 'Siti Aminah, M.Pd.']);
        $this->teacherUser2->assignRole('Guru');

        $this->teacher1 = Employee::create([
            'user_id' => $this->teacherUser1->id,
            'nip' => '199001012020011001',
            'name' => 'Budi Santoso, S.Pd.',
            'gender' => 'L',
            'type' => 'guru',
            'employment_status' => 'tetap',
            'is_active' => true,
        ]);

        $this->teacher2 = Employee::create([
            'user_id' => $this->teacherUser2->id,
            'nip' => '199202022021012002',
            'name' => 'Siti Aminah, M.Pd.',
            'gender' => 'P',
            'type' => 'guru',
            'employment_status' => 'honorer',
            'is_active' => true,
        ]);
    }

    public function test_admin_can_configure_employee_compensation_and_cash_advance(): void
    {
        $response = $this->actingAs($this->admin)->post(route('payroll.configs.save'), [
            'employee_id' => $this->teacher1->id,
            'base_salary' => 4500000,
            'teaching_rate_per_hour' => 50000,
            'transport_allowance' => 300000,
            'meal_allowance' => 200000,
            'position_allowance' => 500000,
            'other_allowance' => 0,
            'late_deduction_per_day' => 25000,
            'absent_deduction_per_day' => 100000,
            'bpjs_or_tax_deduction' => 150000,
            'bank_name' => 'BCA',
            'bank_account_number' => '1234567890',
            'bank_account_holder' => 'Budi Santoso',
        ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('employee_payroll_configs', [
            'employee_id' => $this->teacher1->id,
            'base_salary' => 4500000,
            'teaching_rate_per_hour' => 50000,
            'late_deduction_per_day' => 25000,
            'absent_deduction_per_day' => 100000,
        ]);

        // Catat kasbon karyawan
        $advanceResponse = $this->actingAs($this->admin)->post(route('payroll.cash-advances.store'), [
            'employee_id' => $this->teacher1->id,
            'advance_date' => '2026-10-05',
            'amount' => 600000,
            'monthly_deduction' => 200000,
            'notes' => 'Pinjaman darurat keluarga',
        ]);

        $advanceResponse->assertRedirect();
        $this->assertDatabaseHas('employee_cash_advances', [
            'employee_id' => $this->teacher1->id,
            'amount' => 600000,
            'remaining_amount' => 600000,
            'monthly_deduction' => 200000,
            'status' => 'active',
        ]);
    }

    public function test_payroll_engine_calculates_schedules_attendances_deductions_and_cash_advances(): void
    {
        $academicYear = AcademicYear::create([
            'name' => '2026/2027',
            'start_date' => '2026-07-01',
            'end_date' => '2026-12-31',
            'is_active' => true,
        ]);

        $gradeLevel = \App\Models\GradeLevel::create([
            'name' => 'Kelas 10',
            'level_number' => 10,
        ]);

        $schoolClass = SchoolClass::create([
            'academic_year_id' => $academicYear->id,
            'grade_level_id' => $gradeLevel->id,
            'name' => 'X IPA 1',
            'capacity' => 30,
        ]);

        $subject = Subject::create([
            'code' => 'MAT-10',
            'name' => 'Matematika',
            'is_active' => true,
        ]);

        // Jadwal mengajar Teacher 1: Senin 08:00 - 10:00 (2 jam)
        Schedule::create([
            'academic_year_id' => $academicYear->id,
            'school_class_id' => $schoolClass->id,
            'subject_id' => $subject->id,
            'employee_id' => $this->teacher1->id,
            'day_of_week' => 'senin',
            'start_time' => '08:00:00',
            'end_time' => '10:00:00',
            'is_active' => true,
        ]);

        // Konfigurasi gaji Teacher 1
        EmployeePayrollConfig::create([
            'employee_id' => $this->teacher1->id,
            'base_salary' => 4000000,
            'teaching_rate_per_hour' => 50000,
            'transport_allowance' => 300000,
            'meal_allowance' => 200000,
            'position_allowance' => 500000,
            'other_allowance' => 0,
            'late_deduction_per_day' => 25000,
            'absent_deduction_per_day' => 100000,
            'bpjs_or_tax_deduction' => 100000,
        ]);

        // Kasbon aktif Teacher 1: sisa 300.000, cicilan 200.000/bulan
        EmployeeCashAdvance::create([
            'employee_id' => $this->teacher1->id,
            'advance_date' => '2026-10-01',
            'amount' => 500000,
            'remaining_amount' => 300000,
            'monthly_deduction' => 200000,
            'status' => 'active',
        ]);

        // Presensi Oktober 2026 untuk Teacher 1:
        // 2 hari Senin hadir (2026-10-05 dan 2026-10-12) -> masing-masing 2 jam = 4 jam
        // 1 hari Senin terlambat (2026-10-19) -> tetap mengajar 2 jam, kena potongan terlambat 1 hari (25.000)
        // 1 hari Selasa alpa (2026-10-20) -> kena potongan alpa 1 hari (100.000)
        EmployeeAttendance::create([
            'employee_id' => $this->teacher1->id,
            'date' => '2026-10-05',
            'check_in' => '07:15:00',
            'status' => 'hadir',
        ]);
        EmployeeAttendance::create([
            'employee_id' => $this->teacher1->id,
            'date' => '2026-10-12',
            'check_in' => '07:10:00',
            'status' => 'hadir',
        ]);
        EmployeeAttendance::create([
            'employee_id' => $this->teacher1->id,
            'date' => '2026-10-19',
            'check_in' => '07:45:00',
            'status' => 'terlambat',
        ]);
        EmployeeAttendance::create([
            'employee_id' => $this->teacher1->id,
            'date' => '2026-10-20',
            'status' => 'alpa',
        ]);

        // Generate Payroll Oktober 2026
        $response = $this->actingAs($this->admin)->post(route('payroll.runs.generate'), [
            'month' => 10,
            'year' => 2026,
            'notes' => 'Penggajian Oktober 2026',
        ]);

        $response->assertRedirect();

        $run = PayrollRun::where('month', 10)->where('year', 2026)->firstOrFail();
        $this->assertEquals('draft', $run->status);

        $slip1 = PayrollSlip::where('payroll_run_id', $run->id)
            ->where('employee_id', $this->teacher1->id)
            ->firstOrFail();

        // Verifikasi metrik kehadiran & jam mengajar (3 hari Senin masuk x 2 jam = 6 jam)
        $this->assertEquals(2, $slip1->present_days);
        $this->assertEquals(1, $slip1->late_days);
        $this->assertEquals(1, $slip1->absent_days);
        $this->assertEquals(6.0, (float) $slip1->teaching_hours);

        // Verifikasi pendapatan:
        // Base 4.000.000 + Honor (6 x 50.000 = 300.000) + Transport 300.000 + Meal 200.000 + Position 500.000 = 5.300.000
        $this->assertEquals(300000.0, (float) $slip1->teaching_honor_amount);
        $this->assertEquals(5300000.0, (float) $slip1->gross_amount);

        // Verifikasi potongan:
        // Terlambat (1 x 25.000) + Alpa (1 x 100.000) + Kasbon (200.000) + BPJS (100.000) = 425.000
        $this->assertEquals(25000.0, (float) $slip1->late_deduction);
        $this->assertEquals(100000.0, (float) $slip1->absent_deduction);
        $this->assertEquals(200000.0, (float) $slip1->cash_advance_deduction);
        $this->assertEquals(425000.0, (float) $slip1->total_deduction);

        // Take Home Pay = 5.300.000 - 425.000 = 4.875.000
        $this->assertEquals(4875000.0, (float) $slip1->net_amount);

        // Update slip (tambah bonus performa 250.000)
        $updateResponse = $this->actingAs($this->admin)->put(route('payroll.slips.update', $slip1->id), [
            'teaching_hours' => 6,
            'performance_bonus' => 250000,
            'bonus_notes' => 'Pembina Olimpiade Matematika',
            'other_deduction' => 0,
            'deduction_notes' => null,
        ]);

        $updateResponse->assertRedirect();
        $slip1->refresh();
        $this->assertEquals(5550000.0, (float) $slip1->gross_amount);
        $this->assertEquals(5125000.0, (float) $slip1->net_amount);
    }

    public function test_publishing_slips_enforces_idor_and_disbursing_absorbs_into_cash_ledger(): void
    {
        $cashAccount = CashAccount::create([
            'name' => 'BCA Operasional Sekolah',
            'type' => 'bank',
            'bank_name' => 'BCA',
            'account_number' => '888999000',
            'initial_balance' => 20000000,
            'current_balance' => 20000000,
            'is_active' => true,
        ]);

        $expenseCategory = ExpenseCategory::create([
            'code' => 'EXP-GAJI',
            'name' => 'Beban Gaji & Honor Pendidik',
            'type' => 'gaji_honor',
            'default_cash_account_id' => $cashAccount->id,
            'is_active' => true,
        ]);

        EmployeePayrollConfig::create([
            'employee_id' => $this->teacher1->id,
            'base_salary' => 5000000,
            'teaching_rate_per_hour' => 0,
        ]);

        $advance = EmployeeCashAdvance::create([
            'employee_id' => $this->teacher1->id,
            'advance_date' => '2026-10-01',
            'amount' => 200000,
            'remaining_amount' => 200000,
            'monthly_deduction' => 200000,
            'status' => 'active',
        ]);

        // Generate Payroll Oktober 2026
        $this->actingAs($this->admin)->post(route('payroll.runs.generate'), [
            'month' => 10,
            'year' => 2026,
        ]);

        $run = PayrollRun::where('month', 10)->where('year', 2026)->firstOrFail();
        $slip1 = PayrollSlip::where('payroll_run_id', $run->id)->where('employee_id', $this->teacher1->id)->firstOrFail();
        $slip2 = PayrollSlip::where('payroll_run_id', $run->id)->where('employee_id', $this->teacher2->id)->firstOrFail();

        // Saat masih draft, guru belum bisa membuka slip
        $this->actingAs($this->teacherUser1)
            ->get(route('payroll.slips.show', $slip1->id))
            ->assertForbidden();

        // Publish Payroll Run
        $this->actingAs($this->admin)
            ->patch(route('payroll.runs.publish', $run->id))
            ->assertRedirect();

        $run->refresh();
        $this->assertEquals('published', $run->status);

        // Guru 1 bisa melihat slip miliknya sendiri setelah published
        $this->actingAs($this->teacherUser1)
            ->get(route('payroll.slips.show', $slip1->id))
            ->assertOk();

        // IDOR Check: Guru 2 TIDAK BOLEH melihat slip gaji milik Guru 1
        $this->actingAs($this->teacherUser2)
            ->get(route('payroll.slips.show', $slip1->id))
            ->assertForbidden();

        // Cairkan Payroll & Serap Otomatis ke Buku Besar Kas Pengeluaran
        $disburseResponse = $this->actingAs($this->admin)
            ->post(route('payroll.runs.disburse', $run->id), [
                'cash_account_id' => $cashAccount->id,
                'expense_category_id' => $expenseCategory->id,
                'payment_method' => 'transfer_bank',
                'transaction_date' => '2026-10-28',
            ]);

        $disburseResponse->assertRedirect();

        $run->refresh();
        $cashAccount->refresh();
        $advance->refresh();

        $this->assertEquals('paid', $run->status);
        $this->assertNotNull($run->cash_transaction_id);

        // Take home pay Teacher 1 = 5.000.000 - 200.000 (kasbon) = 4.800.000
        $this->assertEquals(4800000.0, (float) $run->total_net_amount);

        // Saldo Kas berkurang dari 20.000.000 menjadi 15.200.000
        $this->assertEquals(15200000.0, (float) $cashAccount->current_balance);

        // Transaksi tercatat di cash_transactions dengan source_type = 'payroll'
        $this->assertDatabaseHas('cash_transactions', [
            'id' => $run->cash_transaction_id,
            'cash_account_id' => $cashAccount->id,
            'expense_category_id' => $expenseCategory->id,
            'type' => 'out',
            'source_type' => 'payroll',
            'amount' => 4800000.0,
        ]);

        // Kasbon lunas otomatis
        $this->assertEquals(0.0, (float) $advance->remaining_amount);
        $this->assertEquals('paid_off', $advance->status);
    }

    public function test_admin_can_disburse_payroll_partially_for_selected_employees(): void
    {
        // Setup config gaji untuk kedua guru
        EmployeePayrollConfig::create([
            'employee_id' => $this->teacher1->id,
            'base_salary' => 3000000,
            'teaching_rate_per_hour' => 0,
        ]);
        EmployeePayrollConfig::create([
            'employee_id' => $this->teacher2->id,
            'base_salary' => 2000000,
            'teaching_rate_per_hour' => 0,
        ]);

        $cashAccount = CashAccount::create([
            'name' => 'Bank Mandiri Operasional',
            'account_number' => '1300099887766',
            'type' => 'bank',
            'current_balance' => 10000000,
            'is_active' => true,
        ]);

        $expenseCategory = ExpenseCategory::create([
            'code' => 'EXP-GAJI-PARTIAL',
            'name' => 'Beban Gaji Staf',
            'type' => 'gaji_honor',
            'default_cash_account_id' => $cashAccount->id,
            'is_active' => true,
        ]);

        // Generate Payroll Run Bulan 11 Tahun 2026
        $this->actingAs($this->admin)->post(route('payroll.runs.generate'), [
            'month' => 11,
            'year' => 2026,
        ]);

        $run = PayrollRun::where('month', 11)->where('year', 2026)->firstOrFail();
        $slip1 = PayrollSlip::where('payroll_run_id', $run->id)->where('employee_id', $this->teacher1->id)->firstOrFail();
        $slip2 = PayrollSlip::where('payroll_run_id', $run->id)->where('employee_id', $this->teacher2->id)->firstOrFail();

        // 1. Cairkan HANYA untuk Guru 1 terlebih dahulu
        $partialResponse = $this->actingAs($this->admin)->post(route('payroll.runs.disburse', $run->id), [
            'cash_account_id' => $cashAccount->id,
            'expense_category_id' => $expenseCategory->id,
            'payment_method' => 'transfer_bank',
            'transaction_date' => '2026-11-25',
            'slip_ids' => [$slip1->id],
        ]);

        $partialResponse->assertRedirect();

        $run->refresh();
        $slip1->refresh();
        $slip2->refresh();
        $cashAccount->refresh();

        // Guru 1 sudah paid, tapi Guru 2 masih belum paid
        $this->assertEquals('paid', $slip1->status);
        $this->assertNotNull($slip1->cash_transaction_id);
        $this->assertNotNull($slip1->paid_at);

        $this->assertEquals('draft', $slip2->status);
        $this->assertNull($slip2->cash_transaction_id);

        // Run status belum 'paid' karena Guru 2 belum dicairkan
        $this->assertNotEquals('paid', $run->status);

        // Saldo kas berkurang sebesar gaji Guru 1 saja (3.000.000)
        $this->assertEquals(7000000.0, (float) $cashAccount->current_balance);

        // 2. Sekarang cairkan sisa pegawai (Guru 2)
        $finalResponse = $this->actingAs($this->admin)->post(route('payroll.runs.disburse', $run->id), [
            'cash_account_id' => $cashAccount->id,
            'expense_category_id' => $expenseCategory->id,
            'payment_method' => 'tunai',
            'transaction_date' => '2026-11-26',
            'slip_ids' => [$slip2->id],
        ]);

        $finalResponse->assertRedirect();

        $run->refresh();
        $slip2->refresh();
        $cashAccount->refresh();

        // Sekarang Guru 2 sudah paid, dan seluruh periode run menjadi 'paid'
        $this->assertEquals('paid', $slip2->status);
        $this->assertEquals('paid', $run->status);
        $this->assertNotNull($run->paid_at);

        // Saldo kas sekarang berkurang 2.000.000 lagi menjadi 5.000.000
        $this->assertEquals(5000000.0, (float) $cashAccount->current_balance);
    }

    public function test_admin_can_save_payroll_cash_and_category_settings(): void
    {
        $cashAccount = CashAccount::create([
            'name' => 'Bank Mandiri Payroll',
            'type' => 'bank',
            'initial_balance' => 50000000,
            'current_balance' => 50000000,
            'is_active' => true,
        ]);

        $category = ExpenseCategory::create([
            'code' => 'EXP-GAJI-TEST',
            'name' => 'Gaji & Honorarium Test',
            'type' => 'gaji_honor',
            'is_active' => true,
        ]);

        $response = $this->actingAs($this->admin)->post(route('payroll.settings.save'), [
            'cash_account_id' => $cashAccount->id,
            'expense_category_id' => $category->id,
        ]);

        $response->assertRedirect();
        $response->assertSessionHas('success');

        $category->refresh();
        $this->assertEquals($cashAccount->id, $category->default_cash_account_id);

        $settingService = app(\App\Services\SettingService::class);
        $this->assertEquals($cashAccount->id, (int) $settingService->get('payroll_cash_account_id'));
        $this->assertEquals($category->id, (int) $settingService->get('payroll_expense_category_id'));
    }
}
