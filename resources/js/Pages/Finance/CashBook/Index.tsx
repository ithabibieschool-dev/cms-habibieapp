import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import {
    CashAccountItem,
    CashBookStats,
    CashTransactionItem,
    CashTransactionType,
    ExpenseCategoryItem,
    IncomeCategoryItem,
    InterAccountLoanItem,
    PageProps,
    PaginatedData,
} from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import React, { FormEvent, Suspense, lazy, useState } from 'react';

const CashAccountCreateModal = lazy(() => import('./Partials/CashAccountCreateModal'));
const CashAccountDetailModal = lazy(() => import('./Partials/CashAccountDetailModal'));
const CashBookPrintModal = lazy(() => import('./Partials/CashBookPrintModal'));
const CashTransactionCreateModal = lazy(() => import('./Partials/CashTransactionCreateModal'));
const CashTransactionDetailModal = lazy(() => import('./Partials/CashTransactionDetailModal'));
const CashTransactionVoucherModal = lazy(() => import('./Partials/CashTransactionVoucherModal'));
const CashTransferModal = lazy(() => import('./Partials/CashTransferModal'));
const ExpenseCategoryManageModal = lazy(() => import('./Partials/ExpenseCategoryManageModal'));
const LoanSettlementModal = lazy(() => import('./Partials/LoanSettlementModal'));

interface Props {
    transactions: PaginatedData<CashTransactionItem>;
    stats: CashBookStats;
    filters: {
        search?: string;
        type?: string;
        cash_account_id?: string;
        expense_category_id?: string;
        income_category_id?: string;
        source_type?: string;
        start_date?: string;
        end_date?: string;
    };
    formData: {
        accounts: CashAccountItem[];
        categories: ExpenseCategoryItem[];
        income_categories: IncomeCategoryItem[];
        active_academic_year?: {
            id: number;
            name: string;
        } | null;
    };
    interAccountLoanData?: {
        loans: InterAccountLoanItem[];
        receivables_by_account: Record<number, number>;
        payables_by_account: Record<number, number>;
    };
}

