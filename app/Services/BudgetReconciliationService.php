<?php

namespace App\Services;

use App\Models\AcademicYear;
use App\Models\CashAccount;
use App\Models\CashReconciliation;
use App\Models\CashTransaction;
use App\Models\ExpenseCategory;
use App\Models\SchoolBudget;
use Carbon\Carbon;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;

class BudgetReconciliationService
{
    /**
     * Mengambil matriks RAPBS (Pagu Anggaran vs Realisasi Pengeluaran) untuk Tahun Ajaran tertentu.
     */
    public function getBudgetOverview(?int $academicYearId = null): array
    {
        $academicYears = AcademicYear::orderByDesc('start_date')->get();
        $selectedYear = $academicYearId
            ? $academicYears->firstWhere('id', $academicYearId)
            : ($academicYears->firstWhere('is_active', true) ?? $academicYears->first());

        if (!$selectedYear) {
            return [
                'academicYears' => [],
                'selectedYear' => null,
                'budgets' => [],
                'categories' => [],
                'stats' => [
                    'total_allocated' => 0,
                    'total_spent' => 0,
                    'total_remaining' => 0,
                    'absorption_rate' => 0,
                    'over_budget_count' => 0,
                ],
            ];
        }

        [$startDate, $endDate] = $this->getDateRangeForAcademicYear($selectedYear);

        // Ambil semua kategori pengeluaran aktif
        $categories = ExpenseCategory::with('defaultCashAccount')
            ->where('is_active', true)
            ->orderBy('code')
            ->get();

        // Ambil data anggaran yang sudah ditetapkan
        $allBudgets = SchoolBudget::with(['expenseCategory', 'creator:id,name', 'updater:id,name'])
            ->where('academic_year_id', $selectedYear->id)
            ->get();

        $budgetsByCategory = $allBudgets->groupBy('expense_category_id');

        // Agregasi realisasi belanja riil dari Buku Kas Keluar (BKK) dalam rentang tahun ajaran
        $spendingPerCategory = CashTransaction::where('type', 'out')
            ->whereBetween('transaction_date', [$startDate, $endDate])
            ->whereNotNull('expense_category_id')
            ->selectRaw('expense_category_id, COALESCE(SUM(amount), 0) as total_spent')
            ->groupBy('expense_category_id')
            ->pluck('total_spent', 'expense_category_id');

        // Deteksi pengeluaran kas keluar yang belum dialokasikan ke pos kategori belanja tertentu
        $uncategorizedSpent = (float) CashTransaction::where('type', 'out')
            ->whereBetween('transaction_date', [$startDate, $endDate])
            ->whereNull('expense_category_id')
            ->sum('amount');

        $items = [];
        $totalAllocated = 0.0;
        $totalSpent = 0.0;
        $overBudgetCount = 0;

        foreach ($categories as $cat) {
            $catBudgets = $budgetsByCategory->get($cat->id, collect());
            $allocated = (float) $catBudgets->sum('allocated_amount');
            $spent = (float) ($spendingPerCategory->get($cat->id) ?? 0.0);
            $remaining = $allocated - $spent;

            $absorptionRate = $allocated > 0 ? round(($spent / $allocated) * 100, 1) : 0.0;

            $status = 'safe'; // < 75%
            if ($allocated > 0 && $spent > $allocated) {
                $status = 'over_budget';
                $overBudgetCount++;
            } elseif ($allocated == 0.0 && $spent > 0) {
                $status = 'over_budget';
                $overBudgetCount++;
            } elseif ($allocated > 0 && $absorptionRate >= 90) {
                $status = 'critical';
            } elseif ($allocated > 0 && $absorptionRate >= 75) {
                $status = 'warning';
            }

            $totalAllocated += $allocated;
            $totalSpent += $spent;

            $budgetItems = $catBudgets->map(function ($b) {
                return [
                    'id' => $b->id,
                    'title' => $b->title ?: 'Item Pagu Belanja',
                    'allocated_amount' => (float) $b->allocated_amount,
                    'notes' => $b->notes,
                    'created_by' => $b->creator?->name,
                    'updated_by' => $b->updater?->name,
                    'created_at' => $b->created_at?->format('Y-m-d H:i'),
                    'updated_at' => $b->updated_at?->format('Y-m-d H:i'),
                ];
            })->values()->all();

            $items[] = [
                'id' => $catBudgets->first()?->id,
                'expense_category_id' => $cat->id,
                'category_code' => $cat->code,
                'category_name' => $cat->name,
                'default_cash_account' => $cat->defaultCashAccount?->name,
                'allocated_amount' => $allocated,
                'spent_amount' => $spent,
                'remaining_amount' => $remaining,
                'absorption_rate' => $absorptionRate,
                'status' => $status,
                'notes' => $catBudgets->pluck('notes')->filter()->implode('; ') ?: null,
                'items_count' => count($budgetItems),
                'budget_items' => $budgetItems,
                'updated_at' => $catBudgets->max('updated_at')?->format('Y-m-d H:i'),
                'updated_by' => $catBudgets->sortByDesc('updated_at')->first()?->updater?->name,
            ];
        }

        $overallSpent = $totalSpent + $uncategorizedSpent;
        $overallAbsorption = $totalAllocated > 0 ? round(($overallSpent / $totalAllocated) * 100, 1) : 0.0;

        return [
            'academicYears' => $academicYears,
            'selectedYear' => $selectedYear,
            'budgets' => $items,
            'categories' => $categories,
            'stats' => [
                'total_allocated' => $totalAllocated,
                'total_spent' => $overallSpent,
                'total_categorized_spent' => $totalSpent,
                'uncategorized_spent' => $uncategorizedSpent,
                'total_remaining' => $totalAllocated - $overallSpent,
                'absorption_rate' => $overallAbsorption,
                'over_budget_count' => $overBudgetCount,
            ],
        ];
    }

