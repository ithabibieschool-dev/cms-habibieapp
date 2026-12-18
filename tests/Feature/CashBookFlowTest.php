<?php

namespace Tests\Feature;

use App\Models\CashAccount;
use App\Models\ExpenseCategory;
use App\Models\User;
use App\Services\CashTransactionService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Spatie\Permission\Models\Permission;
use Tests\TestCase;

class CashBookFlowTest extends TestCase
{
    use RefreshDatabase;

    public function test_can_create_and_update_expense_category_with_default_cash_account(): void
    {
        Permission::findOrCreate('payments.record');
        $user = User::factory()->create();
        $user->givePermissionTo('payments.record');

        // 1. Buat akun kas bank
        $bankMandiri = CashAccount::create([
            'name' => 'Bank Mandiri Operasional',
            'type' => 'bank',
            'bank_name' => 'Mandiri',
            'account_number' => '137001928374',
            'account_holder' => 'Yayasan Sekolah',
            'initial_balance' => 25000000,
            'current_balance' => 25000000,
            'is_active' => true,
        ]);

        $kasTunai = CashAccount::create([
            'name' => 'Kas Tunai Bendahara',
            'type' => 'tunai',
            'initial_balance' => 5000000,
            'current_balance' => 5000000,
            'is_active' => true,
        ]);

        // 2. Simpan pos kategori baru dengan default rekening kas bank
        $response = $this->actingAs($user)->post(route('cash-book.categories.store'), [
            'code' => 'EXP-UTL-01',
            'name' => 'Listrik PLN & PDAM',
            'type' => 'operasional',
            'default_cash_account_id' => $bankMandiri->id,
            'description' => 'Biaya utilitas rutin bulanan',
        ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('expense_categories', [
            'code' => 'EXP-UTL-01',
            'default_cash_account_id' => $bankMandiri->id,
        ]);

        $category = ExpenseCategory::where('code', 'EXP-UTL-01')->firstOrFail();
        $this->assertEquals($bankMandiri->id, $category->defaultCashAccount->id);

        // 3. Update kategori untuk mengganti rekening kas sumber
        $updateResponse = $this->actingAs($user)->put(route('cash-book.categories.update', $category->id), [
            'code' => 'EXP-UTL-01',
            'name' => 'Listrik PLN & PDAM (Update)',
            'type' => 'operasional',
            'default_cash_account_id' => $kasTunai->id,
            'description' => 'Dipindahkan ke kas tunai',
        ]);

        $updateResponse->assertRedirect();
        $category->refresh();
        $this->assertEquals($kasTunai->id, $category->default_cash_account_id);
        $this->assertEquals('Kas Tunai Bendahara', $category->defaultCashAccount->name);
    }

    public function test_get_form_data_eager_loads_default_cash_account(): void
    {
        $bank = CashAccount::create([
            'name' => 'Bank BCA',
            'type' => 'bank',
            'bank_name' => 'BCA',
            'account_number' => '888123456',
            'initial_balance' => 10000000,
            'current_balance' => 10000000,
            'is_active' => true,
        ]);

        ExpenseCategory::create([
            'code' => 'EXP-OPS-01',
            'name' => 'ATK & Cetak',
            'type' => 'operasional',
            'default_cash_account_id' => $bank->id,
            'is_active' => true,
        ]);

        $service = app(CashTransactionService::class);
        $formData = $service->getFormData();

        $this->assertNotEmpty($formData['categories']);
        $firstCat = $formData['categories']->firstWhere('code', 'EXP-OPS-01');
        $this->assertNotNull($firstCat->defaultCashAccount);
        $this->assertEquals('Bank BCA', $firstCat->defaultCashAccount->name);
    }

    public function test_record_expense_transaction_updates_account_balance(): void
    {
        Permission::findOrCreate('payments.record');
        $user = User::factory()->create();
        $user->givePermissionTo('payments.record');

        $account = CashAccount::create([
            'name' => 'Kas Operasional',
            'type' => 'bank',
            'initial_balance' => 10000000,
            'current_balance' => 10000000,
            'is_active' => true,
        ]);

        $category = ExpenseCategory::create([
            'code' => 'EXP-WIFI',
            'name' => 'Internet & Hosting',
            'type' => 'operasional',
            'default_cash_account_id' => $account->id,
            'is_active' => true,
        ]);

        $response = $this->actingAs($user)->post(route('cash-book.store'), [
            'cash_account_id' => $account->id,
            'type' => 'out',
            'expense_category_id' => $category->id,
            'transaction_date' => now()->toDateString(),
            'amount' => 1500000,
            'payment_method' => 'transfer_bank',
            'recipient_or_payer' => 'IndiHome Telkom',
            'description' => 'Tagihan internet bulan berjalan',
        ]);

        $response->assertSessionHasNoErrors();
        $response->assertRedirect();

        $account->refresh();
        $this->assertEquals(8500000, $account->current_balance);

        $this->assertDatabaseHas('cash_transactions', [
            'cash_account_id' => $account->id,
            'expense_category_id' => $category->id,
            'type' => 'out',
            'amount' => 1500000,
        ]);
    }

    public function test_can_create_and_update_income_category_with_default_cash_account(): void
    {
        Permission::findOrCreate('payments.record');
        $user = User::factory()->create();
        $user->givePermissionTo('payments.record');

        // Rekening penampung BOS
        $rekeningBOS = CashAccount::create([
            'name' => 'Bank BJB Rekening BOS',
            'type' => 'bank',
            'bank_name' => 'Bank BJB',
            'account_number' => '00192837482',
            'account_holder' => 'SMK Negeri 1 BOS',
            'initial_balance' => 50000000,
            'current_balance' => 50000000,
            'is_active' => true,
        ]);

        // Simpan Pos Kategori Pemasukan baru
        $response = $this->actingAs($user)->post(route('cash-book.income-categories.store'), [
            'code' => 'INC-BOS-REG',
            'name' => 'Dana BOS Reguler',
            'type' => 'bos',
            'default_cash_account_id' => $rekeningBOS->id,
            'description' => 'Penerimaan dana bantuan operasional sekolah tahap 1 & 2',
        ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('income_categories', [
            'code' => 'INC-BOS-REG',
            'default_cash_account_id' => $rekeningBOS->id,
        ]);

        $incomeCat = \App\Models\IncomeCategory::where('code', 'INC-BOS-REG')->firstOrFail();
        $this->assertEquals($rekeningBOS->id, $incomeCat->defaultCashAccount->id);
        $this->assertEquals('Bank BJB Rekening BOS', $incomeCat->defaultCashAccount->name);

        // Update Pos Pemasukan
        $updateResponse = $this->actingAs($user)->put(route('cash-book.income-categories.update', $incomeCat->id), [
            'code' => 'INC-BOS-REG',
            'name' => 'Dana BOS Reguler Kemendikbud',
            'type' => 'bos',
            'default_cash_account_id' => $rekeningBOS->id,
            'description' => 'Diperbarui dengan deskripsi lengkap',
        ]);

        $updateResponse->assertRedirect();
        $incomeCat->refresh();
        $this->assertEquals('Dana BOS Reguler Kemendikbud', $incomeCat->name);
    }

    public function test_record_income_transaction_with_category_updates_receiving_account_balance(): void
    {
        Permission::findOrCreate('payments.record');
        $user = User::factory()->create();
        $user->givePermissionTo('payments.record');

        $rekeningDonasi = CashAccount::create([
            'name' => 'Bank Muamalat Hibah Donasi',
            'type' => 'bank',
            'bank_name' => 'Bank Muamalat',
            'account_number' => '711928374',
            'initial_balance' => 10000000,
            'current_balance' => 10000000,
            'is_active' => true,
        ]);

        $posDonasi = \App\Models\IncomeCategory::create([
            'code' => 'INC-HIBAH-ALUMNI',
            'name' => 'Hibah Alumni & CSR',
            'type' => 'hibah_donasi',
            'default_cash_account_id' => $rekeningDonasi->id,
            'is_active' => true,
        ]);

        $response = $this->actingAs($user)->post(route('cash-book.store'), [
            'cash_account_id' => $rekeningDonasi->id,
            'type' => 'in',
            'income_category_id' => $posDonasi->id,
            'transaction_date' => now()->toDateString(),
            'amount' => 5000000,
            'payment_method' => 'transfer_bank',
            'recipient_or_payer' => 'Ikatan Alumni 2005',
            'description' => 'Sumbangan pembangunan laboratorium',
        ]);

        $response->assertSessionHasNoErrors();
        $response->assertRedirect();

        $rekeningDonasi->refresh();
        // Saldo awal 10.000.000 + Kas masuk 5.000.000 = 15.000.000
        $this->assertEquals(15000000, $rekeningDonasi->current_balance);

        $this->assertDatabaseHas('cash_transactions', [
            'cash_account_id' => $rekeningDonasi->id,
            'income_category_id' => $posDonasi->id,
            'type' => 'in',
            'amount' => 5000000,
        ]);
    }

    public function test_cash_book_form_data_provides_budget_overview_and_remaining_budget_for_expense_categories(): void
    {
        Permission::findOrCreate('payments.record');
        Permission::findOrCreate('payments.view');
        $user = User::factory()->create();
        $user->givePermissionTo(['payments.record', 'payments.view']);

        $academicYear = \App\Models\AcademicYear::create([
            'name' => '2026/2027',
            'start_date' => '2026-07-01',
            'end_date' => '2027-06-30',
            'is_active' => true,
        ]);

        $account = CashAccount::create([
            'name' => 'Bank Mandiri',
            'type' => 'bank',
            'initial_balance' => 50000000,
            'current_balance' => 50000000,
            'is_active' => true,
        ]);

        $category = ExpenseCategory::create([
            'code' => 'EXP-ATK-TEST',
            'name' => 'Pengadaan ATK & Cetak',
            'type' => 'operasional',
            'default_cash_account_id' => $account->id,
            'is_active' => true,
        ]);

        // Simpan pagu RAPBS 20.000.000
        $budgetService = app(\App\Services\BudgetReconciliationService::class);
        $budgetService->saveBudget([
            'academic_year_id' => $academicYear->id,
            'expense_category_id' => $category->id,
            'allocated_amount' => 20000000,
            'notes' => 'Pagu ATK 20jt',
        ], $user->id);

        // Catat pengeluaran kas keluar 4.000.000
        $cashService = app(CashTransactionService::class);
        $cashService->recordTransaction([
            'cash_account_id' => $account->id,
            'type' => 'out',
            'transaction_date' => '2026-08-10',
            'amount' => 4000000,
            'payment_method' => 'transfer_bank',
            'expense_category_id' => $category->id,
            'description' => 'Beli kertas HVS dan tinta',
        ], $user->id);

        $formData = $cashService->getFormData();
        $catData = collect($formData['categories'])->firstWhere('id', $category->id);

        $this->assertNotNull($catData);
        $this->assertNotNull($catData->budget);
        $this->assertEquals(20000000, $catData->budget['allocated_amount']);
        $this->assertEquals(4000000, $catData->budget['spent_amount']);
        $this->assertEquals(16000000, $catData->budget['remaining_amount']);
        $this->assertEquals(20.0, $catData->budget['absorption_rate']);
        $this->assertEquals('safe', $catData->budget['status']);

        // Verifikasi page load
        $response = $this->actingAs($user)->get(route('cash-book.index'));
        $response->assertOk();
    }
}
