import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import {
    AcademicYear,
    BillingStats,
    FeeTariffItem,
    PageProps,
    PaginatedData,
    SchoolClass,
    Student,
    StudentInvoiceItem,
    StudentPaymentItem,
} from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import React, { FormEvent, useMemo, useState } from 'react';

import BillingCreateModal from './Partials/BillingCreateModal';
import BillingDetailModal from './Partials/BillingDetailModal';
import BillingFilterToolbar from './Partials/BillingFilterToolbar';
import {
    GroupedStudentInvoiceItem,
    groupInvoicesByInstallment,
} from './Partials/billingHelpers';
import BillingInvoiceTable from './Partials/BillingInvoiceTable';
import BillingKpiOverview from './Partials/BillingKpiOverview';
import BillingPaymentHistoryTable from './Partials/BillingPaymentHistoryTable';
import BillingPaymentModal from './Partials/BillingPaymentModal';
import BillingReceiptModal from './Partials/BillingReceiptModal';
import BillingRecapPrintModal from './Partials/BillingRecapPrintModal';

interface Props {
    invoices: PaginatedData<StudentInvoiceItem>;
    stats: BillingStats;
    recentPayments: StudentPaymentItem[];
    filters: {
        search?: string;
        status?: string;
        aging_bucket?: string;
        fee_tariff_id?: string;
        period?: string;
        learning_type?: string;
        school_class_id?: string;
        academic_year_id?: string;
        start_date?: string;
        end_date?: string;
        date_type?: string;
    };
    formData: {
        students: Array<
            Pick<Student, 'id' | 'name' | 'nis' | 'learning_type' | 'current_class_id'> & {
                current_class?: Pick<SchoolClass, 'id' | 'name'> | null;
                custom_tariffs?: Array<{
                    id: number;
                    student_id: number;
                    fee_tariff_id: number;
                    custom_amount: number;
                    notes?: string | null;
                    is_active: boolean;
                }>;
            }
        >;
        tariffs: FeeTariffItem[];
        admission_components?: Array<{
            id: number;
            code: string;
            name: string;
            fee_type: string;
            default_amount: number;
            billing_cycle: string;
            cash_account_id?: number | null;
            income_category_id?: number | null;
            cash_account?: { id: number; name: string } | null;
        }>;
        academic_years: AcademicYear[];
        classes: SchoolClass[];
    };
}

