import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import {
    BalanceSheetReport,
    BudgetRealizationReport,
    CashFlowReport,
    IncomeStatementReport,
    PageProps,
    RevenueProjectionReport,
} from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import React, { FormEvent, useState } from 'react';

interface Props {
    incomeStatement: IncomeStatementReport;
    cashFlow: CashFlowReport;
    balanceSheet: BalanceSheetReport;
    budgetRealization: BudgetRealizationReport;
    revenueProjection: RevenueProjectionReport;
    filters: {
        start_date: string;
        end_date: string;
        tab?: string;
        academic_year_id?: string | number | null;
    };
}

export default function FinancialReportsIndex({
    incomeStatement,
    cashFlow,
    balanceSheet,
    budgetRealization,
    revenueProjection,
    filters,
}: Props) {
    const { activeTemplate } = usePage<PageProps>().props;
    const isFm27 = activeTemplate?.slug === 'fm27' || activeTemplate?.layout_shell === 'dual-topbar-widescreen';
    const [activeTab, setActiveTab] = useState<
        'income_statement' | 'cash_flow' | 'balance_sheet' | 'budget' | 'revenue_projection'
    >((filters.tab as any) || 'income_statement');

    const [startDate, setStartDate] = useState(filters.start_date);
    const [endDate, setEndDate] = useState(filters.end_date);
    const [academicYearId, setAcademicYearId] = useState<string | number>(
        filters.academic_year_id ?? revenueProjection?.academic_year?.id ?? ''
    );

    const formatCurrency = (val: number) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
        }).format(val);
    };

    const handleApplyFilter = (e?: FormEvent) => {
        if (e) e.preventDefault();
        router.get(
            route('financial-reports.index'),
            {
                start_date: startDate,
                end_date: endDate,
                academic_year_id: academicYearId,
                tab: activeTab,
            },
            { preserveState: true, preserveScroll: true },
        );
    };

    const handleAcademicYearChange = (yearId: string) => {
        setAcademicYearId(yearId);
        router.get(
            route('financial-reports.index'),
            {
                start_date: startDate,
                end_date: endDate,
                academic_year_id: yearId,
                tab: activeTab,
            },
            { preserveState: true, preserveScroll: true },
        );
    };

    const handleSetPreset = (preset: 'this_month' | 'last_month' | 'ytd') => {
        const now = new Date();
        let start = '';
        let end = '';

        if (preset === 'this_month') {
            start = new Date(now.getFullYear(), now.getMonth(), 1)
                .toISOString()
                .slice(0, 10);
            end = new Date(now.getFullYear(), now.getMonth() + 1, 0)
                .toISOString()
                .slice(0, 10);
        } else if (preset === 'last_month') {
            start = new Date(now.getFullYear(), now.getMonth() - 1, 1)
                .toISOString()
                .slice(0, 10);
            end = new Date(now.getFullYear(), now.getMonth(), 0)
                .toISOString()
                .slice(0, 10);
        } else if (preset === 'ytd') {
            start = new Date(now.getFullYear(), 0, 1).toISOString().slice(0, 10);
            end = now.toISOString().slice(0, 10);
        }

        setStartDate(start);
        setEndDate(end);

        router.get(
            route('financial-reports.index'),
            {
                start_date: start,
                end_date: end,
                academic_year_id: academicYearId,
                tab: activeTab,
            },
            { preserveState: true, preserveScroll: true },
        );
    };

    const handlePrint = () => {
        window.print();
    };

    return (
        <AuthenticatedLayout>
            <Head title="Laporan Finansial & Proyeksi Sekolah" />

            <div className={isFm27
                ? 'flex-1 flex flex-col gap-2 min-h-0 h-full overflow-y-auto pr-0.5 select-none print:p-0 print:m-0 print:max-w-none print:overflow-visible'
                : 'py-6 space-y-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 print:p-0 print:m-0 print:max-w-none'
            }>
                {/* 1. HEADER SECTION */}
                <div className={isFm27
                    ? 'fm-panel p-2.5 shrink-0 flex flex-col md:flex-row md:items-center justify-between gap-2 print:border-none print:shadow-none print:p-0'
                    : 'flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs print:border-none print:shadow-none print:p-0'
                }>
                    {isFm27 ? (
                        <div>
                            <span className="text-[11px] font-extrabold text-blue-700 uppercase">
                                📊 LAPORAN FINANSIAL &amp; PROYEKSI PENDAPATAN
                            </span>
                            <p className="text-[10px] text-slate-500">
                                Laba Rugi, Arus Kas, Neraca, Realisasi RAPBS &amp; Estimasi Pendapatan
                            </p>
                        </div>
                    ) : (
                    <div>
                        <div className="flex items-center gap-2">
                            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/60">
                                Akuntansi & Forecasting Terpadu
                            </span>
                            <span className="text-xs text-slate-400">•</span>
                            <span className="text-xs text-slate-500 font-medium">
                                Comprehensive Financial Reports & Forecasting
                            </span>
                        </div>
                        <h1 className="text-2xl font-bold text-slate-900 tracking-tight mt-1">
                            Laporan Finansial & Proyeksi Pendapatan
                        </h1>
                        <p className="text-sm text-slate-500 mt-1">
                            Kompilasi otomatis Laba Rugi, Arus Kas, Neraca, Realisasi RAPBS, serta Estimasi Uang Masuk (SPP, BOS, PPDB).
                        </p>
                    </div>
                    )}

                    <div className="flex flex-wrap items-center gap-2 print:hidden">
                        <Link
                            href={route('finance.settings.index')}
                            className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50 transition shadow-xs"
                        >
                            <svg className="w-4 h-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                            <span>Pengaturan Keuangan</span>
                        </Link>

                        <a
                            href={route('financial-reports.export', {
                                start_date: startDate,
                                end_date: endDate,
                            })}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-700 text-xs font-semibold hover:bg-emerald-100 transition shadow-xs"
                            title="Unduh laporan laba rugi ke file CSV/Excel"
                        >
                            <svg className="w-4 h-4 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                            <span>Ekspor Excel</span>
                        </a>

                        <button
                            type="button"
                            onClick={handlePrint}
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition shadow-xs"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                            </svg>
                            <span>Cetak Laporan (A4)</span>
                        </button>
                    </div>
                </div>

                {/* 2. FILTER & PRESET SECTION (Hidden when printing) */}
                <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs print:hidden">
                    <form onSubmit={handleApplyFilter} className="flex flex-col md:flex-row items-end justify-between gap-4">
                        {activeTab === 'revenue_projection' ? (
                            <div className="flex flex-wrap items-center gap-3">
                                <div>
                                    <label className="block text-[10px] text-slate-400 font-semibold mb-0.5">
                                        Pilih Tahun Ajaran Proyeksi:
                                    </label>
                                    <select
                                        value={academicYearId}
                                        onChange={(e) => handleAcademicYearChange(e.target.value)}
                                        className="text-xs rounded-xl border-slate-300 py-1.5 px-3 font-semibold text-slate-800 focus:border-emerald-500 focus:ring-emerald-500"
                                    >
                                        {revenueProjection?.academic_years?.map((ay) => (
                                            <option key={ay.id} value={ay.id}>
                                                {ay.name} {ay.is_active ? '(Aktif)' : ''}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div className="text-xs text-slate-500 mt-3 flex items-center gap-1.5">
                                    <span className="inline-block h-2 w-2 rounded-full bg-emerald-500"></span>
                                    <span>
                                        Alokasi BOS: <strong>{formatCurrency(revenueProjection?.parameters?.bos_per_student_year || 0)}</strong>/siswa/thn • Target Kolektibilitas: <strong>{revenueProjection?.parameters?.target_collection_rate}%</strong>
                                    </span>
                                </div>
                            </div>
                        ) : (
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="text-xs font-semibold text-slate-500 mr-1">
                                    Preset Periode:
                                </span>
                                <button
                                    type="button"
                                    onClick={() => handleSetPreset('this_month')}
                                    className="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
                                >
                                    Bulan Ini
                                </button>
                                <button
                                    type="button"
                                    onClick={() => handleSetPreset('last_month')}
                                    className="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
                                >
                                    Bulan Lalu
                                </button>
                                <button
                                    type="button"
                                    onClick={() => handleSetPreset('ytd')}
                                    className="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
                                >
                                    Tahun Berjalan (YTD)
                                </button>
                            </div>
                        )}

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
                            <button
                                type="submit"
                                className="mt-3.5 px-4 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 transition"
                            >
                                Terapkan
                            </button>
                        </div>
                    </form>
                </div>

                {/* 3. TABS NAVIGATION */}
                <div className="flex items-center gap-2 border-b border-slate-200 print:hidden overflow-x-auto">
                    <button
                        type="button"
                        onClick={() => setActiveTab('revenue_projection')}
                        className={`pb-3 px-4 text-xs font-bold border-b-2 transition flex items-center gap-2 shrink-0 ${
                            activeTab === 'revenue_projection'
                                ? 'border-emerald-600 text-emerald-600'
                                : 'border-transparent text-slate-500 hover:text-slate-800'
                        }`}
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                        </svg>
                        <span>Proyeksi Pendapatan</span>
                        <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-extrabold text-emerald-700">
                            Forecasting
                        </span>
                    </button>

                    <button
                        type="button"
                        onClick={() => setActiveTab('income_statement')}
                        className={`pb-3 px-4 text-xs font-bold border-b-2 transition flex items-center gap-2 shrink-0 ${
                            activeTab === 'income_statement'
                                ? 'border-indigo-600 text-indigo-600'
                                : 'border-transparent text-slate-500 hover:text-slate-800'
                        }`}
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                        </svg>
                        <span>Laba Rugi (Income Statement)</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => setActiveTab('cash_flow')}
                        className={`pb-3 px-4 text-xs font-bold border-b-2 transition flex items-center gap-2 shrink-0 ${
                            activeTab === 'cash_flow'
                                ? 'border-indigo-600 text-indigo-600'
                                : 'border-transparent text-slate-500 hover:text-slate-800'
                        }`}
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span>Arus Kas (Cash Flow)</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => setActiveTab('balance_sheet')}
                        className={`pb-3 px-4 text-xs font-bold border-b-2 transition flex items-center gap-2 shrink-0 ${
                            activeTab === 'balance_sheet'
                                ? 'border-indigo-600 text-indigo-600'
                                : 'border-transparent text-slate-500 hover:text-slate-800'
                        }`}
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3" />
                        </svg>
                        <span>Neraca Sederhana</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => setActiveTab('budget')}
                        className={`pb-3 px-4 text-xs font-bold border-b-2 transition flex items-center gap-2 shrink-0 ${
                            activeTab === 'budget'
                                ? 'border-indigo-600 text-indigo-600'
                                : 'border-transparent text-slate-500 hover:text-slate-800'
                        }`}
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                        </svg>
                        <span>Realisasi Anggaran (RAPBS)</span>
                    </button>
                </div>

                {/* ============================================================== */}
                {/* TAB 1: LAPORAN LABA RUGI (INCOME STATEMENT)                    */}
                {/* ============================================================== */}
                {activeTab === 'income_statement' && (
                    <div className="space-y-6">
                        {/* 3 Summary Cards */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
                                <span className="text-xs font-semibold text-emerald-600 uppercase tracking-wider">
                                    Total Pendapatan
                                </span>
                                <div className="mt-2 text-2xl font-bold text-slate-900">
                                    {formatCurrency(incomeStatement.revenue.total_revenue)}
                                </div>
                                <p className="text-xs text-slate-400 mt-1">
                                    SPP Siswa + Penerimaan Kas Non-SPP
                                </p>
                            </div>

                            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
                                <span className="text-xs font-semibold text-rose-600 uppercase tracking-wider">
                                    Total Beban Pengeluaran
                                </span>
                                <div className="mt-2 text-2xl font-bold text-slate-900">
                                    {formatCurrency(incomeStatement.expense.total_expense)}
                                </div>
                                <p className="text-xs text-slate-400 mt-1">
                                    Seluruh pos pengeluaran operasional
                                </p>
                            </div>

                            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
                                <span className="text-xs font-semibold text-indigo-600 uppercase tracking-wider">
                                    Surplus / Defisit Bersih
                                </span>
                                <div className={`mt-2 text-2xl font-bold ${
                                    incomeStatement.is_profit ? 'text-emerald-700' : 'text-rose-700'
                                }`}>
                                    {incomeStatement.is_profit ? '+' : ''}
                                    {formatCurrency(incomeStatement.net_profit_or_loss)}
                                </div>
                                <span className={`inline-block mt-1 text-[11px] px-2 py-0.5 rounded-full font-bold ${
                                    incomeStatement.is_profit
                                        ? 'bg-emerald-100 text-emerald-800'
                                        : 'bg-rose-100 text-rose-800'
                                }`}>
                                    {incomeStatement.is_profit ? 'SURPLUS OPERASIONAL' : 'DEFISIT OPERASIONAL'}
                                </span>
                            </div>
                        </div>

                        {/* Rincian Pendapatan & Pengeluaran */}
                        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 space-y-6">
                            <div className="border-b border-slate-100 pb-4 flex items-center justify-between">
                                <h2 className="text-base font-bold text-slate-900">
                                    Laporan Laba Rugi Operasional Sekolah
                                </h2>
                                <span className="text-xs text-slate-500 font-medium">
                                    Periode: {incomeStatement.period.start_date} s/d {incomeStatement.period.end_date}
                                </span>
                            </div>

                            {/* Section A: Pendapatan */}
                            <div>
                                <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50/70 px-3 py-2 rounded-lg mb-2">
                                    1. PENDAPATAN OPERASIONAL & KESISWAAN
                                </h3>
                                <table className="w-full text-xs text-slate-700">
                                    <tbody className="divide-y divide-slate-100">
                                        <tr className="font-semibold text-slate-900">
                                            <td className="py-2.5 px-3">Penerimaan Pembayaran Tagihan SPP & Pendidikan</td>
                                            <td className="py-2.5 px-3 text-right">
                                                {formatCurrency(incomeStatement.revenue.student_payments)}
                                            </td>
                                        </tr>
                                        {incomeStatement.revenue.by_tariff.map((t, idx) => (
                                            <tr key={idx} className="text-slate-500">
                                                <td className="py-1.5 px-6">• {t.name}</td>
                                                <td className="py-1.5 px-3 text-right">
                                                    {formatCurrency(t.total_amount)}
                                                </td>
                                            </tr>
                                        ))}
                                        <tr className="font-semibold text-slate-900 pt-2">
                                            <td className="py-2.5 px-3">Penerimaan Kas Non-SPP (Hibah, Donasi & Lain-lain)</td>
                                            <td className="py-2.5 px-3 text-right">
                                                {formatCurrency(incomeStatement.revenue.other_income)}
                                            </td>
                                        </tr>
                                        <tr className="bg-emerald-50/40 font-bold text-emerald-950 border-t-2 border-emerald-200">
                                            <td className="py-3 px-3">TOTAL PENDAPATAN (A)</td>
                                            <td className="py-3 px-3 text-right text-sm">
                                                {formatCurrency(incomeStatement.revenue.total_revenue)}
                                            </td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>

                            {/* Section B: Beban Pengeluaran */}
                            <div>
                                <h3 className="text-xs font-bold uppercase tracking-wider text-rose-700 bg-rose-50/70 px-3 py-2 rounded-lg mb-2">
                                    2. BEBAN PENGELUARAN OPERASIONAL
                                </h3>
                                <table className="w-full text-xs text-slate-700">
                                    <tbody className="divide-y divide-slate-100">
                                        {incomeStatement.expense.by_category.length === 0 ? (
                                            <tr>
                                                <td colSpan={2} className="py-3 px-3 text-center text-slate-400">
                                                    Belum ada transaksi pengeluaran pada rentang periode ini.
                                                </td>
                                            </tr>
                                        ) : (
                                            incomeStatement.expense.by_category.map((exp) => (
                                                <tr key={exp.id}>
                                                    <td className="py-2 px-3">
                                                        <span className="font-semibold text-slate-800">
                                                            {exp.code} - {exp.name}
                                                        </span>
                                                        <span className="text-[11px] text-slate-400 ml-2">
                                                            ({exp.transaction_count} transaksi)
                                                        </span>
                                                    </td>
                                                    <td className="py-2 px-3 text-right font-medium text-slate-900">
                                                        {formatCurrency(exp.total_amount)}
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                        <tr className="bg-rose-50/40 font-bold text-rose-950 border-t-2 border-rose-200">
                                            <td className="py-3 px-3">TOTAL BEBAN PENGELUARAN (B)</td>
                                            <td className="py-3 px-3 text-right text-sm">
                                                {formatCurrency(incomeStatement.expense.total_expense)}
                                            </td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>

                            {/* Section C: Hasil Akhir Laba / Rugi */}
                            <div className="pt-2 border-t-2 border-slate-900">
                                <div className="flex items-center justify-between p-4 rounded-xl bg-slate-900 text-white">
                                    <div>
                                        <span className="text-xs uppercase tracking-wider text-slate-300 font-semibold">
                                            HASIL AKHIR OPERASIONAL (A - B)
                                        </span>
                                        <h4 className="text-base font-bold">
                                            {incomeStatement.is_profit ? 'SURPLUS BERSIH PERIODE' : 'DEFISIT BERSIH PERIODE'}
                                        </h4>
                                    </div>
                                    <div className="text-xl font-extrabold text-emerald-400">
                                        {formatCurrency(incomeStatement.net_profit_or_loss)}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* ============================================================== */}
                {/* TAB 2: LAPORAN ARUS KAS (CASH FLOW)                            */}
                {/* ============================================================== */}
                {activeTab === 'cash_flow' && (
                    <div className="space-y-6">
                        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 space-y-6">
                            <div className="border-b border-slate-100 pb-4 flex items-center justify-between">
                                <h2 className="text-base font-bold text-slate-900">
                                    Laporan Arus Kas Masuk & Kas Keluar (Cash Flow)
                                </h2>
                                <span className="text-xs text-slate-500 font-medium">
                                    Periode: {cashFlow.period.start_date} s/d {cashFlow.period.end_date}
                                </span>
                            </div>

                            <table className="w-full text-xs text-slate-700">
                                <tbody className="divide-y divide-slate-100">
                                    {/* 1. Saldo Awal */}
                                    <tr className="bg-slate-50/70 font-semibold text-slate-900">
                                        <td className="py-3 px-4 text-sm">SALDO AWAL KAS & BANK (Sebelum {cashFlow.period.start_date})</td>
                                        <td className="py-3 px-4 text-right text-sm font-bold text-slate-900">
                                            {formatCurrency(cashFlow.opening_balance)}
                                        </td>
                                    </tr>

                                    {/* 2. Arus Kas Masuk */}
                                    <tr>
                                        <td className="py-3 px-4">
                                            <div className="font-semibold text-emerald-700">
                                                (+) Total Arus Kas Masuk
                                            </div>
                                            <p className="text-[11px] text-slate-400 mt-0.5">
                                                Seluruh setoran penerimaan kas & transfer bank periode ini
                                            </p>
                                        </td>
                                        <td className="py-3 px-4 text-right font-bold text-emerald-600 text-sm">
                                            + {formatCurrency(cashFlow.total_inflow)}
                                        </td>
                                    </tr>

                                    {/* 3. Arus Kas Keluar */}
                                    <tr>
                                        <td className="py-3 px-4">
                                            <div className="font-semibold text-rose-700">
                                                (-) Total Arus Kas Keluar
                                            </div>
                                            <p className="text-[11px] text-slate-400 mt-0.5">
                                                Seluruh pengeluaran biaya operasional, sarana, dan utilitas periode ini
                                            </p>
                                        </td>
                                        <td className="py-3 px-4 text-right font-bold text-rose-600 text-sm">
                                            - {formatCurrency(cashFlow.total_outflow)}
                                        </td>
                                    </tr>

                                    {/* 4. Arus Kas Bersih */}
                                    <tr className="bg-indigo-50/40 font-semibold">
                                        <td className="py-2.5 px-4 text-indigo-950">
                                            Arus Kas Bersih Periode Ini (Net Inflow / Outflow)
                                        </td>
                                        <td className="py-2.5 px-4 text-right text-indigo-950 font-bold">
                                            {cashFlow.net_cash_flow >= 0 ? '+' : ''}
                                            {formatCurrency(cashFlow.net_cash_flow)}
                                        </td>
                                    </tr>

                                    {/* 5. Saldo Akhir */}
                                    <tr className="bg-slate-900 text-white font-bold text-sm">
                                        <td className="py-3.5 px-4">
                                            SALDO AKHIR KAS & BANK BERJALAN (Per {cashFlow.period.end_date})
                                        </td>
                                        <td className="py-3.5 px-4 text-right text-base text-emerald-400 font-extrabold">
                                            {formatCurrency(cashFlow.closing_balance)}
                                        </td>
                                    </tr>
                                </tbody>
                            </table>

                            {/* Rincian Saldo Akun */}
                            <div className="pt-4 border-t border-slate-100">
                                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-3">
                                    Posisi Saldo per Rekening Kas & Bank
                                </h3>
                                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                                    {cashFlow.accounts.map((acc) => (
                                        <div key={acc.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                                            <div className="text-xs font-bold text-slate-900">
                                                {acc.name}
                                            </div>
                                            <div className="text-[10px] text-slate-400 uppercase mt-0.5">
                                                Tipe: {acc.type}
                                            </div>
                                            <div className="mt-2 text-sm font-bold text-slate-800">
                                                {formatCurrency(acc.current_balance)}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* ============================================================== */}
                {/* TAB 3: NERACA SEDERHANA (BALANCE SHEET)                        */}
                {/* ============================================================== */}
                {activeTab === 'balance_sheet' && (
                    <div className="space-y-6">
                        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 space-y-6">
                            <div className="border-b border-slate-100 pb-4 flex items-center justify-between">
                                <h2 className="text-base font-bold text-slate-900">
                                    Neraca Sederhana Likuiditas Sekolah
                                </h2>
                                <span className="text-xs text-slate-500 font-medium">
                                    Posisi per tanggal: {balanceSheet.as_of_date}
                                </span>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Sisi Kiri: ASET LANCAR */}
                                <div className="space-y-3">
                                    <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-700 bg-indigo-50/70 px-3 py-2 rounded-lg">
                                        ASET LANCAR (CURRENT ASSETS)
                                    </h3>
                                    <table className="w-full text-xs text-slate-700">
                                        <tbody className="divide-y divide-slate-100">
                                            <tr>
                                                <td className="py-2.5 px-3">
                                                    <span className="font-semibold text-slate-800">Kas & Setara Kas</span>
                                                    <p className="text-[11px] text-slate-400">Total kas tunai & rekening bank sekolah</p>
                                                </td>
                                                <td className="py-2.5 px-3 text-right font-bold text-slate-900">
                                                    {formatCurrency(balanceSheet.assets.cash_and_bank)}
                                                </td>
                                            </tr>
                                            <tr>
                                                <td className="py-2.5 px-3">
                                                    <span className="font-semibold text-slate-800">Piutang SPP & Tagihan Siswa</span>
                                                    <p className="text-[11px] text-slate-400">Tagihan terbit yang belum dilunasi siswa</p>
                                                </td>
                                                <td className="py-2.5 px-3 text-right font-bold text-amber-600">
                                                    {formatCurrency(balanceSheet.assets.accounts_receivable)}
                                                </td>
                                            </tr>
                                            <tr className="bg-indigo-50/50 font-bold text-indigo-950 border-t-2 border-indigo-200 text-sm">
                                                <td className="py-3 px-3">TOTAL ASET LANCAR</td>
                                                <td className="py-3 px-3 text-right">
                                                    {formatCurrency(balanceSheet.assets.total_assets)}
                                                </td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>

                                {/* Sisi Kanan: EKUITAS & KEWAJIBAN */}
                                <div className="space-y-3">
                                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 bg-slate-100 px-3 py-2 rounded-lg">
                                        EKUITAS / NILAI KEKAYAAN BERSIH
                                    </h3>
                                    <table className="w-full text-xs text-slate-700">
                                        <tbody className="divide-y divide-slate-100">
                                            <tr>
                                                <td className="py-2.5 px-3">
                                                    <span className="font-semibold text-slate-800">Kekayaan Bersih Yayasan / Sekolah</span>
                                                    <p className="text-[11px] text-slate-400">Total modal aset likuid & piutang operasional</p>
                                                </td>
                                                <td className="py-2.5 px-3 text-right font-bold text-slate-900">
                                                    {formatCurrency(balanceSheet.equity.net_assets_balance)}
                                                </td>
                                            </tr>
                                            <tr>
                                                <td className="py-2.5 px-3 text-slate-400">
                                                    Kewajiban Jangka Pendek
                                                </td>
                                                <td className="py-2.5 px-3 text-right font-medium text-slate-400">
                                                    Rp 0
                                                </td>
                                            </tr>
                                            <tr className="bg-slate-100 font-bold text-slate-900 border-t-2 border-slate-300 text-sm">
                                                <td className="py-3 px-3">TOTAL EKUITAS & KEWAJIBAN</td>
                                                <td className="py-3 px-3 text-right">
                                                    {formatCurrency(balanceSheet.equity.net_assets_balance)}
                                                </td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* ============================================================== */}
                {/* TAB 4: REALISASI ANGGARAN (RAB)                                */}
                {/* ============================================================== */}
                {activeTab === 'budget' && (
                    <div className="space-y-6">
                        {/* 3 RAB Summary Cards */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
                                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                                    Total Pagu Anggaran
                                </span>
                                <div className="mt-2 text-2xl font-bold text-slate-900">
                                    {formatCurrency(budgetRealization.total_budget)}
                                </div>
                                <p className="text-xs text-slate-400 mt-1">
                                    Alokasi tahun ajaran {budgetRealization.academic_year || 'Aktif'}
                                </p>
                            </div>

                            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
                                <span className="text-xs font-semibold text-rose-600 uppercase tracking-wider">
                                    Realisasi Pengeluaran Riil
                                </span>
                                <div className="mt-2 text-2xl font-bold text-rose-600">
                                    {formatCurrency(budgetRealization.total_spent)}
                                </div>
                                <p className="text-xs text-slate-400 mt-1">
                                    Total dana terserap periode ini
                                </p>
                            </div>

                            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
                                <span className="text-xs font-semibold text-emerald-600 uppercase tracking-wider">
                                    Sisa Pagu Anggaran
                                </span>
                                <div className="mt-2 text-2xl font-bold text-emerald-600">
                                    {formatCurrency(budgetRealization.total_remaining)}
                                </div>
                                <p className="text-xs text-slate-400 mt-1">
                                    Sisa dana yang belum terpakai
                                </p>
                            </div>
                        </div>

                        {/* Detail Pos Anggaran vs Realisasi */}
                        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6">
                            <div className="border-b border-slate-100 pb-4 mb-4 flex items-center justify-between">
                                <h2 className="text-base font-bold text-slate-900">
                                    Pagu Anggaran Biaya vs Realisasi Belanja ({budgetRealization.academic_year || 'Aktif'})
                                </h2>
                                <span className="text-xs text-slate-400">
                                    Persentase penyerapan anggaran per pos beban
                                </span>
                            </div>

                            {budgetRealization.items.length === 0 ? (
                                <div className="py-12 text-center text-slate-400 text-sm">
                                    Belum ada data pagu anggaran (RAPBS) yang disetel untuk tahun ajaran aktif.
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {budgetRealization.items.map((item, idx) => (
                                        <div key={idx} className="p-4 rounded-xl bg-slate-50/70 border border-slate-200/60">
                                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                                                <div>
                                                    <span className="font-bold text-xs text-slate-900">
                                                        {item.category_code} - {item.category_name}
                                                    </span>
                                                </div>
                                                <div className="text-xs text-slate-600 flex items-center gap-3">
                                                    <span>Terpakai: <strong className="text-slate-900">{formatCurrency(item.spent_amount)}</strong></span>
                                                    <span>/</span>
                                                    <span>Pagu: <strong>{formatCurrency(item.allocated_amount)}</strong></span>
                                                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                                        item.usage_percentage > 90
                                                            ? 'bg-rose-100 text-rose-800'
                                                            : item.usage_percentage > 70
                                                            ? 'bg-amber-100 text-amber-800'
                                                            : 'bg-emerald-100 text-emerald-800'
                                                    }`}>
                                                        {item.usage_percentage}%
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Progress Bar */}
                                            <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                                                <div
                                                    className={`h-2 rounded-full transition-all ${
                                                        item.usage_percentage > 90
                                                            ? 'bg-rose-600'
                                                            : item.usage_percentage > 70
                                                            ? 'bg-amber-500'
                                                            : 'bg-emerald-500'
                                                    }`}
                                                    style={{ width: `${Math.min(100, item.usage_percentage)}%` }}
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* ============================================================== */}
                {/* TAB 5: LAPORAN PROYEKSI PENDAPATAN (REVENUE FORECASTING)       */}
                {/* ============================================================== */}
                {activeTab === 'revenue_projection' && (
                    <div className="space-y-6">
                        {/* 1. Header Banner & Key Indicators */}
                        <div className="rounded-2xl bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 p-6 text-white shadow-lg">
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                <div>
                                    <div className="flex items-center gap-2">
                                        <span className="rounded-md bg-emerald-500/20 px-2.5 py-0.5 text-xs font-semibold text-emerald-300 backdrop-blur-sm">
                                            ANALISIS PERKIRAAN ARUS KAS MASUK
                                        </span>
                                        <span className="text-xs text-emerald-200/60">•</span>
                                        <span className="text-xs text-white/80">
                                            Tahun Ajaran: {revenueProjection?.academic_year?.name || 'Aktif'}
                                        </span>
                                    </div>
                                    <h2 className="mt-1 text-2xl font-bold tracking-tight text-white">
                                        Model Proyeksi Pendapatan Sekolah
                                    </h2>
                                    <p className="mt-1 text-xs text-emerald-100/80">
                                        Estimasi penerimaan terpadu berdasarkan data riil {revenueProjection?.parameters?.active_students_count} siswa aktif ({revenueProjection?.parameters?.reguler_students_count} Reguler, {revenueProjection?.parameters?.homeschooling_students_count} Homeschooling), standar BOS, dan gelombang PPDB.
                                    </p>
                                </div>

                                <div className="flex flex-wrap items-center gap-2">
                                    <div className="rounded-xl bg-white/10 px-4 py-2 text-right backdrop-blur-md">
                                        <span className="block text-[10px] font-medium text-emerald-200">
                                            Target Kolektibilitas Standar
                                        </span>
                                        <span className="text-lg font-bold text-white">
                                            {revenueProjection?.parameters?.target_collection_rate}%
                                        </span>
                                    </div>
                                    <div className="rounded-xl bg-white/10 px-4 py-2 text-right backdrop-blur-md">
                                        <span className="block text-[10px] font-medium text-emerald-200">
                                            Rata-rata SPP / Bulan
                                        </span>
                                        <span className="text-lg font-bold text-white">
                                            {formatCurrency(revenueProjection?.parameters?.avg_monthly_spp || 0)}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* 2. 4 Primary KPI Cards */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                            {/* Card 1: Total Realistis */}
                            <div className="rounded-2xl border border-emerald-200/80 bg-white p-5 shadow-xs dark:border-gray-800 dark:bg-gray-900">
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                                        Total Estimasi Realistis
                                    </span>
                                    <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                                        {revenueProjection?.scenarios?.realistic?.rate}% Target
                                    </span>
                                </div>
                                <div className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
                                    {formatCurrency(revenueProjection?.scenarios?.realistic?.total || 0)}
                                </div>
                                <p className="mt-1 text-xs text-slate-500 dark:text-gray-400">
                                    Estimasi arus kas masuk 1 tahun ajaran wajar operasional.
                                </p>
                            </div>

                                {/* Card 2: Potensi SPP Riil Per Siswa */}
                            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-gray-800 dark:bg-gray-900">
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                                        Potensi SPP (Sisa TA)
                                    </span>
                                    <span className="text-[10px] font-medium text-slate-400">
                                        {revenueProjection?.monthly_breakdown?.length || 0} Bulan
                                    </span>
                                </div>
                                <div className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
                                    {formatCurrency(revenueProjection?.sources?.spp?.yearly_potential || 0)}
                                </div>
                                <div className="mt-2 flex flex-col gap-0.5 text-[11px] text-slate-500 dark:text-gray-400 border-t border-slate-100 pt-2 dark:border-gray-800">
                                    <div className="flex justify-between">
                                        <span>Potensi per bulan:</span>
                                        <span className="font-semibold text-slate-700 dark:text-gray-300">
                                            {formatCurrency(revenueProjection?.sources?.spp?.monthly_potential || 0)}
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span>Uang Tahunan (Riil):</span>
                                        <span className="font-semibold text-indigo-700">
                                            {formatCurrency(revenueProjection?.sources?.uang_tahunan?.yearly_potential || 0)}
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span>Uang Pangkal (Riil):</span>
                                        <span className="font-semibold text-purple-700">
                                            {formatCurrency(revenueProjection?.sources?.uang_pangkal?.yearly_potential || 0)}
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span>Piutang tertunggak:</span>
                                        <span className="font-semibold text-amber-600">
                                            {formatCurrency(revenueProjection?.sources?.spp?.unpaid_receivable || 0)}
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span>Telah terbayar:</span>
                                        <span className="font-semibold text-emerald-600">
                                            {formatCurrency(revenueProjection?.sources?.spp?.realized_payments || 0)}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Card 3: Dana BOS */}
                            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-gray-800 dark:bg-gray-900">
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                                        Estimasi Dana BOS
                                    </span>
                                    <span className="text-[10px] font-medium text-slate-400">
                                        Nasional
                                    </span>
                                </div>
                                <div className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
                                    {formatCurrency(revenueProjection?.sources?.bos?.yearly_potential || 0)}
                                </div>
                                <div className="mt-2 flex flex-col gap-0.5 text-[11px] text-slate-500 dark:text-gray-400 border-t border-slate-100 pt-2 dark:border-gray-800">
                                    <div className="flex justify-between">
                                        <span>Tahap 1 (50%):</span>
                                        <span className="font-semibold text-slate-700 dark:text-gray-300">
                                            {formatCurrency(revenueProjection?.sources?.bos?.phase_1 || 0)}
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span>Tahap 2 (50%):</span>
                                        <span className="font-semibold text-slate-700 dark:text-gray-300">
                                            {formatCurrency(revenueProjection?.sources?.bos?.phase_2 || 0)}
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span>Realisasi Kas Masuk:</span>
                                        <span className="font-semibold text-emerald-600">
                                            {formatCurrency(revenueProjection?.sources?.bos?.realized_received || 0)}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Card 4: PPDB / Admisi */}
                            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-gray-800 dark:bg-gray-900">
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-semibold uppercase tracking-wider text-purple-600 dark:text-purple-400">
                                        Estimasi Admisi (PPDB)
                                    </span>
                                    <span className="text-[10px] font-medium text-slate-400">
                                        Siswa Baru
                                    </span>
                                </div>
                                <div className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
                                    {formatCurrency(revenueProjection?.sources?.ppdb?.yearly_potential || 0)}
                                </div>
                                <div className="mt-2 flex flex-col gap-0.5 text-[11px] text-slate-500 dark:text-gray-400 border-t border-slate-100 pt-2 dark:border-gray-800">
                                    <div className="flex justify-between">
                                        <span>Total Kuota:</span>
                                        <span className="font-semibold text-slate-700 dark:text-gray-300">
                                            {revenueProjection?.sources?.ppdb?.total_quota} Kursi
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span>Gelombang Pendaftaran:</span>
                                        <span className="font-semibold text-slate-700 dark:text-gray-300">
                                            {revenueProjection?.sources?.ppdb?.batches_count} Gelombang
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span>Realisasi Masuk:</span>
                                        <span className="font-semibold text-emerald-600">
                                            {formatCurrency(revenueProjection?.sources?.ppdb?.realized_received || 0)}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* 3. Analisis Sensitivitas: 3 Skenario Proyeksi */}
                        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs dark:border-gray-800 dark:bg-gray-900">
                            <div className="border-b border-slate-100 pb-4 mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 dark:border-gray-800">
                                <div>
                                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                                        Analisis Sensitivitas: Simulasi 3 Skenario Kolektibilitas
                                    </h3>
                                    <p className="text-xs text-slate-500 dark:text-gray-400">
                                        Pemodelan perkiraan arus kas berdasarkan tingkat risiko penagihan dan pemenuhan kuota siswa.
                                    </p>
                                </div>
                                <Link
                                    href={route('finance.settings.index')}
                                    className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 dark:text-emerald-400"
                                >
                                    Ubah Parameter & Target &rarr;
                                </Link>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                                {/* Skenario Pesimis */}
                                <div className="rounded-2xl border-2 border-rose-100 bg-rose-50/40 p-5 dark:border-rose-950/60 dark:bg-rose-950/10">
                                    <div className="flex items-center justify-between">
                                        <span className="rounded-md bg-rose-100 px-2.5 py-1 text-xs font-extrabold text-rose-800 dark:bg-rose-900/50 dark:text-rose-300">
                                            {revenueProjection?.scenarios?.pessimistic?.label}
                                        </span>
                                        <span className="text-[11px] font-semibold text-rose-600 dark:text-rose-400">Konservatif</span>
                                    </div>
                                    <div className="mt-3 text-2xl font-black text-rose-900 dark:text-rose-200">
                                        {formatCurrency(revenueProjection?.scenarios?.pessimistic?.total || 0)}
                                    </div>
                                    <p className="mt-1 text-xs text-rose-700/80 dark:text-rose-300/80">
                                        {revenueProjection?.scenarios?.pessimistic?.description}
                                    </p>

                                    <div className="mt-4 space-y-2 border-t border-rose-200/60 pt-3 text-xs dark:border-rose-900/40">
                                        <div className="flex justify-between text-slate-600 dark:text-gray-300">
                                            <span>SPP (80%):</span>
                                            <span className="font-bold text-slate-900 dark:text-white">{formatCurrency(revenueProjection?.scenarios?.pessimistic?.spp || 0)}</span>
                                        </div>
                                        <div className="flex justify-between text-slate-600 dark:text-gray-300">
                                            <span>Tertagih Piutang (40%):</span>
                                            <span className="font-bold text-slate-900 dark:text-white">{formatCurrency(revenueProjection?.scenarios?.pessimistic?.receivable || 0)}</span>
                                        </div>
                                        <div className="flex justify-between text-slate-600 dark:text-gray-300">
                                            <span>BOS (95%):</span>
                                            <span className="font-bold text-slate-900 dark:text-white">{formatCurrency(revenueProjection?.scenarios?.pessimistic?.bos || 0)}</span>
                                        </div>
                                        <div className="flex justify-between text-slate-600 dark:text-gray-300">
                                            <span>PPDB (65%):</span>
                                            <span className="font-bold text-slate-900 dark:text-white">{formatCurrency(revenueProjection?.scenarios?.pessimistic?.ppdb || 0)}</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Skenario Realistis */}
                                <div className="relative rounded-2xl border-2 border-indigo-200 bg-indigo-50/50 p-5 shadow-sm dark:border-indigo-800 dark:bg-indigo-950/20">
                                    <div className="absolute -top-3 right-4 rounded-full bg-indigo-600 px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white shadow-xs">
                                        Rekomendasi Rencana
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="rounded-md bg-indigo-100 px-2.5 py-1 text-xs font-extrabold text-indigo-800 dark:bg-indigo-900/60 dark:text-indigo-300">
                                            {revenueProjection?.scenarios?.realistic?.label}
                                        </span>
                                        <span className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">Target Operasional</span>
                                    </div>
                                    <div className="mt-3 text-2xl font-black text-indigo-950 dark:text-indigo-100">
                                        {formatCurrency(revenueProjection?.scenarios?.realistic?.total || 0)}
                                    </div>
                                    <p className="mt-1 text-xs text-indigo-800/80 dark:text-indigo-300/80">
                                        {revenueProjection?.scenarios?.realistic?.description}
                                    </p>

                                    <div className="mt-4 space-y-2 border-t border-indigo-200/60 pt-3 text-xs dark:border-indigo-900/40">
                                        <div className="flex justify-between text-slate-600 dark:text-gray-300">
                                            <span>SPP ({revenueProjection?.parameters?.target_collection_rate}%):</span>
                                            <span className="font-bold text-slate-900 dark:text-white">{formatCurrency(revenueProjection?.scenarios?.realistic?.spp || 0)}</span>
                                        </div>
                                        <div className="flex justify-between text-slate-600 dark:text-gray-300">
                                            <span>Tertagih Piutang (65%):</span>
                                            <span className="font-bold text-slate-900 dark:text-white">{formatCurrency(revenueProjection?.scenarios?.realistic?.receivable || 0)}</span>
                                        </div>
                                        <div className="flex justify-between text-slate-600 dark:text-gray-300">
                                            <span>BOS (100%):</span>
                                            <span className="font-bold text-slate-900 dark:text-white">{formatCurrency(revenueProjection?.scenarios?.realistic?.bos || 0)}</span>
                                        </div>
                                        <div className="flex justify-between text-slate-600 dark:text-gray-300">
                                            <span>PPDB (85%):</span>
                                            <span className="font-bold text-slate-900 dark:text-white">{formatCurrency(revenueProjection?.scenarios?.realistic?.ppdb || 0)}</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Skenario Optimis */}
                                <div className="rounded-2xl border-2 border-emerald-100 bg-emerald-50/40 p-5 dark:border-emerald-950/60 dark:bg-emerald-950/10">
                                    <div className="flex items-center justify-between">
                                        <span className="rounded-md bg-emerald-100 px-2.5 py-1 text-xs font-extrabold text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300">
                                            {revenueProjection?.scenarios?.optimistic?.label}
                                        </span>
                                        <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">Maksimum</span>
                                    </div>
                                    <div className="mt-3 text-2xl font-black text-emerald-900 dark:text-emerald-200">
                                        {formatCurrency(revenueProjection?.scenarios?.optimistic?.total || 0)}
                                    </div>
                                    <p className="mt-1 text-xs text-emerald-700/80 dark:text-emerald-300/80">
                                        {revenueProjection?.scenarios?.optimistic?.description}
                                    </p>

                                    <div className="mt-4 space-y-2 border-t border-emerald-200/60 pt-3 text-xs dark:border-emerald-900/40">
                                        <div className="flex justify-between text-slate-600 dark:text-gray-300">
                                            <span>SPP (100%):</span>
                                            <span className="font-bold text-slate-900 dark:text-white">{formatCurrency(revenueProjection?.scenarios?.optimistic?.spp || 0)}</span>
                                        </div>
                                        <div className="flex justify-between text-slate-600 dark:text-gray-300">
                                            <span>Tertagih Piutang (90%):</span>
                                            <span className="font-bold text-slate-900 dark:text-white">{formatCurrency(revenueProjection?.scenarios?.optimistic?.receivable || 0)}</span>
                                        </div>
                                        <div className="flex justify-between text-slate-600 dark:text-gray-300">
                                            <span>BOS (100%):</span>
                                            <span className="font-bold text-slate-900 dark:text-white">{formatCurrency(revenueProjection?.scenarios?.optimistic?.bos || 0)}</span>
                                        </div>
                                        <div className="flex justify-between text-slate-600 dark:text-gray-300">
                                            <span>PPDB (100%):</span>
                                            <span className="font-bold text-slate-900 dark:text-white">{formatCurrency(revenueProjection?.scenarios?.optimistic?.ppdb || 0)}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* 4. Rincian Estimasi Arus Kas Bulanan (12 Bulan Kalender Akademik) */}
                        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs dark:border-gray-800 dark:bg-gray-900">
                            <div className="border-b border-slate-100 pb-4 mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 dark:border-gray-800">
                                <div>
                                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                                        Distribusi Estimasi Arus Kas Masuk (Bulan Ini - Akhir TA)
                                    </h3>
                                    <p className="text-xs text-slate-500 dark:text-gray-400">
                                        Jadwal pencairan berkala SPP, termin Dana BOS (Tahap 1 & 2), dan penerimaan pendaftaran PPDB.
                                    </p>
                                </div>
                                <span className="text-xs font-semibold text-slate-400">
                                    Total 1 Tahun: {formatCurrency(revenueProjection?.monthly_breakdown?.reduce((acc, curr) => acc + curr.estimated_total, 0) || 0)}
                                </span>
                            </div>

                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-xs">
                                    <thead>
                                        <tr className="border-b border-slate-200 bg-slate-50/75 text-[11px] font-bold text-slate-600 dark:border-gray-800 dark:bg-gray-800 dark:text-gray-300">
                                            <th className="py-3 px-4">Periode Bulan</th>
                                            <th className="py-3 px-4">Status Siklus</th>
                                            <th className="py-3 px-4 text-right">Estimasi SPP</th>
                                            <th className="py-3 px-4 text-right">Termin BOS</th>
                                            <th className="py-3 px-4 text-right">Penerimaan PPDB</th>
                                            <th className="py-3 px-4 text-right font-extrabold text-slate-900 dark:text-white">Total Estimasi</th>
                                            <th className="py-3 px-4 text-right text-emerald-700 dark:text-emerald-400">Realisasi Kas</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 dark:divide-gray-800">
                                        {revenueProjection?.monthly_breakdown?.map((row, idx) => (
                                            <tr
                                                key={idx}
                                                className={`transition hover:bg-slate-50/60 dark:hover:bg-gray-800/50 ${
                                                    row.is_current ? 'bg-emerald-50/40 font-semibold dark:bg-emerald-950/20' : ''
                                                }`}
                                            >
                                                <td className="py-3 px-4 font-medium text-slate-900 dark:text-white">
                                                    <div className="flex items-center gap-2">
                                                        <span>{row.period_name}</span>
                                                        {row.is_current && (
                                                            <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[9px] font-bold text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-300">
                                                                Bulan Berjalan
                                                            </span>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="py-3 px-4">
                                                    <span
                                                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                                                            row.status.includes('Berjalan')
                                                                ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
                                                                : 'bg-slate-100 text-slate-600 dark:bg-gray-800 dark:text-gray-400'
                                                        }`}
                                                    >
                                                        {row.status}
                                                    </span>
                                                </td>
                                                <td className="py-3 px-4 text-right font-mono text-slate-700 dark:text-gray-300">
                                                    {formatCurrency(row.estimated_spp)}
                                                </td>
                                                <td className="py-3 px-4 text-right font-mono">
                                                    {row.estimated_bos > 0 ? (
                                                        <span className="font-semibold text-blue-600 dark:text-blue-400">
                                                            {formatCurrency(row.estimated_bos)}
                                                        </span>
                                                    ) : (
                                                        <span className="text-slate-300 dark:text-gray-600">-</span>
                                                    )}
                                                </td>
                                                <td className="py-3 px-4 text-right font-mono">
                                                    {row.estimated_ppdb > 0 ? (
                                                        <span className="font-semibold text-purple-600 dark:text-purple-400">
                                                            {formatCurrency(row.estimated_ppdb)}
                                                        </span>
                                                    ) : (
                                                        <span className="text-slate-300 dark:text-gray-600">-</span>
                                                    )}
                                                </td>
                                                <td className="py-3 px-4 text-right font-mono font-bold text-slate-900 dark:text-white">
                                                    {formatCurrency(row.estimated_total)}
                                                </td>
                                                <td className="py-3 px-4 text-right font-mono font-bold text-emerald-600 dark:text-emerald-400">
                                                    {row.actual_received > 0 ? formatCurrency(row.actual_received) : <span className="text-slate-300 dark:text-gray-600">-</span>}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                    <tfoot>
                                        <tr className="border-t-2 border-slate-300 bg-slate-50 font-bold text-slate-900 dark:border-gray-700 dark:bg-gray-800 dark:text-white">
                                            <td className="py-3 px-4" colSpan={2}>
                                                TOTAL ESTIMASI 12 BULAN
                                            </td>
                                            <td className="py-3 px-4 text-right font-mono">
                                                {formatCurrency(revenueProjection?.monthly_breakdown?.reduce((acc, c) => acc + c.estimated_spp, 0) || 0)}
                                            </td>
                                            <td className="py-3 px-4 text-right font-mono text-blue-600 dark:text-blue-400">
                                                {formatCurrency(revenueProjection?.monthly_breakdown?.reduce((acc, c) => acc + c.estimated_bos, 0) || 0)}
                                            </td>
                                            <td className="py-3 px-4 text-right font-mono text-purple-600 dark:text-purple-400">
                                                {formatCurrency(revenueProjection?.monthly_breakdown?.reduce((acc, c) => acc + c.estimated_ppdb, 0) || 0)}
                                            </td>
                                            <td className="py-3 px-4 text-right font-mono font-extrabold text-emerald-700 dark:text-emerald-400">
                                                {formatCurrency(revenueProjection?.monthly_breakdown?.reduce((acc, c) => acc + c.estimated_total, 0) || 0)}
                                            </td>
                                            <td className="py-3 px-4 text-right font-mono text-emerald-600 dark:text-emerald-400">
                                                {formatCurrency(revenueProjection?.monthly_breakdown?.reduce((acc, c) => acc + c.actual_received, 0) || 0)}
                                            </td>
                                        </tr>
                                    </tfoot>
                                </table>
                            </div>
                        </div>

                        {/* 5. Print Signatures Block */}
                        <div className="hidden print:block mt-12 pt-8 border-t border-slate-300">
                            <div className="grid grid-cols-2 text-center text-xs">
                                <div>
                                    <p className="text-slate-500">Mengetahui,</p>
                                    <p className="font-bold text-slate-900 mt-1">Kepala Sekolah</p>
                                    <div className="h-20"></div>
                                    <p className="font-bold underline text-slate-900">( ............................................ )</p>
                                    <p className="text-[10px] text-slate-500">NIP / NUPTK</p>
                                </div>
                                <div>
                                    <p className="text-slate-500">Disusun oleh,</p>
                                    <p className="font-bold text-slate-900 mt-1">Bendahara Sekolah</p>
                                    <div className="h-20"></div>
                                    <p className="font-bold underline text-slate-900">( ............................................ )</p>
                                    <p className="text-[10px] text-slate-500">NIP / NUPTK</p>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </AuthenticatedLayout>
    );
}
