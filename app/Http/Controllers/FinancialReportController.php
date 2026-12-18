<?php

namespace App\Http\Controllers;

use App\Services\FinancialReportService;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class FinancialReportController extends Controller
{
    public function __construct(
        protected FinancialReportService $reportService
    ) {}

    /**
     * Menampilkan Dasbor Laporan Finansial (Laba Rugi, Arus Kas, Neraca, RAB, Proyeksi Pendapatan).
     */
    public function index(Request $request): Response
    {
        $startDate = $request->input('start_date', Carbon::today()->startOfMonth()->toDateString());
        $endDate = $request->input('end_date', Carbon::today()->endOfMonth()->toDateString());
        $activeTab = $request->input('tab', 'income_statement');
        $academicYearId = $request->input('academic_year_id');

        $incomeStatement = $this->reportService->getIncomeStatement($startDate, $endDate);
        $cashFlow = $this->reportService->getCashFlow($startDate, $endDate);
        $balanceSheet = $this->reportService->getBalanceSheet($endDate);
        $budgetRealization = $this->reportService->getBudgetRealization();
        $revenueProjection = $this->reportService->getRevenueProjection($academicYearId);

        return Inertia::render('Finance/Reports/Index', [
            'incomeStatement' => $incomeStatement,
            'cashFlow' => $cashFlow,
            'balanceSheet' => $balanceSheet,
            'budgetRealization' => $budgetRealization,
            'revenueProjection' => $revenueProjection,
            'filters' => [
                'start_date' => $startDate,
                'end_date' => $endDate,
                'tab' => $activeTab,
                'academic_year_id' => $academicYearId,
            ],
        ]);
    }

    /**
     * Ekspor Laporan Finansial (Laba Rugi) ke CSV.
     */
    public function export(Request $request, \App\Services\FinanceExportService $exportService): \Symfony\Component\HttpFoundation\StreamedResponse
    {
        $startDate = $request->input('start_date', Carbon::today()->startOfMonth()->toDateString());
        $endDate = $request->input('end_date', Carbon::today()->endOfMonth()->toDateString());

        return $exportService->exportIncomeStatement($startDate, $endDate);
    }
}
