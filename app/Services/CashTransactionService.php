<?php

namespace App\Services;

use App\Models\CashAccount;
use App\Models\CashTransaction;
use App\Models\ExpenseCategory;
use App\Models\IncomeCategory;
use App\Models\InterAccountLoan;
use Carbon\Carbon;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;

class CashTransactionService
{
    /**
     * Mengambil daftar transaksi buku kas umum dengan filter dan paginasi.
     */
    public function getTransactions(array $filters = [], int $perPage = 15): LengthAwarePaginator
    {
        $query = CashTransaction::with([
            'cashAccount',
            'expenseCategory',
            'incomeCategory',
            'recordedBy',
            'interAccountLoan.creditorAccount:id,name',
            'interAccountLoan.debtorAccount:id,name',
        ])
            ->latest('transaction_date')
            ->latest('id');

        if (!empty($filters['search'])) {
            $search = $filters['search'];
            $query->where(function ($q) use ($search) {
                $q->where('transaction_number', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%")
                    ->orWhere('recipient_or_payer', 'like', "%{$search}%")
                    ->orWhere('reference_number', 'like', "%{$search}%");
            });
        }

        if (!empty($filters['type'])) {
            if ($filters['type'] === 'account_transfer') {
                $query->where('source_type', 'account_transfer');
            } else {
                $query->where('type', $filters['type']);
            }
        }

        if (!empty($filters['cash_account_id'])) {
            $query->where('cash_account_id', $filters['cash_account_id']);
        }

        if (!empty($filters['expense_category_id'])) {
            $query->where('expense_category_id', $filters['expense_category_id']);
        }

        if (!empty($filters['income_category_id'])) {
            $query->where('income_category_id', $filters['income_category_id']);
        }

        if (!empty($filters['source_type'])) {
            $query->where('source_type', $filters['source_type']);
        }

        if (!empty($filters['start_date'])) {
            $query->whereDate('transaction_date', '>=', $filters['start_date']);
        }

        if (!empty($filters['end_date'])) {
            $query->whereDate('transaction_date', '<=', $filters['end_date']);
        }

        return $query->paginate($perPage)->withQueryString();
    }

    /**
     * Mengambil ringkasan statistik kas & likuiditas keuangan.
     */
    public function getStats(): array
    {
        $startOfMonth = Carbon::today()->startOfMonth()->toDateString();
        $endOfMonth = Carbon::today()->endOfMonth()->toDateString();

        $accounts = CashAccount::where('is_active', true)->get();
        $totalBalance = (float) $accounts->sum('current_balance');

        $monthlyFlow = CashTransaction::toBase()
            ->whereBetween('transaction_date', [$startOfMonth, $endOfMonth])
            ->selectRaw("
                COALESCE(SUM(CASE WHEN type = 'in' THEN amount ELSE 0 END), 0) as income,
                COALESCE(SUM(CASE WHEN type = 'out' THEN amount ELSE 0 END), 0) as expense
            ")
            ->first();

        $incomeThisMonth = (float) ($monthlyFlow->income ?? 0);
        $expenseThisMonth = (float) ($monthlyFlow->expense ?? 0);
        $netCashFlowThisMonth = $incomeThisMonth - $expenseThisMonth;

        return [
            'total_balance' => $totalBalance,
            'income_this_month' => $incomeThisMonth,
            'expense_this_month' => $expenseThisMonth,
            'net_cash_flow_this_month' => $netCashFlowThisMonth,
            'accounts' => $accounts,
        ];
    }

    /**
     * Mencatat transaksi kas masuk atau kas keluar dengan perbaruan saldo akun otomatis.
     */
    public function recordTransaction(array $data, ?int $userId, ?UploadedFile $receiptFile = null): CashTransaction
    {
        return DB::transaction(function () use ($data, $userId, $receiptFile) {
            $account = CashAccount::lockForUpdate()->findOrFail($data['cash_account_id']);

            // Proteksi Tutup Buku: Cek apakah tanggal transaksi berada dalam periode yang telah dikunci
            $budgetReconService = app(BudgetReconciliationService::class);
            if ($budgetReconService->isDateLocked((int) $data['cash_account_id'], $data['transaction_date'])) {
                throw ValidationException::withMessages([
                    'transaction_date' => 'Transaksi tidak dapat dicatat karena tanggal ' . $data['transaction_date'] . ' telah ditutup buku dan terkunci.',
                ]);
            }

            $type = $data['type'];
            $amount = (float) $data['amount'];

            // Generator nomor transaksi unik
            $prefix = $type === 'in' ? 'BKM' : 'BKK';
            $datePart = Carbon::parse($data['transaction_date'])->format('Ym');
            $latestNumber = CashTransaction::where('transaction_number', 'like', "{$prefix}-{$datePart}-%")
                ->orderByDesc('transaction_number')
                ->lockForUpdate()
                ->value('transaction_number');
            $nextSeq = $latestNumber ? ((int) substr($latestNumber, -4)) + 1 : 1;
            $transactionNumber = sprintf('%s-%s-%04d', $prefix, $datePart, $nextSeq);

            // Simpan lampiran berkas struk/nota jika ada
            $receiptPath = $data['receipt_file_path'] ?? null;
            if ($receiptFile && $receiptFile->isValid()) {
                $receiptPath = $receiptFile->store('receipts', 'public');
            }

            $transaction = CashTransaction::create([
                'transaction_number' => $transactionNumber,
                'cash_account_id' => $account->id,
                'type' => $type,
                'expense_category_id' => $type === 'out' ? ($data['expense_category_id'] ?? null) : null,
                'income_category_id' => $type === 'in' ? ($data['income_category_id'] ?? null) : null,
                'source_type' => $data['source_type'] ?? 'operational',
                'student_payment_id' => $data['student_payment_id'] ?? null,
                'transaction_date' => $data['transaction_date'],
                'amount' => $amount,
                'payment_method' => $data['payment_method'],
                'recipient_or_payer' => $data['recipient_or_payer'] ?? null,
                'reference_number' => $data['reference_number'] ?? null,
                'description' => $data['description'],
                'receipt_file' => $receiptPath,
                'recorded_by' => $userId,
                'fund_pocket' => $data['fund_pocket'] ?? ($account->fund_pocket ?? 'operasional_umum'),
                'entity_scope' => $data['entity_scope'] ?? ($account->entity_scope ?? 'yayasan'),
            ]);

            // Pembaruan saldo berjalan pada akun kas
            if ($type === 'in') {
                $account->increment('current_balance', $amount);
            } else {
                $account->decrement('current_balance', $amount);
            }

            // Catat Hutang-Piutang Antar Akun (Dana Talangan) jika sumber kas berbeda dari akun default pos
            if ($type === 'out' && !empty($data['record_inter_account_loan'])) {
                $debtorId = !empty($data['debtor_cash_account_id'])
                    ? (int) $data['debtor_cash_account_id']
                    : (int) ($transaction->expenseCategory?->default_cash_account_id ?? 0);

                if ($debtorId > 0 && $debtorId !== (int) $account->id) {
                    $loanPrefix = 'HTG-' . Carbon::parse($data['transaction_date'])->format('Ym') . '-';
                    $lastLoan = InterAccountLoan::where('loan_number', 'like', $loanPrefix . '%')
                        ->orderByDesc('id')
                        ->first();
                    $loanSeq = $lastLoan ? ((int) substr($lastLoan->loan_number, -4)) + 1 : 1;
                    $loanNumber = $loanPrefix . str_pad((string) $loanSeq, 4, '0', STR_PAD_LEFT);

                    InterAccountLoan::create([
                        'loan_number' => $loanNumber,
                        'creditor_cash_account_id' => $account->id,
                        'debtor_cash_account_id' => $debtorId,
                        'expense_category_id' => $transaction->expense_category_id,
                        'expense_transaction_id' => $transaction->id,
                        'amount' => $amount,
                        'paid_amount' => 0,
                        'loan_date' => $data['transaction_date'],
                        'status' => 'unpaid',
                        'description' => $data['description'],
                        'created_by' => $userId,
                    ]);
                }
            }

            return $transaction;
        });
    }

    /**
     * Memindahkan saldo antar rekening kas/bank sekolah (mencatat sepasang mutasi keluar & masuk secara atomik).
     *
     * @return array{out: CashTransaction, in: CashTransaction, reference_number: string}
     */
    public function transferBetweenAccounts(array $data, ?int $userId, ?UploadedFile $receiptFile = null): array
    {
        return DB::transaction(function () use ($data, $userId, $receiptFile) {
            $fromId = (int) $data['from_cash_account_id'];
            $toId = (int) $data['to_cash_account_id'];

            if ($fromId === $toId) {
                throw ValidationException::withMessages([
                    'to_cash_account_id' => 'Akun tujuan tidak boleh sama dengan akun asal.',
                ]);
            }

            $fromAccount = CashAccount::lockForUpdate()->findOrFail($fromId);
            $toAccount = CashAccount::lockForUpdate()->findOrFail($toId);

            $txDate = $data['transaction_date'];
            $budgetReconService = app(BudgetReconciliationService::class);
            if ($budgetReconService->isDateLocked($fromId, $txDate) || $budgetReconService->isDateLocked($toId, $txDate)) {
                throw ValidationException::withMessages([
                    'transaction_date' => 'Transfer tidak dapat dicatat karena tanggal ' . $txDate . ' pada salah satu akun telah ditutup buku dan terkunci.',
                ]);
            }

            $amount = (float) $data['amount'];
            if ($amount <= 0) {
                throw ValidationException::withMessages([
                    'amount' => 'Nominal transfer harus lebih dari 0.',
                ]);
            }

            if ((float) $fromAccount->current_balance < $amount) {
                throw ValidationException::withMessages([
                    'amount' => "Saldo akun asal ({$fromAccount->name}) tidak mencukupi untuk transfer ini.",
                ]);
            }

            $datePart = Carbon::parse($txDate)->format('Ym');
            $latestRef = CashTransaction::where('reference_number', 'like', "TRF-{$datePart}-%")
                ->orderByDesc('reference_number')
                ->lockForUpdate()
                ->value('reference_number');
            $nextRefSeq = $latestRef ? ((int) substr($latestRef, -4)) + 1 : 1;
            $transferRef = sprintf('TRF-%s-%04d', $datePart, $nextRefSeq);

            $receiptPath = null;
            if ($receiptFile && $receiptFile->isValid()) {
                $receiptPath = $receiptFile->store('receipts', 'public');
            }

            $desc = trim((string) ($data['description'] ?? ''));
            $outDesc = $desc !== ''
                ? "Transfer ke {$toAccount->name} — {$desc}"
                : "Transfer dana ke {$toAccount->name}";
            $inDesc = $desc !== ''
                ? "Transfer dari {$fromAccount->name} — {$desc}"
                : "Penerimaan transfer dari {$fromAccount->name}";

            $outTx = $this->recordTransaction([
                'cash_account_id' => $fromId,
                'type' => 'out',
                'source_type' => 'account_transfer',
                'transaction_date' => $txDate,
                'amount' => $amount,
                'payment_method' => $data['payment_method'] ?? 'transfer_bank',
                'recipient_or_payer' => $toAccount->name,
                'reference_number' => $transferRef,
                'description' => $outDesc,
                'receipt_file_path' => $receiptPath,
            ], $userId);

            $inTx = $this->recordTransaction([
                'cash_account_id' => $toId,
                'type' => 'in',
                'source_type' => 'account_transfer',
                'transaction_date' => $txDate,
                'amount' => $amount,
                'payment_method' => $data['payment_method'] ?? 'transfer_bank',
                'recipient_or_payer' => $fromAccount->name,
                'reference_number' => $transferRef,
                'description' => $inDesc,
                'receipt_file_path' => $receiptPath,
            ], $userId);

            return [
                'out' => $outTx,
                'in' => $inTx,
                'reference_number' => $transferRef,
            ];
        });
    }

    /**
     * Melunasi hutang-piutang antar akun (dana talangan) melalui transfer antar akun otomatis.
     */
    public function settleInterAccountLoan(int $loanId, array $data, ?int $userId, ?UploadedFile $receiptFile = null): InterAccountLoan
    {
        return DB::transaction(function () use ($loanId, $data, $userId, $receiptFile) {
            $loan = InterAccountLoan::with(['creditorAccount', 'debtorAccount', 'expenseCategory', 'expenseTransaction'])
                ->lockForUpdate()
                ->findOrFail($loanId);

            $remaining = (float) $loan->amount - (float) $loan->paid_amount;
            if ($remaining <= 0 || $loan->status === 'paid') {
                throw ValidationException::withMessages([
                    'amount' => 'Catatan hutang-piutang ini sudah lunas.',
                ]);
            }

            $payAmount = isset($data['amount']) && (float) $data['amount'] > 0
                ? (float) $data['amount']
                : $remaining;

            if ($payAmount > $remaining) {
                throw ValidationException::withMessages([
                    'amount' => 'Nominal pelunasan melebihi sisa hutang (' . number_format($remaining, 0, ',', '.') . ').',
                ]);
            }

            $payDate = $data['transaction_date'] ?? now()->toDateString();
            $catLabel = $loan->expenseCategory?->name ?? 'Dana Talangan';
            $refBkk = $loan->expenseTransaction?->transaction_number ? " [Ref: {$loan->expenseTransaction->transaction_number}]" : '';
            $origDesc = $loan->description ? " — {$loan->description}" : '';
            $desc = !empty($data['description'])
                ? $data['description']
                : "Pelunasan {$loan->loan_number} ({$catLabel}){$refBkk}{$origDesc}";

            $transfer = $this->transferBetweenAccounts([
                'from_cash_account_id' => $loan->debtor_cash_account_id,
                'to_cash_account_id' => $loan->creditor_cash_account_id,
                'amount' => $payAmount,
                'transaction_date' => $payDate,
                'payment_method' => $data['payment_method'] ?? 'transfer_bank',
                'description' => $desc,
            ], $userId, $receiptFile);

            $newPaid = (float) $loan->paid_amount + $payAmount;
            $isPaid = ($loan->amount - $newPaid) <= 0.01;

            $loan->update([
                'paid_amount' => $isPaid ? $loan->amount : $newPaid,
                'status' => $isPaid ? 'paid' : 'partial',
                'settled_at' => $isPaid ? $payDate : null,
                'settlement_out_transaction_id' => $transfer['out']->id,
                'settlement_in_transaction_id' => $transfer['in']->id,
            ]);

            return $loan->fresh(['creditorAccount', 'debtorAccount', 'expenseCategory']);
        });
    }

    /**
     * Melunasi beberapa catatan hutang-piutang antar akun sekaligus (pasangan akun yang sama) melalui satu transfer.
     *
     * @param array<int> $loanIds
     */
    public function settleBulkInterAccountLoans(array $loanIds, array $data, ?int $userId, ?UploadedFile $receiptFile = null): int
    {
        return DB::transaction(function () use ($loanIds, $data, $userId, $receiptFile) {
            $cleanIds = array_values(array_unique(array_map('intval', $loanIds)));
            if (empty($cleanIds)) {
                throw ValidationException::withMessages([
                    'loan_ids' => 'Pilih minimal satu transaksi hutang-piutang yang akan dilunasi.',
                ]);
            }

            $loans = InterAccountLoan::with(['creditorAccount', 'debtorAccount', 'expenseCategory', 'expenseTransaction'])
                ->whereIn('id', $cleanIds)
                ->lockForUpdate()
                ->get();

            if ($loans->count() !== count($cleanIds)) {
                throw ValidationException::withMessages([
                    'loan_ids' => 'Sebagian data hutang-piutang tidak ditemukan.',
                ]);
            }

            $first = $loans->first();
            $debtorId = (int) $first->debtor_cash_account_id;
            $creditorId = (int) $first->creditor_cash_account_id;

            $totalRemaining = 0.0;
            $descParts = [];

            foreach ($loans as $loan) {
                if ((int) $loan->debtor_cash_account_id !== $debtorId || (int) $loan->creditor_cash_account_id !== $creditorId) {
                    throw ValidationException::withMessages([
                        'loan_ids' => 'Pelunasan gabungan hanya dapat dilakukan untuk transaksi dengan pasangan akun kas yang sama.',
                    ]);
                }

                $rem = (float) $loan->amount - (float) $loan->paid_amount;
                if ($rem <= 0 || $loan->status === 'paid') {
                    throw ValidationException::withMessages([
                        'loan_ids' => "Catatan {$loan->loan_number} sudah lunas.",
                    ]);
                }

                $totalRemaining += $rem;
                $cat = $loan->expenseCategory?->name ?? 'Talangan';
                $uraian = $loan->description ? ": {$loan->description}" : '';
                $descParts[] = "{$loan->loan_number} ({$cat}{$uraian})";
            }

            $payDate = $data['transaction_date'] ?? now()->toDateString();
            $desc = !empty($data['description'])
                ? $data['description']
                : 'Pelunasan gabungan ' . implode('; ', $descParts);

            $transfer = $this->transferBetweenAccounts([
                'from_cash_account_id' => $debtorId,
                'to_cash_account_id' => $creditorId,
                'amount' => $totalRemaining,
                'transaction_date' => $payDate,
                'payment_method' => $data['payment_method'] ?? 'transfer_bank',
                'description' => mb_substr($desc, 0, 500),
            ], $userId, $receiptFile);

            foreach ($loans as $loan) {
                $loan->update([
                    'paid_amount' => $loan->amount,
                    'status' => 'paid',
                    'settled_at' => $payDate,
                    'settlement_out_transaction_id' => $transfer['out']->id,
                    'settlement_in_transaction_id' => $transfer['in']->id,
                ]);
            }

            return $loans->count();
        });
    }

    /**
     * Mengambil daftar hutang-piutang antar akun beserta ringkasan saldo hutang & piutang per akun.
     */
    public function getInterAccountLoanData(): array
    {
        $loans = InterAccountLoan::with([
            'creditorAccount:id,name',
            'debtorAccount:id,name',
            'expenseCategory:id,code,name',
            'expenseTransaction:id,transaction_number,transaction_date',
        ])
            ->latest('loan_date')
            ->latest('id')
            ->limit(100)
            ->get();

        $unpaidLoans = InterAccountLoan::whereIn('status', ['unpaid', 'partial'])->get();
        $receivablesByAccount = [];
        $payablesByAccount = [];

        foreach ($unpaidLoans as $loan) {
            $rem = max(0, (float) $loan->amount - (float) $loan->paid_amount);
            $credId = (int) $loan->creditor_cash_account_id;
            $debtId = (int) $loan->debtor_cash_account_id;
            $receivablesByAccount[$credId] = ($receivablesByAccount[$credId] ?? 0) + $rem;
            $payablesByAccount[$debtId] = ($payablesByAccount[$debtId] ?? 0) + $rem;
        }

        return [
            'loans' => $loans,
            'receivables_by_account' => $receivablesByAccount,
            'payables_by_account' => $payablesByAccount,
        ];
    }

    /**
     * Membatalkan / menghapus transaksi kas dan mengembalikan saldo akun kas.
     */
    public function deleteTransaction(CashTransaction $transaction): void
    {
        DB::transaction(function () use ($transaction) {
            if ($transaction->source_type === 'student_billing' || $transaction->student_payment_id) {
                throw ValidationException::withMessages([
                    'transaction' => 'Transaksi kas dari pembayaran tagihan siswa tidak dapat dihapus langsung dari Buku Kas agar status invoice tetap sinkron.',
                ]);
            }

            $targets = collect([$transaction]);
            if ($transaction->source_type === 'account_transfer' && $transaction->reference_number) {
                $targets = CashTransaction::where('source_type', 'account_transfer')
                    ->where('reference_number', $transaction->reference_number)
                    ->get();
            }

            $budgetReconService = app(BudgetReconciliationService::class);
            $deletedReceiptPaths = [];

            foreach ($targets as $item) {
                $txDate = $item->transaction_date ? Carbon::parse($item->transaction_date)->toDateString() : '';
                if ($txDate && $budgetReconService->isDateLocked((int) $item->cash_account_id, $txDate)) {
                    throw ValidationException::withMessages([
                        'transaction' => 'Transaksi tidak dapat dihapus karena periode tanggal ' . $txDate . ' telah ditutup buku dan terkunci.',
                    ]);
                }

                $account = CashAccount::lockForUpdate()->find($item->cash_account_id);
                $amount = (float) $item->amount;

                if ($account) {
                    if ($item->type === 'in') {
                        $account->decrement('current_balance', $amount);
                    } else {
                        $account->increment('current_balance', $amount);
                    }
                }

                if ($item->receipt_file) {
                    $deletedReceiptPaths[] = $item->receipt_file;
                }

                $linkedLoan = InterAccountLoan::where('expense_transaction_id', $item->id)->first();
                if ($linkedLoan) {
                    if ($linkedLoan->status !== 'unpaid') {
                        throw ValidationException::withMessages([
                            'transaction' => "Transaksi tidak dapat dihapus karena catatan talangan {$linkedLoan->loan_number} sudah memiliki pelunasan.",
                        ]);
                    }
                    $linkedLoan->delete();
                }

                $item->delete();
            }

            foreach (array_unique($deletedReceiptPaths) as $path) {
                if (Storage::disk('public')->exists($path)) {
                    Storage::disk('public')->delete($path);
                }
            }
        });
    }

    /**
     * Mengambil data pendukung untuk dropdown formulir.
     */
    public function getFormData(): array
    {
        $budgetReconService = app(BudgetReconciliationService::class);
        $budgetOverview = $budgetReconService->getBudgetOverview();
        $budgetsByCategory = collect($budgetOverview['budgets'])->keyBy('expense_category_id');

        $categories = ExpenseCategory::with('defaultCashAccount')
            ->where('is_active', true)
            ->orderBy('code')
            ->get()
            ->map(function ($cat) use ($budgetsByCategory) {
                $b = $budgetsByCategory->get($cat->id);
                $cat->budget = $b ? [
                    'allocated_amount' => (float) $b['allocated_amount'],
                    'spent_amount' => (float) $b['spent_amount'],
                    'remaining_amount' => (float) $b['remaining_amount'],
                    'absorption_rate' => (float) $b['absorption_rate'],
                    'status' => $b['status'],
                ] : [
                    'allocated_amount' => 0.0,
                    'spent_amount' => 0.0,
                    'remaining_amount' => 0.0,
                    'absorption_rate' => 0.0,
                    'status' => 'no_budget',
                ];
                return $cat;
            });

        return [
            'accounts' => CashAccount::where('is_active', true)->orderBy('name')->get(),
            'categories' => $categories,
            'income_categories' => IncomeCategory::with('defaultCashAccount')->where('is_active', true)->orderBy('code')->get(),
            'active_academic_year' => $budgetOverview['selectedYear'] ? [
                'id' => $budgetOverview['selectedYear']->id,
                'name' => $budgetOverview['selectedYear']->name,
            ] : null,
        ];
    }
}
