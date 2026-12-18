<?php

namespace App\Http\Controllers;

use App\Http\Requests\CopySchoolBudgetsRequest;
use App\Http\Requests\GetCategoryExpensesRequest;
use App\Http\Requests\PreviewSystemBalanceRequest;
use App\Http\Requests\StoreCashReconciliationRequest;
use App\Http\Requests\StoreSchoolBudgetRequest;
use App\Models\AuditLog;
use App\Models\CashReconciliation;
use App\Models\SchoolBudget;
use App\Services\BudgetReconciliationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class BudgetReconciliationController extends Controller
{
    public function __construct(
        protected BudgetReconciliationService $service
    ) {}

    /**
     * Menampilkan dasbor RAPBS (Pagu vs Realisasi) dan Riwayat Tutup Buku Kas.
     */
    public function index(Request $request): Response
    {
        $tab = $request->query('tab', 'budget'); // 'budget' or 'reconciliation'
        $academicYearId = $request->filled('academic_year_id') ? (int) $request->input('academic_year_id') : null;
        $cashAccountId = $request->filled('cash_account_id') ? (int) $request->input('cash_account_id') : null;

        $budgetData = $this->service->getBudgetOverview($academicYearId);
        $reconData = $this->service->getReconciliations($cashAccountId);

        return Inertia::render('Finance/BudgetReconciliation/Index', [
            'activeTab' => $tab,
            'budgetData' => $budgetData,
            'reconData' => $reconData,
            'filters' => [
                'academic_year_id' => $academicYearId,
                'cash_account_id' => $cashAccountId,
            ],
        ]);
    }

    /**
     * Menyimpan pagu anggaran RAPBS.
     */
    public function storeBudget(StoreSchoolBudgetRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        $budget = $this->service->saveBudget($validated, $request->user()->id);

        AuditLog::record(
            'UPDATE',
            'Keuangan',
            "Memperbarui pagu anggaran RAPBS kategori {$budget->expenseCategory?->name}: Rp " . number_format($budget->allocated_amount, 0, ',', '.')
        );

        return back()->with('success', 'Pagu anggaran RAPBS berhasil disimpan.');
    }

    /**
     * Menghapus pagu anggaran RAPBS.
     */
    public function destroyBudget(SchoolBudget $budget): RedirectResponse
    {
        $name = $budget->expenseCategory?->name ?? 'pos belanja';
        $this->service->deleteBudget($budget);

        AuditLog::record('DELETE', 'Keuangan', "Menghapus pagu anggaran RAPBS kategori {$name}");

        return back()->with('success', 'Pagu anggaran berhasil dihapus.');
    }

    /**
     * Menyalin alokasi pagu RAPBS dari tahun ajaran sumber.
     */
    public function copyBudgets(CopySchoolBudgetsRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        $count = $this->service->copyBudgetsFromPreviousYear(
            (int) $validated['source_academic_year_id'],
            (int) $validated['target_academic_year_id'],
            $request->user()->id
        );

        AuditLog::record(
            'CREATE',
            'Keuangan',
            "Menyalin {$count} item pagu anggaran RAPBS ke tahun ajaran ID {$validated['target_academic_year_id']}"
        );

        return back()->with('success', "Berhasil menyalin {$count} item pagu anggaran RAPBS.");
    }

    /**
     * Mengambil saldo sistem secara dinamis untuk preview saat memilih akun & tanggal di modal tutup buku.
     */
    public function getSystemBalancePreview(PreviewSystemBalanceRequest $request): JsonResponse
    {
        $request->validated();

        $balance = $this->service->calculateSystemBalance(
            (int) $request->input('cash_account_id'),
            $request->input('reconciliation_date')
        );

        return response()->json([
            'system_balance' => $balance,
        ]);
    }

    /**
     * Mengambil daftar rincian pengeluaran riil (BKK) untuk suatu pos belanja RAPBS tertentu.
     */
    public function getCategoryExpenses(GetCategoryExpensesRequest $request): JsonResponse
    {
        $request->validated();

        $data = $this->service->getCategoryExpenses(
            (int) $request->input('expense_category_id'),
            $request->filled('academic_year_id') ? (int) $request->input('academic_year_id') : null
        );

        return response()->json($data);
    }

    /**
     * Memproses tutup buku kas & rekonsiliasi saldo riil.
     */
    public function storeReconciliation(StoreCashReconciliationRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        $recon = $this->service->performReconciliation(
            $validated,
            $request->file('proof_file'),
            $request->user()->id
        );

        $statusLabel = match ($recon->status) {
            'balanced' => 'COCOK (Rp 0)',
            'surplus' => 'LEBIH (+Rp ' . number_format($recon->difference, 0, ',', '.') . ')',
            'deficit' => 'KURANG (-Rp ' . number_format(abs($recon->difference), 0, ',', '.') . ')',
            default => $recon->status,
        };

        AuditLog::record(
            'CREATE',
            'Keuangan',
            "Tutup Buku Kas ({$recon->reconciliation_number}) akun {$recon->cashAccount?->name} per {$recon->reconciliation_date->format('d/m/Y')}: Status {$statusLabel}"
        );

        return back()->with('success', "Tutup buku kas {$recon->reconciliation_number} berhasil disimpan dengan status: {$statusLabel}.");
    }

    /**
     * Mengesahkan (*Approve*) hasil rekonsiliasi kas oleh Pimpinan / Kepala Sekolah.
     */
    public function approveReconciliation(Request $request, CashReconciliation $cashReconciliation): RedirectResponse
    {
        $user = $request->user();
        if (!$user->hasAnyRole(['Superadmin', 'Admin', 'Kepala Sekolah', 'kepala_sekolah'])) {
            abort(403, 'Hanya Kepala Sekolah atau Administrator yang berwenang mengesahkan berita acara rekonsiliasi.');
        }

        $this->service->approveReconciliation($cashReconciliation, $user->id);

        AuditLog::record(
            'UPDATE',
            'Keuangan',
            "Mengesahkan berita acara tutup buku kas {$cashReconciliation->reconciliation_number}"
        );

        return back()->with('success', "Berita acara tutup buku {$cashReconciliation->reconciliation_number} telah berhasil disahkan.");
    }
}
