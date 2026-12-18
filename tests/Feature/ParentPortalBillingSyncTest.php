<?php

namespace Tests\Feature;

use App\Models\AcademicYear;
use App\Models\CashAccount;
use App\Models\FeeTariff;
use App\Models\GradeLevel;
use App\Models\SchoolClass;
use App\Models\Student;
use App\Models\StudentFeeTariff;
use App\Models\StudentInvoice;
use App\Models\StudentPayment;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Permission\Models\Permission;
use Tests\TestCase;

class ParentPortalBillingSyncTest extends TestCase
{
    use RefreshDatabase;

    public function test_parent_portal_overview_includes_synced_billing_bank_accounts_and_custom_tariffs(): void
    {
        Permission::findOrCreate('parent_portal.access');

        $parentUser = User::factory()->create();
        $parentUser->givePermissionTo('parent_portal.access');

        $academicYear = AcademicYear::create([
            'name' => '2026/2027',
            'start_date' => '2026-07-01',
            'end_date' => '2027-06-30',
            'is_active' => true,
        ]);

        $officialBank = CashAccount::create([
            'name' => 'Bank Mandiri Penampung SPP',
            'type' => 'bank',
            'bank_name' => 'Mandiri',
            'account_number' => '137001928374',
            'account_holder' => 'SMK / Homeschooling Center',
            'initial_balance' => 0,
            'current_balance' => 1000000,
            'is_active' => true,
        ]);

        $tariff = FeeTariff::create([
            'academic_year_id' => $academicYear->id,
            'name' => 'SPP Bulanan Unggulan',
            'code' => 'SPP-UNG',
            'fee_type' => 'monthly',
            'target_type' => 'all',
            'amount' => 1000000,
            'cash_account_id' => $officialBank->id,
            'is_active' => true,
        ]);

        $gradeLevel = GradeLevel::create([
            'name' => 'Kelas X',
            'level_number' => 10,
        ]);

        $class = SchoolClass::create([
            'name' => 'X-IPA',
            'grade_level_id' => $gradeLevel->id,
            'academic_year_id' => $academicYear->id,
            'status' => 'active',
        ]);

        $student = Student::create([
            'user_id' => User::factory()->create()->id,
            'nis' => '20001',
            'nisn' => '9988776655',
            'name' => 'Ananda Rizki',
            'gender' => 'L',
            'learning_type' => 'reguler',
            'current_class_id' => $class->id,
            'status' => 'aktif',
        ]);

        // Hubungkan anak ke orang tua via tabel parent_students jika relasi children() ada
        // ParentPortalService memiliki fallback: jika parent belum punya anak di relasi, ambil murid aktif pertama
        // Di sini Ananda Rizki adalah murid aktif pertama

        // Berikan tarif khusus beasiswa 50%
        StudentFeeTariff::create([
            'student_id' => $student->id,
            'fee_tariff_id' => $tariff->id,
            'custom_amount' => 500000,
            'notes' => 'Beasiswa Prestasi 50%',
            'is_active' => true,
        ]);

        // Terbitkan tagihan
        $invoice = StudentInvoice::create([
            'student_id' => $student->id,
            'academic_year_id' => $academicYear->id,
            'fee_tariff_id' => $tariff->id,
            'invoice_number' => 'INV-202610-001',
            'title' => 'SPP Bulan Oktober 2026',
            'period' => '2026-10',
            'invoice_date' => '2026-10-01',
            'due_date' => '2026-10-15',
            'total_amount' => 500000,
            'paid_amount' => 500000,
            'remaining_amount' => 0,
            'status' => 'lunas',
        ]);

        // Buat rekaman pembayaran dan kuitansi sah
        $payment = StudentPayment::create([
            'student_invoice_id' => $invoice->id,
            'student_id' => $student->id,
            'recorded_by' => $parentUser->id,
            'payment_number' => 'KWT-202610-0088',
            'payment_date' => '2026-10-02',
            'amount' => 500000,
            'payment_method' => 'transfer_bank',
            'reference_number' => 'MDR-998822',
            'notes' => 'Pembayaran via Bank Mandiri',
        ]);

        $response = $this->actingAs($parentUser)->get(route('parent-portal.index'));

        $response->assertStatus(200);

        $response->assertInertia(fn (Assert $page) => $page
            ->component('ParentPortal/Index')
            ->has('overview.billing', fn (Assert $billing) => $billing
                ->where('total_arrears', 0)
                ->where('overdue_count', 0)
                ->has('invoices', 1)
                ->where('invoices.0.invoice_number', 'INV-202610-001')
                ->where('invoices.0.fee_tariff.cash_account.account_number', '137001928374')
                ->has('recent_payments', 1)
                ->where('recent_payments.0.payment_number', 'KWT-202610-0088')
                ->has('official_bank_accounts', 1)
                ->where('official_bank_accounts.0.account_number', '137001928374')
                ->has('student_custom_tariffs', 1)
                ->where('student_custom_tariffs.0.custom_amount', 500000)
                ->etc()
            )
        );
    }
}
