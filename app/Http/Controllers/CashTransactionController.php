<?php

namespace App\Http\Controllers;

use App\Http\Requests\SettleBulkInterAccountLoansRequest;
use App\Http\Requests\SettleInterAccountLoanRequest;
use App\Http\Requests\StoreCashAccountRequest;
use App\Http\Requests\StoreCashTransactionRequest;
use App\Http\Requests\TransferCashRequest;
use App\Http\Requests\StoreExpenseCategoryRequest;
use App\Http\Requests\StoreIncomeCategoryRequest;
use App\Http\Requests\UpdateCashAccountRequest;
use App\Http\Requests\UpdateExpenseCategoryRequest;
use App\Http\Requests\UpdateIncomeCategoryRequest;
use App\Models\CashAccount;
use App\Models\CashTransaction;
use App\Models\ExpenseCategory;
use App\Models\IncomeCategory;
use App\Models\InterAccountLoan;
use App\Services\CashTransactionService;
use App\Services\FinanceExportService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class CashTransactionController extends Controller
{
    public function __construct(
        protected CashTransactionService $cashService
    ) {}

    /**
     * Menampilkan Buku Kas Umum (General Cash Ledger), rekap kas, dan riwayat transaksi.
     */
    public function index(Request $request): Response
    {
        $filters = $request->only([
            'search',
            'type',
            'cash_account_id',
            'expense_category_id',
            'income_category_id',
            'source_type',
            'start_date',
            'end_date',
        ]);

        return Inertia::render('Finance/CashBook/Index', [
            'transactions' => $this->cashService->getTransactions($filters),
            'stats' => $this->cashService->getStats(),
            'filters' => $filters,
            'formData' => $this->cashService->getFormData(),
            'interAccountLoanData' => $this->cashService->getInterAccountLoanData(),
        ]);
    }

    /**
     * Ekspor mutasi buku kas umum ke file CSV.
     */
    public function export(Request $request, FinanceExportService $exportService): StreamedResponse
    {
        $filters = $request->only([
            'search',
            'type',
            'cash_account_id',
            'expense_category_id',
            'income_category_id',
            'source_type',
            'start_date',
            'end_date',
        ]);

        return $exportService->exportCashBook($filters);
    }

    /**
     * Menyimpan transaksi kas masuk atau kas keluar baru.
     */
    public function store(StoreCashTransactionRequest $request): RedirectResponse
    {
        $this->authorize('create', CashTransaction::class);

        $this->cashService->recordTransaction(
            $request->validated(),
            $request->user()?->id,
            $request->file('receipt_file')
        );

        return back()->with('success', 'Transaksi kas berhasil dicatat dan saldo telah diperbarui.');
    }

    /**
     * Memindahkan dana antar rekening kas/bank sekolah.
     */
    public function transfer(TransferCashRequest $request): RedirectResponse
    {
        $this->authorize('create', CashTransaction::class);

        $result = $this->cashService->transferBetweenAccounts(
            $request->validated(),
            $request->user()?->id,
            $request->file('receipt_file')
        );

        return back()->with('success', "Transfer antar akun ({$result['reference_number']}) berhasil dicatat dan saldo kedua akun telah diperbarui.");
    }

    /**
     * Melunasi catatan hutang-piutang antar akun (dana talangan).
     */
    public function settleLoan(SettleInterAccountLoanRequest $request, InterAccountLoan $interAccountLoan): RedirectResponse
    {
        $this->authorize('create', CashTransaction::class);

        $loan = $this->cashService->settleInterAccountLoan(
            $interAccountLoan->id,
            $request->validated(),
            $request->user()?->id,
            $request->file('receipt_file')
        );

        return back()->with('success', "Pelunasan talangan {$loan->loan_number} berhasil dicatat melalui Transfer Antar Akun.");
    }

    /**
     * Melunasi beberapa catatan hutang-piutang antar akun sekaligus (pasangan akun yang sama).
     */
    public function settleBulkLoans(SettleBulkInterAccountLoansRequest $request): RedirectResponse
    {
        $this->authorize('create', CashTransaction::class);

        $validated = $request->validated();

        $count = $this->cashService->settleBulkInterAccountLoans(
            $validated['loan_ids'],
            $validated,
            $request->user()?->id,
            $request->file('receipt_file')
        );

        return back()->with('success', "Pelunasan gabungan {$count} transaksi talangan berhasil dicatat melalui Transfer Antar Akun.");
    }

    /**
     * Menghapus transaksi kas dan memulihkan saldo akun kas.
     */
    public function destroy(CashTransaction $cashTransaction): RedirectResponse
    {
        $this->authorize('delete', $cashTransaction);

        try {
            $this->cashService->deleteTransaction($cashTransaction);
            return back()->with('success', 'Transaksi berhasil dibatalkan dan saldo kas telah dipulihkan.');
        } catch (\Exception $e) {
            return back()->with('error', $e->getMessage());
        }
    }

    /**
     * Menambahkan pos kategori pengeluaran baru.
     */
    public function storeCategory(StoreExpenseCategoryRequest $request): RedirectResponse
    {
        ExpenseCategory::create($request->validated());

        return back()->with('success', 'Pos kategori pengeluaran berhasil ditambahkan.');
    }

    /**
     * Memperbarui pos kategori pengeluaran (termasuk rekening kas sumber default).
     */
    public function updateCategory(UpdateExpenseCategoryRequest $request, ExpenseCategory $expenseCategory): RedirectResponse
    {
        $expenseCategory->update($request->validated());

        return back()->with('success', 'Pos kategori pengeluaran berhasil diperbarui.');
    }

    /**
     * Menambahkan rekening kas tunai / bank baru.
     */
    public function storeAccount(StoreCashAccountRequest $request): RedirectResponse
    {
        $data = $request->validated();
        $data['current_balance'] = $data['initial_balance'];
        $data['fund_pocket'] = $data['fund_pocket'] ?? 'operasional_umum';
        $data['entity_scope'] = $data['entity_scope'] ?? 'yayasan';

        CashAccount::create($data);

        return back()->with('success', 'Akun kas/bank baru berhasil didaftarkan.');
    }

    /**
     * Memperbarui informasi akun kas / bank.
     */
    public function updateAccount(UpdateCashAccountRequest $request, CashAccount $cashAccount): RedirectResponse
    {
        $cashAccount->update($request->validated());

        return back()->with('success', 'Data akun kas/bank berhasil diperbarui.');
    }

    /**
     * Menghapus atau menonaktifkan akun kas/bank.
     */
    public function destroyAccount(CashAccount $cashAccount): RedirectResponse
    {
        if ($cashAccount->transactions()->exists()) {
            $cashAccount->update(['is_active' => !$cashAccount->is_active]);
            $status = $cashAccount->is_active ? 'diaktifkan kembali' : 'dinonaktifkan';
            return back()->with('success', "Akun kas memiliki riwayat transaksi, status berhasil {$status}.");
        }

        $cashAccount->delete();
        return back()->with('success', 'Akun kas/bank berhasil dihapus.');
    }

    /**
     * Menghapus atau menonaktifkan pos kategori pengeluaran.
     */
    public function destroyCategory(ExpenseCategory $expenseCategory): RedirectResponse
    {
        if ($expenseCategory->transactions()->exists() || $expenseCategory->budgetPlans()->exists()) {
            $expenseCategory->update(['is_active' => !$expenseCategory->is_active]);
            $status = $expenseCategory->is_active ? 'diaktifkan kembali' : 'dinonaktifkan';
            return back()->with('success', "Pos beban memiliki riwayat transaksi/anggaran, status berhasil {$status}.");
        }

        $expenseCategory->delete();
        return back()->with('success', 'Pos kategori pengeluaran berhasil dihapus.');
    }

    /**
     * Menambahkan pos kategori pemasukan baru beserta rekening penampung default.
     */
    public function storeIncomeCategory(StoreIncomeCategoryRequest $request): RedirectResponse
    {
        IncomeCategory::create($request->validated());

        return back()->with('success', 'Pos kategori pemasukan berhasil ditambahkan.');
    }

    /**
     * Memperbarui pos kategori pemasukan beserta rekening penampung default.
     */
    public function updateIncomeCategory(UpdateIncomeCategoryRequest $request, IncomeCategory $incomeCategory): RedirectResponse
    {
        $incomeCategory->update($request->validated());

        return back()->with('success', 'Pos kategori pemasukan berhasil diperbarui.');
    }

    /**
     * Menghapus atau menonaktifkan pos kategori pemasukan.
     */
    public function destroyIncomeCategory(IncomeCategory $incomeCategory): RedirectResponse
    {
        if ($incomeCategory->transactions()->exists()) {
            $incomeCategory->update(['is_active' => !$incomeCategory->is_active]);
            $status = $incomeCategory->is_active ? 'diaktifkan kembali' : 'dinonaktifkan';
            return back()->with('success', "Pos pemasukan memiliki riwayat transaksi, status berhasil {$status}.");
        }

        $incomeCategory->delete();
        return back()->with('success', 'Pos kategori pemasukan berhasil dihapus.');
    }
}
