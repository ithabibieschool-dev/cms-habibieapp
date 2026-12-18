import Pagination from '@/Components/Pagination';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { AcademicYear, PageProps } from '@/types';
import { can, hasRole } from '@/Utils/authorization';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import axios from 'axios';
import { FormEventHandler, Suspense, lazy, useState } from 'react';

const BudgetReconciliationModals = lazy(() => import('./Partials/BudgetReconciliationModals'));

interface CashAccount {
    id: number;
    name: string;
    type: 'cash' | 'bank';
    bank_name?: string | null;
    account_number?: string | null;
    account_holder?: string | null;
    current_balance: number;
}

interface ExpenseCategory {
    id: number;
    code: string;
    name: string;
    type?: string;
    defaultCashAccount?: { id: number; name: string };
}

interface BudgetItemLine {
    id: number;
    title: string;
    allocated_amount: number;
    notes?: string | null;
    created_by?: string | null;
    updated_by?: string | null;
    created_at?: string | null;
    updated_at?: string | null;
}

interface BudgetItem {
    id: number | null;
    expense_category_id: number;
    category_code: string;
    category_name: string;
    default_cash_account?: string;
    allocated_amount: number;
    spent_amount: number;
    remaining_amount: number;
    absorption_rate: number;
    status: 'safe' | 'warning' | 'critical' | 'over_budget';
    notes?: string | null;
    items_count?: number;
    budget_items?: BudgetItemLine[];
    updated_at?: string | null;
    updated_by?: string | null;
}

interface BudgetStats {
    total_allocated: number;
    total_spent: number;
    total_categorized_spent?: number;
    uncategorized_spent?: number;
    total_remaining: number;
    absorption_rate: number;
    over_budget_count: number;
}

interface ReconciliationItem {
    id: number;
    reconciliation_number: string;
    cash_account?: {
        id: number;
        name: string;
        type: string;
        bank_name?: string;
        account_number?: string;
    };
    reconciliation_date: string;
    system_balance: number;
    actual_balance: number;
    difference: number;
    status: 'balanced' | 'surplus' | 'deficit';
    is_locked: boolean;
    proof_file?: string | null;
    notes?: string | null;
    closed_by?: { id: number; name: string };
    approved_by?: { id: number; name: string };
    approved_at?: string | null;
    created_at: string;
}

interface ExpenseTransaction {
    id: number;
    transaction_number: string;
    transaction_date: string | null;
    amount: number;
    payment_method: string;
    recipient_or_payer?: string | null;
    reference_number?: string | null;
    description: string;
    receipt_url?: string | null;
    cash_account?: {
        id: number;
        name: string;
        type: string;
        bank_name?: string | null;
    } | null;
    recorded_by?: string | null;
}

interface CategoryExpenseDetails {
    category: {
        id: number;
        code: string;
        name: string;
        default_cash_account?: string;
    };
    academic_year: {
        id: number;
        name: string;
        is_active: boolean;
        start_date: string;
        end_date: string;
    };
    allocated_amount: number;
    total_spent: number;
    remaining_amount: number;
    absorption_rate: number;
    transactions: ExpenseTransaction[];
}

interface BudgetReconciliationProps extends PageProps {
    activeTab: 'budget' | 'reconciliation';
    budgetData: {
        academicYears: AcademicYear[];
        selectedYear: AcademicYear | null;
        budgets: BudgetItem[];
        categories: ExpenseCategory[];
        stats: BudgetStats;
    };
    reconData: {
        reconciliations: {
            data: ReconciliationItem[];
            links: any[];
            total: number;
            current_page?: number;
            last_page?: number;
            from?: number;
            to?: number;
        };
        accounts: CashAccount[];
    };
    filters: {
        academic_year_id: number | null;
        cash_account_id: number | null;
    };
}

