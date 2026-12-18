<?php

namespace Tests\Feature;

use App\Models\AcademicYear;
use App\Models\FeeTariff;
use App\Models\GradeLevel;
use App\Models\SchoolClass;
use App\Models\Student;
use App\Models\StudentInvoice;
use App\Models\StudentPayment;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class BillingDateFilterTest extends TestCase
{
    use RefreshDatabase;

    protected User $user;
    protected Student $student;
    protected AcademicYear $academicYear;
    protected FeeTariff $tariff;
    protected StudentInvoice $invOctober;
    protected StudentInvoice $invNovember;
    protected StudentInvoice $invDecember;

    protected function setUp(): void
    {
        parent::setUp();

        Permission::findOrCreate('payments.view');
        Permission::findOrCreate('payments.record');
        $role = Role::findOrCreate('admin');
        $role->givePermissionTo(['payments.view', 'payments.record']);

        $this->user = User::factory()->create();
        $this->user->assignRole($role);

        $this->academicYear = AcademicYear::create([
            'name' => '2026/2027',
            'start_date' => '2026-07-01',
            'end_date' => '2027-06-30',
            'is_active' => true,
        ]);

        $gradeLevel = GradeLevel::create(['name' => 'Kelas 10', 'level_number' => 10]);
        $schoolClass = SchoolClass::create([
            'name' => '10-A',
            'grade_level_id' => $gradeLevel->id,
            'academic_year_id' => $this->academicYear->id,
            'capacity' => 30,
        ]);

        $this->student = Student::create([
            'name' => 'Andi Wijaya',
            'gender' => 'L',
            'birth_date' => '2010-05-15',
            'learning_type' => 'reguler',
            'current_class_id' => $schoolClass->id,
            'status' => 'aktif',
            'nis' => '1001',
            'nisn' => '001001001',
        ]);

        $this->tariff = FeeTariff::create([
            'academic_year_id' => $this->academicYear->id,
            'name' => 'SPP Bulanan',
            'code' => 'SPP-REG',
            'amount' => 500000,
            'fee_type' => 'spp_bulanan',
            'billing_cycle' => 'bulanan',
            'learning_type' => 'reguler',
            'is_active' => true,
        ]);

        // Invoice 1: Oktober (terbit 2026-10-01, jatuh tempo 2026-10-15)
        $this->invOctober = StudentInvoice::create([
            'student_id' => $this->student->id,
            'fee_tariff_id' => $this->tariff->id,
            'academic_year_id' => $this->academicYear->id,
            'invoice_number' => 'INV/202610/0001',
            'title' => 'SPP Oktober 2026',
            'period' => '2026-10',
            'invoice_date' => '2026-10-01',
            'due_date' => '2026-10-15',
            'total_amount' => 500000,
            'paid_amount' => 0,
            'remaining_amount' => 500000,
            'status' => 'belum_bayar',
        ]);

        // Invoice 2: November (terbit 2026-11-01, jatuh tempo 2026-11-15)
        $this->invNovember = StudentInvoice::create([
            'student_id' => $this->student->id,
            'fee_tariff_id' => $this->tariff->id,
            'academic_year_id' => $this->academicYear->id,
            'invoice_number' => 'INV/202611/0001',
            'title' => 'SPP November 2026',
            'period' => '2026-11',
            'invoice_date' => '2026-11-01',
            'due_date' => '2026-11-15',
            'total_amount' => 500000,
            'paid_amount' => 500000,
            'remaining_amount' => 0,
            'status' => 'lunas',
        ]);

        // Invoice 3: Desember (terbit 2026-12-01, jatuh tempo 2026-12-15)
        $this->invDecember = StudentInvoice::create([
            'student_id' => $this->student->id,
            'fee_tariff_id' => $this->tariff->id,
            'academic_year_id' => $this->academicYear->id,
            'invoice_number' => 'INV/202612/0001',
            'title' => 'SPP Desember 2026',
            'period' => '2026-12',
            'invoice_date' => '2026-12-01',
            'due_date' => '2026-12-15',
            'total_amount' => 500000,
            'paid_amount' => 0,
            'remaining_amount' => 500000,
            'status' => 'belum_bayar',
        ]);
    }

    public function test_can_filter_invoices_by_due_date_range(): void
    {
        $response = $this->actingAs($this->user)->get(route('billing.index', [
            'start_date' => '2026-11-01',
            'end_date' => '2026-11-30',
            'date_type' => 'due_date',
        ]));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Finance/Billing/Index')
            ->has('invoices.data', 1)
            ->where('invoices.data.0.id', $this->invNovember->id)
            ->where('filters.start_date', '2026-11-01')
            ->where('filters.end_date', '2026-11-30')
            ->where('filters.date_type', 'due_date')
        );
    }

    public function test_can_filter_invoices_by_invoice_date_range(): void
    {
        $response = $this->actingAs($this->user)->get(route('billing.index', [
            'start_date' => '2026-10-01',
            'end_date' => '2026-10-31',
            'date_type' => 'invoice_date',
        ]));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Finance/Billing/Index')
            ->has('invoices.data', 1)
            ->where('invoices.data.0.id', $this->invOctober->id)
        );
    }

    public function test_export_invoices_applies_date_filter(): void
    {
        $response = $this->actingAs($this->user)->get(route('billing.export', [
            'start_date' => '2026-12-01',
            'end_date' => '2026-12-31',
            'date_type' => 'due_date',
        ]));

        $response->assertOk();
        $this->assertEquals('text/csv; charset=UTF-8', $response->headers->get('Content-Type'));

        // Stream and check content
        ob_start();
        $response->sendContent();
        $content = ob_get_clean();

        $this->assertStringContainsString('SPP Desember 2026', $content);
        $this->assertStringNotContainsString('SPP Oktober 2026', $content);
        $this->assertStringNotContainsString('SPP November 2026', $content);
    }

    public function test_recent_payments_applies_date_filter(): void
    {
        // Catat pembayaran untuk November pada tanggal 2026-11-05
        StudentPayment::create([
            'student_id' => $this->student->id,
            'student_invoice_id' => $this->invNovember->id,
            'payment_number' => 'PAY/202611/0001',
            'payment_date' => '2026-11-05',
            'amount' => 500000,
            'payment_method' => 'transfer_bank',
            'recorded_by' => $this->user->id,
        ]);

        // Filter rentang tanggal yang mencakup pembayaran November
        $responseMatch = $this->actingAs($this->user)->get(route('billing.index', [
            'start_date' => '2026-11-01',
            'end_date' => '2026-11-10',
        ]));

        $responseMatch->assertOk();
        $responseMatch->assertInertia(fn (Assert $page) => $page
            ->has('recentPayments', 1)
            ->where('recentPayments.0.payment_number', 'PAY/202611/0001')
        );

        // Filter rentang tanggal di luar pembayaran November
        $responseNoMatch = $this->actingAs($this->user)->get(route('billing.index', [
            'start_date' => '2026-12-01',
            'end_date' => '2026-12-10',
        ]));

        $responseNoMatch->assertOk();
        $responseNoMatch->assertInertia(fn (Assert $page) => $page
            ->has('recentPayments', 0)
        );
    }

    public function test_can_fetch_installment_series_for_an_invoice(): void
    {
        // Buat 3 termin cicilan untuk siswa
        $inv1 = StudentInvoice::create([
            'student_id' => $this->student->id,
            'academic_year_id' => $this->academicYear->id,
            'invoice_number' => 'INV/202610/0101',
            'title' => 'Biaya Masuk (Uang Muka (DP))',
            'period' => '2026-10',
            'invoice_date' => '2026-10-01',
            'due_date' => '2026-10-10',
            'total_amount' => 1000000,
            'paid_amount' => 1000000,
            'remaining_amount' => 0,
            'status' => 'lunas',
            'notes' => 'Invoice cicilan kesepakatan trial class TC-202610-0001',
        ]);

        $inv2 = StudentInvoice::create([
            'student_id' => $this->student->id,
            'academic_year_id' => $this->academicYear->id,
            'invoice_number' => 'INV/202610/0102',
            'title' => 'Biaya Masuk (Cicilan 1)',
            'period' => '2026-10',
            'invoice_date' => '2026-10-01',
            'due_date' => '2026-11-10',
            'total_amount' => 1000000,
            'paid_amount' => 0,
            'remaining_amount' => 1000000,
            'status' => 'belum_bayar',
            'notes' => 'Invoice cicilan kesepakatan trial class TC-202610-0001',
        ]);

        $inv3 = StudentInvoice::create([
            'student_id' => $this->student->id,
            'academic_year_id' => $this->academicYear->id,
            'invoice_number' => 'INV/202610/0103',
            'title' => 'Biaya Masuk (Cicilan 2)',
            'period' => '2026-10',
            'invoice_date' => '2026-10-01',
            'due_date' => '2026-12-10',
            'total_amount' => 1000000,
            'paid_amount' => 0,
            'remaining_amount' => 1000000,
            'status' => 'belum_bayar',
            'notes' => 'Invoice cicilan kesepakatan trial class TC-202610-0001',
        ]);

        $response = $this->actingAs($this->user)->getJson(route('billing.installments', $inv2->id));

        $response->assertOk();
        $response->assertJson([
            'base_title' => 'Biaya Masuk',
            'is_installment_group' => true,
            'installment_count' => 3,
            'installment_paid_count' => 1,
            'total_amount' => 3000000,
            'paid_amount' => 1000000,
            'remaining_amount' => 2000000,
        ]);
        $this->assertCount(3, $response->json('installments'));
    }
}