    /**
     * Menghitung rentang tanggal aktif/relevan untuk Tahun Ajaran tertentu.
     *
     * @return array{0: string, 1: string} [$startDate, $endDate]
     */
    public function getDateRangeForAcademicYear(AcademicYear $selectedYear): array
    {
        $startDate = $selectedYear->start_date ? Carbon::parse($selectedYear->start_date)->toDateString() : '2000-01-01';
        $endDate = $selectedYear->end_date ? Carbon::parse($selectedYear->end_date)->toDateString() : '2099-12-31';

        // Cari tahun ajaran berikutnya yang SUDAH AKTIF
        $nextActiveYear = AcademicYear::where('start_date', '>', $startDate)
            ->where('is_active', true)
            ->orderBy('start_date')
            ->first();

        if ($nextActiveYear && $nextActiveYear->start_date) {
            // Jika ada tahun ajaran berikutnya yang sudah aktif, potong sampai sebelum tahun berikutnya dimulai
            $nextYearStart = Carbon::parse($nextActiveYear->start_date)->subDay()->toDateString();
            $endDate = min($endDate, $nextYearStart);
        } elseif ($selectedYear->is_active || !AcademicYear::where('start_date', '>', $startDate)->exists()) {
            // Jika tahun ajaran ini sedang aktif (atau belum ada tahun ajaran baru):
            // Batas akhir diperpanjang mencakup tanggal hari ini atau transaksi kas keluar operasional terbaru
            $latestTxDate = CashTransaction::where('type', 'out')->max('transaction_date');
            $referenceDate = max(
                Carbon::today()->toDateString(),
                $latestTxDate ? Carbon::parse($latestTxDate)->toDateString() : '2000-01-01'
            );
            if ($endDate < $referenceDate) {
                $endDate = $referenceDate;
            }
        } else {
            // Untuk tahun ajaran lampau yang sudah nonaktif dan belum ada tahun aktif berikutnya
            $nextAcademicYear = AcademicYear::where('start_date', '>', $startDate)
                ->orderBy('start_date')
                ->first();
            if ($nextAcademicYear && $nextAcademicYear->start_date) {
                $nextYearStart = Carbon::parse($nextAcademicYear->start_date)->subDay()->toDateString();
                $endDate = min($endDate, $nextYearStart);
            }
        }

        return [$startDate, $endDate];
    }

