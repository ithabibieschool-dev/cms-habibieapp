<?php

namespace App\Services;

use App\Models\AcademicYear;
use App\Models\AdmissionApplication;
use App\Models\AdmissionBatch;
use App\Models\CashAccount;
use App\Models\CashTransaction;
use App\Models\ExpenseCategory;
use App\Models\FeeTariff;
use App\Models\SchoolBudget;
use App\Models\Student;
use App\Models\StudentFeeTariff;
use App\Models\StudentInvoice;
use App\Models\StudentPayment;
use App\Models\TrialClassOffer;
use App\Services\SettingService;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class FinancialReportService
{
    /**
     * Menghasilkan Laporan Laba Rugi (Income Statement) untuk periode tertentu.
     */
    public function getIncomeStatement(string $startDate, string $endDate): array
    {
        // 1. PENDAPATAN OPERASIONAL & KESISWAAN
        // A. Penerimaan dari tagihan siswa (SPP, uang masuk, dll)
        $studentPaymentTotal = (float) StudentPayment::whereBetween('payment_date', [$startDate, $endDate])
            ->sum('amount');

        // Rincian pendapatan SPP berdasarkan pos tarif
        $revenueByTariff = StudentPayment::whereBetween('payment_date', [$startDate, $endDate])
            ->join('student_invoices', 'student_payments.student_invoice_id', '=', 'student_invoices.id')
            ->leftJoin('fee_tariffs', 'student_invoices.fee_tariff_id', '=', 'fee_tariffs.id')
            ->select(
                DB::raw("COALESCE(fee_tariffs.name, 'Tagihan Kustom / Non-Tarif') as name"),
                DB::raw('SUM(student_payments.amount) as total_amount')
            )
            ->groupBy('fee_tariffs.id', 'fee_tariffs.name')
            ->get();

        // B. Penerimaan kas non-SPP (Hibah, donasi, pendapatan lain-lain)
        $otherIncomeTransactions = CashTransaction::where('type', 'in')
            ->where('source_type', '!=', 'student_billing')
            ->whereBetween('transaction_date', [$startDate, $endDate])
            ->select('source_type', DB::raw('SUM(amount) as total_amount'))
            ->groupBy('source_type')
            ->get();

        $otherIncomeTotal = (float) $otherIncomeTransactions->sum('total_amount');
        $totalRevenue = $studentPaymentTotal + $otherIncomeTotal;

        // 2. BEBAN PENGELUARAN OPERASIONAL
        $expenseByCategory = CashTransaction::where('cash_transactions.type', 'out')
            ->whereBetween('cash_transactions.transaction_date', [$startDate, $endDate])
            ->leftJoin('expense_categories', 'cash_transactions.expense_category_id', '=', 'expense_categories.id')
            ->select(
                'expense_categories.id',
                DB::raw("COALESCE(expense_categories.code, 'EXP-OTHER') as code"),
                DB::raw("COALESCE(expense_categories.name, 'Pengeluaran Operasional Lainnya') as name"),
                DB::raw("COALESCE(expense_categories.type, 'operasional') as type"),
                DB::raw('SUM(cash_transactions.amount) as total_amount'),
                DB::raw('COUNT(cash_transactions.id) as transaction_count')
            )
            ->groupBy('expense_categories.id', 'expense_categories.code', 'expense_categories.name', 'expense_categories.type')
            ->get();

        $totalExpense = (float) $expenseByCategory->sum('total_amount');
        $netProfitOrLoss = $totalRevenue - $totalExpense;

        return [
            'period' => [
                'start_date' => $startDate,
                'end_date' => $endDate,
            ],
            'revenue' => [
                'student_payments' => $studentPaymentTotal,
                'by_tariff' => $revenueByTariff,
                'other_income' => $otherIncomeTotal,
                'by_source' => $otherIncomeTransactions,
                'total_revenue' => $totalRevenue,
            ],
            'expense' => [
                'by_category' => $expenseByCategory,
                'total_expense' => $totalExpense,
            ],
            'net_profit_or_loss' => $netProfitOrLoss,
            'is_profit' => $netProfitOrLoss >= 0,
        ];
    }

    /**
     * Menghasilkan Laporan Arus Kas (Cash Flow Report) untuk periode tertentu.
     */
    public function getCashFlow(string $startDate, string $endDate): array
    {
        // 1. Saldo Kas Awal (Per tanggal sebelum startDate)
        $baseInitial = (float) CashAccount::sum('initial_balance');

        $inflowBefore = (float) CashTransaction::where('type', 'in')
            ->whereDate('transaction_date', '<', $startDate)
            ->sum('amount');

        $outflowBefore = (float) CashTransaction::where('type', 'out')
            ->whereDate('transaction_date', '<', $startDate)
            ->sum('amount');

        $openingBalance = $baseInitial + $inflowBefore - $outflowBefore;

        // 2. Arus Kas Masuk Periode Ini
        $cashInflow = (float) CashTransaction::where('type', 'in')
            ->whereBetween('transaction_date', [$startDate, $endDate])
            ->sum('amount');

        // 3. Arus Kas Keluar Periode Ini
        $cashOutflow = (float) CashTransaction::where('type', 'out')
            ->whereBetween('transaction_date', [$startDate, $endDate])
            ->sum('amount');

        // 4. Arus Kas Bersih & Saldo Akhir
        $netCashFlow = $cashInflow - $cashOutflow;
        $closingBalance = $openingBalance + $netCashFlow;

        // Ringkasan per akun kas/bank
        $accountsBreakdown = CashAccount::where('is_active', true)->get()->map(function ($acc) {
            return [
                'id' => $acc->id,
                'name' => $acc->name,
                'type' => $acc->type,
                'current_balance' => (float) $acc->current_balance,
            ];
        });

        return [
            'period' => [
                'start_date' => $startDate,
                'end_date' => $endDate,
            ],
            'opening_balance' => $openingBalance,
            'total_inflow' => $cashInflow,
            'total_outflow' => $cashOutflow,
            'net_cash_flow' => $netCashFlow,
            'closing_balance' => $closingBalance,
            'accounts' => $accountsBreakdown,
        ];
    }

    /**
     * Menghasilkan Neraca Sederhana (Balance Sheet Summary).
     */
    public function getBalanceSheet(?string $asOfDate = null): array
    {
        $date = $asOfDate ?? Carbon::today()->toDateString();

        // ASET LANCAR:
        // 1. Total Saldo Kas & Bank
        $cashAndBankTotal = (float) CashAccount::where('is_active', true)->sum('current_balance');

        // 2. Piutang SPP / Tagihan Siswa Belum Lunas
        $outstandingInvoicesTotal = (float) StudentInvoice::whereNotIn('status', ['lunas', 'batal'])
            ->whereDate('invoice_date', '<=', $date)
            ->sum('remaining_amount');

        $totalCurrentAssets = $cashAndBankTotal + $outstandingInvoicesTotal;

        return [
            'as_of_date' => $date,
            'assets' => [
                'cash_and_bank' => $cashAndBankTotal,
                'accounts_receivable' => $outstandingInvoicesTotal,
                'total_assets' => $totalCurrentAssets,
            ],
            'equity' => [
                'net_assets_balance' => $totalCurrentAssets,
            ],
        ];
    }

    /**
     * Realisasi Anggaran Biaya (RAB) vs Pengeluaran Riil.
     */
    public function getBudgetRealization(?int $academicYearId = null): array
    {
        $year = $academicYearId
            ? AcademicYear::find($academicYearId)
            : AcademicYear::where('is_active', true)->first();

        if (!$year) {
            return ['items' => [], 'total_budget' => 0, 'total_spent' => 0];
        }

        $schoolBudgets = SchoolBudget::with('expenseCategory')
            ->where('academic_year_id', $year->id)
            ->get()
            ->groupBy('expense_category_id');

        $startDate = $year->start_date ? Carbon::parse($year->start_date)->toDateString() : '2000-01-01';
        $endDate = $year->end_date ? Carbon::parse($year->end_date)->toDateString() : '2099-12-31';
        $nextAcademicYear = AcademicYear::where('start_date', '>', $startDate)->orderBy('start_date')->first();
        if ($nextAcademicYear && $nextAcademicYear->start_date) {
            $endDate = min($endDate, Carbon::parse($nextAcademicYear->start_date)->subDay()->toDateString());
        } elseif ($year->is_active || AcademicYear::count() === 1) {
            $latestTx = CashTransaction::where('type', 'out')->max('transaction_date');
            $ref = max(Carbon::today()->toDateString(), $latestTx ? Carbon::parse($latestTx)->toDateString() : '2000-01-01');
            if ($endDate < $ref) {
                $endDate = $ref;
            }
        }

        $spentByCategory = CashTransaction::where('type', 'out')
            ->whereIn('expense_category_id', $schoolBudgets->keys()->filter())
            ->whereBetween('transaction_date', [$startDate, $endDate])
            ->selectRaw('expense_category_id, COALESCE(SUM(amount), 0) as total_spent')
            ->groupBy('expense_category_id')
            ->pluck('total_spent', 'expense_category_id');

        $items = [];
        $totalBudget = 0;
        $totalSpent = 0;

        foreach ($schoolBudgets as $categoryId => $catBudgets) {
            $firstBudget = $catBudgets->first();
            $spent = (float) ($spentByCategory[$categoryId] ?? 0);

            $allocated = (float) $catBudgets->sum('allocated_amount');
            $remaining = $allocated - $spent;
            $percentage = $allocated > 0 ? round(($spent / $allocated) * 100, 1) : 0;

            $items[] = [
                'category_code' => $firstBudget?->expenseCategory?->code,
                'category_name' => $firstBudget?->expenseCategory?->name,
                'allocated_amount' => $allocated,
                'spent_amount' => $spent,
                'remaining_amount' => $remaining,
                'usage_percentage' => $percentage,
            ];

            $totalBudget += $allocated;
            $totalSpent += $spent;
        }

        return [
            'academic_year' => $year->name,
            'items' => $items,
            'total_budget' => $totalBudget,
            'total_spent' => $totalSpent,
            'total_remaining' => $totalBudget - $totalSpent,
        ];
    }

    /**
     * Menghasilkan Laporan Proyeksi Pendapatan (Revenue Forecasting) untuk tahun ajaran tertentu.
     * Mengkalkulasi estimasi uang masuk dari SPP, Dana BOS, Admisi/PPDB, dan simulasi 3 skenario kolektibilitas.
     */
    public function getRevenueProjection(?string $academicYearId = null): array
    {
        $academicYears = AcademicYear::orderByDesc('start_date')->get(['id', 'name', 'is_active', 'start_date', 'end_date']);

        $academicYear = null;
        if ($academicYearId) {
            $academicYear = AcademicYear::find($academicYearId);
        }
        if (!$academicYear) {
            $academicYear = AcademicYear::where('is_active', true)->first() ?? $academicYears->first();
        }

        $settingService = app(SettingService::class);
        $bosPerStudentYear = (float) $settingService->get('finance_bos_per_student_year', 1100000);
        $targetCollectionRate = (float) $settingService->get('finance_target_collection_rate', 95);

        // 1. DATA RIIL PER SISWA (SPP, UANG TAHUNAN, UANG PANGKAL)
        $activeStudents = Student::where('status', 'aktif')->get(['id', 'name', 'learning_type']);
        $activeStudentsCount = $activeStudents->count();
        $regulerStudentsCount = $activeStudents->where('learning_type', 'reguler')->count();
        $homeschoolingStudentsCount = $activeStudents->where('learning_type', 'homeschooling')->count();

        $activeStudentIds = $activeStudents->pluck('id')->all();

        $offersByStudent = TrialClassOffer::whereIn('converted_student_id', $activeStudentIds)
            ->orderByDesc('id')
            ->get()
            ->unique('converted_student_id')
            ->keyBy('converted_student_id');

        $invoicesByStudent = StudentInvoice::with('incomeCategory:id,type,name')
            ->whereIn('student_id', $activeStudentIds)
            ->where('status', '!=', 'batal')
            ->when($academicYear, fn ($q) => $q->where(function ($sub) use ($academicYear) {
                $sub->where('academic_year_id', $academicYear->id)->orWhereNull('academic_year_id');
            }))
            ->orderByDesc('id')
            ->get()
            ->groupBy('student_id');

        $allSppInvoicesByStudent = StudentInvoice::with('incomeCategory:id,type,name')
            ->whereIn('student_id', $activeStudentIds)
            ->where('status', '!=', 'batal')
            ->where(function ($q) {
                $q->where('fund_pocket', 'spp')
                    ->orWhere('title', 'like', '%SPP%')
                    ->orWhereHas('incomeCategory', fn ($cq) => $cq->where('type', 'spp_siswa'));
            })
            ->orderByDesc('id')
            ->get()
            ->unique('student_id')
            ->keyBy('student_id');

        $customTariffsByStudent = StudentFeeTariff::with('feeTariff:id,fee_type,billing_cycle')
            ->whereIn('student_id', $activeStudentIds)
            ->where('is_active', true)
            ->get()
            ->groupBy('student_id');

        $totalMonthlySppPotential = 0.0;
        $totalYearlyAnnualFeePotential = 0.0;
        $realizedAnnualFeePayments = 0.0;
        $unpaidAnnualFeeReceivable = 0.0;
        $totalEntranceFeePotential = 0.0;
        $realizedEntranceFeePayments = 0.0;
        $unpaidEntranceFeeReceivable = 0.0;

        foreach ($activeStudents as $student) {
            $offer = $offersByStudent->get($student->id);
            $studentInvoices = $invoicesByStudent->get($student->id, collect());
            $studentCustomTariffs = $customTariffsByStudent->get($student->id, collect());

            $customItems = is_array($offer?->custom_fee_items) ? $offer->custom_fee_items : [];

            // A. SPP Bulanan riil siswa ini
            $studentMonthlySpp = 0.0;
            foreach ($customItems as $item) {
                $itemType = strtolower((string) ($item['type'] ?? ''));
                $itemCycle = strtolower((string) ($item['billing_type'] ?? $item['billing_cycle'] ?? ''));
                if ($itemType === 'spp_bulanan' || $itemCycle === 'bulanan') {
                    $studentMonthlySpp += (float) ($item['final_amount'] ?? max(0, (float) ($item['amount'] ?? 0) - (float) ($item['discount'] ?? 0)));
                }
            }
            if ($studentMonthlySpp <= 0 && $offer && (float) $offer->negotiated_monthly_spp > 0) {
                $studentMonthlySpp = (float) $offer->negotiated_monthly_spp;
            }
            if ($studentMonthlySpp <= 0) {
                $sppInvoice = $studentInvoices->first(function ($inv) {
                    $title = strtolower((string) $inv->title);
                    return $inv->fund_pocket === 'spp'
                        || $inv->incomeCategory?->type === 'spp_siswa'
                        || str_contains($title, 'spp');
                }) ?? $allSppInvoicesByStudent->get($student->id);
                if ($sppInvoice) {
                    $studentMonthlySpp = (float) $sppInvoice->total_amount;
                }
            }
            if ($studentMonthlySpp <= 0) {
                $sppCustom = $studentCustomTariffs->first(fn ($st) => in_array($st->feeTariff?->fee_type, ['spp', 'spp_bulanan']) || $st->feeTariff?->billing_cycle === 'bulanan');
                if ($sppCustom) {
                    $studentMonthlySpp = (float) $sppCustom->custom_amount;
                }
            }
            $totalMonthlySppPotential += $studentMonthlySpp;

            // B. Uang Tahunan riil siswa ini
            $annualInvoices = $studentInvoices->filter(function ($inv) {
                $title = strtolower((string) $inv->title);
                return $inv->fund_pocket === 'uang_tahunan'
                    || str_contains($title, 'tahunan')
                    || str_contains($title, 'daftar ulang')
                    || str_contains($title, 'modul')
                    || str_contains($title, 'buku')
                    || str_contains($title, 'seragam');
            });
            if ($annualInvoices->isNotEmpty()) {
                $totalYearlyAnnualFeePotential += (float) $annualInvoices->sum('total_amount');
                $realizedAnnualFeePayments += (float) $annualInvoices->sum('paid_amount');
                $unpaidAnnualFeeReceivable += (float) $annualInvoices->sum('remaining_amount');
            } else {
                $offerAnnual = 0.0;
                foreach ($customItems as $item) {
                    $itemName = strtolower((string) ($item['name'] ?? ''));
                    $itemCycle = strtolower((string) ($item['billing_type'] ?? $item['billing_cycle'] ?? ''));
                    if ($itemCycle === 'tahunan' || str_contains($itemName, 'tahunan') || str_contains($itemName, 'daftar ulang') || str_contains($itemName, 'modul') || str_contains($itemName, 'buku') || str_contains($itemName, 'seragam')) {
                        $offerAnnual += (float) ($item['final_amount'] ?? max(0, (float) ($item['amount'] ?? 0) - (float) ($item['discount'] ?? 0)));
                    }
                }
                $totalYearlyAnnualFeePotential += $offerAnnual;
            }

            // C. Uang Pangkal riil siswa ini
            $entranceInvoices = $studentInvoices->filter(function ($inv) {
                $title = strtolower((string) $inv->title);
                return $inv->fund_pocket === 'uang_pangkal'
                    || $inv->incomeCategory?->type === 'uang_pangkal'
                    || str_contains($title, 'pangkal')
                    || str_contains($title, 'gedung');
            });
            if ($entranceInvoices->isNotEmpty()) {
                $totalEntranceFeePotential += (float) $entranceInvoices->sum('total_amount');
                $realizedEntranceFeePayments += (float) $entranceInvoices->sum('paid_amount');
                $unpaidEntranceFeeReceivable += (float) $entranceInvoices->sum('remaining_amount');
            } elseif ($offer) {
                $offerEntrance = 0.0;
                foreach ($customItems as $item) {
                    $itemType = strtolower((string) ($item['type'] ?? ''));
                    $itemName = strtolower((string) ($item['name'] ?? ''));
                    if ($itemType === 'entrance_fee' || str_contains($itemName, 'pangkal') || str_contains($itemName, 'gedung')) {
                        $offerEntrance += (float) ($item['final_amount'] ?? max(0, (float) ($item['amount'] ?? 0) - (float) ($item['discount'] ?? 0)));
                    }
                }
                if ($offerEntrance <= 0 && (float) $offer->negotiated_entrance_fee > 0) {
                    $offerEntrance = max(0.0, (float) $offer->negotiated_entrance_fee - (float) $offer->discount_amount);
                }
                $totalEntranceFeePotential += $offerEntrance;
            }
        }

        $avgMonthlySpp = $activeStudentsCount > 0 ? round($totalMonthlySppPotential / $activeStudentsCount, 0) : 0.0;

        // Tentukan bulan dari bulan saat ini ($currentYm) sampai akhir tahun ajaran
        $startYear = $academicYear && $academicYear->start_date ? (int) date('Y', strtotime($academicYear->start_date)) : (int) date('Y');
        $currentYm = date('Y-m');
        $allAcademicMonths = [
            ['month' => 7, 'year' => $startYear, 'name' => 'Juli', 'is_bos' => false, 'ppdb_ratio' => 0.40],
            ['month' => 8, 'year' => $startYear, 'name' => 'Agustus', 'is_bos' => true, 'ppdb_ratio' => 0.10], // BOS Tahap 2
            ['month' => 9, 'year' => $startYear, 'name' => 'September', 'is_bos' => false, 'ppdb_ratio' => 0.0],
            ['month' => 10, 'year' => $startYear, 'name' => 'Oktober', 'is_bos' => false, 'ppdb_ratio' => 0.0],
            ['month' => 11, 'year' => $startYear, 'name' => 'November', 'is_bos' => false, 'ppdb_ratio' => 0.0],
            ['month' => 12, 'year' => $startYear, 'name' => 'Desember', 'is_bos' => false, 'ppdb_ratio' => 0.0],
            ['month' => 1, 'year' => $startYear + 1, 'name' => 'Januari', 'is_bos' => false, 'ppdb_ratio' => 0.0],
            ['month' => 2, 'year' => $startYear + 1, 'name' => 'Februari', 'is_bos' => false, 'ppdb_ratio' => 0.0],
            ['month' => 3, 'year' => $startYear + 1, 'name' => 'Maret', 'is_bos' => true, 'ppdb_ratio' => 0.0], // BOS Tahap 1
            ['month' => 4, 'year' => $startYear + 1, 'name' => 'April', 'is_bos' => false, 'ppdb_ratio' => 0.0],
            ['month' => 5, 'year' => $startYear + 1, 'name' => 'Mei', 'is_bos' => false, 'ppdb_ratio' => 0.20],
            ['month' => 6, 'year' => $startYear + 1, 'name' => 'Juni', 'is_bos' => false, 'ppdb_ratio' => 0.30],
        ];
        $academicMonths = array_values(array_filter($allAcademicMonths, function ($m) use ($currentYm) {
            return sprintf('%04d-%02d', $m['year'], $m['month']) >= $currentYm;
        }));

        $totalYearlySppPotential = $totalMonthlySppPotential * count($academicMonths);

        // Piutang tagihan berjalan (unpaid remaining invoices)
        $unpaidInvoicesSum = (float) StudentInvoice::where('status', '!=', 'lunas')
            ->where('status', '!=', 'batal')
            ->sum('remaining_amount');

        // Realisasi pembayaran tagihan siswa dalam tahun ajaran ini
        $realizedStudentPayments = 0;
        if ($academicYear && $academicYear->start_date && $academicYear->end_date) {
            $yearEndDate = Carbon::parse($academicYear->end_date)->toDateString();
            if ($academicYear->is_active && Carbon::parse($yearEndDate)->isPast()) {
                $maxPaymentDate = StudentPayment::max('payment_date');
                $yearEndDate = max(Carbon::today()->toDateString(), $maxPaymentDate ? Carbon::parse($maxPaymentDate)->toDateString() : $yearEndDate);
            }
            $realizedStudentPayments = (float) StudentPayment::whereBetween('payment_date', [$academicYear->start_date, $yearEndDate])->sum('amount');
        } else {
            $realizedStudentPayments = (float) StudentPayment::sum('amount');
        }

        // 2. DANA BOS (BANTUAN OPERASIONAL SEKOLAH)
        $totalBosYearlyPotential = $activeStudentsCount * $bosPerStudentYear;
        $bosTahap1 = $totalBosYearlyPotential * 0.50; // Semester 1
        $bosTahap2 = $totalBosYearlyPotential * 0.50; // Semester 2

        // Realisasi kas masuk BOS yang tercatat
        $realizedBos = (float) CashTransaction::where('type', 'in')
            ->where(function ($q) {
                $q->where('source_type', 'donation_grant')
                    ->orWhere('description', 'like', '%BOS%');
            })
            ->sum('amount');

        // 3. PPDB / PENERIMAAN SISWA BARU
        $admissionBatchesQuery = AdmissionBatch::query();
        if ($academicYear) {
            $admissionBatchesQuery->where('academic_year_id', $academicYear->id);
        }
        $batchIds = $admissionBatchesQuery->pluck('id');
        if ($batchIds->isEmpty()) {
            $batchIds = AdmissionBatch::latest('id')->limit(5)->pluck('id');
        }

        $batchAggregates = AdmissionBatch::whereIn('id', $batchIds)
            ->selectRaw('COALESCE(SUM(quota), 0) as total_quota, COALESCE(SUM((CASE WHEN quota > 0 THEN quota ELSE 50 END) * registration_fee), 0) as projected_revenue')
            ->first();

        $batchesCount = $batchIds->count();
        $totalPpdbQuota = (int) ($batchAggregates->total_quota ?? 0);
        $totalPpdbPotential = (float) ($batchAggregates->projected_revenue ?? 0);

        $realizedPpdb = $batchIds->isNotEmpty()
            ? (float) AdmissionApplication::whereIn('admission_applications.admission_batch_id', $batchIds)
                ->where('admission_applications.status', '!=', 'rejected')
                ->join('admission_batches', 'admission_applications.admission_batch_id', '=', 'admission_batches.id')
                ->sum('admission_batches.registration_fee')
            : 0.0;

        // 4. RINCIAN BULANAN (BULAN SAAT INI S/D AKHIR TAHUN AJARAN)
        $monthlyBreakdown = [];

        $rangeStart = sprintf('%04d-07-01', $startYear);
        $rangeEnd = sprintf('%04d-06-30', $startYear + 1);

        $studentPaymentsByMonth = [];
        $dailyStudentPayments = StudentPayment::whereBetween('payment_date', [$rangeStart, $rangeEnd])
            ->selectRaw('payment_date, COALESCE(SUM(amount), 0) as total_amount')
            ->groupBy('payment_date')
            ->get();
        foreach ($dailyStudentPayments as $row) {
            $ymKey = Carbon::parse($row->payment_date)->format('Y-n');
            $studentPaymentsByMonth[$ymKey] = ($studentPaymentsByMonth[$ymKey] ?? 0.0) + (float) $row->total_amount;
        }

        $otherIncomeByMonth = [];
        $dailyOtherIncome = CashTransaction::where('type', 'in')
            ->where('source_type', '!=', 'student_billing')
            ->whereBetween('transaction_date', [$rangeStart, $rangeEnd])
            ->selectRaw('transaction_date, COALESCE(SUM(amount), 0) as total_amount')
            ->groupBy('transaction_date')
            ->get();
        foreach ($dailyOtherIncome as $row) {
            $ymKey = Carbon::parse($row->transaction_date)->format('Y-n');
            $otherIncomeByMonth[$ymKey] = ($otherIncomeByMonth[$ymKey] ?? 0.0) + (float) $row->total_amount;
        }

        $totalBosRemainingPotential = 0.0;
        $totalPpdbRemainingPotential = 0.0;

        foreach ($academicMonths as $m) {
            $ym = sprintf('%04d-%02d', $m['year'], $m['month']);
            $ymKey = "{$m['year']}-{$m['month']}";
            $isCurrent = $ym === $currentYm;

            $estSpp = $totalMonthlySppPotential;
            $estBos = $m['is_bos'] ? ($totalBosYearlyPotential * 0.50) : 0;
            $estPpdb = $totalPpdbPotential * $m['ppdb_ratio'];
            $estTotal = $estSpp + $estBos + $estPpdb;

            $totalBosRemainingPotential += $estBos;
            $totalPpdbRemainingPotential += $estPpdb;

            // Realisasi aktual dari pre-aggregated map
            $actualStudentPaid = (float) ($studentPaymentsByMonth[$ymKey] ?? 0.0);
            $actualOtherIncome = (float) ($otherIncomeByMonth[$ymKey] ?? 0.0);
            $actualTotal = $actualStudentPaid + $actualOtherIncome;

            $monthlyBreakdown[] = [
                'period_key' => $ym,
                'period_name' => "{$m['name']} {$m['year']}",
                'estimated_spp' => $estSpp,
                'estimated_bos' => $estBos,
                'estimated_ppdb' => $estPpdb,
                'estimated_total' => $estTotal,
                'actual_received' => $actualTotal,
                'status' => $isCurrent ? 'Bulan Berjalan' : 'Proyeksi Masa Depan',
                'is_current' => $isCurrent,
            ];
        }

        // 5. SIMULASI 3 SKENARIO PROYEKSI KOLEKTIBILITAS (SISA TAHUN AJARAN)
        $optimisticSpp = $totalYearlySppPotential;
        $optimisticAnnual = $totalYearlyAnnualFeePotential;
        $optimisticEntrance = $totalEntranceFeePotential;
        $optimisticReceivable = $unpaidInvoicesSum * 0.90;
        $optimisticBos = $totalBosRemainingPotential;
        $optimisticPpdb = $totalPpdbRemainingPotential;
        $optimisticTotal = $optimisticSpp + $optimisticAnnual + $optimisticEntrance + $optimisticReceivable + $optimisticBos + $optimisticPpdb;

        $realisticSpp = $totalYearlySppPotential * ($targetCollectionRate / 100);
        $realisticAnnual = $totalYearlyAnnualFeePotential * ($targetCollectionRate / 100);
        $realisticEntrance = $totalEntranceFeePotential * 0.90;
        $realisticReceivable = $unpaidInvoicesSum * 0.65;
        $realisticBos = $totalBosRemainingPotential;
        $realisticPpdb = $totalPpdbRemainingPotential * 0.85;
        $realisticTotal = $realisticSpp + $realisticAnnual + $realisticEntrance + $realisticReceivable + $realisticBos + $realisticPpdb;

        $pessimisticSpp = $totalYearlySppPotential * 0.80;
        $pessimisticAnnual = $totalYearlyAnnualFeePotential * 0.80;
        $pessimisticEntrance = $totalEntranceFeePotential * 0.75;
        $pessimisticReceivable = $unpaidInvoicesSum * 0.40;
        $pessimisticBos = $totalBosRemainingPotential * 0.95;
        $pessimisticPpdb = $totalPpdbRemainingPotential * 0.65;
        $pessimisticTotal = $pessimisticSpp + $pessimisticAnnual + $pessimisticEntrance + $pessimisticReceivable + $pessimisticBos + $pessimisticPpdb;

        return [
            'academic_year' => $academicYear ? [
                'id' => $academicYear->id,
                'name' => $academicYear->name,
                'start_date' => $academicYear->start_date ? (is_string($academicYear->start_date) ? $academicYear->start_date : $academicYear->start_date->format('Y-m-d')) : null,
                'end_date' => $academicYear->end_date ? (is_string($academicYear->end_date) ? $academicYear->end_date : $academicYear->end_date->format('Y-m-d')) : null,
            ] : null,
            'academic_years' => $academicYears,
            'parameters' => [
                'bos_per_student_year' => $bosPerStudentYear,
                'target_collection_rate' => $targetCollectionRate,
                'active_students_count' => $activeStudentsCount,
                'reguler_students_count' => $regulerStudentsCount,
                'homeschooling_students_count' => $homeschoolingStudentsCount,
                'avg_monthly_spp' => $avgMonthlySpp,
            ],
            'sources' => [
                'spp' => [
                    'monthly_potential' => $totalMonthlySppPotential,
                    'yearly_potential' => $totalYearlySppPotential,
                    'unpaid_receivable' => $unpaidInvoicesSum,
                    'realized_payments' => $realizedStudentPayments,
                ],
                'uang_tahunan' => [
                    'yearly_potential' => $totalYearlyAnnualFeePotential,
                    'realized_payments' => $realizedAnnualFeePayments,
                    'unpaid_receivable' => $unpaidAnnualFeeReceivable,
                ],
                'uang_pangkal' => [
                    'yearly_potential' => $totalEntranceFeePotential,
                    'realized_payments' => $realizedEntranceFeePayments,
                    'unpaid_receivable' => $unpaidEntranceFeeReceivable,
                ],
                'bos' => [
                    'yearly_potential' => $totalBosYearlyPotential,
                    'phase_1' => $bosTahap1,
                    'phase_2' => $bosTahap2,
                    'realized_received' => $realizedBos,
                ],
                'ppdb' => [
                    'batches_count' => $batchesCount,
                    'total_quota' => $totalPpdbQuota,
                    'yearly_potential' => $totalPpdbPotential,
                    'realized_received' => $realizedPpdb,
                ],
            ],
            'scenarios' => [
                'pessimistic' => [
                    'label' => 'Pesimis (80%)',
                    'rate' => 80,
                    'spp' => $pessimisticSpp,
                    'uang_tahunan' => $pessimisticAnnual,
                    'uang_pangkal' => $pessimisticEntrance,
                    'receivable' => $pessimisticReceivable,
                    'bos' => $pessimisticBos,
                    'ppdb' => $pessimisticPpdb,
                    'total' => $pessimisticTotal,
                    'description' => 'Asumsi terjadi kendala ekonomi siswa dan daya serap PPDB moderat.',
                ],
                'realistic' => [
                    'label' => "Realistis ({$targetCollectionRate}%)",
                    'rate' => $targetCollectionRate,
                    'spp' => $realisticSpp,
                    'uang_tahunan' => $realisticAnnual,
                    'uang_pangkal' => $realisticEntrance,
                    'receivable' => $realisticReceivable,
                    'bos' => $realisticBos,
                    'ppdb' => $realisticPpdb,
                    'total' => $realisticTotal,
                    'description' => 'Target standar operasional sekolah dengan kepatuhan pembayaran wajar.',
                ],
                'optimistic' => [
                    'label' => 'Optimis (100%)',
                    'rate' => 100,
                    'spp' => $optimisticSpp,
                    'uang_tahunan' => $optimisticAnnual,
                    'uang_pangkal' => $optimisticEntrance,
                    'receivable' => $optimisticReceivable,
                    'bos' => $optimisticBos,
                    'ppdb' => $optimisticPpdb,
                    'total' => $optimisticTotal,
                    'description' => 'Seluruh kuota PPDB terpenuhi dan pembayaran tagihan siswa 100% tepat waktu.',
                ],
            ],
            'monthly_breakdown' => $monthlyBreakdown,
        ];
    }
}
