<?php

namespace Tests\Feature;

use App\Models\AcademicYear;
use App\Models\CashAccount;
use App\Models\FeeTariff;
use App\Models\GradeLevel;
use App\Models\IncomeCategory;
use App\Models\SchoolClass;
use App\Models\Student;
use App\Models\StudentFeeTariff;
use App\Models\StudentInvoice;
use App\Models\User;
use App\Services\BillingPaymentService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Spatie\Permission\Models\Permission;
use Tests\TestCase;

class FeeTariffCustomNominalAndCashAccountTest extends TestCase
{
    use RefreshDatabase;

    public function test_fee_tariff_creation_with_acuan_nominal_and_cash_account_destination(): void
    {
        Permission::findOrCreate('fees.manage');
        $user = User::factory()->create();
        $user->givePermissionTo('fees.manage');

        $academicYear = AcademicYear::create([
            'name' => '2026/2027',
            'start_date' => '2026-07-01',
            'end_date' => '2027-06-30',
            'is_active' => true,
        ]);

        $bankBsiSpp = CashAccount::create([
            'name' => 'Bank BSI Penampung SPP',
            'type' => 'bank',
            'bank_name' => 'BSI',
            'account_number' => '7182930192',
            'account_holder' => 'SMK / Homeschooling Center',
            'initial_balance' => 0,
            'current_balance' => 0,
            'is_active' => true,
        ]);

        $sppIncomeCategory = IncomeCategory::create([
            'code' => 'INC-SPP',
            'name' => 'Pemasukan SPP Bulanan Siswa',
            'type' => 'spp_siswa',
            'default_cash_account_id' => $bankBsiSpp->id,
            'is_active' => true,
        ]);

        // Simpan tarif dengan acuan nominal (default) dan rekening penerima
        $response = $this->actingAs($user)->post(route('fee-tariffs.store'), [
            'academic_year_id' => $academicYear->id,
            'name' => 'SPP Reguler Kelas 10',
            'code' => 'SPP-REG-10',
            'fee_type' => 'spp_bulanan',
            'billing_cycle' => 'bulanan',
            'amount' => 500000, // Acuan nominal default
            'learning_type' => 'reguler',
            'cash_account_id' => $bankBsiSpp->id,
            'income_category_id' => $sppIncomeCategory->id,
            'description' => 'SPP bulanan reguler kelas 10',
            'is_active' => true,
        ]);

        $response->assertSessionHasNoErrors();
        $response->assertRedirect();
        $this->assertDatabaseHas('fee_tariffs', [
            'code' => 'SPP-REG-10',
            'amount' => 500000,
            'cash_account_id' => $bankBsiSpp->id,
            'income_category_id' => $sppIncomeCategory->id,
        ]);

        $tariff = FeeTariff::where('code', 'SPP-REG-10')->first();
        $this->assertEquals($bankBsiSpp->id, $tariff->cashAccount->id);
        $this->assertEquals('Bank BSI Penampung SPP', $tariff->cashAccount->name);
    }

    public function test_can_update_fee_tariff_retaining_same_code(): void
    {
        Permission::findOrCreate('fees.manage');
        $user = User::factory()->create();
        $user->givePermissionTo('fees.manage');

        $academicYear = AcademicYear::create([
            'name' => '2026/2027',
            'start_date' => '2026-07-01',
            'end_date' => '2027-06-30',
            'is_active' => true,
        ]);

        $tariff = FeeTariff::create([
            'academic_year_id' => $academicYear->id,
            'name' => 'SPP Awal',
            'code' => 'SPP-X-01',
            'fee_type' => 'spp_bulanan',
            'billing_cycle' => 'bulanan',
            'amount' => 450000,
            'learning_type' => 'reguler',
            'is_active' => true,
        ]);

        // Coba perbarui data (misal ubah nama dan nominal) tapi kode tarif tetap sama 'SPP-X-01'
        $response = $this->actingAs($user)->put(route('fee-tariffs.update', $tariff->id), [
            'academic_year_id' => $academicYear->id,
            'name' => 'SPP Reguler Kelas 10 Revisi',
            'code' => 'SPP-X-01', // Kode sama
            'fee_type' => 'spp_bulanan',
            'billing_cycle' => 'bulanan',
            'amount' => 500000,
            'learning_type' => 'reguler',
            'is_active' => true,
        ]);

        $response->assertSessionHasNoErrors();
        $response->assertRedirect();

        $this->assertDatabaseHas('fee_tariffs', [
            'id' => $tariff->id,
            'code' => 'SPP-X-01',
            'name' => 'SPP Reguler Kelas 10 Revisi',
            'amount' => 500000,
        ]);
    }

