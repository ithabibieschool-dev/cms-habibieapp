<?php

namespace App\Http\Controllers;

use App\Http\Requests\SaveAdmissionFeeComponentRequest;
use App\Models\AdmissionFeeComponent;
use App\Models\CashAccount;
use App\Models\IncomeCategory;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class AdmissionFeeComponentController extends Controller
{
    /**
     * Menampilkan daftar master komponen biaya penawaran.
     */
    public function index(Request $request): Response
    {
        $search = $request->input('search');
        $feeType = $request->input('fee_type');
        $isActive = $request->input('is_active');

        $query = AdmissionFeeComponent::query()
            ->with(['incomeCategory', 'cashAccount'])
            ->orderBy('sort_order', 'asc')
            ->orderBy('id', 'asc');

        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('code', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%");
            });
        }

        if ($feeType) {
            $query->where('fee_type', $feeType);
        }

        if ($isActive !== null && $isActive !== '') {
            $query->where('is_active', filter_var($isActive, FILTER_VALIDATE_BOOLEAN));
        }

        $components = $query->paginate(20)->withQueryString();

        $incomeCategories = IncomeCategory::query()
            ->where('is_active', true)
            ->orderBy('name')
            ->get(['id', 'code', 'name', 'type']);

        $cashAccounts = CashAccount::query()
            ->where('is_active', true)
            ->orderBy('name')
            ->get(['id', 'account_number', 'name', 'bank_name']);

        return Inertia::render('Finance/AdmissionFeeComponent/Index', [
            'components' => $components,
            'incomeCategories' => $incomeCategories,
            'cashAccounts' => $cashAccounts,
            'filters' => [
                'search' => $search,
                'fee_type' => $feeType,
                'is_active' => $isActive,
            ],
            'stats' => [
                'total_components' => AdmissionFeeComponent::count(),
                'active_components' => AdmissionFeeComponent::where('is_active', true)->count(),
                'installment_eligible' => AdmissionFeeComponent::where('installment_eligible', true)->count(),
            ],
        ]);
    }

    /**
     * Menyimpan komponen penawaran baru.
     */
    public function store(SaveAdmissionFeeComponentRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        AdmissionFeeComponent::create($validated);

        return back()->with('success', 'Komponen biaya penawaran berhasil ditambahkan.');
    }

    /**
     * Memperbarui data komponen penawaran.
     */
    public function update(SaveAdmissionFeeComponentRequest $request, AdmissionFeeComponent $admissionFeeComponent): RedirectResponse
    {
        $validated = $request->validated();

        $admissionFeeComponent->update($validated);

        return back()->with('success', 'Komponen biaya penawaran berhasil diperbarui.');
    }

    /**
     * Menghapus komponen penawaran.
     */
    public function destroy(AdmissionFeeComponent $admissionFeeComponent): RedirectResponse
    {
        $admissionFeeComponent->delete();

        return back()->with('success', 'Komponen biaya penawaran berhasil dihapus.');
    }

    /**
     * Toggle status aktif / nonaktif.
     */
    public function toggleStatus(AdmissionFeeComponent $admissionFeeComponent): RedirectResponse
    {
        $admissionFeeComponent->update([
            'is_active' => !$admissionFeeComponent->is_active,
        ]);

        return back()->with('success', 'Status komponen penawaran berhasil diperbarui.');
    }
}

