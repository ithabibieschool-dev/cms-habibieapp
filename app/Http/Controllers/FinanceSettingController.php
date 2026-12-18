<?php

namespace App\Http\Controllers;

use App\Http\Requests\UpdateFinanceSettingRequest;
use App\Models\AcademicYear;
use App\Models\AdmissionFeeComponent;
use App\Models\CashAccount;
use App\Models\ExpenseCategory;
use App\Models\IncomeCategory;
use App\Models\Student;
use App\Services\SettingService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class FinanceSettingController extends Controller
{
    public function __construct(
        protected SettingService $settingService
    ) {}

    /**
     * Menampilkan halaman konfigurasi pengaturan keuangan, penagihan, & proyeksi.
     */
    public function index(): Response
    {
        $settings = $this->settingService->all();
        $activeYear = AcademicYear::where('is_active', true)->first();
        $activeStudentsCount = Student::where('status', 'aktif')->count();
        $accounts = CashAccount::withCount('transactions')->orderBy('name')->get();
        $categories = ExpenseCategory::with('defaultCashAccount')->withCount('transactions')->orderBy('code')->get();
        $incomeCategories = IncomeCategory::with('defaultCashAccount')->withCount('transactions')->orderBy('code')->get();
        $admissionComponents = AdmissionFeeComponent::with(['incomeCategory:id,code,name', 'cashAccount:id,name,bank_name'])
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();

        return Inertia::render('Finance/Settings/Index', [
            'settings' => $settings,
            'accounts' => $accounts,
            'categories' => $categories,
            'incomeCategories' => $incomeCategories,
            'admissionComponents' => $admissionComponents,
            'meta' => [
                'active_academic_year' => $activeYear?->name ?? 'Belum ditentukan',
                'active_students_count' => $activeStudentsCount,
                'total_cash_balance' => (float) $accounts->where('is_active', true)->sum('current_balance'),
                'active_accounts_count' => $accounts->where('is_active', true)->count(),
                'active_categories_count' => $categories->where('is_active', true)->count(),
                'active_income_categories_count' => $incomeCategories->where('is_active', true)->count(),
            ],
        ]);
    }

    /**
     * Memperbarui pengaturan keuangan dan parameter penagihan.
     */
    public function update(UpdateFinanceSettingRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        $this->settingService->updateMany($validated);

        return redirect()->back()->with('success', 'Pengaturan keuangan dan parameter penagihan berhasil diperbarui.');
    }
}