export default function CashBookIndex({
    transactions,
    stats,
    filters,
    formData,
    interAccountLoanData,
}: Props) {
    const loans = interAccountLoanData?.loans || [];
    const receivablesByAccount = interAccountLoanData?.receivables_by_account || {};
    const payablesByAccount = interAccountLoanData?.payables_by_account || {};
    const unpaidLoansCount = loans.filter((l) => l.status !== 'paid').length;
    const [showLoansPanel, setShowLoansPanel] = useState(unpaidLoansCount > 0);
    const [settlingLoans, setSettlingLoans] = useState<InterAccountLoanItem[]>([]);
    const [detailAccount, setDetailAccount] = useState<CashAccountItem | null>(null);
    const { systemSettings, activeTemplate } = usePage<PageProps>().props as any;
    const isFm27 =
        activeTemplate?.slug === 'fm27' ||
        activeTemplate?.layout_shell === 'dual-topbar-widescreen';

    // Filter states
    const [search, setSearch] = useState(filters.search || '');
    const [selectedType, setSelectedType] = useState(filters.type || '');
    const [selectedAccount, setSelectedAccount] = useState(
        filters.cash_account_id || '',
    );
    const [selectedCategory, setSelectedCategory] = useState(
        filters.expense_category_id || '',
    );
    const [selectedIncomeCategory, setSelectedIncomeCategory] = useState(
        filters.income_category_id || '',
    );
    const [selectedSource, setSelectedSource] = useState(
        filters.source_type || '',
    );
    const [startDate, setStartDate] = useState(filters.start_date || '');
    const [endDate, setEndDate] = useState(filters.end_date || '');

    // Modal states
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [createTxType, setCreateTxType] = useState<CashTransactionType>('out');
    const [isAccountModalOpen, setIsAccountModalOpen] = useState(false);
    const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
    const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
    const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);
    const [viewingTx, setViewingTx] = useState<CashTransactionItem | null>(null);
    const [previewTx, setPreviewTx] = useState<CashTransactionItem | null>(null);
    const [deletingTx, setDeletingTx] = useState<CashTransactionItem | null>(null);

    const formatCurrency = (val: number) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
        }).format(val);
    };

    const openCreateExpenseModal = () => {
        setCreateTxType('out');
        setIsCreateModalOpen(true);
    };

    const openCreateIncomeModal = () => {
        setCreateTxType('in');
        setIsCreateModalOpen(true);
    };

    const handleFilterApply = (e?: FormEvent) => {
        if (e) e.preventDefault();
        router.get(
            route('cash-book.index'),
            {
                search,
                type: selectedType,
                cash_account_id: selectedAccount,
                expense_category_id: selectedCategory,
                income_category_id: selectedIncomeCategory,
                source_type: selectedSource,
                start_date: startDate,
                end_date: endDate,
            },
            { preserveState: true, preserveScroll: true },
        );
    };

    const handleResetFilter = () => {
        setSearch('');
        setSelectedType('');
        setSelectedAccount('');
        setSelectedCategory('');
        setSelectedIncomeCategory('');
        setSelectedSource('');
        setStartDate('');
        setEndDate('');
        router.get(
            route('cash-book.index'),
            {},
            { preserveState: true, preserveScroll: true },
        );
    };

    const handleDeleteTransaction = () => {
        if (!deletingTx) return;
        router.delete(route('cash-book.destroy', deletingTx.id), {
            onSuccess: () => setDeletingTx(null),
        });
    };

    return (
        <AuthenticatedLayout>
            <Head title="Buku Kas Umum & Beban Operasional" />

            {isFm27 ? (
                /* ============================================================= */
                /* FM27 GENERAL CASH LEDGER (FULL-HEIGHT HIGH-DENSITY)           */
                /* ============================================================= */
                <div className="flex-1 flex flex-col gap-2 min-h-0 h-full select-none">
                    {/* 1. TOP 4 CASH BOOK KPI CARDS */}
                    <section className="grid grid-cols-2 lg:grid-cols-4 gap-2 shrink-0">
                        <div className="fm-top-card px-3 py-2 flex items-center justify-between">
                            <div className="flex items-center space-x-2.5 min-w-0">
                                <div className="w-7 h-7 rounded-full bg-[#14171D] text-white flex items-center justify-center text-xs shrink-0">
                                    🏦
                                </div>
                                <div className="min-w-0">
                                    <div className="font-extrabold text-[11px] text-gray-900 leading-tight truncate">
                                        Total Likuiditas Kas
                                    </div>
                                    <div className="text-[10.5px] text-gray-600 truncate">
                                        {stats.accounts.length} Rekening aktif
                                    </div>
                                </div>
                            </div>
                            <span className="text-xs font-black text-[#1565D8]">
                                {formatCurrency(stats.total_balance)}
                            </span>
                        </div>

                        <div className="fm-top-card px-3 py-2 flex items-center justify-between">
                            <div className="flex items-center space-x-2.5 min-w-0">
                                <div className="w-7 h-7 rounded-full bg-emerald-700 text-white flex items-center justify-center text-xs shrink-0">
                                    ↑
                                </div>
                                <div className="min-w-0">
                                    <div className="font-extrabold text-[11px] text-gray-900 leading-tight truncate">
                                        Kas Masuk Bulan Ini
                                    </div>
                                    <div className="text-[10.5px] text-gray-600 truncate">
                                        SPP, hibah & penerimaan
                                    </div>
                                </div>
                            </div>
                            <span className="text-xs font-black text-emerald-700">
                                {formatCurrency(stats.income_this_month)}
                            </span>
                        </div>

                        <div className="fm-top-card px-3 py-2 flex items-center justify-between">
                            <div className="flex items-center space-x-2.5 min-w-0">
                                <div className="w-7 h-7 rounded-full bg-rose-700 text-white flex items-center justify-center text-xs shrink-0">
                                    ↓
                                </div>
                                <div className="min-w-0">
                                    <div className="font-extrabold text-[11px] text-gray-900 leading-tight truncate">
                                        Kas Keluar Bulan Ini
                                    </div>
                                    <div className="text-[10.5px] text-gray-600 truncate">
                                        Beban operasional & ATK
                                    </div>
                                </div>
                            </div>
                            <span className="text-xs font-black text-rose-700">
                                {formatCurrency(stats.expense_this_month)}
                            </span>
                        </div>

                        <div className="fm-top-card px-3 py-2 flex items-center justify-between">
                            <div className="flex items-center space-x-2.5 min-w-0">
                                <div className="w-7 h-7 rounded-full bg-blue-700 text-white flex items-center justify-center text-xs shrink-0">
                                    ⚖
                                </div>
                                <div className="min-w-0">
                                    <div className="font-extrabold text-[11px] text-gray-900 leading-tight truncate">
                                        Arus Kas Bersih (Net)
                                    </div>
                                    <div className="text-[10.5px] text-gray-600 truncate">
                                        {stats.net_cash_flow_this_month >= 0 ? 'Surplus' : 'Defisit'} bulan ini
                                    </div>
                                </div>
                            </div>
                            <span
                                className={`text-xs font-black ${
                                    stats.net_cash_flow_this_month >= 0 ? 'text-emerald-700' : 'text-rose-700'
                                }`}
                            >
                                {stats.net_cash_flow_this_month >= 0 ? '+' : ''}
                                {formatCurrency(stats.net_cash_flow_this_month)}
                            </span>
                        </div>
                    </section>

                    {/* 2. ACCOUNTS STRIP + ACTION BUTTONS */}
                    <div className="fm-panel p-2.5 shrink-0 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-[10.5px] font-extrabold text-gray-700 uppercase mr-1">
                                Rekening Kas:
                            </span>
                            {stats.accounts.map((acc) => (
                                <button
                                    key={acc.id}
                                    type="button"
                                    onClick={() => {
                                        const nextAcc = selectedAccount === String(acc.id) ? '' : String(acc.id);
                                        setSelectedAccount(nextAcc);
                                        router.get(
                                            route('cash-book.index'),
                                            { ...filters, cash_account_id: nextAcc },
                                            { preserveState: true, preserveScroll: true },
                                        );
                                    }}
                                    className={`px-2 py-0.5 rounded border text-[10.5px] font-bold transition ${
                                        selectedAccount === String(acc.id)
                                            ? 'bg-[#14171D] text-white border-black'
                                            : 'bg-white text-gray-800 border-[#B5BDC6] hover:bg-gray-100'
                                    }`}
                                >
                                    {acc.name}: <span className="text-blue-600">{formatCurrency(acc.current_balance)}</span>
                                </button>
                            ))}
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                            <button
                                type="button"
                                onClick={openCreateExpenseModal}
                                className="px-2.5 py-1 rounded bg-rose-700 hover:bg-rose-800 text-white text-[11px] font-extrabold"
                            >
                                - Kas Keluar
                            </button>
                            <button
                                type="button"
                                onClick={openCreateIncomeModal}
                                className="px-2.5 py-1 rounded bg-emerald-700 hover:bg-emerald-800 text-white text-[11px] font-extrabold"
                            >
                                + Kas Masuk
                            </button>
                            <button
                                type="button"
                                onClick={() => setIsTransferModalOpen(true)}
                                className="px-2.5 py-1 rounded bg-indigo-700 hover:bg-indigo-800 text-white text-[11px] font-extrabold"
                            >
                                ⇄ Transfer Akun
                            </button>
                            <a
                                href={route('cash-book.export', {
                                    search,
                                    type: selectedType,
                                    cash_account_id: selectedAccount,
                                    expense_category_id: selectedCategory,
                                    income_category_id: selectedIncomeCategory,
                                    source_type: selectedSource,
                                    start_date: startDate,
                                    end_date: endDate,
                                })}
                                className="px-2.5 py-1 rounded bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-emerald-800 text-[11px] font-bold"
                            >
                                📥 Excel
                            </a>
                            <button
                                type="button"
                                onClick={() => setIsPrintModalOpen(true)}
                                className="px-2.5 py-1 rounded bg-white hover:bg-gray-100 border border-[#B5BDC6] text-gray-800 text-[11px] font-bold"
                            >
                                🖨 Cetak A4
                            </button>
                            <button
                                type="button"
                                onClick={() => setIsAccountModalOpen(true)}
                                className="px-2 py-1 rounded bg-[#E2E6EC] hover:bg-[#D5DBE3] border border-[#B5BDC6] text-gray-800 text-[11px] font-bold"
                            >
                                + Akun
                            </button>
                            <button
                                type="button"
                                onClick={() => setIsCategoryModalOpen(true)}
                                className="px-2 py-1 rounded bg-[#E2E6EC] hover:bg-[#D5DBE3] border border-[#B5BDC6] text-gray-800 text-[11px] font-bold"
                            >
                                Pos Beban
                            </button>
                            <Link
                                href={route('finance.settings.index')}
                                className="px-2.5 py-1 rounded bg-[#14171D] hover:bg-black text-white text-[11px] font-bold"
                            >
                                ⚙ Pengaturan
                            </Link>
                        </div>
                    </div>

                    {/* 3. COMPACT FILTER BAR */}
                    <div className="fm-panel p-2.5 shrink-0">
                        <form onSubmit={handleFilterApply} className="flex flex-wrap items-center gap-1.5">
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Cari no bukti BKK/BKM, uraian..."
                                className="bg-white border border-[#B5BDC6] rounded text-[11px] px-2.5 py-1 text-gray-800 focus:outline-none focus:border-blue-600 w-44 sm:w-56"
                            />
                            <select
                                value={selectedType}
                                onChange={(e) => setSelectedType(e.target.value)}
                                className="bg-[#E2E6EC] border border-[#B5BDC6] rounded text-[11px] font-semibold px-2 py-1 text-gray-800"
                            >
                                <option value="">Semua Tipe</option>
                                <option value="in">Kas Masuk</option>
                                <option value="out">Kas Keluar</option>
                                <option value="account_transfer">Transfer Antar Akun</option>
                            </select>
                            <select
                                value={selectedAccount}
                                onChange={(e) => setSelectedAccount(e.target.value)}
                                className="bg-[#E2E6EC] border border-[#B5BDC6] rounded text-[11px] font-semibold px-2 py-1 text-gray-800"
                            >
                                <option value="">Semua Akun Kas</option>
                                {formData.accounts.map((acc) => (
                                    <option key={acc.id} value={acc.id}>
                                        {acc.name}
                                    </option>
                                ))}
                            </select>
                            <select
                                value={selectedSource}
                                onChange={(e) => setSelectedSource(e.target.value)}
                                className="bg-[#E2E6EC] border border-[#B5BDC6] rounded text-[11px] font-semibold px-2 py-1 text-gray-800"
                            >
                                <option value="">Semua Sumber</option>
                                <option value="operational">Operasional Rutin</option>
                                <option value="student_billing">Tagihan Siswa (SPP)</option>
                                <option value="donation_grant">Hibah & Donasi</option>
                                <option value="asset_purchase">Belanja Sarana / Aset</option>
                                <option value="payroll">Gaji & Honor</option>
                            </select>
                            <input
                                type="date"
                                value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                                className="bg-white border border-[#B5BDC6] rounded text-[11px] px-2 py-0.5 text-gray-800"
                            />
                            <span className="text-[10.5px] text-gray-500">s/d</span>
                            <input
                                type="date"
                                value={endDate}
                                onChange={(e) => setEndDate(e.target.value)}
                                className="bg-white border border-[#B5BDC6] rounded text-[11px] px-2 py-0.5 text-gray-800"
                            />
                            <button
                                type="submit"
                                className="px-2.5 py-1 rounded bg-[#14171D] hover:bg-black text-white text-[11px] font-bold"
                            >
                                Filter
                            </button>
                            {(search || selectedType || selectedAccount || selectedCategory || selectedIncomeCategory || selectedSource || startDate || endDate) && (
                                <button
                                    type="button"
                                    onClick={handleResetFilter}
                                    className="px-2 py-1 rounded bg-white border border-[#B5BDC6] text-[11px] font-semibold text-gray-700"
                                >
                                    Reset
                                </button>
                            )}
                        </form>
                    </div>

                    {/* 4. FULL-HEIGHT CASH LEDGER TABLE */}
                    <div className="fm-panel p-2.5 flex-1 flex flex-col min-h-0 overflow-hidden">
                        <div className="flex items-center justify-between pb-1.5 mb-1 border-b border-gray-300 shrink-0">
                            <span className="text-[11px] font-extrabold text-blue-700 uppercase">
                                Jurnal Buku Kas Umum & Mutasi Keuangan ({transactions.total} Entri)
                            </span>
                            <span className="text-[10.5px] text-gray-600">
                                Klik baris transaksi untuk melihat detail & cetak voucher BKK/BKM
                            </span>
                        </div>

                        <div className="overflow-auto flex-1 min-h-0">
                            <table className="w-full text-left fm-table">
                                <thead className="sticky top-0 bg-[#E2E7ED] z-10">
                                    <tr>
                                        <th>No. Bukti</th>
                                        <th>Tanggal</th>
                                        <th>Tipe</th>
                                        <th>Pos Kategori</th>
                                        <th>Uraian Transaksi</th>
                                        <th>Akun Kas</th>
                                        <th className="text-right">Nominal</th>
                                        <th className="text-right">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {transactions.data.length === 0 ? (
                                        <tr>
                                            <td colSpan={8} className="py-10 text-center text-gray-500">
                                                Tidak ada riwayat transaksi kas yang cocok dengan filter yang dipilih.
                                            </td>
                                        </tr>
                                    ) : (
                                        transactions.data.map((tx) => {
                                            const isIncome = tx.type === 'in';
                                            const categoryLabel = isIncome
                                                ? tx.income_category
                                                    ? tx.income_category.name
                                                    : tx.source_type.replace('_', ' ').toUpperCase()
                                                : tx.expense_category
                                                ? tx.expense_category.name
                                                : 'Beban Operasional';

                                            return (
                                                <tr
                                                    key={tx.id}
                                                    onClick={() => setViewingTx(tx)}
                                                    className="cursor-pointer"
                                                >
                                                    <td className="font-bold text-gray-900 whitespace-nowrap">
                                                        {tx.transaction_number}
                                                    </td>
                                                    <td className="text-gray-600 whitespace-nowrap">
                                                        {tx.transaction_date}
                                                    </td>
                                                    <td>
                                                        <span
                                                            className={`px-1.5 py-0.2 rounded text-[9.5px] font-extrabold uppercase ${
                                                                isIncome
                                                                    ? 'bg-emerald-100 text-emerald-800'
                                                                    : 'bg-rose-100 text-rose-800'
                                                            }`}
                                                        >
                                                            {isIncome ? 'MASUK' : 'KELUAR'}
                                                        </span>
                                                    </td>
                                                    <td className="font-semibold text-gray-800 truncate max-w-[150px]">
                                                        {categoryLabel}
                                                    </td>
                                                    <td className="text-gray-700 truncate max-w-[220px]">
                                                        {tx.description || '-'}
                                                    </td>
                                                    <td className="text-gray-700 font-semibold whitespace-nowrap">
                                                        {tx.cash_account?.name || 'Kas'}
                                                    </td>
                                                    <td
                                                        className={`text-right font-extrabold whitespace-nowrap ${
                                                            isIncome ? 'text-emerald-700' : 'text-rose-700'
                                                        }`}
                                                    >
                                                        {isIncome ? '+' : '-'} {formatCurrency(tx.amount)}
                                                    </td>
                                                    <td
                                                        className="text-right whitespace-nowrap"
                                                        onClick={(e) => e.stopPropagation()}
                                                    >
                                                        <div className="inline-flex items-center space-x-1">
                                                            <button
                                                                type="button"
                                                                onClick={() => setViewingTx(tx)}
                                                                className="px-2 py-0.5 rounded bg-[#1565D8] hover:bg-[#104FB0] text-white text-[10px] font-bold"
                                                            >
                                                                Detail
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() => setPreviewTx(tx)}
                                                                className="px-1.5 py-0.5 rounded bg-[#E2E6EC] hover:bg-[#D5DBE3] border border-[#B5BDC6] text-gray-800 text-[10px] font-bold"
                                                                title="Cetak Voucher BKK/BKM"
                                                            >
                                                                🖨
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() => setDeletingTx(tx)}
                                                                className="px-1.5 py-0.5 rounded bg-rose-100 hover:bg-rose-200 text-rose-800 text-[10px] font-bold"
                                                                title="Hapus Transaksi"
                                                            >
                                                                ✕
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {transactions.links && transactions.links.length > 3 && (
                            <div className="shrink-0 pt-1.5 mt-1 border-t border-gray-300 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                                <span className="text-gray-600">
                                    Menampilkan {transactions.from || 0} - {transactions.to || 0} dari {transactions.total} entri
                                </span>
                                <div className="flex flex-wrap items-center gap-1">
                                    {transactions.links.map((link, idx) => (
                                        <button
                                            key={idx}
                                            type="button"
                                            disabled={!link.url}
                                            onClick={() => link.url && router.get(link.url)}
                                            dangerouslySetInnerHTML={{ __html: link.label }}
                                            className={`px-2 py-0.5 rounded border font-bold ${
                                                link.active
                                                    ? 'bg-[#1565D8] text-white border-[#104FB0]'
                                                    : link.url
                                                    ? 'bg-white text-gray-700 border-[#B5BDC6] hover:bg-gray-100'
                                                    : 'bg-gray-100 text-gray-400 border-gray-300 cursor-not-allowed'
                                            }`}
                                        />
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            ) : (
                <div className="py-6 space-y-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* 1. HEADER SECTION */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
                    <div>
                        <div className="flex items-center gap-2">
                            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/60">
                                Modul Keuangan &amp; Kas
                            </span>
                            <span className="text-xs text-slate-400">•</span>
                            <span className="text-xs text-slate-500 font-medium">
                                General Cash Ledger
                            </span>
                        </div>
                        <h1 className="text-2xl font-bold text-slate-900 tracking-tight mt-1">
                            Buku Kas Umum &amp; Beban Operasional
                        </h1>
                        <p className="text-sm text-slate-500 mt-1">
                            Pencatatan kas masuk, pos beban pengeluaran harian dengan deteksi rekening sumber otomatis.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                        <button
                            type="button"
                            onClick={openCreateExpenseModal}
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 transition shadow-xs cursor-pointer"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 12H4" />
                            </svg>
                            <span>Catat Kas Keluar</span>
                        </button>

                        <button
                            type="button"
                            onClick={openCreateIncomeModal}
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 transition shadow-xs cursor-pointer"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                            </svg>
                            <span>Catat Kas Masuk</span>
                        </button>

                        <button
                            type="button"
                            onClick={() => setIsTransferModalOpen(true)}
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 transition shadow-xs cursor-pointer"
                        >
                            <span>⇄</span>
                            <span>Transfer Antar Akun</span>
                        </button>

                        <a
                            href={route('cash-book.export', {
                                search,
                                type: selectedType,
                                cash_account_id: selectedAccount,
                                expense_category_id: selectedCategory,
                                income_category_id: selectedIncomeCategory,
                                source_type: selectedSource,
                                start_date: startDate,
                                end_date: endDate,
                            })}
                            className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-700 text-xs font-semibold hover:bg-emerald-100 transition shadow-xs"
                            title="Unduh mutasi buku kas umum sesuai filter ke format CSV/Excel"
                        >
                            <svg className="w-4 h-4 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                            <span>Ekspor Excel</span>
                        </a>

                        <button
                            type="button"
                            onClick={() => setIsPrintModalOpen(true)}
                            className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50 transition shadow-xs cursor-pointer"
                            title="Pratinjau cetak Buku Kas Umum format A4"
                        >
                            <svg className="w-4 h-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                            </svg>
                            <span>Cetak Buku Kas (A4)</span>
                        </button>

                        <button
                            type="button"
                            onClick={() => setIsAccountModalOpen(true)}
                            className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-medium hover:bg-slate-200 transition cursor-pointer"
                        >
                            <svg className="w-4 h-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                            </svg>
                            <span>+ Akun Kas</span>
                        </button>

                        <button
                            type="button"
                            onClick={() => setIsCategoryModalOpen(true)}
                            className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-medium hover:bg-slate-200 transition cursor-pointer"
                        >
                            <svg className="w-4 h-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                            </svg>
                            <span>Kelola Pos Beban &amp; Bank</span>
                        </button>

                        <Link
                            href={route('finance.settings.index')}
                            className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 transition cursor-pointer shadow-xs"
                            title="Buka Pusat Manajemen & Pengaturan Keuangan"
                        >
                            <svg className="w-4 h-4 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                            <span>Pusat Manajemen Keuangan</span>
                        </Link>
                    </div>
                </div>

                {/* 2. STAT CARDS */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {/* Card 1: Total Saldo Likuiditas */}
                    <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs relative overflow-hidden">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                                Total Likuiditas Kas
                            </span>
                            <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                                </svg>
                            </div>
                        </div>
                        <div className="mt-2 text-2xl font-bold text-slate-900">
                            {formatCurrency(stats.total_balance)}
                        </div>
                        <p className="mt-1 text-xs text-slate-400">
                            Akumulasi seluruh rekening kas &amp; bank
                        </p>
                    </div>

                    {/* Card 2: Pemasukan Bulan Ini */}
                    <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs relative overflow-hidden">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-emerald-600 uppercase tracking-wider">
                                Kas Masuk Bulan Ini
                            </span>
                            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 11l5-5m0 0l5 5m-5-5v12" />
                                </svg>
                            </div>
                        </div>
                        <div className="mt-2 text-2xl font-bold text-emerald-600">
                            {formatCurrency(stats.income_this_month)}
                        </div>
                        <p className="mt-1 text-xs text-slate-400">
                            Penerimaan SPP, hibah &amp; kas masuk
                        </p>
                    </div>

                    {/* Card 3: Pengeluaran Bulan Ini */}
                    <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs relative overflow-hidden">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-rose-600 uppercase tracking-wider">
                                Kas Keluar Bulan Ini
                            </span>
                            <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 13l-5 5m0 0l-5-5m5 5V6" />
                                </svg>
                            </div>
                        </div>
                        <div className="mt-2 text-2xl font-bold text-rose-600">
                            {formatCurrency(stats.expense_this_month)}
                        </div>
                        <p className="mt-1 text-xs text-slate-400">
                            Beban utilitas, sewa, ATK &amp; operasional
                        </p>
                    </div>

                    {/* Card 4: Arus Kas Bersih */}
                    <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs relative overflow-hidden">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                                Arus Kas Bersih (Net)
                            </span>
                            <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                                stats.net_cash_flow_this_month >= 0
                                    ? 'bg-emerald-50 text-emerald-600'
                                    : 'bg-rose-50 text-rose-600'
                            }`}>
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                                </svg>
                            </div>
                        </div>
                        <div className={`mt-2 text-2xl font-bold ${
                            stats.net_cash_flow_this_month >= 0 ? 'text-emerald-700' : 'text-rose-700'
                        }`}>
                            {stats.net_cash_flow_this_month >= 0 ? '+' : ''}
                            {formatCurrency(stats.net_cash_flow_this_month)}
                        </div>
                        <p className="mt-1 text-xs text-slate-400">
                            {stats.net_cash_flow_this_month >= 0 ? 'Surplus operasional' : 'Defisit operasional'}
                        </p>
                    </div>
                </div>

                {/* 3. DAFTAR REKENING KAS & BANK STRIP */}
                <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
                    <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                            <svg className="w-4 h-4 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M3 7l9-4 9 4M4 10h16v11H4V10z" />
                            </svg>
                            <h2 className="text-sm font-bold text-slate-800">
                                Rekening Kas &amp; Bank Aktif ({stats.accounts.length})
                            </h2>
                        </div>
                        <span className="text-xs text-slate-400">
                            Klik kartu rekening untuk menyaring buku kas
                        </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                        {stats.accounts.map((acc) => (
                            <div
                                key={acc.id}
                                onClick={() => {
                                    const nextAcc = selectedAccount === String(acc.id) ? '' : String(acc.id);
                                    setSelectedAccount(nextAcc);
                                    router.get(
                                        route('cash-book.index'),
                                        { ...filters, cash_account_id: nextAcc },
                                        { preserveState: true, preserveScroll: true },
                                    );
                                }}
                                className={`p-4 rounded-xl border transition cursor-pointer flex flex-col justify-between ${
                                    selectedAccount === String(acc.id)
                                        ? 'bg-indigo-50/70 border-indigo-400 ring-2 ring-indigo-200 shadow-xs'
                                        : 'bg-slate-50/70 border-slate-200 hover:bg-slate-100/70'
                                }`}
                            >
                                <div className="flex items-start justify-between gap-2">
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <span className="font-semibold text-slate-900 text-sm">
                                                {acc.name}
                                            </span>
                                            <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                                                acc.type === 'tunai'
                                                    ? 'bg-amber-100 text-amber-800'
                                                    : 'bg-blue-100 text-blue-800'
                                            }`}>
                                                {acc.type.toUpperCase()}
                                            </span>
                                        </div>
                                        <p className="text-xs text-slate-400 mt-0.5">
                                            {acc.bank_name ? `${acc.bank_name} • ${acc.account_number || '-'}` : 'Kas Tunai'}
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setDetailAccount(acc);
                                        }}
                                        className="shrink-0 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-50 hover:border-indigo-300 transition shadow-2xs cursor-pointer"
                                        title="Lihat Detail Buku Kas & Hutang-Piutang"
                                    >
                                        Detail
                                    </button>
                                </div>
                                <div className="mt-3 pt-2 border-t border-slate-200/60 space-y-1.5">
                                    <div className="flex items-center justify-between">
                                        <span className="text-[11px] text-slate-500">Saldo Riil</span>
                                        <span className="font-bold text-slate-900 text-sm">
                                            {formatCurrency(acc.current_balance)}
                                        </span>
                                    </div>
                                    {(Number(receivablesByAccount[acc.id] || 0) > 0 ||
                                        Number(payablesByAccount[acc.id] || 0) > 0) && (
                                        <div className="flex flex-wrap items-center justify-end gap-1.5">
                                            {Number(receivablesByAccount[acc.id] || 0) > 0 && (
                                                <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                                                    Piutang: {formatCurrency(Number(receivablesByAccount[acc.id]))}
                                                </span>
                                            )}
                                            {Number(payablesByAccount[acc.id] || 0) > 0 && (
                                                <span className="rounded bg-rose-100 px-1.5 py-0.5 text-[10px] font-bold text-rose-800">
                                                    Hutang: {formatCurrency(Number(payablesByAccount[acc.id]))}
                                                </span>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* 3B. HUTANG-PIUTANG ANTAR AKUN (DANA TALANGAN) */}
                {loans.length > 0 && (
                    <div className="bg-white rounded-2xl border border-amber-200/80 shadow-xs overflow-hidden">
                        <div className="px-5 py-3.5 bg-amber-50/70 border-b border-amber-100 flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                                <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                                <h2 className="text-sm font-bold text-slate-900">
                                    Catatan Hutang–Piutang Antar Akun (Talangan)
                                </h2>
                                {unpaidLoansCount > 0 ? (
                                    <span className="rounded-full bg-amber-200 px-2 py-0.5 text-[10px] font-bold text-amber-900">
                                        {unpaidLoansCount} Belum Lunas
                                    </span>
                                ) : (
                                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                                        Semua Lunas
                                    </span>
                                )}
                            </div>
                            <button
                                type="button"
                                onClick={() => setShowLoansPanel((v) => !v)}
                                className="text-xs font-semibold text-amber-800 hover:text-amber-950"
                            >
                                {showLoansPanel ? 'Sembunyikan' : `Tampilkan (${loans.length})`}
                            </button>
                        </div>

                        {showLoansPanel && (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-xs">
                                    <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                                        <tr>
                                            <th className="py-2.5 px-4">No. Catatan &amp; Tgl</th>
                                            <th className="py-2.5 px-4">Pos &amp; Keterangan</th>
                                            <th className="py-2.5 px-4">Akun Berhutang &rarr; Akun Piutang</th>
                                            <th className="py-2.5 px-4 text-right">Nominal / Sisa</th>
                                            <th className="py-2.5 px-4 text-center">Status</th>
                                            <th className="py-2.5 px-4 text-right">Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {loans.map((loan) => {
                                            const remaining = Math.max(0, Number(loan.amount) - Number(loan.paid_amount));
                                            const isPaid = loan.status === 'paid';
                                            return (
                                                <tr key={loan.id} className="hover:bg-slate-50/60">
                                                    <td className="py-3 px-4">
                                                        <div className="font-mono font-bold text-slate-900">
                                                            {loan.loan_number}
                                                        </div>
                                                        <div className="text-[11px] text-slate-400">
                                                            {loan.loan_date}
                                                            {loan.expense_transaction?.transaction_number &&
                                                                ` • ${loan.expense_transaction.transaction_number}`}
                                                        </div>
                                                    </td>
                                                    <td className="py-3 px-4">
                                                        <div className="font-semibold text-slate-800">
                                                            {loan.expense_category?.name || 'Dana Talangan'}
                                                        </div>
                                                        <div className="text-[11px] text-slate-500 line-clamp-1">
                                                            {loan.description || '-'}
                                                        </div>
                                                    </td>
                                                    <td className="py-3 px-4">
                                                        <div className="flex flex-wrap items-center gap-1.5">
                                                            <span className="rounded bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-800 border border-rose-200">
                                                                Hutang: {loan.debtor_account?.name}
                                                            </span>
                                                            <span className="text-slate-400">&rarr;</span>
                                                            <span className="rounded bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800 border border-amber-200">
                                                                Piutang: {loan.creditor_account?.name}
                                                            </span>
                                                        </div>
                                                    </td>
                                                    <td className="py-3 px-4 text-right">
                                                        <div className="font-bold text-slate-900">
                                                            {formatCurrency(Number(loan.amount))}
                                                        </div>
                                                        {!isPaid && (
                                                            <div className="text-[11px] font-semibold text-amber-700">
                                                                Sisa: {formatCurrency(remaining)}
                                                            </div>
                                                        )}
                                                    </td>
                                                    <td className="py-3 px-4 text-center">
                                                        <span
                                                            className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                                                isPaid
                                                                    ? 'bg-emerald-100 text-emerald-800'
                                                                    : loan.status === 'partial'
                                                                    ? 'bg-amber-100 text-amber-800'
                                                                    : 'bg-rose-100 text-rose-800'
                                                            }`}
                                                        >
                                                            {isPaid ? 'Lunas' : loan.status === 'partial' ? 'Sebagian' : 'Belum Lunas'}
                                                        </span>
                                                    </td>
                                                    <td className="py-3 px-4 text-right">
                                                        {!isPaid ? (
                                                            <button
                                                                type="button"
                                                                onClick={() => setSettlingLoans([loan])}
                                                                className="rounded-lg bg-amber-500 px-3 py-1.5 text-[11px] font-bold text-white shadow-xs transition hover:bg-amber-600 cursor-pointer"
                                                            >
                                                                Lunasi
                                                            </button>
                                                        ) : (
                                                            <span className="text-[11px] text-slate-400">
                                                                {loan.settled_at || 'Selesai'}
                                                            </span>
                                                        )}
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                )}

                {/* 4. FILTER BAR RINGKAS */}
                <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
                    <form onSubmit={handleFilterApply} className="space-y-3">
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                            {/* Search */}
                            <div className="lg:col-span-2">
                                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                                    Cari Keterangan / Nomor Bukti
                                </label>
                                <div className="relative">
                                    <input
                                        type="text"
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        placeholder="No BKK/BKM, keterangan, dll..."
                                        className="w-full text-xs rounded-xl border-slate-300 focus:border-indigo-500 focus:ring-indigo-500 pl-8 pr-3 py-2"
                                    />
                                    <svg className="w-4 h-4 text-slate-400 absolute left-2.5 top-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                    </svg>
                                </div>
                            </div>

                            {/* Tipe Transaksi */}
                            <div>
                                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                                    Tipe Transaksi
                                </label>
                                <select
                                    value={selectedType}
                                    onChange={(e) => setSelectedType(e.target.value)}
                                    className="w-full text-xs rounded-xl border-slate-300 focus:border-indigo-500 focus:ring-indigo-500 py-2"
                                >
                                    <option value="">Semua (Masuk &amp; Keluar)</option>
                                    <option value="in">Kas Masuk (Penerimaan)</option>
                                    <option value="out">Kas Keluar (Pengeluaran)</option>
                                    <option value="account_transfer">Transfer Antar Akun</option>
                                </select>
                            </div>

                            {/* Akun Kas */}
                            <div>
                                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                                    Akun Kas / Bank
                                </label>
                                <select
                                    value={selectedAccount}
                                    onChange={(e) => setSelectedAccount(e.target.value)}
                                    className="w-full text-xs rounded-xl border-slate-300 focus:border-indigo-500 focus:ring-indigo-500 py-2"
                                >
                                    <option value="">Semua Akun</option>
                                    {formData.accounts.map((acc) => (
                                        <option key={acc.id} value={acc.id}>
                                            {acc.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Pos Kategori Pemasukan / Pengeluaran */}
                            {selectedType === 'in' ? (
                                <div>
                                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                                        Pos Pemasukan
                                    </label>
                                    <select
                                        value={selectedIncomeCategory}
                                        onChange={(e) => setSelectedIncomeCategory(e.target.value)}
                                        className="w-full text-xs rounded-xl border-slate-300 focus:border-indigo-500 focus:ring-indigo-500 py-2"
                                    >
                                        <option value="">Semua Pos Masuk</option>
                                        {(formData.income_categories || []).map((cat) => (
                                            <option key={cat.id} value={cat.id}>
                                                {cat.code} - {cat.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            ) : (
                                <div>
                                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                                        Pos Beban Pengeluaran
                                    </label>
                                    <select
                                        value={selectedCategory}
                                        onChange={(e) => setSelectedCategory(e.target.value)}
                                        className="w-full text-xs rounded-xl border-slate-300 focus:border-indigo-500 focus:ring-indigo-500 py-2"
                                    >
                                        <option value="">Semua Pos Beban</option>
                                        {formData.categories.map((cat) => (
                                            <option key={cat.id} value={cat.id}>
                                                {cat.code} - {cat.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            )}

                            {/* Sumber Transaksi */}
                            <div>
                                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                                    Pos Sumber Transaksi
                                </label>
                                <select
                                    value={selectedSource}
                                    onChange={(e) => setSelectedSource(e.target.value)}
                                    className="w-full text-xs rounded-xl border-slate-300 focus:border-indigo-500 focus:ring-indigo-500 py-2"
                                >
                                    <option value="">Semua Sumber</option>
                                    <option value="operational">Operasional Rutin</option>
                                    <option value="student_billing">Tagihan Siswa (SPP)</option>
                                    <option value="donation_grant">Hibah &amp; Donasi</option>
                                    <option value="asset_purchase">Belanja Sarana / Aset</option>
                                    <option value="payroll">Gaji &amp; Honor</option>
                                </select>
                            </div>
                        </div>

                        {/* Filter Tanggal & Tombol */}
                        <div className="flex flex-col sm:flex-row items-end justify-between pt-2 border-t border-slate-100 gap-3">
                            <div className="flex flex-wrap items-center gap-2">
                                <div>
                                    <label className="block text-[10px] text-slate-400 font-semibold mb-0.5">
                                        Dari Tanggal
                                    </label>
                                    <input
                                        type="date"
                                        value={startDate}
                                        onChange={(e) => setStartDate(e.target.value)}
                                        className="text-xs rounded-lg border-slate-300 py-1.5 px-2.5"
                                    />
                                </div>
                                <span className="text-slate-400 text-xs mt-3">s/d</span>
                                <div>
                                    <label className="block text-[10px] text-slate-400 font-semibold mb-0.5">
                                        Sampai Tanggal
                                    </label>
                                    <input
                                        type="date"
                                        value={endDate}
                                        onChange={(e) => setEndDate(e.target.value)}
                                        className="text-xs rounded-lg border-slate-300 py-1.5 px-2.5"
                                    />
                                </div>
                            </div>

                            <div className="flex items-center gap-2">
                                <button
                                    type="submit"
                                    className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition cursor-pointer"
                                >
                                    Terapkan Filter
                                </button>
                                <button
                                    type="button"
                                    onClick={handleResetFilter}
                                    className="px-3 py-2 rounded-xl bg-slate-100 text-slate-600 text-xs font-medium hover:bg-slate-200 transition cursor-pointer"
                                >
                                    Reset
                                </button>
                            </div>
                        </div>
                    </form>
                </div>

                {/* 5. TABEL BUKU KAS UMUM (CLEAN & MINIMALISTIS) */}
                <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
                    <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <span className="font-bold text-sm text-slate-900">
                                Jurnal Transaksi Kas ({transactions.total} entri)
                            </span>
                        </div>
                        <span className="text-xs text-slate-400">
                            Urutan transaksi terkini di atas
                        </span>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs text-slate-600">
                            <thead className="bg-slate-50/75 text-[11px] uppercase tracking-wider text-slate-500 border-b border-slate-100">
                                <tr>
                                    <th className="py-3 px-4 font-semibold w-44">No. Bukti &amp; Tanggal</th>
                                    <th className="py-3 px-4 font-semibold w-52">Tipe &amp; Pos Kategori</th>
                                    <th className="py-3 px-4 font-semibold">Uraian Transaksi</th>
                                    <th className="py-3 px-4 font-semibold w-40">Akun Kas</th>
                                    <th className="py-3 px-4 font-semibold text-right w-40">Nominal</th>
                                    <th className="py-3 px-4 font-semibold text-center w-36">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {transactions.data.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className="py-12 text-center text-slate-400 text-sm">
                                            Tidak ada riwayat transaksi kas yang cocok dengan filter yang dipilih.
                                        </td>
                                    </tr>
                                ) : (
                                    transactions.data.map((tx) => {
                                        const isTransfer = tx.source_type === 'account_transfer';
                                        const isIncome = tx.type === 'in';
                                        const categoryLabel = isTransfer
                                            ? isIncome
                                                ? 'Transfer Masuk Antar Akun'
                                                : 'Transfer Keluar Antar Akun'
                                            : isIncome
                                            ? tx.income_category
                                                ? `${tx.income_category.name}`
                                                : tx.source_type.replace('_', ' ').toUpperCase()
                                            : tx.expense_category
                                            ? `${tx.expense_category.name}`
                                            : 'Beban Operasional';

                                        return (
                                            <tr key={tx.id} className="hover:bg-slate-50/60 transition">
                                                {/* 1. No Bukti & Tanggal */}
                                                <td className="py-3.5 px-4 align-top">
                                                    <div className="font-bold text-slate-900 font-mono text-xs">
                                                        {tx.transaction_number}
                                                    </div>
                                                    <div className="text-[11px] text-slate-400 mt-0.5">
                                                        {tx.transaction_date}
                                                    </div>
                                                </td>

                                                {/* 2. Tipe & Pos Kategori */}
                                                <td className="py-3.5 px-4 align-top">
                                                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold ${
                                                        isTransfer
                                                            ? 'bg-amber-50 text-amber-800 border border-amber-200/80'
                                                            : isIncome
                                                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/70'
                                                            : 'bg-rose-50 text-rose-700 border border-rose-200/70'
                                                    }`}>
                                                        <span className={`w-1.5 h-1.5 rounded-full ${
                                                            isTransfer ? 'bg-amber-500' : isIncome ? 'bg-emerald-500' : 'bg-rose-500'
                                                        }`} />
                                                        {isTransfer ? 'TRANSFER ANTAR AKUN' : isIncome ? 'KAS MASUK' : 'KAS KELUAR'}
                                                    </span>
                                                    <div className="text-xs font-semibold text-slate-800 mt-1 truncate max-w-[200px]" title={categoryLabel}>
                                                        {categoryLabel}
                                                    </div>
                                                </td>

                                                {/* 3. Uraian Transaksi (Clean, no extra clutter) */}
                                                <td className="py-3.5 px-4 align-top">
                                                    <div className="text-xs font-medium text-slate-700 line-clamp-1 leading-relaxed" title={tx.description}>
                                                        {tx.description || '-'}
                                                    </div>
                                                    {tx.inter_account_loan && (
                                                        <div className="mt-1">
                                                            {tx.inter_account_loan.status === 'paid' ? (
                                                                <span className="inline-flex items-center gap-1 rounded bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-800 border border-emerald-200">
                                                                    ✓ Lunas Talangan ({tx.inter_account_loan.loan_number}): Awalnya {tx.inter_account_loan.creditor_account?.name}, sudah diganti oleh {tx.inter_account_loan.debtor_account?.name}
                                                                </span>
                                                            ) : (
                                                                <span className="inline-flex items-center gap-1 rounded bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-800 border border-amber-200">
                                                                    ⏳ Talangan ({tx.inter_account_loan.loan_number}) untuk {tx.inter_account_loan.debtor_account?.name} &bull;{' '}
                                                                    {tx.inter_account_loan.status === 'partial' ? 'Cicilan Sebagian' : 'Belum Lunas'}
                                                                </span>
                                                            )}
                                                        </div>
                                                    )}
                                                </td>

                                                {/* 4. Akun Kas (Clean, without bank details or transfer types) */}
                                                <td className="py-3.5 px-4 align-top">
                                                    <div className="font-semibold text-slate-800 text-xs">
                                                        {tx.cash_account?.name || 'Kas'}
                                                    </div>
                                                    {tx.inter_account_loan?.status === 'paid' && tx.inter_account_loan.debtor_account && (
                                                        <div className="text-[10px] font-semibold text-emerald-700 mt-0.5">
                                                            &rarr; Beban {tx.inter_account_loan.debtor_account.name}
                                                        </div>
                                                    )}
                                                </td>

                                                {/* 5. Nominal (with subtle receipt icon if attached) */}
                                                <td className="py-3.5 px-4 text-right align-top">
                                                    <div className={`font-bold text-sm ${
                                                        isTransfer ? 'text-amber-700' : isIncome ? 'text-emerald-600' : 'text-rose-600'
                                                    }`}>
                                                        {isIncome ? '+' : '-'} {formatCurrency(tx.amount)}
                                                    </div>
                                                    {tx.receipt_file && (
                                                        <div className="mt-1 flex items-center justify-end text-[10px] text-indigo-600 font-medium">
                                                            <svg className="w-3 h-3 mr-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                                                            </svg>
                                                            <span>Ada Nota</span>
                                                        </div>
                                                    )}
                                                </td>

                                                {/* 6. Aksi: [👁️ View Detail], [🖨️ Voucher], [🗑️] */}
                                                <td className="py-3.5 px-4 text-center align-top">
                                                    <div className="flex items-center justify-center gap-1.5">
                                                        <button
                                                            type="button"
                                                            onClick={() => setViewingTx(tx)}
                                                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 text-xs font-semibold transition cursor-pointer shadow-2xs"
                                                            title="Lihat Detail Transaksi Lengkap"
                                                        >
                                                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                            </svg>
                                                            <span>View</span>
                                                        </button>

                                                        <button
                                                            type="button"
                                                            onClick={() => setPreviewTx(tx)}
                                                            className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition cursor-pointer"
                                                            title="Pratinjau &amp; Cetak Voucher BKK/BKM"
                                                        >
                                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                                                            </svg>
                                                        </button>

                                                        <button
                                                            type="button"
                                                            onClick={() => setDeletingTx(tx)}
                                                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer"
                                                            title="Batalkan / Hapus Transaksi"
                                                        >
                                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                            </svg>
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination Links */}
                    {transactions.links && transactions.links.length > 3 && (
                        <div className="p-4 border-t border-slate-100 flex items-center justify-between">
                            <span className="text-xs text-slate-400">
                                Menampilkan {transactions.from || 0} - {transactions.to || 0} dari {transactions.total} data
                            </span>
                            <div className="flex gap-1">
                                {transactions.links.map((link, idx) => (
                                    <button
                                        key={idx}
                                        disabled={!link.url}
                                        onClick={() => link.url && router.get(link.url)}
                                        dangerouslySetInnerHTML={{ __html: link.label }}
                                        className={`px-3 py-1.5 text-xs rounded-lg transition ${
                                            link.active
                                                ? 'bg-slate-900 text-white font-semibold'
                                                : link.url
                                                ? 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                                                : 'text-slate-300 cursor-not-allowed'
                                        }`}
                                    />
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
            )}

            {/* MODALS EXTRACTED AS CLEAN PARTIALS (LAZY-LOADED) */}
            <Suspense fallback={null}>
                {Boolean(viewingTx) && (
                    <CashTransactionDetailModal
                        transaction={viewingTx}
                        onClose={() => setViewingTx(null)}
                        onPrintVoucher={(tx) => setPreviewTx(tx)}
                        onDelete={(tx) => setDeletingTx(tx)}
                        formatCurrency={formatCurrency}
                    />
                )}

                {isCreateModalOpen && (
                    <CashTransactionCreateModal
                        isOpen={isCreateModalOpen}
                        initialType={createTxType}
                        onClose={() => setIsCreateModalOpen(false)}
                        formData={formData}
                        formatCurrency={formatCurrency}
                    />
                )}

                {isAccountModalOpen && (
                    <CashAccountCreateModal
                        isOpen={isAccountModalOpen}
                        onClose={() => setIsAccountModalOpen(false)}
                    />
                )}

                {isTransferModalOpen && (
                    <CashTransferModal
                        isOpen={isTransferModalOpen}
                        onClose={() => setIsTransferModalOpen(false)}
                        accounts={formData.accounts}
                    />
                )}

                {isCategoryModalOpen && (
                    <ExpenseCategoryManageModal
                        isOpen={isCategoryModalOpen}
                        onClose={() => setIsCategoryModalOpen(false)}
                        categories={formData.categories}
                        accounts={formData.accounts}
                        formatCurrency={formatCurrency}
                    />
                )}

                {Boolean(previewTx) && (
                    <CashTransactionVoucherModal
                        transaction={previewTx}
                        onClose={() => setPreviewTx(null)}
                        systemSettings={systemSettings}
                        formatCurrency={formatCurrency}
                    />
                )}

                {isPrintModalOpen && (
                    <CashBookPrintModal
                        isOpen={isPrintModalOpen}
                        onClose={() => setIsPrintModalOpen(false)}
                        transactions={transactions}
                        stats={stats}
                        startDate={startDate}
                        endDate={endDate}
                        systemSettings={systemSettings}
                        formatCurrency={formatCurrency}
                    />
                )}
            </Suspense>

            {/* MODAL KONFIRMASI PEMBATALAN TRANSAKSI */}
            {deletingTx && (
                <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200">
                        <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-4">
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                            </svg>
                        </div>
                        <h3 className="font-bold text-slate-900 text-base text-center">
                            Batalkan Transaksi Kas?
                        </h3>
                        <p className="text-xs text-slate-500 text-center mt-1">
                            Transaksi <span className="font-bold text-slate-800">{deletingTx.transaction_number}</span> sebesar{' '}
                            <span className="font-bold text-slate-800">{formatCurrency(deletingTx.amount)}</span> akan dihapus dan saldo akun kas terkait akan otomatis dipulihkan.
                        </p>

                        <div className="flex items-center justify-center gap-3 mt-6">
                            <button
                                type="button"
                                onClick={() => setDeletingTx(null)}
                                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200 cursor-pointer"
                            >
                                Batal
                            </button>
                            <button
                                type="button"
                                onClick={handleDeleteTransaction}
                                className="px-5 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 transition shadow-xs cursor-pointer"
                            >
                                Ya, Batalkan Transaksi
                            </button>
                        </div>
                    </div>
                </div>
            )}
            <Suspense fallback={null}>
                {Boolean(detailAccount) && (
                    <CashAccountDetailModal
                        isOpen={Boolean(detailAccount)}
                        account={detailAccount}
                        loans={loans}
                        receivableAmount={detailAccount ? Number(receivablesByAccount[detailAccount.id] || 0) : 0}
                        payableAmount={detailAccount ? Number(payablesByAccount[detailAccount.id] || 0) : 0}
                        onClose={() => setDetailAccount(null)}
                        onSettleLoans={(selected) => {
                            setDetailAccount(null);
                            setSettlingLoans(selected);
                        }}
                        formatCurrency={formatCurrency}
                    />
                )}

                {settlingLoans.length > 0 && (
                    <LoanSettlementModal
                        isOpen={settlingLoans.length > 0}
                        loans={settlingLoans}
                        onClose={() => setSettlingLoans([])}
                        formatCurrency={formatCurrency}
                    />
                )}
            </Suspense>
        </AuthenticatedLayout>
    );
}
