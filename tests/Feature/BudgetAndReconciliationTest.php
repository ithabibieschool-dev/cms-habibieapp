<?php

namespace Tests\Feature;

use App\Models\AcademicYear;
use App\Models\CashAccount;
use App\Models\ExpenseCategory;
use App\Models\User;
use App\Services\BudgetReconciliationService;
use App\Services\CashTransactionService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class BudgetAndReconciliationTest extends TestCase
{
    use RefreshDatabase;

    protected User $financeUser;
    protected User $principalUser;
    protected AcademicYear $academicYear;
    protected CashAccount $bankAccount;
    protected ExpenseCategory $category;

    protected function setUp(): void
    {
        parent::setUp();

        Storage::fake('public');

        // Setup Permissions
        Permission::findOrCreate('finance.read');
        Permission::findOrCreate('finance.manage');
        Permission::findOrCreate('finance.approve');
        Permission::findOrCreate('payments.view');
        Permission::findOrCreate('payments.record');

        // Setup Roles
        $adminRole = Role::findOrCreate('admin');
        $adminRole->givePermissionTo(['finance.read', 'finance.manage', 'finance.approve', 'payments.view', 'payments.record']);

        $kepsekRole = Role::findOrCreate('kepala_sekolah');
        $kepsekRole->givePermissionTo(['finance.read', 'finance.approve', 'payments.view']);

        $this->financeUser = User::factory()->create();
        $this->financeUser->assignRole($adminRole);

        $this->principalUser = User::factory()->create();
        $this->principalUser->assignRole($kepsekRole);

        // Setup Academic Year
        $this->academicYear = AcademicYear::create([
            'name' => '2026/2027',
            'start_date' => '2026-07-01',
            'end_date' => '2027-06-30',
            'is_active' => true,
        ]);

        // Setup Cash Account
        $this->bankAccount = CashAccount::create([
            'name' => 'Bank Mandiri Operasional',
            'type' => 'bank',
            'bank_name' => 'Mandiri',
            'account_number' => '137001928374',
            'account_holder' => 'SMK Maju Jaya',
            'initial_balance' => 10000000,
            'current_balance' => 10000000,
            'is_active' => true,
        ]);

        // Setup Expense Category
        $this->category = ExpenseCategory::create([
            'code' => 'EXP-SARPRAS-01',
            'name' => 'Pemeliharaan Sarana & Prasarana',
            'type' => 'operasional',
            'default_cash_account_id' => $this->bankAccount->id,
            'description' => 'Biaya perawatan gedung dan alat',
        ]);
    }

    public function test_can_view_budget_and_reconciliation_index(): void
    {
        $response = $this->actingAs($this->financeUser)
            ->get(route('budget-reconciliation.index'));

        $response->assertOk();
    }

    public function test_can_set_and_update_school_budget_allocation(): void
    {
        // 1. Simpan pagu RAPBS
        $response = $this->actingAs($this->financeUser)
            ->post(route('budget-reconciliation.budgets.store'), [
                'academic_year_id' => $this->academicYear->id,
                'expense_category_id' => $this->category->id,
                'allocated_amount' => 50000000,
                'notes' => 'Pagu pemeliharaan TA 2026/2027',
            ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('school_budgets', [
            'academic_year_id' => $this->academicYear->id,
            'expense_category_id' => $this->category->id,
            'allocated_amount' => 50000000,
        ]);

        // 2. Update pagu RAPBS
        $response = $this->actingAs($this->financeUser)
            ->post(route('budget-reconciliation.budgets.store'), [
                'academic_year_id' => $this->academicYear->id,
                'expense_category_id' => $this->category->id,
                'allocated_amount' => 60000000,
                'notes' => 'Revisi pagu naik 10jt',
            ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('school_budgets', [
            'academic_year_id' => $this->academicYear->id,
            'expense_category_id' => $this->category->id,
            'allocated_amount' => 60000000,
        ]);
    }

    public function test_budget_absorption_tracking(): void
    {
        // Tetapkan pagu 20jt
        $budgetService = app(BudgetReconciliationService::class);
        $budgetService->saveBudget([
            'academic_year_id' => $this->academicYear->id,
            'expense_category_id' => $this->category->id,
            'allocated_amount' => 20000000,
            'notes' => 'Pagu tes',
        ], $this->financeUser->id);

        // Catat pengeluaran kas keluar 5jt di kategori ini
        $cashService = app(CashTransactionService::class);
        $cashService->recordTransaction([
            'cash_account_id' => $this->bankAccount->id,
            'type' => 'out',
            'transaction_date' => '2026-08-15',
            'amount' => 5000000,
            'payment_method' => 'transfer',
            'expense_category_id' => $this->category->id,
            'description' => 'Servis AC Ruang Guru',
        ], $this->financeUser->id);

        $overview = $budgetService->getBudgetOverview($this->academicYear->id);

        $this->assertEquals(20000000, $overview['stats']['total_allocated']);
        $this->assertEquals(5000000, $overview['stats']['total_spent']);
        $this->assertEquals(15000000, $overview['stats']['total_remaining']);
        $this->assertEquals(25.0, $overview['stats']['absorption_rate']);

        $item = collect($overview['budgets'])->firstWhere('expense_category_id', $this->category->id);
        $this->assertNotNull($item);
        $this->assertEquals(5000000, $item['spent_amount']);
        $this->assertEquals('safe', $item['status']);
    }

    public function test_budget_absorption_syncs_with_ongoing_expenses_when_academic_year_is_active(): void
    {
        // Set tahun ajaran aktif dengan tanggal akhir yang lebih awal dari tanggal transaksi riil
        $this->academicYear->update([
            'end_date' => '2026-08-01',
            'is_active' => true,
        ]);

        $budgetService = app(BudgetReconciliationService::class);
        $budgetService->saveBudget([
            'academic_year_id' => $this->academicYear->id,
            'expense_category_id' => $this->category->id,
            'allocated_amount' => 10000000,
            'notes' => 'Pagu ATK',
        ], $this->financeUser->id);

        // Catat transaksi kas keluar baru tanggal November 2026 (melebihi end_date 2026-08-01)
        $cashService = app(CashTransactionService::class);
        $cashService->recordTransaction([
            'cash_account_id' => $this->bankAccount->id,
            'type' => 'out',
            'transaction_date' => '2026-11-06',
            'amount' => 2500000,
            'payment_method' => 'transfer',
            'expense_category_id' => $this->category->id,
            'description' => 'Pembelian ATK dan modul',
        ], $this->financeUser->id);

        $overview = $budgetService->getBudgetOverview($this->academicYear->id);

        // Harus tersinkronisasi dan tidak terpotong menjadi 0
        $this->assertEquals(10000000, $overview['stats']['total_allocated']);
        $this->assertEquals(2500000, $overview['stats']['total_spent']);
        $this->assertEquals(7500000, $overview['stats']['total_remaining']);
        $this->assertEquals(25.0, $overview['stats']['absorption_rate']);

        $item = collect($overview['budgets'])->firstWhere('expense_category_id', $this->category->id);
        $this->assertNotNull($item);
        $this->assertEquals(2500000, $item['spent_amount']);
        $this->assertEquals(7500000, $item['remaining_amount']);
    }

    public function test_can_perform_cash_reconciliation_closing_book_with_file_upload(): void
    {
        $file = UploadedFile::fake()->create('rekening_koran_nov_2026.pdf', 500, 'application/pdf');

        // Saldo sistem awal rekening ini adalah 10,000,000
        $response = $this->actingAs($this->financeUser)
            ->post(route('budget-reconciliation.reconciliations.store'), [
                'cash_account_id' => $this->bankAccount->id,
                'reconciliation_date' => '2026-11-10',
                'actual_balance' => 10000000, // Cocok dengan saldo sistem
                'proof_file' => $file,
                'notes' => 'Tutup buku mingguan rekening bank operasional',
                'is_locked' => true,
            ]);

        $response->assertRedirect();

        $this->assertDatabaseHas('cash_reconciliations', [
            'cash_account_id' => $this->bankAccount->id,
            'system_balance' => 10000000,
            'actual_balance' => 10000000,
            'difference' => 0,
            'status' => 'balanced',
            'is_locked' => true,
        ]);
    }

    public function test_reconciliation_detects_discrepancy_and_calculates_difference(): void
    {
        $response = $this->actingAs($this->financeUser)
            ->post(route('budget-reconciliation.reconciliations.store'), [
                'cash_account_id' => $this->bankAccount->id,
                'reconciliation_date' => '2026-11-10',
                'actual_balance' => 9850000, // Selisih -150.000 (biaya admin bank belum tercatat)
                'notes' => 'Ada selisih potongan admin bank belum dijurnal',
                'is_locked' => false,
            ]);

        $response->assertRedirect();

        $this->assertDatabaseHas('cash_reconciliations', [
            'cash_account_id' => $this->bankAccount->id,
            'system_balance' => 10000000,
            'actual_balance' => 9850000,
            'difference' => -150000,
            'status' => 'deficit',
        ]);
    }

    public function test_locked_reconciliation_period_prevents_backdated_cash_transactions(): void
    {
        $budgetService = app(BudgetReconciliationService::class);
        $cashService = app(CashTransactionService::class);

        // Kunci periode hingga 2026-11-10
        $budgetService->performReconciliation([
            'cash_account_id' => $this->bankAccount->id,
            'reconciliation_date' => '2026-11-10',
            'actual_balance' => 10000000,
            'is_locked' => true,
            'notes' => 'Periode dikunci per 10 Nov',
        ], null, $this->financeUser->id);

        // 1. Coba input transaksi dengan tanggal <= 2026-11-10 (misal: 2026-11-05) -> HARUS DITOLAK
        $this->expectException(ValidationException::class);

        $cashService->recordTransaction([
            'cash_account_id' => $this->bankAccount->id,
            'type' => 'masuk',
            'transaction_date' => '2026-11-05',
            'amount' => 500000,
            'description' => 'Transaksi terlambat disetor',
        ], $this->financeUser->id);
    }

    public function test_principal_can_approve_cash_reconciliation(): void
    {
        $budgetService = app(BudgetReconciliationService::class);

        $reconciliation = $budgetService->performReconciliation([
            'cash_account_id' => $this->bankAccount->id,
            'reconciliation_date' => '2026-11-10',
            'actual_balance' => 10000000,
            'is_locked' => true,
            'notes' => 'Mohon disahkan kepala sekolah',
        ], null, $this->financeUser->id);

        $response = $this->actingAs($this->principalUser)
            ->patch(route('budget-reconciliation.reconciliations.approve', $reconciliation->id));

        $response->assertRedirect();

        $this->assertDatabaseHas('cash_reconciliations', [
            'id' => $reconciliation->id,
            'approved_by' => $this->principalUser->id,
        ]);
        $this->assertNotNull($reconciliation->fresh()->approved_at);
    }

    public function test_can_fetch_category_expense_transactions_for_rapbs_modal(): void
    {
        // 1. Simpan pagu RAPBS
        $budgetService = app(BudgetReconciliationService::class);
        $budgetService->saveBudget([
            'academic_year_id' => $this->academicYear->id,
            'expense_category_id' => $this->category->id,
            'allocated_amount' => 15000000,
            'notes' => 'Pagu pos sarpras',
        ], $this->financeUser->id);

        // 2. Catat transaksi pengeluaran (BKK)
        $cashService = app(CashTransactionService::class);
        $tx = $cashService->recordTransaction([
            'cash_account_id' => $this->bankAccount->id,
            'type' => 'out',
            'transaction_date' => '2026-08-20',
            'amount' => 3500000,
            'payment_method' => 'transfer',
            'expense_category_id' => $this->category->id,
            'recipient_or_payer' => 'CV Sumber Makmur',
            'reference_number' => 'INV-2026-001',
            'description' => 'Pembelian suku cadang printer & proyektor',
        ], $this->financeUser->id);

        // 3. Panggil endpoint getCategoryExpenses
        $response = $this->actingAs($this->financeUser)
            ->get(route('budget-reconciliation.category-expenses', [
                'expense_category_id' => $this->category->id,
                'academic_year_id' => $this->academicYear->id,
            ]));

        $response->assertOk();
        $response->assertJson([
            'category' => [
                'id' => $this->category->id,
                'code' => $this->category->code,
                'name' => $this->category->name,
            ],
            'allocated_amount' => 15000000,
            'total_spent' => 3500000,
            'remaining_amount' => 11500000,
        ]);

        $transactions = $response->json('transactions');
        $this->assertCount(1, $transactions);
        $this->assertEquals($tx->transaction_number, $transactions[0]['transaction_number']);
        $this->assertEquals(3500000, $transactions[0]['amount']);
        $this->assertEquals('CV Sumber Makmur', $transactions[0]['recipient_or_payer']);
        $this->assertEquals('Pembelian suku cadang printer & proyektor', $transactions[0]['description']);
    }

    public function test_multiple_budget_items_with_different_titles_accumulate_under_same_category(): void
    {
        $budgetService = app(BudgetReconciliationService::class);

        // 1. Simpan item pagu 1 pada kategori yang sama
        $this->actingAs($this->financeUser)
            ->post(route('budget-reconciliation.budgets.store'), [
                'academic_year_id' => $this->academicYear->id,
                'expense_category_id' => $this->category->id,
                'title' => 'Perbaikan Atap Gedung Lab',
                'allocated_amount' => 10000000,
                'notes' => 'Atap bocor',
            ])
            ->assertRedirect();

        // 2. Simpan item pagu 2 pada kategori yang sama dengan judul berbeda
        $this->actingAs($this->financeUser)
            ->post(route('budget-reconciliation.budgets.store'), [
                'academic_year_id' => $this->academicYear->id,
                'expense_category_id' => $this->category->id,
                'title' => 'Pengadaan Meja Kursi Kelas',
                'allocated_amount' => 15000000,
                'notes' => 'Penambahan 30 pasang',
            ])
            ->assertRedirect();

        // Verifikasi ada 2 baris terpisah di database
        $this->assertDatabaseCount('school_budgets', 2);
        $this->assertDatabaseHas('school_budgets', [
            'academic_year_id' => $this->academicYear->id,
            'expense_category_id' => $this->category->id,
            'title' => 'Perbaikan Atap Gedung Lab',
            'allocated_amount' => 10000000,
        ]);
        $this->assertDatabaseHas('school_budgets', [
            'academic_year_id' => $this->academicYear->id,
            'expense_category_id' => $this->category->id,
            'title' => 'Pengadaan Meja Kursi Kelas',
            'allocated_amount' => 15000000,
        ]);

        // Verifikasi getBudgetOverview mengakumulasikan total alokasi pos
        $overview = $budgetService->getBudgetOverview($this->academicYear->id);
        $item = collect($overview['budgets'])->firstWhere('expense_category_id', $this->category->id);
        $this->assertNotNull($item);
        $this->assertEquals(25000000, $item['allocated_amount']);
        $this->assertEquals(2, $item['items_count']);
        $this->assertCount(2, $item['budget_items']);

        // 3. Edit salah satu item menggunakan id
        $item1 = \App\Models\SchoolBudget::where('title', 'Perbaikan Atap Gedung Lab')->first();
        $this->actingAs($this->financeUser)
            ->post(route('budget-reconciliation.budgets.store'), [
                'id' => $item1->id,
                'academic_year_id' => $this->academicYear->id,
                'expense_category_id' => $this->category->id,
                'title' => 'Perbaikan Atap & Talang Lab',
                'allocated_amount' => 12000000,
                'notes' => 'Revisi tambahan talang',
            ])
            ->assertRedirect();

        $overview2 = $budgetService->getBudgetOverview($this->academicYear->id);
        $itemUpdated = collect($overview2['budgets'])->firstWhere('expense_category_id', $this->category->id);
        $this->assertEquals(27000000, $itemUpdated['allocated_amount']);

        // 4. Hapus item 2
        $item2 = \App\Models\SchoolBudget::where('title', 'Pengadaan Meja Kursi Kelas')->first();
        $this->actingAs($this->financeUser)
            ->delete(route('budget-reconciliation.budgets.destroy', $item2->id))
            ->assertRedirect();

        $this->assertDatabaseCount('school_budgets', 1);
        $overview3 = $budgetService->getBudgetOverview($this->academicYear->id);
        $itemFinal = collect($overview3['budgets'])->firstWhere('expense_category_id', $this->category->id);
        $this->assertEquals(12000000, $itemFinal['allocated_amount']);
        $this->assertEquals(1, $itemFinal['items_count']);
    }

    public function test_budget_absorption_syncs_when_next_academic_year_exists_but_is_inactive(): void
    {
        // Setup tahun ajaran aktif dengan end_date sebelum tanggal pengeluaran riil
        $this->academicYear->update([
            'start_date' => '2025-07-14',
            'end_date' => '2026-06-25',
            'is_active' => true,
        ]);

        // Setup tahun ajaran berikutnya tetapi belum aktif (is_active = false)
        $nextYear = AcademicYear::create([
            'name' => '2027/2028',
            'start_date' => '2026-07-26',
            'end_date' => '2027-06-26',
            'is_active' => false,
        ]);

        $budgetService = app(BudgetReconciliationService::class);
        $budgetService->saveBudget([
            'academic_year_id' => $this->academicYear->id,
            'expense_category_id' => $this->category->id,
            'allocated_amount' => 15000000,
            'notes' => 'Pagu Berjalan',
        ], $this->financeUser->id);

        // Catat pengeluaran kas keluar di tanggal November 2026
        $cashService = app(CashTransactionService::class);
        $cashService->recordTransaction([
            'cash_account_id' => $this->bankAccount->id,
            'type' => 'out',
            'transaction_date' => '2026-11-06',
            'amount' => 3500000,
            'payment_method' => 'transfer',
            'expense_category_id' => $this->category->id,
            'description' => 'Beban pemeliharaan berjalan',
        ], $this->financeUser->id);

        $overview = $budgetService->getBudgetOverview($this->academicYear->id);

        // Harus tetap sinkron dan tidak terpotong menjadi 0 meskipun ada tahun ajaran berikutnya yang tidak aktif
        $this->assertEquals(15000000, $overview['stats']['total_allocated']);
        $this->assertEquals(3500000, $overview['stats']['total_spent']);
        $this->assertEquals(11500000, $overview['stats']['total_remaining']);
        $this->assertEquals(23.3, $overview['stats']['absorption_rate']);

        $item = collect($overview['budgets'])->firstWhere('expense_category_id', $this->category->id);
        $this->assertNotNull($item);
        $this->assertEquals(3500000, $item['spent_amount']);
    }

    public function test_can_copy_budgets_from_previous_academic_year(): void
    {
        $budgetService = app(BudgetReconciliationService::class);
        $budgetService->saveBudget([
            'academic_year_id' => $this->academicYear->id,
            'expense_category_id' => $this->category->id,
            'title' => 'Pagu Pemeliharaan Rutin',
            'allocated_amount' => 25000000,
            'notes' => 'Pagu acuan',
        ], $this->financeUser->id);

        $targetYear = AcademicYear::create([
            'name' => '2028/2029',
            'start_date' => '2028-07-01',
            'end_date' => '2029-06-30',
            'is_active' => false,
        ]);

        $response = $this->actingAs($this->financeUser)
            ->post(route('budget-reconciliation.budgets.copy'), [
                'source_academic_year_id' => $this->academicYear->id,
                'target_academic_year_id' => $targetYear->id,
            ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('school_budgets', [
            'academic_year_id' => $targetYear->id,
            'expense_category_id' => $this->category->id,
            'title' => 'Pagu Pemeliharaan Rutin',
            'allocated_amount' => 25000000,
        ]);
    }
}