    public function test_can_set_and_remove_custom_student_tariff(): void
    {
        Permission::findOrCreate('fees.manage');
        $user = User::factory()->create();
        $user->givePermissionTo('fees.manage');

        $academicYear = AcademicYear::create([
            'name' => '2026/2027',
            'start_date' => '2026-07-01',
            'end_date' => '2027-06-30',
            'is_active' => true,
        ]);

        $tariff = FeeTariff::create([
            'academic_year_id' => $academicYear->id,
            'name' => 'SPP Bulanan',
            'code' => 'SPP-01',
            'fee_type' => 'spp_bulanan',
            'billing_cycle' => 'bulanan',
            'amount' => 500000, // Acuan nominal standar: 500rb
            'period_type' => 'bulanan',
            'learning_type' => 'semua',
            'is_active' => true,
        ]);

        $student = Student::create([
            'name' => 'Ahmad Faiz',
            'nis' => '102030',
            'learning_type' => 'reguler',
            'gender' => 'L',
            'status' => 'aktif',
        ]);

        // Simpan tarif khusus untuk Ahmad Faiz (misal beasiswa 50%: jadi 250rb)
        $response = $this->actingAs($user)->post(route('fee-tariffs.student-tariffs.store', $tariff->id), [
            'student_id' => $student->id,
            'custom_amount' => 250000,
            'notes' => 'Beasiswa Prestasi Akademik 50%',
        ]);

        $response->assertSessionHasNoErrors();
        $response->assertRedirect();
        $this->assertDatabaseHas('student_fee_tariffs', [
            'fee_tariff_id' => $tariff->id,
            'student_id' => $student->id,
            'custom_amount' => 250000,
            'notes' => 'Beasiswa Prestasi Akademik 50%',
        ]);

        // Hapus tarif khusus jika kembali ke standar
        $customTariff = StudentFeeTariff::where('fee_tariff_id', $tariff->id)
            ->where('student_id', $student->id)
            ->firstOrFail();

        $deleteResponse = $this->actingAs($user)->delete(route('fee-tariffs.student-tariffs.destroy', $customTariff->id));

        $deleteResponse->assertRedirect();
        $this->assertDatabaseMissing('student_fee_tariffs', [
            'id' => $customTariff->id,
        ]);
    }

    public function test_bulk_invoice_generation_uses_custom_student_tariff_and_fallback_to_acuan_nominal(): void
    {
        $academicYear = AcademicYear::create([
            'name' => '2026/2027',
            'start_date' => '2026-07-01',
            'end_date' => '2027-06-30',
            'is_active' => true,
        ]);

        $gradeLevel = GradeLevel::create([
            'name' => 'Kelas 10',
            'level_number' => 10,
        ]);

        $class = SchoolClass::create([
            'academic_year_id' => $academicYear->id,
            'grade_level_id' => $gradeLevel->id,
            'name' => 'X-IPA 1',
            'is_active' => true,
        ]);

        $tariff = FeeTariff::create([
            'academic_year_id' => $academicYear->id,
            'name' => 'SPP Oktober 2026',
            'code' => 'SPP-OKT',
            'fee_type' => 'spp_bulanan',
            'billing_cycle' => 'bulanan',
            'amount' => 500000, // Acuan nominal default 500rb
            'period_type' => 'bulanan',
            'learning_type' => 'semua',
            'is_active' => true,
        ]);

        // Siswa 1: Tarif Standar (tidak ada custom nominal)
        $studentStandard = Student::create([
            'name' => 'Budi Santoso',
            'nis' => '1001',
            'learning_type' => 'reguler',
            'gender' => 'L',
            'status' => 'aktif',
            'current_class_id' => $class->id,
        ]);

        // Siswa 2: Tarif Khusus (Anak guru / beasiswa: 200rb)
        $studentCustom = Student::create([
            'name' => 'Citra Lestari',
            'nis' => '1002',
            'learning_type' => 'reguler',
            'gender' => 'P',
            'status' => 'aktif',
            'current_class_id' => $class->id,
        ]);

        StudentFeeTariff::create([
            'fee_tariff_id' => $tariff->id,
            'student_id' => $studentCustom->id,
            'custom_amount' => 200000,
            'notes' => 'Diskon Anak Guru',
            'is_active' => true,
        ]);

        $billingService = app(BillingPaymentService::class);
        $result = $billingService->generateBulkInvoices([
            'fee_tariff_id' => $tariff->id,
            'period' => '2026-10',
            'invoice_date' => '2026-10-01',
            'due_date' => '2026-10-15',
            'title' => 'SPP Bulan Oktober 2026',
            'learning_type' => 'semua',
        ]);

        $this->assertEquals(2, $result);

        // Verifikasi invoice Budi (standar) = 500.000
        $invoiceBudi = StudentInvoice::where('student_id', $studentStandard->id)
            ->where('period', '2026-10')
            ->firstOrFail();
        $this->assertEquals(500000, $invoiceBudi->total_amount);

        // Verifikasi invoice Citra (custom) = 200.000
        $invoiceCitra = StudentInvoice::where('student_id', $studentCustom->id)
            ->where('period', '2026-10')
            ->firstOrFail();
        $this->assertEquals(200000, $invoiceCitra->total_amount);
    }