    /**
     * Mengambil daftar rincian transaksi kas keluar (BKK) untuk suatu pos belanja RAPBS tertentu.
     */
    public function getCategoryExpenses(int $expenseCategoryId, ?int $academicYearId = null): array
    {
        $academicYears = AcademicYear::orderByDesc('start_date')->get();
        $selectedYear = $academicYearId
            ? $academicYears->firstWhere('id', $academicYearId)
            : ($academicYears->firstWhere('is_active', true) ?? $academicYears->first());

        if (! $selectedYear) {
            return [
                'category' => null,
                'academic_year' => null,
                'allocated_amount' => 0,
                'total_spent' => 0,
                'remaining_amount' => 0,
                'absorption_rate' => 0,
                'transactions' => [],
            ];
        }

        [$startDate, $endDate] = $this->getDateRangeForAcademicYear($selectedYear);

        $category = ExpenseCategory::with('defaultCashAccount')->findOrFail($expenseCategoryId);
        $budgetRecords = SchoolBudget::with(['creator:id,name', 'updater:id,name'])
            ->where('academic_year_id', $selectedYear->id)
            ->where('expense_category_id', $expenseCategoryId)
            ->orderBy('id')
            ->get();

        $budgetItems = $budgetRecords->map(function ($b) {
            return [
                'id' => $b->id,
                'title' => $b->title ?: 'Item Pagu Belanja',
                'allocated_amount' => (float) $b->allocated_amount,
                'notes' => $b->notes,
                'created_by' => $b->creator?->name,
                'updated_by' => $b->updater?->name,
                'created_at' => $b->created_at?->format('Y-m-d H:i'),
                'updated_at' => $b->updated_at?->format('Y-m-d H:i'),
            ];
        })->values()->all();

        $allocatedAmount = (float) $budgetRecords->sum('allocated_amount');

        $transactions = CashTransaction::with(['cashAccount:id,name,type,bank_name', 'recordedBy:id,name'])
            ->where('type', 'out')
            ->where('expense_category_id', $expenseCategoryId)
            ->whereBetween('transaction_date', [$startDate, $endDate])
            ->orderByDesc('transaction_date')
            ->orderByDesc('id')
            ->get()
            ->map(function ($tx) {
                return [
                    'id' => $tx->id,
                    'transaction_number' => $tx->transaction_number,
                    'transaction_date' => $tx->transaction_date ? Carbon::parse($tx->transaction_date)->format('Y-m-d') : null,
                    'amount' => (float) $tx->amount,
                    'payment_method' => $tx->payment_method,
                    'recipient_or_payer' => $tx->recipient_or_payer,
                    'reference_number' => $tx->reference_number,
                    'description' => $tx->description,
                    'receipt_url' => $tx->receipt_file ? Storage::url($tx->receipt_file) : null,
                    'cash_account' => $tx->cashAccount ? [
                        'id' => $tx->cashAccount->id,
                        'name' => $tx->cashAccount->name,
                        'type' => $tx->cashAccount->type,
                        'bank_name' => $tx->cashAccount->bank_name,
                    ] : null,
                    'recorded_by' => $tx->recordedBy?->name,
                ];
            });

        $totalSpent = (float) $transactions->sum('amount');
        $remainingAmount = $allocatedAmount - $totalSpent;
        $absorptionRate = $allocatedAmount > 0 ? round(($totalSpent / $allocatedAmount) * 100, 1) : 0.0;

        return [
            'category' => [
                'id' => $category->id,
                'code' => $category->code,
                'name' => $category->name,
                'default_cash_account' => $category->defaultCashAccount?->name,
            ],
            'academic_year' => [
                'id' => $selectedYear->id,
                'name' => $selectedYear->name,
                'is_active' => (bool) $selectedYear->is_active,
                'start_date' => $startDate,
                'end_date' => $endDate,
            ],
            'allocated_amount' => $allocatedAmount,
            'total_spent' => $totalSpent,
            'remaining_amount' => $remainingAmount,
            'absorption_rate' => $absorptionRate,
            'budget_items' => $budgetItems,
            'transactions' => $transactions,
        ];
    }

