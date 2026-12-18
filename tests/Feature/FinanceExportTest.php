<?php

namespace Tests\Feature;

use App\Models\AcademicYear;
use App\Models\CashAccount;
use App\Models\CashTransaction;
use App\Models\FeeTariff;
use App\Models\GradeLevel;
use App\Models\IncomeCategory;
use App\Models\SchoolClass;
use App\Models\Student;
use App\Models\StudentInvoice;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Spatie\Permission\Models\Permission;
use Tests\TestCase;

class FinanceExportTest extends TestCase
{
    use RefreshDatabase;

    private User $user;

    protected function setUp(): void
    {
        parent::setUp();

        Permission::findOrCreate('payments.view');
        Permission::findOrCreate('payments.record');

        $this->user = User::factory()->create();
        $this->user->givePermissionTo('payments.view');
    }

    public function test_billing_export_generates_valid_csv(): void
    {
        $academicYear = AcademicYear::create([
            'name' => '2026/2027',
            'start_date' => '2026-07-01',
            'end_date' => '2027-06-30',
            'is_active' => true,
        ]);

        $cashAccount = CashAccount::create([
            'name' => 'Bank BSI Kas Utama',
            'type' => 'bank',
            'initial_balance' => 0,
            'current_balance' => 500000,
            'is_active' => true,
        ]);

        $tariff = FeeTariff::create([
            'academic_year_id' => $academicYear->id,
            'name' => 'SPP Bulanan X',
            'code' => 'SPP-X',
            'fee_type' => 'monthly',
            'target_type' => 'all',
            'amount' => 500000,
            'cash_account_id' => $cashAccount->id,
            'is_active' => true,
        ]);

        $gradeLevel = GradeLevel::create([
            'name' => 'Kelas X',
            'level_number' => 10,
        ]);

        $class = SchoolClass::create([
            'name' => 'X-RPL',
            'grade_level_id' => $gradeLevel->id,
            'academic_year_id' => $academicYear->id,
            'status' => 'active',
        ]);

        $student = Student::create([
            'user_id' => User::factory()->create()->id,
            'nis' => '10001',
            'nisn' => '0011223344',
            'name' => 'Budi Santoso',
            'gender' => 'L',
            'learning_type' => 'reguler',
            'current_class_id' => $class->id,
            'status' => 'aktif',
        ]);

        StudentInvoice::create([
            'student_id' => $student->id,
            'academic_year_id' => $academicYear->id,
            'fee_tariff_id' => $tariff->id,
            'invoice_number' => 'INV-2026-0001',
            'title' => 'Tagihan SPP Juli 2026',
            'period' => '2026-07',
            'invoice_date' => '2026-07-01',
            'due_date' => '2026-07-10',
            'total_amount' => 500000,
            'paid_amount' => 0,
            'remaining_amount' => 500000,
            'status' => 'belum_bayar',
        ]);

        $response = $this->actingAs($this->user)->get(route('billing.export'));

        $response->assertStatus(200);
        $this->assertStringContainsString('text/csv', (string) $response->headers->get('content-type'));
        $this->assertStringContainsString('rekap_tagihan_siswa_', (string) $response->headers->get('content-disposition'));

        $content = $response->streamedContent();
        $this->assertStringContainsString('INV-2026-0001', $content);
        $this->assertStringContainsString('Budi Santoso', $content);
        $this->assertStringContainsString('10001', $content);
        $this->assertStringContainsString('SPP Bulanan X', $content);
        $this->assertStringContainsString('Bank BSI Kas Utama', $content);
        $this->assertStringContainsString('500000', $content);
    }

    public function test_cash_book_export_generates_valid_csv(): void
    {
        $cashAccount = CashAccount::create([
            'name' => 'Kas Tunai Bendahara',
            'type' => 'tunai',
            'initial_balance' => 1000000,
            'current_balance' => 1500000,
            'is_active' => true,
        ]);

        $incomeCategory = IncomeCategory::create([
            'name' => 'Sumbangan Sukarela',
            'code' => 'INC-VOL',
            'type' => 'hibah_donasi',
            'is_active' => true,
        ]);

        CashTransaction::create([
            'cash_account_id' => $cashAccount->id,
            'transaction_number' => 'TRX-2026-001',
            'type' => 'in',
            'source_type' => 'manual',
            'amount' => 500000,
            'payment_method' => 'tunai',
            'transaction_date' => now()->toDateString(),
            'income_category_id' => $incomeCategory->id,
            'recipient_or_payer' => 'Alumni Peduli',
            'description' => 'Bantuan perlengkapan laboratorium',
            'reference_number' => 'REF-001',
        ]);

        $response = $this->actingAs($this->user)->get(route('cash-book.export'));

        $response->assertStatus(200);
        $this->assertStringContainsString('text/csv', (string) $response->headers->get('content-type'));
        $this->assertStringContainsString('buku_kas_umum_', (string) $response->headers->get('content-disposition'));

        $content = $response->streamedContent();
        $this->assertStringContainsString('TRX-2026-001', $content);
        $this->assertStringContainsString('Kas Tunai Bendahara', $content);
        $this->assertStringContainsString('Alumni Peduli', $content);
        $this->assertStringContainsString('Bantuan perlengkapan laboratorium', $content);
        $this->assertStringContainsString('500000', $content);
    }

    public function test_financial_reports_export_generates_valid_csv(): void
    {
        $response = $this->actingAs($this->user)->get(route('financial-reports.export', [
            'start_date' => now()->startOfMonth()->toDateString(),
            'end_date' => now()->endOfMonth()->toDateString(),
        ]));

        $response->assertStatus(200);
        $this->assertStringContainsString('text/csv', (string) $response->headers->get('content-type'));
        $this->assertStringContainsString('laporan_laba_rugi_', (string) $response->headers->get('content-disposition'));

        $content = $response->streamedContent();
        $this->assertStringContainsString('LAPORAN LABA RUGI / SURPLUS DEFISIT SEKOLAH', $content);
        $this->assertStringContainsString('I. PENDAPATAN & PENERIMAAN KAS', $content);
        $this->assertStringContainsString('II. BEBAN & PENGELUARAN OPERASIONAL', $content);
        $this->assertStringContainsString('SURPLUS BERSIH PERIODE', $content);
    }
}
