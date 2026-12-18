<?php

namespace Tests\Feature;

use App\Models\AcademicYear;
use App\Models\FeeTariff;
use App\Models\GradeLevel;
use App\Models\SchoolClass;
use App\Models\Student;
use App\Models\StudentInvoice;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class BillingAgingReceivablesTest extends TestCase
{
    use RefreshDatabase;

    protected User $user;
    protected Student $student;
    protected StudentInvoice $invCurrent;
    protected StudentInvoice $invDays15;
    protected StudentInvoice $invDays45;
    protected StudentInvoice $invDays90;

    protected function setUp(): void
    {
        parent::setUp();

        Permission::findOrCreate('payments.view');
        Permission::findOrCreate('payments.record');
        $role = Role::findOrCreate('admin');
        $role->givePermissionTo(['payments.view', 'payments.record']);

        $this->user = User::factory()->create();
        $this->user->assignRole($role);

        $academicYear = AcademicYear::create([
            'name' => '2026/2027',
            'start_date' => '2026-07-01',
            'end_date' => '2027-06-30',
            'is_active' => true,
        ]);

        $gradeLevel = GradeLevel::create(['name' => 'Kelas 10', 'level_number' => 10]);
        $schoolClass = SchoolClass::create([
            'name' => '10-A',
            'grade_level_id' => $gradeLevel->id,
            'academic_year_id' => $academicYear->id,
            'capacity' => 30,
        ]);

        $this->student = Student::create([
            'name' => 'Budi Santoso',
            'gender' => 'L',
            'current_class_id' => $schoolClass->id,
            'status' => 'aktif',
            'learning_type' => 'reguler',
            'admission_date' => '2026-07-01',
        ]);

        $tariff = FeeTariff::create([
            'name' => 'SPP Bulanan',
            'code' => 'SPP-TEST',
            'amount' => 500000,
            'period_type' => 'bulanan',
            'is_active' => true,
            'learning_type' => 'semua',
        ]);

        $today = Carbon::today();

        // 1. Current / Belum jatuh tempo (+5 hari)
        $this->invCurrent = StudentInvoice::create([
            'student_id' => $this->student->id,
            'fee_tariff_id' => $tariff->id,
            'academic_year_id' => $academicYear->id,
            'invoice_number' => 'INV-CURRENT-01',
            'title' => 'SPP Lancar',
            'invoice_date' => $today->copy()->subDays(10)->toDateString(),
            'due_date' => $today->copy()->addDays(5)->toDateString(),
            'total_amount' => 500000,
            'paid_amount' => 0,
            'remaining_amount' => 500000,
            'status' => 'belum_bayar',
        ]);

        // 2. Overdue 1-30 hari (-15 hari)
        $this->invDays15 = StudentInvoice::create([
            'student_id' => $this->student->id,
            'fee_tariff_id' => $tariff->id,
            'academic_year_id' => $academicYear->id,
            'invoice_number' => 'INV-DAYS15-01',
            'title' => 'SPP Telat 15 Hari',
            'invoice_date' => $today->copy()->subDays(30)->toDateString(),
            'due_date' => $today->copy()->subDays(15)->toDateString(),
            'total_amount' => 300000,
            'paid_amount' => 0,
            'remaining_amount' => 300000,
            'status' => 'belum_bayar',
        ]);

        // 3. Overdue 31-60 hari (-45 hari)
        $this->invDays45 = StudentInvoice::create([
            'student_id' => $this->student->id,
            'fee_tariff_id' => $tariff->id,
            'academic_year_id' => $academicYear->id,
            'invoice_number' => 'INV-DAYS45-01',
            'title' => 'SPP Telat 45 Hari',
            'invoice_date' => $today->copy()->subDays(60)->toDateString(),
            'due_date' => $today->copy()->subDays(45)->toDateString(),
            'total_amount' => 200000,
            'paid_amount' => 0,
            'remaining_amount' => 200000,
            'status' => 'belum_bayar',
        ]);

        // 4. Overdue > 60 hari (-90 hari)
        $this->invDays90 = StudentInvoice::create([
            'student_id' => $this->student->id,
            'fee_tariff_id' => $tariff->id,
            'academic_year_id' => $academicYear->id,
            'invoice_number' => 'INV-DAYS90-01',
            'title' => 'SPP Telat 90 Hari',
            'invoice_date' => $today->copy()->subDays(105)->toDateString(),
            'due_date' => $today->copy()->subDays(90)->toDateString(),
            'total_amount' => 1000000,
            'paid_amount' => 0,
            'remaining_amount' => 1000000,
            'status' => 'belum_bayar',
        ]);
    }

    public function test_billing_page_calculates_aging_receivables_correctly(): void
    {
        $response = $this->actingAs($this->user)->get(route('billing.index'));

        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Finance/Billing/Index')
            ->has('stats.aging', fn (Assert $aging) => $aging
                ->where('total_receivable', 2000000)
                ->where('current.amount', 500000)
                ->where('current.count', 1)
                ->where('current.percentage', 25)
                ->where('days_1_30.amount', 300000)
                ->where('days_1_30.count', 1)
                ->where('days_1_30.percentage', 15)
                ->where('days_31_60.amount', 200000)
                ->where('days_31_60.count', 1)
                ->where('days_31_60.percentage', 10)
                ->where('days_over_60.amount', 1000000)
                ->where('days_over_60.count', 1)
                ->where('days_over_60.percentage', 50)
            )
        );
    }

    public function test_can_filter_invoices_by_aging_bucket(): void
    {
        // 1. Filter Over 60 Days (Kritis)
        $resOver60 = $this->actingAs($this->user)->get(route('billing.index', [
            'aging_bucket' => 'days_over_60',
        ]));

        $resOver60->assertStatus(200);
        $resOver60->assertInertia(fn (Assert $page) => $page
            ->component('Finance/Billing/Index')
            ->has('invoices.data', 1)
            ->where('invoices.data.0.invoice_number', 'INV-DAYS90-01')
        );

        // 2. Filter Current (Lancar)
        $resCurrent = $this->actingAs($this->user)->get(route('billing.index', [
            'aging_bucket' => 'current',
        ]));

        $resCurrent->assertStatus(200);
        $resCurrent->assertInertia(fn (Assert $page) => $page
            ->component('Finance/Billing/Index')
            ->has('invoices.data', 1)
            ->where('invoices.data.0.invoice_number', 'INV-CURRENT-01')
        );

        // 3. Filter 1-30 Days
        $resDays30 = $this->actingAs($this->user)->get(route('billing.index', [
            'aging_bucket' => 'days_1_30',
        ]));

        $resDays30->assertStatus(200);
        $resDays30->assertInertia(fn (Assert $page) => $page
            ->component('Finance/Billing/Index')
            ->has('invoices.data', 1)
            ->where('invoices.data.0.invoice_number', 'INV-DAYS15-01')
        );
    }

    public function test_can_export_filtered_aging_invoices(): void
    {
        $response = $this->actingAs($this->user)->get(route('billing.export', [
            'aging_bucket' => 'days_over_60',
        ]));

        $response->assertStatus(200);
        $this->assertEquals('text/csv; charset=UTF-8', $response->headers->get('content-type'));
    }
}