    /**
     * Menyimpan alokasi pagu anggaran RAPBS per kategori belanja.
     */
    public function saveBudget(array $data, int $userId): SchoolBudget
    {
        $id = $data['id'] ?? null;
        $title = !empty($data['title']) ? trim($data['title']) : null;

        if ($id) {
            $budget = SchoolBudget::findOrFail($id);
        } elseif ($title) {
            // Jika ada judul yang sama di kategori & tahun ajaran ini, update record tersebut; jika beda judul, otomatis buat item baru
            $budget = SchoolBudget::firstOrNew([
                'academic_year_id' => $data['academic_year_id'],
                'expense_category_id' => $data['expense_category_id'],
                'title' => $title,
            ]);
        } else {
            // Fallback backward-compatible: jika tanpa judul, cari record pertama pada kategori ini atau buat baru
            $budget = SchoolBudget::where('academic_year_id', $data['academic_year_id'])
                ->where('expense_category_id', $data['expense_category_id'])
                ->first() ?? new SchoolBudget([
                    'academic_year_id' => $data['academic_year_id'],
                    'expense_category_id' => $data['expense_category_id'],
                ]);
        }

        if (! $budget->exists) {
            $budget->created_by = $userId;
        }

        if ($title) {
            $budget->title = $title;
        } elseif (!$budget->title) {
            $category = ExpenseCategory::find($data['expense_category_id']);
            $budget->title = $category ? $category->name : 'Pagu Belanja';
        }

        $budget->allocated_amount = (float) $data['allocated_amount'];
        $budget->notes = $data['notes'] ?? null;
        $budget->updated_by = $userId;
        $budget->save();

        return $budget;
    }

    /**
     * Menghapus alokasi pagu anggaran.
     */
    public function deleteBudget(SchoolBudget $budget): void
    {
        $budget->delete();
    }

    /**
     * Menyalin alokasi pagu anggaran RAPBS dari suatu tahun ajaran sumber ke tahun ajaran target.
     */
    public function copyBudgetsFromPreviousYear(int $sourceYearId, int $targetYearId, int $userId): int
    {
        $sourceBudgets = SchoolBudget::with('academicYear')
            ->where('academic_year_id', $sourceYearId)
            ->get();
        $copiedCount = 0;

        foreach ($sourceBudgets as $source) {
            $existing = SchoolBudget::where('academic_year_id', $targetYearId)
                ->where('expense_category_id', $source->expense_category_id)
                ->where('title', $source->title)
                ->first();

            if (! $existing) {
                SchoolBudget::create([
                    'academic_year_id' => $targetYearId,
                    'expense_category_id' => $source->expense_category_id,
                    'title' => $source->title,
                    'allocated_amount' => $source->allocated_amount,
                    'notes' => $source->notes
                        ? "Disalin dari RAPBS {$source->academicYear?->name}: {$source->notes}"
                        : "Disalin dari RAPBS {$source->academicYear?->name}",
                    'created_by' => $userId,
                    'updated_by' => $userId,
                ]);
                $copiedCount++;
            }
        }

        return $copiedCount;
    }