export default function BillingIndex({
    invoices,
    stats,
    recentPayments,
    filters,
    formData,
}: Props) {
    const { systemSettings, activeTemplate } = usePage<PageProps>().props as any;
    const isFm27 =
        activeTemplate?.slug === 'fm27' ||
        activeTemplate?.layout_shell === 'dual-topbar-widescreen';

    const [activeTab, setActiveTab] = useState<'invoices' | 'payments'>('invoices');

    // Filter states
    const [search, setSearch] = useState(filters.search || '');
    const [selectedStatus, setSelectedStatus] = useState(filters.status || '');
    const [selectedAgingBucket, setSelectedAgingBucket] = useState(filters.aging_bucket || '');
    const [selectedTariff, setSelectedTariff] = useState(filters.fee_tariff_id || '');
    const [selectedPeriod, setSelectedPeriod] = useState(filters.period || '');
    const [selectedLearningType, setSelectedLearningType] = useState(filters.learning_type || '');
    const [selectedClass, setSelectedClass] = useState(filters.school_class_id || '');
    const [startDate, setStartDate] = useState(filters.start_date || '');
    const [endDate, setEndDate] = useState(filters.end_date || '');
    const [dateType, setDateType] = useState(filters.date_type || 'due_date');

    // Modals
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [payingInvoice, setPayingInvoice] = useState<StudentInvoiceItem | null>(null);
    const [detailInvoice, setDetailInvoice] = useState<GroupedStudentInvoiceItem | StudentInvoiceItem | null>(null);
    const [receiptPayment, setReceiptPayment] = useState<StudentPaymentItem | null>(null);
    const [deletingInvoice, setDeletingInvoice] = useState<StudentInvoiceItem | null>(null);
    const [isPrintRecapModalOpen, setIsPrintRecapModalOpen] = useState(false);

    const formatCurrency = (val: number) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
        }).format(val || 0);
    };

    // Gabungkan invoice paket cicilan
    const displayInvoices = useMemo(
        () => groupInvoicesByInstallment(invoices.data),
        [invoices.data]
    );

    const handleFilterApply = (e?: FormEvent) => {
        if (e) e.preventDefault();
        router.get(
            route('billing.index'),
            {
                search,
                status: selectedStatus,
                aging_bucket: selectedAgingBucket,
                fee_tariff_id: selectedTariff,
                period: selectedPeriod,
                learning_type: selectedLearningType,
                school_class_id: selectedClass,
                start_date: startDate,
                end_date: endDate,
                date_type: dateType,
            },
            { preserveState: true, preserveScroll: true }
        );
    };

    const handleSelectAgingBucket = (bucket: string) => {
        const newBucket = selectedAgingBucket === bucket ? '' : bucket;
        setSelectedAgingBucket(newBucket);
        router.get(
            route('billing.index'),
            {
                search,
                status: selectedStatus,
                aging_bucket: newBucket,
                fee_tariff_id: selectedTariff,
                period: selectedPeriod,
                learning_type: selectedLearningType,
                school_class_id: selectedClass,
                start_date: startDate,
                end_date: endDate,
                date_type: dateType,
            },
            { preserveState: true, preserveScroll: true }
        );
    };

    const handleResetFilter = () => {
        setSearch('');
        setSelectedStatus('');
        setSelectedAgingBucket('');
        setSelectedTariff('');
        setSelectedPeriod('');
        setSelectedLearningType('');
        setSelectedClass('');
        setStartDate('');
        setEndDate('');
        setDateType('due_date');
        router.get(route('billing.index'));
    };

    const handleDeleteInvoice = () => {
        if (!deletingInvoice) return;
        router.delete(route('billing.destroy', deletingInvoice.id), {
            preserveScroll: true,
            onSuccess: () => setDeletingInvoice(null),
        });
    };

    const exportUrl = route('billing.export', {
        search,
        status: selectedStatus,
        aging_bucket: selectedAgingBucket,
        fee_tariff_id: selectedTariff,
        period: selectedPeriod,
        learning_type: selectedLearningType,
        school_class_id: selectedClass,
        start_date: startDate,
        end_date: endDate,
        date_type: dateType,
    });

    return (
        <AuthenticatedLayout
            header={
                isFm27 ? undefined : (
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                            <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                                Pembayaran & Rekap Tagihan Siswa (Billing)
                            </h1>
                            <p className="text-xs text-slate-500 mt-1">
                                Pencatatan kas masuk, penerbitan invoice SPP massal, rekap tunggakan, dan cetak kuitansi resmi.
                            </p>
                        </div>
                    </div>
                )
            }
        >
            <Head title="Billing & Tagihan Siswa - Habibie School" />

            {isFm27 ? (
                /* ============================================================= */
                /* FM27 BILLING & RECEIVABLES VIEW (FULL-HEIGHT HIGH-DENSITY)    */
                /* ============================================================= */
                <div className="flex-1 flex flex-col gap-2 min-h-0 h-full select-none">
                    {/* 1. TOP 4 BILLING KPI CARDS */}
                    <section className="grid grid-cols-2 lg:grid-cols-4 gap-2 shrink-0">
                        <div className="fm-top-card px-3 py-2 flex items-center justify-between">
                            <div className="flex items-center space-x-2.5 min-w-0">
                                <div className="w-7 h-7 rounded-full bg-[#14171D] text-white flex items-center justify-center text-xs shrink-0">
                                    📄
                                </div>
                                <div className="min-w-0">
                                    <div className="font-extrabold text-[11px] text-gray-900 leading-tight truncate">
                                        Total Tagihan Terbit
                                    </div>
                                    <div className="text-[10.5px] text-gray-600 truncate">
                                        {invoices.total} Invoice aktif
                                    </div>
                                </div>
                            </div>
                            <span className="text-xs font-black text-gray-900">
                                {formatCurrency(stats.total_billed)}
                            </span>
                        </div>

                        <div className="fm-top-card px-3 py-2 flex items-center justify-between">
                            <div className="flex items-center space-x-2.5 min-w-0">
                                <div className="w-7 h-7 rounded-full bg-emerald-700 text-white flex items-center justify-center text-xs shrink-0">
                                    💰
                                </div>
                                <div className="min-w-0">
                                    <div className="font-extrabold text-[11px] text-gray-900 leading-tight truncate">
                                        Kas Masuk (Terkumpul)
                                    </div>
                                    <div className="text-[10.5px] text-gray-600 truncate">
                                        Realisasi pembayaran siswa
                                    </div>
                                </div>
                            </div>
                            <span className="text-xs font-black text-emerald-700">
                                {formatCurrency(stats.total_paid)}
                            </span>
                        </div>

                        <div className="fm-top-card px-3 py-2 flex items-center justify-between">
                            <div className="flex items-center space-x-2.5 min-w-0">
                                <div className="w-7 h-7 rounded-full bg-rose-700 text-white flex items-center justify-center text-xs shrink-0">
                                    ⏳
                                </div>
                                <div className="min-w-0">
                                    <div className="font-extrabold text-[11px] text-gray-900 leading-tight truncate">
                                        Sisa Piutang Berjalan
                                    </div>
                                    <div className="text-[10.5px] text-gray-600 truncate">
                                        Piutang belum terbayar
                                    </div>
                                </div>
                            </div>
                            <span className="text-xs font-black text-rose-700">
                                {formatCurrency(stats.total_unpaid)}
                            </span>
                        </div>

                        <div className="fm-top-card px-3 py-2 flex items-center justify-between">
                            <div className="flex items-center space-x-2.5 min-w-0">
                                <div className="w-7 h-7 rounded-full bg-[#1565D8] text-white flex items-center justify-center text-xs shrink-0">
                                    📈
                                </div>
                                <div className="min-w-0">
                                    <div className="font-extrabold text-[11px] text-gray-900 leading-tight truncate">
                                        Kolektibilitas SPP
                                    </div>
                                    <div className="text-[10.5px] text-gray-600 truncate">
                                        Target ideal: 90%
                                    </div>
                                </div>
                            </div>
                            <span className="text-xs font-black text-[#1565D8]">
                                {stats.collection_rate}%
                            </span>
                        </div>
                    </section>

                    {(formData.admission_components || []).length === 0 && (
                        <div className="fm-panel p-2.5 bg-amber-50 border-amber-300 text-amber-900 text-xs flex flex-wrap items-center justify-between gap-2 shrink-0">
                            <span>
                                <strong>Persiapan Awal:</strong> Komponen Biaya Siswa belum diatur. Atur di Pengaturan Keuangan agar bisa dipilih saat menerbitkan invoice manual.
                            </span>
                            <Link href={route('finance.settings.index', { tab: 'admission_components' })} className="px-2.5 py-1 rounded bg-white border border-amber-300 font-bold text-amber-900 hover:bg-amber-100">
                                Atur Komponen Biaya &rarr;
                            </Link>
                        </div>
                    )}

                    {/* 2. AGING RECEIVABLES + TACTICAL ACTION BAR */}
                    <div className="fm-panel p-2.5 shrink-0 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                            <button
                                type="button"
                                onClick={() => setActiveTab('invoices')}
                                className={`px-2.5 py-1 rounded text-[11px] border transition ${
                                    activeTab === 'invoices'
                                        ? 'bg-[#14171D] text-white border-black font-extrabold'
                                        : 'bg-[#E2E6EC] text-gray-800 border-[#B5BDC6] font-semibold hover:bg-[#D5DBE3]'
                                }`}
                            >
                                📄 Tagihan & Tunggakan ({invoices.total})
                            </button>
                            <button
                                type="button"
                                onClick={() => setActiveTab('payments')}
                                className={`px-2.5 py-1 rounded text-[11px] border transition ${
                                    activeTab === 'payments'
                                        ? 'bg-[#14171D] text-white border-black font-extrabold'
                                        : 'bg-[#E2E6EC] text-gray-800 border-[#B5BDC6] font-semibold hover:bg-[#D5DBE3]'
                                }`}
                            >
                                🧾 Riwayat Kas Masuk ({recentPayments.length})
                            </button>

                            {stats.aging && (
                                <div className="hidden xl:flex items-center gap-1 pl-2 border-l border-gray-300 text-[10.5px]">
                                    <span className="text-gray-500 font-bold mr-1">Aging:</span>
                                    {[
                                        { key: 'current', label: 'Lancar' },
                                        { key: '1_30', label: '1-30 Hr' },
                                        { key: '31_60', label: '31-60 Hr' },
                                        { key: 'over_60', label: '>60 Hr' },
                                    ].map((b) => (
                                        <button
                                            key={b.key}
                                            type="button"
                                            onClick={() => handleSelectAgingBucket(b.key)}
                                            className={`px-2 py-0.5 rounded border font-bold ${
                                                selectedAgingBucket === b.key
                                                    ? 'bg-rose-700 text-white border-rose-800'
                                                    : 'bg-white text-gray-700 border-[#B5BDC6] hover:bg-gray-100'
                                            }`}
                                        >
                                            {b.label}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                            <a
                                href={exportUrl}
                                className="px-2.5 py-1 rounded bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-emerald-800 text-[11px] font-bold"
                            >
                                📥 Excel
                            </a>
                            <button
                                type="button"
                                onClick={() => setIsPrintRecapModalOpen(true)}
                                className="px-2.5 py-1 rounded bg-white hover:bg-gray-100 border border-[#B5BDC6] text-gray-800 text-[11px] font-bold"
                            >
                                🖨 Rekap
                            </button>
                            <button
                                type="button"
                                onClick={() => setIsCreateModalOpen(true)}
                                className="px-3 py-1 rounded bg-[#1565D8] hover:bg-[#104FB0] text-white text-[11px] font-extrabold shadow-2xs"
                            >
                                + Terbitkan Invoice
                            </button>
                        </div>
                    </div>

                    {/* 3. FILTER & FULL-HEIGHT CONTENT */}
                    {activeTab === 'invoices' ? (
                        <div className="flex-1 flex flex-col gap-2 min-h-0">
                            <div className="fm-panel p-2.5 shrink-0">
                                <form onSubmit={handleFilterApply} className="flex flex-wrap items-center gap-1.5">
                                    <input
                                        type="text"
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        placeholder="Cari siswa, NIS, atau no invoice..."
                                        className="bg-white border border-[#B5BDC6] rounded text-[11px] px-2.5 py-1 text-gray-800 focus:outline-none focus:border-blue-600 w-44 sm:w-56"
                                    />
                                    <select
                                        value={selectedStatus}
                                        onChange={(e) => setSelectedStatus(e.target.value)}
                                        className="bg-[#E2E6EC] border border-[#B5BDC6] rounded text-[11px] font-semibold px-2 py-1 text-gray-800"
                                    >
                                        <option value="">Semua Status</option>
                                        <option value="belum_dibayar">Belum Dibayar</option>
                                        <option value="sebagian">Sebagian</option>
                                        <option value="lunas">Lunas</option>
                                    </select>
                                    <select
                                        value={selectedClass}
                                        onChange={(e) => setSelectedClass(e.target.value)}
                                        className="bg-[#E2E6EC] border border-[#B5BDC6] rounded text-[11px] font-semibold px-2 py-1 text-gray-800"
                                    >
                                        <option value="">Semua Rombel</option>
                                        {formData.classes.map((cls) => (
                                            <option key={cls.id} value={cls.id}>
                                                {cls.name}
                                            </option>
                                        ))}
                                    </select>
                                    <select
                                        value={selectedTariff}
                                        onChange={(e) => setSelectedTariff(e.target.value)}
                                        className="bg-[#E2E6EC] border border-[#B5BDC6] rounded text-[11px] font-semibold px-2 py-1 text-gray-800"
                                    >
                                        <option value="">Semua Pos Tarif</option>
                                        {formData.tariffs.map((t) => (
                                            <option key={t.id} value={t.id}>
                                                {t.name}
                                            </option>
                                        ))}
                                    </select>
                                    <button
                                        type="submit"
                                        className="px-2.5 py-1 rounded bg-[#14171D] hover:bg-black text-white text-[11px] font-bold"
                                    >
                                        Filter
                                    </button>
                                    {(search || selectedStatus || selectedAgingBucket || selectedClass || selectedTariff) && (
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

                            <div className="fm-panel p-2 flex-1 flex flex-col min-h-0 overflow-auto">
                                <BillingInvoiceTable
                                    invoices={invoices}
                                    displayInvoices={displayInvoices}
                                    formatCurrency={formatCurrency}
                                    onPay={(inv) => setPayingInvoice(inv)}
                                    onDetail={(inv) => setDetailInvoice(inv)}
                                    onDelete={(inv) => setDeletingInvoice(inv)}
                                />
                            </div>
                        </div>
                    ) : (
                        <div className="fm-panel p-2 flex-1 flex flex-col min-h-0 overflow-auto">
                            <BillingPaymentHistoryTable
                                recentPayments={recentPayments}
                                formatCurrency={formatCurrency}
                                onOpenReceipt={(payment) => setReceiptPayment(payment)}
                            />
                        </div>
                    )}
                </div>
            ) : (
                <div className="py-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
                    {/* 1. KPI Overview & Aging Cards */}
                    <BillingKpiOverview
                        stats={stats}
                        selectedAgingBucket={selectedAgingBucket}
                        onSelectAgingBucket={handleSelectAgingBucket}
                        formatCurrency={formatCurrency}
                    />

                    {/* 2. Tab Switcher */}
                    <div className="flex border-b border-slate-200">
                        <button
                            type="button"
                            onClick={() => setActiveTab('invoices')}
                            className={`flex items-center gap-2 border-b-2 px-6 py-3 text-xs font-bold transition sm:text-sm ${
                                activeTab === 'invoices'
                                    ? 'border-indigo-600 text-indigo-600'
                                    : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-700'
                            }`}
                        >
                            <span>📄</span>
                            Tagihan & Rekap Tunggakan
                            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-600">
                                {invoices.total}
                            </span>
                        </button>

                        <button
                            type="button"
                            onClick={() => setActiveTab('payments')}
                            className={`flex items-center gap-2 border-b-2 px-6 py-3 text-xs font-bold transition sm:text-sm ${
                                activeTab === 'payments'
                                    ? 'border-indigo-600 text-indigo-600'
                                    : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-700'
                            }`}
                        >
                            <span>🧾</span>
                            Riwayat Kas Masuk (Kuitansi)
                            <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-bold text-emerald-700">
                                {recentPayments.length}
                            </span>
                        </button>
                    </div>

                    {/* 3. Tab Contents */}
                    {activeTab === 'invoices' && (
                        <div className="space-y-4 animate-in fade-in duration-200">
                            {/* Filter Toolbar */}
                            <BillingFilterToolbar
                                search={search}
                                selectedStatus={selectedStatus}
                                selectedAgingBucket={selectedAgingBucket}
                                selectedPeriod={selectedPeriod}
                                selectedTariff={selectedTariff}
                                selectedLearningType={selectedLearningType}
                                selectedClass={selectedClass}
                                startDate={startDate}
                                endDate={endDate}
                                dateType={dateType}
                                tariffs={formData.tariffs}
                                classes={formData.classes}
                                onSearchChange={setSearch}
                                onStatusChange={setSelectedStatus}
                                onAgingBucketChange={setSelectedAgingBucket}
                                onPeriodChange={setSelectedPeriod}
                                onTariffChange={setSelectedTariff}
                                onLearningTypeChange={setSelectedLearningType}
                                onClassChange={setSelectedClass}
                                onStartDateChange={setStartDate}
                                onEndDateChange={setEndDate}
                                onDateTypeChange={setDateType}
                                onApplyFilter={handleFilterApply}
                                onResetFilter={handleResetFilter}
                                onOpenCreateModal={() => setIsCreateModalOpen(true)}
                                onOpenPrintRecapModal={() => setIsPrintRecapModalOpen(true)}
                                exportUrl={exportUrl}
                            />

                            {/* Invoices Table */}
                            <BillingInvoiceTable
                                invoices={invoices}
                                displayInvoices={displayInvoices}
                                formatCurrency={formatCurrency}
                                onPay={(inv) => setPayingInvoice(inv)}
                                onDetail={(inv) => setDetailInvoice(inv)}
                                onDelete={(inv) => setDeletingInvoice(inv)}
                            />
                        </div>
                    )}

                    {activeTab === 'payments' && (
                        <div className="space-y-4 animate-in fade-in duration-200">
                            <BillingPaymentHistoryTable
                                recentPayments={recentPayments}
                                formatCurrency={formatCurrency}
                                onOpenReceipt={(payment) => setReceiptPayment(payment)}
                            />
                        </div>
                    )}
                </div>
            )}

            {/* Modals */}
            <BillingCreateModal
                show={isCreateModalOpen}
                onClose={() => setIsCreateModalOpen(false)}
                formData={formData}
            />

            <BillingPaymentModal
                show={!!payingInvoice}
                onClose={() => setPayingInvoice(null)}
                invoice={payingInvoice}
            />

            <BillingDetailModal
                show={!!detailInvoice}
                onClose={() => setDetailInvoice(null)}
                invoice={detailInvoice}
                onPay={(installment: StudentInvoiceItem) => {
                    setDetailInvoice(null);
                    setPayingInvoice(installment);
                }}
                onDelete={(inv: StudentInvoiceItem) => {
                    setDetailInvoice(null);
                    setDeletingInvoice(inv);
                }}
                onPrintReceipt={(payment: StudentPaymentItem) => {
                    setReceiptPayment(payment);
                }}
            />

            <BillingReceiptModal
                receiptPayment={receiptPayment}
                onClose={() => setReceiptPayment(null)}
                systemSettings={systemSettings}
                formatCurrency={formatCurrency}
            />

            <BillingRecapPrintModal
                isOpen={isPrintRecapModalOpen}
                onClose={() => setIsPrintRecapModalOpen(false)}
                invoices={invoices}
                stats={stats}
                systemSettings={systemSettings}
                formatCurrency={formatCurrency}
                filterInfo={{
                    startDate,
                    endDate,
                    dateType,
                    selectedPeriod,
                }}
            />

            {/* Delete Confirmation Modal */}
            {deletingInvoice && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
                    <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl space-y-4 animate-in fade-in duration-150">
                        <div className="flex items-center gap-3 text-rose-600">
                            <span className="text-2xl">⚠️</span>
                            <h3 className="text-base font-bold text-slate-900">
                                Konfirmasi Hapus Tagihan
                            </h3>
                        </div>
                        <p className="text-xs text-slate-500 leading-relaxed">
                            Apakah Anda yakin ingin menghapus tagihan{' '}
                            <strong>{deletingInvoice.invoice_number}</strong> ({deletingInvoice.title}) untuk siswa{' '}
                            <strong>{deletingInvoice.student?.name}</strong>? Tindakan ini tidak dapat dibatalkan.
                        </p>
                        <div className="flex items-center justify-end gap-2.5 pt-2">
                            <button
                                type="button"
                                onClick={() => setDeletingInvoice(null)}
                                className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-50 transition"
                            >
                                Batal
                            </button>
                            <button
                                type="button"
                                onClick={handleDeleteInvoice}
                                className="rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-rose-700 transition shadow-2xs"
                            >
                                Ya, Hapus
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