    public function test_payment_recording_routes_funds_automatically_into_tariff_cash_account(): void
    {
        $user = User::factory()->create();

        $academicYear = AcademicYear::create([
            'name' => '2026/2027',
            'start_date' => '2026-07-01',
            'end_date' => '2027-06-30',
            'is_active' => true,
        ]);

        // Rekening Penampung Khusus SPP
        $bankSppAccount = CashAccount::create([
            'name' => 'Bank Mandiri SPP Khusus',
            'type' => 'bank',
            'bank_name' => 'Mandiri',
            'account_number' => '140008899112',
            'initial_balance' => 10000000,
            'current_balance' => 10000000,
            'is_active' => true,
        ]);

        $sppIncomeCategory = IncomeCategory::create([
            'code' => 'INC-SPP-MDR',
            'name' => 'Pemasukan SPP Mandiri',
            'type' => 'spp_siswa',
            'default_cash_account_id' => $bankSppAccount->id,
            'is_active' => true,
        ]);

        $tariff = FeeTariff::create([
            'academic_year_id' => $academicYear->id,
            'name' => 'SPP Mandiri Siswa',
            'code' => 'SPP-MDR',
            'fee_type' => 'spp_bulanan',
            'billing_cycle' => 'bulanan',
            'amount' => 600000,
            'period_type' => 'bulanan',
            'learning_type' => 'semua',
            'cash_account_id' => $bankSppAccount->id, // << Pemasukan diarahkan ke rekening ini!
            'income_category_id' => $sppIncomeCategory->id,
            'is_active' => true,
        ]);

        $student = Student::create([
            'name' => 'Dewi Sartika',
            'nis' => '1003',
            'learning_type' => 'reguler',
            'gender' => 'P',
            'status' => 'aktif',
        ]);

        $invoice = StudentInvoice::create([
            'student_id' => $student->id,
            'academic_year_id' => $academicYear->id,
            'fee_tariff_id' => $tariff->id,
            'invoice_number' => 'INV-202610-0099',
            'title' => 'SPP Bulan Oktober 2026',
            'period' => '2026-10',
            'invoice_date' => '2026-10-01',
            'due_date' => '2026-10-15',
            'total_amount' => 600000,
            'paid_amount' => 0,
            'remaining_amount' => 600000,
            'status' => 'belum_bayar',
        ]);

        $billingService = app(BillingPaymentService::class);
        $payment = $billingService->recordPayment($invoice, [
            'amount' => 600000,
            'payment_date' => '2026-10-05',
            'payment_method' => 'transfer_bank',
            'reference_number' => 'TRX-998877',
            'notes' => 'Pembayaran SPP via transfer',
        ], $user->id);

        $this->assertEquals('lunas', $invoice->fresh()->status);
        $this->assertEquals(600000, $invoice->fresh()->paid_amount);

        // Verifikasi saldo kas rekening Bank Mandiri SPP Khusus bertambah otomatis dari 10.000.000 menjadi 10.600.000
        $bankSppAccount->refresh();
        $this->assertEquals(10600000, $bankSppAccount->current_balance);

        // Verifikasi transaksi buku kas otomatis tercatat dengan cash_account_id yang tepat
        $this->assertDatabaseHas('cash_transactions', [
            'cash_account_id' => $bankSppAccount->id,
            'income_category_id' => $sppIncomeCategory->id,
            'type' => 'in',
            'amount' => 600000,
            'student_payment_id' => $payment->id,
        ]);
    }
}