    /**
     * Menghitung Saldo Buku Tercatat Sistem untuk suatu Akun Kas per Tanggal Tertentu.
     * Formula: Saldo Awal Akun Kas + Total Pemasukan (s/d cut-off) - Total Pengeluaran (s/d cut-off)
     */
    public function calculateSystemBalance(int $cashAccountId, string $cutoffDate): float
    {
        $account = CashAccount::findOrFail($cashAccountId);
        $initialBalance = (float) $account->initial_balance;

        $flow = CashTransaction::where('cash_account_id', $cashAccountId)
            ->whereDate('transaction_date', '<=', $cutoffDate)
            ->selectRaw("
                COALESCE(SUM(CASE WHEN type = 'in' THEN amount ELSE 0 END), 0) as total_in,
                COALESCE(SUM(CASE WHEN type = 'out' THEN amount ELSE 0 END), 0) as total_out
            ")
            ->first();

        $totalIn = (float) ($flow->total_in ?? 0);
        $totalOut = (float) ($flow->total_out ?? 0);

        return $initialBalance + $totalIn - $totalOut;
    }

    /**
     * Mengambil daftar riwayat rekonsiliasi kas dan tutup buku.
     */
    public function getReconciliations(?int $cashAccountId = null): array
    {
        $query = CashReconciliation::with(['cashAccount:id,name,type,bank_name,account_number', 'closedBy:id,name', 'approvedBy:id,name'])
            ->latest('reconciliation_date')
            ->latest('id');

        if ($cashAccountId) {
            $query->where('cash_account_id', $cashAccountId);
        }

        $records = $query->paginate(15)->withQueryString();

        $accounts = CashAccount::where('is_active', true)->orderBy('name')->get(['id', 'name', 'type', 'account_number', 'bank_name', 'current_balance']);

        return [
            'reconciliations' => $records,
            'accounts' => $accounts,
        ];
    }

    /**
     * Melakukan proses tutup buku dan rekonsiliasi kas.
     */
    public function performReconciliation(array $data, ?UploadedFile $proofFile = null, int $userId = 0): CashReconciliation
    {
        return DB::transaction(function () use ($data, $proofFile, $userId) {
            $cashAccountId = (int) $data['cash_account_id'];
            $cutoffDate = Carbon::parse($data['reconciliation_date'])->toDateString();

            // Cek apakah tanggal cut-off sudah pernah ditutup untuk akun ini
            $alreadyExists = CashReconciliation::where('cash_account_id', $cashAccountId)
                ->where('reconciliation_date', $cutoffDate)
                ->exists();

            if ($alreadyExists) {
                throw ValidationException::withMessages([
                    'reconciliation_date' => 'Tutup buku untuk akun kas ini pada tanggal ' . $cutoffDate . ' sudah pernah dilakukan.',
                ]);
            }

            // Hitung saldo sistem secara otomatis
            $systemBalance = $this->calculateSystemBalance($cashAccountId, $cutoffDate);
            $actualBalance = (float) $data['actual_balance'];
            $difference = round($actualBalance - $systemBalance, 2);

            $status = 'balanced';
            if ($difference > 0) {
                $status = 'surplus';
            } elseif ($difference < 0) {
                $status = 'deficit';
            }

            // Simpan berkas bukti rekening koran / cash opname
            $proofPath = null;
            if ($proofFile && $proofFile->isValid()) {
                $proofPath = $proofFile->store('reconciliations', 'public');
            }

            // Generator nomor rekonsiliasi: RECON-YYYYMM-XXXX
            $datePart = Carbon::parse($cutoffDate)->format('Ym');
            $latestReconNumber = CashReconciliation::where('reconciliation_number', 'like', "RECON-{$datePart}-%")
                ->orderByDesc('reconciliation_number')
                ->lockForUpdate()
                ->value('reconciliation_number');
            $nextSeq = $latestReconNumber ? ((int) substr($latestReconNumber, -4)) + 1 : 1;
            $reconNumber = sprintf('RECON-%s-%04d', $datePart, $nextSeq);

            return CashReconciliation::create([
                'reconciliation_number' => $reconNumber,
                'cash_account_id' => $cashAccountId,
                'reconciliation_date' => $cutoffDate,
                'system_balance' => $systemBalance,
                'actual_balance' => $actualBalance,
                'difference' => $difference,
                'status' => $status,
                'is_locked' => true,
                'proof_file' => $proofPath,
                'notes' => $data['notes'] ?? null,
                'closed_by' => $userId,
            ]);
        });
    }

    /**
     * Mengesahkan (*Approve*) rekonsiliasi kas oleh Kepala Sekolah / Yayasan.
     */
    public function approveReconciliation(CashReconciliation $recon, int $approverId): CashReconciliation
    {
        $recon->update([
            'approved_by' => $approverId,
            'approved_at' => now(),
        ]);

        return $recon;
    }

    /**
     * Memeriksa apakah tanggal transaksi kas berada dalam periode tutup buku yang terkunci.
     */
    public function isDateLocked(int $cashAccountId, string $transactionDate): bool
    {
        return CashReconciliation::where('cash_account_id', $cashAccountId)
            ->where('is_locked', true)
            ->whereDate('reconciliation_date', '>=', $transactionDate)
            ->exists();
    }
}