export default function Index({
    activeTab: initialTab,
    budgetData,
    reconData,
    filters,
}: BudgetReconciliationProps) {
    const { auth, activeTemplate } = usePage<PageProps>().props;
    const isFm27 = activeTemplate?.slug === 'fm27' || activeTemplate?.layout_shell === 'dual-topbar-widescreen';
    const user = auth.user;
    const isSuperOrAdmin = hasRole(user, 'Superadmin') || hasRole(user, 'Admin');

    const [activeTab, setActiveTab] = useState<'budget' | 'reconciliation'>(initialTab || 'budget');

    // State Modal Anggaran RAPBS (Tambah / Ubah Item Pagu)
    const [showBudgetModal, setShowBudgetModal] = useState(false);
    const [editingBudgetItem, setEditingBudgetItem] = useState<BudgetItemLine | null>(null);

    const budgetForm = useForm<{
        id: number | null;
        academic_year_id: number;
        expense_category_id: number | '';
        title: string;
        allocated_amount: number | '';
        notes: string;
    }>({
        id: null,
        academic_year_id: budgetData.selectedYear?.id || 0,
        expense_category_id: '',
        title: '',
        allocated_amount: '',
        notes: '',
    });

    // State Modal Rincian Item Pagu (Breakdown per Kategori)
    const [showBudgetItemsModal, setShowBudgetItemsModal] = useState(false);
    const [selectedCategoryForItems, setSelectedCategoryForItems] = useState<BudgetItem | null>(null);

    const currentCategoryBudget = selectedCategoryForItems
        ? budgetData.budgets.find((b) => b.expense_category_id === selectedCategoryForItems.expense_category_id) || selectedCategoryForItems
        : null;

    // State Modal Tutup Buku Kas
    const [showReconModal, setShowReconModal] = useState(false);
    const [previewLoading, setPreviewLoading] = useState(false);
    const [systemBalancePreview, setSystemBalancePreview] = useState<number | null>(null);

    const reconForm = useForm<{
        cash_account_id: number | '';
        reconciliation_date: string;
        actual_balance: number | '';
        proof_file: File | null;
        notes: string;
    }>({
        cash_account_id: reconData.accounts[0]?.id || '',
        reconciliation_date: new Date().toISOString().split('T')[0],
        actual_balance: '',
        proof_file: null,
        notes: '',
    });

    // State Modal Rincian Pengeluaran Pos Belanja (BKK)
    const [showExpenseModal, setShowExpenseModal] = useState(false);
    const [loadingExpenses, setLoadingExpenses] = useState(false);
    const [expenseDetails, setExpenseDetails] = useState<CategoryExpenseDetails | null>(null);
    const [selectedBudgetItem, setSelectedBudgetItem] = useState<BudgetItem | null>(null);
    const [expenseSearch, setExpenseSearch] = useState('');

    const openExpenseDetailModal = (item: BudgetItem) => {
        setSelectedBudgetItem(item);
        setShowExpenseModal(true);
        setLoadingExpenses(true);
        setExpenseDetails(null);
        setExpenseSearch('');

        axios
            .get(route('budget-reconciliation.category-expenses'), {
                params: {
                    expense_category_id: item.expense_category_id,
                    academic_year_id: budgetData.selectedYear?.id,
                },
            })
            .then((res) => {
                setExpenseDetails(res.data);
            })
            .catch((err) => {
                console.error('Gagal mengambil rincian pengeluaran:', err);
            })
            .finally(() => {
                setLoadingExpenses(false);
            });
    };

    const filteredTransactions = (expenseDetails?.transactions || []).filter((tx) => {
        if (!expenseSearch) return true;
        const q = expenseSearch.toLowerCase();
        return (
            tx.transaction_number.toLowerCase().includes(q) ||
            tx.description.toLowerCase().includes(q) ||
            (tx.recipient_or_payer && tx.recipient_or_payer.toLowerCase().includes(q)) ||
            (tx.cash_account?.name && tx.cash_account.name.toLowerCase().includes(q)) ||
            (tx.recorded_by && tx.recorded_by.toLowerCase().includes(q))
        );
    });

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            maximumFractionDigits: 0,
        }).format(amount);
    };

    const handleAcademicYearChange = (yearId: number) => {
        router.get(
            route('budget-reconciliation.index'),
            { tab: 'budget', academic_year_id: yearId },
            { preserveState: true }
        );
    };

    const handleCashAccountFilterChange = (accountId: string) => {
        router.get(
            route('budget-reconciliation.index'),
            { tab: 'reconciliation', cash_account_id: accountId ? Number(accountId) : '' },
            { preserveState: true }
        );
    };

    const openBudgetCreateModal = (categoryId?: number) => {
        setEditingBudgetItem(null);
        budgetForm.reset();
        budgetForm.setData({
            id: null,
            academic_year_id: budgetData.selectedYear?.id || 0,
            expense_category_id: categoryId || budgetData.categories[0]?.id || '',
            title: '',
            allocated_amount: '',
            notes: '',
        });
        setShowBudgetModal(true);
    };

    const openBudgetEditModal = (itemLine: BudgetItemLine, categoryId: number) => {
        setEditingBudgetItem(itemLine);
        budgetForm.setData({
            id: itemLine.id,
            academic_year_id: budgetData.selectedYear?.id || 0,
            expense_category_id: categoryId,
            title: itemLine.title,
            allocated_amount: itemLine.allocated_amount,
            notes: itemLine.notes || '',
        });
        setShowBudgetModal(true);
    };

    const openBudgetItemsBreakdown = (item: BudgetItem) => {
        setSelectedCategoryForItems(item);
        setShowBudgetItemsModal(true);
    };

    const submitBudget: FormEventHandler = (e) => {
        e.preventDefault();
        budgetForm.post(route('budget-reconciliation.budgets.store'), {
            onSuccess: () => {
                setShowBudgetModal(false);
                budgetForm.reset();
            },
        });
    };

    const deleteBudget = (id: number) => {
        if (confirm('Apakah Anda yakin ingin menghapus item pagu anggaran ini?')) {
            router.delete(route('budget-reconciliation.budgets.destroy', id), {
                preserveScroll: true,
            });
        }
    };

    // Ambil preview saldo sistem saat akun kas atau tanggal cut-off berubah di modal tutup buku
    const fetchSystemBalance = async (accountId: number, date: string) => {
        if (!accountId || !date) return;
        setPreviewLoading(true);
        try {
            const res = await axios.get(route('budget-reconciliation.preview-balance'), {
                params: {
                    cash_account_id: accountId,
                    reconciliation_date: date,
                },
            });
            setSystemBalancePreview(res.data.system_balance);
        } catch (error) {
            console.error('Gagal mengambil saldo sistem', error);
        } finally {
            setPreviewLoading(false);
        }
    };

    const openReconciliationModal = () => {
        const defaultAcc = reconData.accounts[0]?.id || '';
        const defaultDate = new Date().toISOString().split('T')[0];
        reconForm.reset();
        reconForm.setData({
            cash_account_id: defaultAcc,
            reconciliation_date: defaultDate,
            actual_balance: '',
            proof_file: null,
            notes: '',
        });
        setShowReconModal(true);
        if (defaultAcc) {
            fetchSystemBalance(Number(defaultAcc), defaultDate);
        }
    };

    const submitReconciliation: FormEventHandler = (e) => {
        e.preventDefault();
        reconForm.post(route('budget-reconciliation.reconciliations.store'), {
            forceFormData: true,
            onSuccess: () => {
                setShowReconModal(false);
                reconForm.reset();
            },
        });
    };

    const approveReconciliation = (id: number, reconNum: string) => {
        if (confirm(`Sahkan berita acara tutup buku kas ${reconNum}? Tindakan ini memverifikasi bahwa rekonsiliasi kas telah disetujui pimpinan.`)) {
            router.patch(route('budget-reconciliation.reconciliations.approve', id));
        }
    };

    // Kalkulasi selisih real-time di modal
    const calculatedDiff = (systemBalancePreview !== null && reconForm.data.actual_balance !== '')
        ? Number(reconForm.data.actual_balance) - systemBalancePreview
        : null;

    return (
        <AuthenticatedLayout
            header={
                isFm27 ? undefined : (
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h2 className="text-xl font-bold leading-tight text-gray-900">
                            RAPBS & Tutup Buku Kas
                        </h2>
                        <p className="mt-1 text-xs text-gray-500">
                            Pengendalian pagu anggaran belanja sekolah dan rekonsiliasi kas periodik anti-fraud.
                        </p>
                    </div>

                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={() => setActiveTab('budget')}
                            className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition ${
                                activeTab === 'budget'
                                    ? 'bg-indigo-600 text-white shadow-sm'
                                    : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'
                            }`}
                        >
                            📊 RAPBS (Pagu & Realisasi)
                        </button>
                        <button
                            type="button"
                            onClick={() => setActiveTab('reconciliation')}
                            className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition ${
                                activeTab === 'reconciliation'
                                    ? 'bg-indigo-600 text-white shadow-sm'
                                    : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'
                            }`}
                        >
                            🔒 Tutup Buku & Rekonsiliasi Kas
                        </button>
                    </div>
                </div>
                )
            }
        >
            <Head title="RAPBS & Tutup Buku Kas" />

            <div className={isFm27 ? 'flex-1 flex flex-col gap-2 min-h-0 h-full overflow-y-auto pr-0.5 select-none' : 'py-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6'}>
                {isFm27 && (
                    <div className="fm-panel p-2 shrink-0 flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] font-extrabold text-blue-700 uppercase">
                            📒 RAPBS &amp; TUTUP BUKU KAS
                        </span>
                        <div className="flex items-center gap-1.5">
                            <button
                                type="button"
                                onClick={() => setActiveTab('budget')}
                                className={`px-2.5 py-1 text-[11px] font-bold uppercase rounded-sm border transition ${
                                    activeTab === 'budget'
                                        ? 'bg-slate-800 text-white border-slate-900'
                                        : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                                }`}
                            >
                                📊 RAPBS (Pagu & Realisasi)
                            </button>
                            <button
                                type="button"
                                onClick={() => setActiveTab('reconciliation')}
                                className={`px-2.5 py-1 text-[11px] font-bold uppercase rounded-sm border transition ${
                                    activeTab === 'reconciliation'
                                        ? 'bg-slate-800 text-white border-slate-900'
                                        : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                                }`}
                            >
                                🔒 Tutup Buku & Rekonsiliasi
                            </button>
                        </div>
                    </div>
                )}
                {/* ========================================================================= */}
                {/* TAB 1: RAPBS (RENCANA ANGGARAN PENDAPATAN & BELANJA SEKOLAH) */}
                {/* ========================================================================= */}
                {activeTab === 'budget' && (
                    <div className="space-y-6">
                        {/* Filter Tahun Ajaran */}
                        <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div className="flex items-center gap-3">
                                <span className="text-xs font-semibold text-gray-700">Tahun Ajaran:</span>
                                <select
                                    value={budgetData.selectedYear?.id || ''}
                                    onChange={(e) => handleAcademicYearChange(Number(e.target.value))}
                                    className="rounded-lg border-gray-200 text-xs py-1.5 px-3 font-medium text-gray-800 focus:border-indigo-500 focus:ring-indigo-500 shadow-xs"
                                >
                                    {budgetData.academicYears.map((year) => (
                                        <option key={year.id} value={year.id}>
                                            {year.name} {year.is_active ? '(Aktif Saat Ini)' : ''}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <span className="text-xs text-gray-400">
                                Seluruh pos beban terdaftar otomatis di bawah. Tambahkan item pagu per pos beban melalui kolom aksi.
                            </span>
                        </div>

                        {/* Metrik KPI RAPBS */}
                        {Boolean(budgetData.stats.uncategorized_spent && budgetData.stats.uncategorized_spent > 0) && (
                            <div className="rounded-2xl border border-amber-200 bg-amber-50/90 p-4 shadow-xs flex items-center justify-between gap-3">
                                <div className="flex items-center gap-3">
                                    <span className="text-xl">⚠️</span>
                                    <div>
                                        <h4 className="text-xs font-bold text-amber-900">
                                            Pengeluaran Kas Belum Terkategori: {formatCurrency(budgetData.stats.uncategorized_spent || 0)}
                                        </h4>
                                        <p className="text-[11px] text-amber-700 mt-0.5">
                                            Total serapan belanja kas mencakup pengeluaran ini, namun pos belanjanya belum dipilih. Lengkapi kategori transaksi di Buku Kas Umum agar masuk ke rincian pos belanja terkait.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                            <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-xs">
                                <span className="text-xs font-medium text-gray-500">Total Pagu Anggaran</span>
                                <h3 className="mt-1 text-lg font-bold text-gray-900">
                                    {formatCurrency(budgetData.stats.total_allocated)}
                                </h3>
                                <p className="mt-0.5 text-[11px] text-gray-400">Tahun Ajaran {budgetData.selectedYear?.name}</p>
                            </div>

                            <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-xs">
                                <span className="text-xs font-medium text-gray-500">Realisasi Belanja Riil</span>
                                <h3 className="mt-1 text-lg font-bold text-indigo-600">
                                    {formatCurrency(budgetData.stats.total_spent)}
                                </h3>
                                <div className="mt-1 flex items-center gap-2">
                                    <div className="w-full bg-gray-100 rounded-full h-1.5 overflow-hidden">
                                        <div
                                            className={`h-1.5 rounded-full ${
                                                budgetData.stats.absorption_rate > 100
                                                    ? 'bg-rose-500'
                                                    : budgetData.stats.absorption_rate >= 85
                                                    ? 'bg-amber-500'
                                                    : 'bg-emerald-500'
                                            }`}
                                            style={{ width: `${Math.min(100, budgetData.stats.absorption_rate)}%` }}
                                        />
                                    </div>
                                    <span className="text-[11px] font-semibold text-gray-600">
                                        {budgetData.stats.absorption_rate}%
                                    </span>
                                </div>
                            </div>

                            <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-xs">
                                <span className="text-xs font-medium text-gray-500">Sisa Pagu Anggaran</span>
                                <h3 className={`mt-1 text-lg font-bold ${
                                    budgetData.stats.total_remaining < 0 ? 'text-rose-600' : 'text-emerald-600'
                                }`}>
                                    {formatCurrency(budgetData.stats.total_remaining)}
                                </h3>
                                <p className="mt-0.5 text-[11px] text-gray-400">
                                    {budgetData.stats.total_remaining < 0 ? 'Mengalami defisit pagu' : 'Sisa pagu yang dapat dibelanjakan'}
                                </p>
                            </div>

                            <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-xs">
                                <span className="text-xs font-medium text-gray-500">Status Pengendalian</span>
                                <h3 className="mt-1 text-lg font-bold text-gray-900">
                                    {budgetData.stats.over_budget_count > 0 ? (
                                        <span className="text-rose-600 flex items-center gap-1.5">
                                            <span>⚠️</span> {budgetData.stats.over_budget_count} Pos Over-Budget
                                        </span>
                                    ) : (
                                        <span className="text-emerald-600 flex items-center gap-1.5">
                                            <span>✅</span> Semua Pos Terkendali
                                        </span>
                                    )}
                                </h3>
                                <p className="mt-0.5 text-[11px] text-gray-400">Total {budgetData.budgets.length} pos belanja</p>
                            </div>
                        </div>

                        {/* Tabel RAPBS */}
                        <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-xs">
                            <div className="p-4 border-b border-gray-100 flex items-center justify-between">
                                <h3 className="text-sm font-bold text-gray-800">
                                    Matriks Pagu Anggaran & Realisasi Belanja ({budgetData.selectedYear?.name})
                                </h3>
                                <span className="text-xs text-gray-400">
                                    Realisasi terhubung langsung ke Buku Kas Keluar (BKK)
                                </span>
                            </div>

                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-xs text-gray-600">
                                    <thead className="bg-gray-50/80 text-[11px] uppercase tracking-wider text-gray-500 font-semibold border-b border-gray-100">
                                        <tr>
                                            <th className="py-3 px-4">Kode & Pos Belanja</th>
                                            <th className="py-3 px-4">Rekening Sumber</th>
                                            <th className="py-3 px-4 text-right">Pagu Anggaran</th>
                                            <th className="py-3 px-4 text-right">Realisasi Kas (BKK)</th>
                                            <th className="py-3 px-4 text-right">Sisa Anggaran</th>
                                            <th className="py-3 px-4 text-center">Penyerapan</th>
                                            <th className="py-3 px-4 text-center">Status</th>
                                            <th className="py-3 px-4 text-center">Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100">
                                        {budgetData.budgets.length === 0 ? (
                                            <tr>
                                                <td colSpan={8} className="py-12 text-center text-gray-400">
                                                    Belum ada pos beban yang terdaftar di sistem.
                                                </td>
                                            </tr>
                                        ) : (
                                            budgetData.budgets.map((item) => (
                                                <tr key={item.expense_category_id} className="hover:bg-gray-50/60 transition">
                                                    <td className="py-3.5 px-4 font-medium text-gray-900">
                                                        <div className="flex flex-col">
                                                            <div className="flex items-center gap-1.5 flex-wrap">
                                                                <span>{item.category_name}</span>
                                                                <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                                                                    (item.items_count || 0) > 0
                                                                        ? 'bg-indigo-50 text-indigo-700 border border-indigo-100'
                                                                        : 'bg-gray-100 text-gray-500'
                                                                }`}>
                                                                    {item.items_count || 0} item
                                                                </span>
                                                            </div>
                                                            <span className="text-[10px] text-gray-400 font-mono">{item.category_code}</span>
                                                        </div>
                                                    </td>
                                                    <td className="py-3.5 px-4 text-gray-500">
                                                        {item.default_cash_account || '-'}
                                                    </td>
                                                    <td className="py-3.5 px-4 text-right font-semibold text-gray-900">
                                                        {formatCurrency(item.allocated_amount || 0)}
                                                    </td>
                                                    <td className="py-3.5 px-4 text-right font-semibold text-indigo-600">
                                                        {formatCurrency(item.spent_amount)}
                                                    </td>
                                                    <td className={`py-3.5 px-4 text-right font-semibold ${
                                                        item.remaining_amount < 0 ? 'text-rose-600' : 'text-gray-700'
                                                    }`}>
                                                        {formatCurrency(item.remaining_amount)}
                                                    </td>
                                                    <td className="py-3.5 px-4">
                                                        <div className="flex flex-col gap-1 items-center">
                                                            <div className="w-24 bg-gray-100 rounded-full h-1.5 overflow-hidden">
                                                                <div
                                                                    className={`h-1.5 rounded-full ${
                                                                        item.status === 'over_budget'
                                                                            ? 'bg-rose-500'
                                                                            : item.status === 'critical'
                                                                            ? 'bg-amber-500'
                                                                            : 'bg-emerald-500'
                                                                    }`}
                                                                    style={{ width: `${Math.min(100, item.absorption_rate)}%` }}
                                                                />
                                                            </div>
                                                            <span className="text-[10px] font-semibold text-gray-600">
                                                                {item.absorption_rate}%
                                                            </span>
                                                        </div>
                                                    </td>
                                                    <td className="py-3.5 px-4 text-center">
                                                        {item.status === 'over_budget' && (
                                                            <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                                                                Over-Budget
                                                            </span>
                                                        )}
                                                        {item.status === 'critical' && (
                                                            <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                                                                Kritis (≥90%)
                                                            </span>
                                                        )}
                                                        {item.status === 'warning' && (
                                                            <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-yellow-50 text-yellow-700 border border-yellow-200">
                                                                Waspada
                                                            </span>
                                                        )}
                                                        {item.status === 'safe' && (
                                                            <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                                                Aman
                                                            </span>
                                                        )}
                                                    </td>
                                                    <td className="py-3.5 px-4 text-center">
                                                        <div className="flex items-center justify-center gap-1.5">
                                                            {/* Aksi 1: Rincian Item Alokasi Pagu */}
                                                            <button
                                                                type="button"
                                                                onClick={() => openBudgetItemsBreakdown(item)}
                                                                className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-indigo-700 bg-indigo-50 hover:bg-indigo-100 transition text-[11px] font-medium border border-indigo-200/60 shadow-2xs"
                                                                title="Lihat Rincian Item Pagu Belanja"
                                                            >
                                                                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                                                                </svg>
                                                                <span>Item Pagu</span>
                                                                {(item.budget_items?.length || 0) > 0 && (
                                                                    <span className="ml-0.5 px-1.5 py-0.2 rounded-full text-[10px] bg-indigo-200/80 text-indigo-900 font-bold">
                                                                        {item.budget_items?.length}
                                                                    </span>
                                                                )}
                                                            </button>

                                                            {/* Aksi 2: Detail Realisasi Pengeluaran Kas (BKK) */}
                                                            <button
                                                                type="button"
                                                                onClick={() => openExpenseDetailModal(item)}
                                                                className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-sky-700 bg-sky-50 hover:bg-sky-100 transition text-[11px] font-medium border border-sky-200/60 shadow-2xs"
                                                                title="Lihat Realisasi Pengeluaran Kas (BKK)"
                                                            >
                                                                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                                </svg>
                                                                <span>Realisasi BKK</span>
                                                            </button>

                                                            {/* Aksi 3: Tambah Item Pagu Baru di Pos ini */}
                                                            <button
                                                                type="button"
                                                                onClick={() => openBudgetCreateModal(item.expense_category_id)}
                                                                className="p-1 rounded-md text-emerald-600 hover:bg-emerald-50 transition border border-emerald-200/60 shadow-2xs"
                                                                title="Tambah Item Pagu Baru pada Pos Ini"
                                                            >
                                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                                                                </svg>
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}

                {/* ========================================================================= */}
                {/* TAB 2: TUTUP BUKU & REKONSILIASI KAS REAL */}
                {/* ========================================================================= */}
                {activeTab === 'reconciliation' && (
                    <div className="space-y-6">
                        {/* Header Kontrol Rekonsiliasi */}
                        <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div className="flex items-center gap-3">
                                <span className="text-xs font-semibold text-gray-700">Filter Akun Kas:</span>
                                <select
                                    value={filters.cash_account_id || ''}
                                    onChange={(e) => handleCashAccountFilterChange(e.target.value)}
                                    className="rounded-lg border-gray-200 text-xs py-1.5 px-3 font-medium text-gray-800 focus:border-indigo-500 focus:ring-indigo-500 shadow-xs"
                                >
                                    <option value="">Semua Akun Kas / Rekening</option>
                                    {reconData.accounts.map((acc) => (
                                        <option key={acc.id} value={acc.id}>
                                            {acc.name} ({acc.type === 'bank' ? acc.bank_name || 'Bank' : 'Kas Tunai'})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <button
                                type="button"
                                onClick={openReconciliationModal}
                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700 transition"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                                </svg>
                                Mulai Tutup Buku Kas & Rekonsiliasi Saldo
                            </button>
                        </div>

                        {/* Banner Informasi Fitur Tutup Buku */}
                        <div className="rounded-2xl border border-indigo-100 bg-indigo-50/60 p-4 text-xs text-indigo-900 flex items-start gap-3">
                            <span className="text-xl">ℹ️</span>
                            <div>
                                <h4 className="font-bold">Mekanisme Penguncian Periode Transaksi (*Period Lock*):</h4>
                                <p className="mt-0.5 text-indigo-800/80 leading-relaxed">
                                    Setelah tutup buku kas disahkan, sistem secara otomatis mengunci seluruh mutasi kas (BKM & BKK)
                                    pada tanggal cut-off tersebut ke belakang. Hal ini mencegah manipulasi atau perubahan transaksi
                                    masa lampau yang sudah diverifikasi dengan rekening koran nyata.
                                </p>
                            </div>
                        </div>

                        {/* Tabel Riwayat Tutup Buku Kas */}
                        <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-xs">
                            <div className="p-4 border-b border-gray-100 flex items-center justify-between">
                                <h3 className="text-sm font-bold text-gray-800">
                                    Riwayat Rekonsiliasi & Berita Acara Tutup Buku
                                </h3>
                                <span className="text-xs text-gray-400">
                                    Total {reconData.reconciliations.total} arsip rekonsiliasi kas
                                </span>
                            </div>

                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-xs text-gray-600">
                                    <thead className="bg-gray-50/80 text-[11px] uppercase tracking-wider text-gray-500 font-semibold border-b border-gray-100">
                                        <tr>
                                            <th className="py-3 px-4">No. Rekonsiliasi</th>
                                            <th className="py-3 px-4">Akun Kas / Bank</th>
                                            <th className="py-3 px-4">Tanggal Cut-off</th>
                                            <th className="py-3 px-4 text-right">Saldo Sistem</th>
                                            <th className="py-3 px-4 text-right">Saldo Riil</th>
                                            <th className="py-3 px-4 text-right">Selisih</th>
                                            <th className="py-3 px-4 text-center">Status</th>
                                            <th className="py-3 px-4">Bukti Lampiran</th>
                                            <th className="py-3 px-4">Pengesahan</th>
                                            <th className="py-3 px-4 text-center">Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100">
                                        {reconData.reconciliations.data.length === 0 ? (
                                            <tr>
                                                <td colSpan={10} className="py-12 text-center text-gray-400">
                                                    Belum ada riwayat tutup buku kas yang tercatat.
                                                </td>
                                            </tr>
                                        ) : (
                                            reconData.reconciliations.data.map((item) => (
                                                <tr key={item.id} className="hover:bg-gray-50/60 transition">
                                                    <td className="py-3.5 px-4 font-mono font-semibold text-gray-900">
                                                        {item.reconciliation_number}
                                                    </td>
                                                    <td className="py-3.5 px-4 text-gray-800 font-medium">
                                                        <div className="flex flex-col">
                                                            <span>{item.cash_account?.name}</span>
                                                            <span className="text-[10px] text-gray-400">
                                                                {item.cash_account?.bank_name} {item.cash_account?.account_number}
                                                            </span>
                                                        </div>
                                                    </td>
                                                    <td className="py-3.5 px-4 text-gray-600 font-medium">
                                                        {item.reconciliation_date}
                                                    </td>
                                                    <td className="py-3.5 px-4 text-right font-medium text-gray-900">
                                                        {formatCurrency(item.system_balance)}
                                                    </td>
                                                    <td className="py-3.5 px-4 text-right font-bold text-gray-900">
                                                        {formatCurrency(item.actual_balance)}
                                                    </td>
                                                    <td className={`py-3.5 px-4 text-right font-bold ${
                                                        item.difference === 0 ? 'text-emerald-600' : item.difference > 0 ? 'text-amber-600' : 'text-rose-600'
                                                    }`}>
                                                        {formatCurrency(item.difference)}
                                                    </td>
                                                    <td className="py-3.5 px-4 text-center">
                                                        {item.status === 'balanced' && (
                                                            <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                                                ✓ Cocok (Rp 0)
                                                            </span>
                                                        )}
                                                        {item.status === 'surplus' && (
                                                            <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                                                                ▲ Lebih (+Rp)
                                                            </span>
                                                        )}
                                                        {item.status === 'deficit' && (
                                                            <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                                                                ▼ Kurang (-Rp)
                                                            </span>
                                                        )}
                                                    </td>
                                                    <td className="py-3.5 px-4">
                                                        {item.proof_file ? (
                                                            <a
                                                                href={`/storage/${item.proof_file}`}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 hover:text-indigo-800 underline"
                                                            >
                                                                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                                                                </svg>
                                                                Bukti Saldo
                                                            </a>
                                                        ) : (
                                                            <span className="text-gray-300 italic">Tanpa berkas</span>
                                                        )}
                                                    </td>
                                                    <td className="py-3.5 px-4">
                                                        {item.approved_by ? (
                                                            <div className="flex flex-col text-[11px]">
                                                                <span className="text-emerald-700 font-semibold flex items-center gap-1">
                                                                    <span>✓ Disahkan:</span> {item.approved_by.name}
                                                                </span>
                                                                <span className="text-[10px] text-gray-400">{item.approved_at}</span>
                                                            </div>
                                                        ) : (
                                                            <span className="text-amber-600 text-[11px] font-medium bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                                                                Menunggu Pengesahan
                                                            </span>
                                                        )}
                                                    </td>
                                                    <td className="py-3.5 px-4 text-center">
                                                        {!item.approved_by && isSuperOrAdmin && (
                                                            <button
                                                                type="button"
                                                                onClick={() => approveReconciliation(item.id, item.reconciliation_number)}
                                                                className="px-2.5 py-1 text-[11px] font-bold rounded-md bg-emerald-600 text-white hover:bg-emerald-700 transition shadow-xs"
                                                            >
                                                                Sahkan
                                                            </button>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            <Pagination
                                links={reconData.reconciliations.links}
                                currentPage={reconData.reconciliations.current_page}
                                lastPage={reconData.reconciliations.last_page}
                                total={reconData.reconciliations.total}
                                itemLabel="berita acara rekonsiliasi"
                            />
                        </div>
                    </div>
                )}
            </div>

            <Suspense fallback={null}>
                {(showBudgetModal || showBudgetItemsModal || showReconModal || showExpenseModal) && (
                    <BudgetReconciliationModals
                        showBudgetModal={showBudgetModal}
                        setShowBudgetModal={setShowBudgetModal}
                        showBudgetItemsModal={showBudgetItemsModal}
                        setShowBudgetItemsModal={setShowBudgetItemsModal}
                        showReconModal={showReconModal}
                        setShowReconModal={setShowReconModal}
                        showExpenseModal={showExpenseModal}
                        setShowExpenseModal={setShowExpenseModal}
                        editingBudgetItem={editingBudgetItem}
                        budgetData={budgetData}
                        reconData={reconData}
                        budgetForm={budgetForm}
                        reconForm={reconForm}
                        submitBudget={submitBudget}
                        submitReconciliation={submitReconciliation}
                        currentCategoryBudget={currentCategoryBudget}
                        openBudgetCreateModal={openBudgetCreateModal}
                        openBudgetEditModal={openBudgetEditModal}
                        deleteBudget={deleteBudget}
                        fetchSystemBalance={fetchSystemBalance}
                        previewLoading={previewLoading}
                        systemBalancePreview={systemBalancePreview}
                        calculatedDiff={calculatedDiff}
                        selectedBudgetItem={selectedBudgetItem}
                        expenseDetails={expenseDetails}
                        filteredTransactions={filteredTransactions}
                        expenseSearch={expenseSearch}
                        setExpenseSearch={setExpenseSearch}
                        loadingExpenses={loadingExpenses}
                        formatCurrency={formatCurrency}
                    />
                )}
            </Suspense>
        </AuthenticatedLayout>
    );
}
