<?php

namespace Tests\Feature;

use App\Models\AcademicYear;
use App\Models\CashAccount;
use App\Models\FeeTariff;
use App\Models\GradeLevel;
use App\Models\SchoolClass;
use App\Models\Student;
use App\Models\StudentInvoice;
use App\Services\BillingPaymentService;
use App\Services\StudentReRegistrationService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class BillingBulkAndReRegistrationBatchQueryTest extends TestCase
{
    use RefreshDatabase;

    public function test_generate_bulk_invoices_and_re_registration_initiate_avoid_n_plus_one(): void
    {
        $yearOld = AcademicYear::create([
            'name' => '2025/2026',
            'start_date' => '2025-07-01',
            'end_date' => '2026-06-30',
            'is_active' => false,
        ]);
        $yearNew = AcademicYear::create([
            'name' => '2026/2027',
            'start_date' => '2026-07-01',
            'end_date' => '2027-06-30',
            'is_active' => true,
        ]);

        $grade = GradeLevel::create(['name' => 'Kelas 7', 'level_number' => 7]);
        $class = SchoolClass::create([
            'academic_year_id' => $yearOld->id,
            'grade_level_id' => $grade->id,
            'name' => '7-A',
            'capacity' => 30,
        ]);

        $cashAccount = CashAccount::create([
            'name' => 'Kas SPP Uji',
            'type' => 'bank',
            'initial_balance' => 0,
            'current_balance' => 0,
            'fund_pocket' => 'operasional_umum',
            'entity_scope' => 'yayasan',
            'is_active' => true,
        ]);

        $tariff = FeeTariff::create([
            'code' => 'SPP-7',
            'name' => 'SPP Bulanan Kelas 7',
            'billing_cycle' => 'bulanan',
            'amount' => 450000,
            'academic_year_id' => $yearOld->id,
            'grade_level_id' => $grade->id,
            'cash_account_id' => $cashAccount->id,
            'is_active' => true,
        ]);

        $students = [];
        for ($i = 1; $i <= 10; $i++) {
            $students[] = Student::create([
                'name' => "Siswa Batch {$i}",
                'gender' => $i % 2 === 0 ? 'P' : 'L',
                'nis' => "950{$i}",
                'learning_type' => 'reguler',
                'status' => 'aktif',
                'current_class_id' => $class->id,
                'grade_level_id' => $grade->id,
            ]);
        }

        $billingService = app(BillingPaymentService::class);
        DB::flushQueryLog();
        DB::enableQueryLog();
        $count = $billingService->generateBulkInvoices([
            'fee_tariff_id' => $tariff->id,
            'title' => 'SPP Desember 2026',
            'period' => '2026-12',
            'invoice_date' => '2026-12-01',
            'due_date' => '2026-12-10',
            'school_class_id' => $class->id,
        ]);
        $bulkQueries = DB::getQueryLog();
        DB::disableQueryLog();

        $this->assertEquals(10, $count);
        $cashAccountSelects = collect($bulkQueries)->filter(fn ($q) => str_contains($q['query'], 'cash_accounts'))->count();
        $this->assertEquals(1, $cashAccountSelects);

        // Uji initiate daftar ulang: query student_invoices harus dieksekusi 1x saja untuk semua 10 siswa
        $reRegService = app(StudentReRegistrationService::class);
        DB::flushQueryLog();
        DB::enableQueryLog();
        $records = $reRegService->initiateReRegistration($yearOld->id, $yearNew->id, $grade->id, $class->id);
        $initQueries = DB::getQueryLog();
        DB::disableQueryLog();

        $this->assertCount(10, $records);
        $invoiceSelects = collect($initQueries)->filter(fn ($q) => str_contains($q['query'], 'student_invoices'))->count();
        $this->assertEquals(1, $invoiceSelects);
        $this->assertEquals(1, $records[0]->unpaid_invoices_count);
        $this->assertEquals(450000.0, (float) $records[0]->total_arrears_amount);
    }
}
