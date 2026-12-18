import { Link, router } from '@inertiajs/react';
import React, { useEffect, useState } from 'react';

export interface LeaderStats {
    last_updated_at?: string;
    total_students: number;
    total_capacity: number;
    capacity_ratio: number;
    total_branches: number;
    total_cash_balance: number;
    total_unpaid_amount: number;
    monthly_cash_in?: number;
    monthly_cash_out?: number;
    realtime_pulse?: {
        total_employees: number;
        employees_present_today: number;
        employees_leave_today: number;
        students_present_today: number;
        students_absent_today: number;
        trial_classes_today: number;
    };
    cash_pockets?: Array<{
        id: number;
        name: string;
        type: string;
        bank_name?: string | null;
        account_number?: string | null;
        entity_scope: string;
        current_balance: number;
    }>;
    cash_flow_detail?: {
        inflow_by_category: Array<{ label: string; total: number; count: number }>;
        outflow_by_category: Array<{ label: string; total: number; count: number }>;
        recent_transactions: Array<{
            id: number;
            transaction_number: string;
            type: 'in' | 'out';
            transaction_date: string;
            amount: number;
            payment_method?: string | null;
            recipient_or_payer?: string | null;
            description?: string | null;
            source_type?: string | null;
            fund_pocket?: string | null;
            cash_account?: { id: number; name: string } | null;
            income_category?: { id: number; name: string } | null;
            expense_category?: { id: number; name: string } | null;
        }>;
    };
    learning_quality?: {
        total_plans: number;
        agreed_plans: number;
        cpa_plans: number;
        montessori_plans: number;
        total_evaluations: number;
        avg_mastery_score: number;
        parent_feedback_count: number;
    };
    crm_pipeline: {
        inquiries?: number;
        total_leads: number;
        pending_scheduled?: number;
        awaiting_contract?: number;
        converted: number;
    };
    approvals_pending: {
        dispensations: number;
        employee_leaves: number;
        branch_transfers?: number;
        reimbursements?: number;
        total: number;
    };
    pending_leave_items?: Array<{
        id: number;
        leave_type: string;
        start_date: string;
        end_date: string;
        total_days: number;
        reason?: string | null;
        employee?: { id: number; name: string; position?: string | null } | null;
    }>;
    pending_dispensation_items?: Array<{
        id: number;
        dispensation_reason?: string | null;
        total_arrears_amount?: number;
        student?: { id: number; name: string; nis?: string | null } | null;
        to_academic_year?: { id: number; name: string } | null;
    }>;
    pending_transfer_items?: Array<{
        id: number;
        transfer_number: string;
        reason?: string | null;
        status: string;
        student?: { id: number; name: string; nis?: string | null } | null;
        from_branch?: { id: number; name: string } | null;
        to_branch?: { id: number; name: string } | null;
    }>;
    pending_reimbursement_items?: Array<{
        id: number;
        title: string;
        description?: string | null;
        amount: number;
        expense_date: string;
        requester?: { id: number; name: string } | null;
        employee?: { id: number; name: string } | null;
        expense_category?: { id: number; name: string } | null;
    }>;
    branches: Array<{
        id: number;
        name: string;
        type: string;
        city?: string | null;
        active_students_count?: number;
    }>;
}

const formatRupiah = (val: number) =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(val || 0);

export default function LeaderDashboardView({ stats }: { stats: LeaderStats }) {
    const [autoRefresh, setAutoRefresh] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [approvalTab, setApprovalTab] = useState<'leaves' | 'dispensations' | 'transfers'>('leaves');
    const [cashFilter, setCashFilter] = useState<'all' | 'in' | 'out'>('all');
    const [processingKey, setProcessingKey] = useState<string | null>(null);
    const [rejectLeaveId, setRejectLeaveId] = useState<number | null>(null);
    const [rejectReason, setRejectReason] = useState('');

    const refreshData = () => {
        setIsRefreshing(true);
        router.reload({
            only: ['dashboardData'],
            onFinish: () => setIsRefreshing(false),
        });
    };

    useEffect(() => {
        if (!autoRefresh) return;
        const timer = setInterval(() => {
            router.reload({ only: ['dashboardData'] });
        }, 30000);
        return () => clearInterval(timer);
    }, [autoRefresh]);

    const handleApproveLeave = (id: number) => {
        setProcessingKey(`leave-${id}`);
        router.patch(route('employee-leaves.approve', id), {}, {
            preserveScroll: true,
            onFinish: () => setProcessingKey(null),
        });
    };

    const handleRejectLeave = (id: number) => {
        if (!rejectReason.trim() || rejectReason.trim().length < 3) return;
        setProcessingKey(`leave-reject-${id}`);
        router.patch(route('employee-leaves.reject', id), { rejection_reason: rejectReason.trim() }, {
            preserveScroll: true,
            onSuccess: () => {
                setRejectLeaveId(null);
                setRejectReason('');
            },
            onFinish: () => setProcessingKey(null),
        });
    };

    const handleApproveDispensation = (id: number) => {
        setProcessingKey(`disp-${id}`);
        router.patch(route('student-re-registrations.approve-dispensation', id), {}, {
            preserveScroll: true,
            onFinish: () => setProcessingKey(null),
        });
    };

    const handleApproveTransfer = (id: number) => {
        setProcessingKey(`transfer-${id}`);
        router.post(route('student-branch-transfers.approve-central', id), {}, {
            preserveScroll: true,
            onFinish: () => setProcessingKey(null),
        });
    };

    const pulse = stats.realtime_pulse;
    const leaveItems = stats.pending_leave_items || [];
    const dispItems = stats.pending_dispensation_items || [];
    const transferItems = stats.pending_transfer_items || [];
    const quality = stats.learning_quality;
    const cashFlow = stats.cash_flow_detail;
    const filteredTransactions = (cashFlow?.recent_transactions || []).filter((tx) =>
        cashFilter === 'all' ? true : tx.type === cashFilter
    );

    return (
        <div className="space-y-5">
            {/* Real-time Control Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 bg-white rounded-2xl border border-slate-200 px-4 py-3 shadow-2xs">
                <div className="flex items-center gap-2.5 text-xs">
                    <span className="inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="font-bold text-slate-900">Pemantauan Real-Time Yayasan</span>
                    {stats.last_updated_at && (
                        <span className="text-slate-400">
                            &bull; Diperbarui {stats.last_updated_at}
                        </span>
                    )}
                </div>

                <div className="flex items-center gap-2">
                    <label className="inline-flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer select-none bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-200">
                        <input
                            type="checkbox"
                            checked={autoRefresh}
                            onChange={(e) => setAutoRefresh(e.target.checked)}
                            className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 w-3.5 h-3.5"
                        />
                        <span>Auto-Refresh (30d)</span>
                    </label>
                    <button
                        type="button"
                        onClick={refreshData}
                        disabled={isRefreshing}
                        className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition disabled:opacity-60"
                    >
                        {isRefreshing ? 'Memuat...' : '🔄 Refresh Sekarang'}
                    </button>
                </div>
            </div>

            {/* Blok 1: Executive KPI Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs">
                    <div className="text-[11px] font-bold uppercase text-slate-500">Total Kas Aktif</div>
                    <div className="text-xl font-extrabold text-emerald-700 mt-1">
                        {formatRupiah(stats.total_cash_balance)}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-1 space-y-0.5">
                        <div>Masuk bln ini: <strong className="text-emerald-700">+{formatRupiah(stats.monthly_cash_in || 0)}</strong></div>
                        <div>Keluar bln ini: <strong className="text-rose-600">-{formatRupiah(stats.monthly_cash_out || 0)}</strong></div>
                    </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs">
                    <div className="text-[11px] font-bold uppercase text-slate-500">Kapasitas &amp; Unit Aktif</div>
                    <div className="text-xl font-extrabold text-slate-900 mt-1">
                        {stats.total_students} / {stats.total_capacity} ({stats.capacity_ratio}%)
                    </div>
                    <div className="text-[11px] text-slate-500 mt-1">
                        {stats.total_branches} unit/cabang beroperasi &bull; Piutang {formatRupiah(stats.total_unpaid_amount)}
                    </div>
                </div>

                <div className="bg-white rounded-2xl border border-sky-200 bg-sky-50/30 p-4 shadow-2xs">
                    <div className="text-[11px] font-bold uppercase text-sky-700">Kondisi Sekolah Hari Ini</div>
                    <div className="text-lg font-extrabold text-slate-900 mt-1">
                        {pulse?.employees_present_today ?? 0} / {pulse?.total_employees ?? 0} Pegawai Hadir
                    </div>
                    <div className="text-[11px] text-slate-600 mt-1">
                        {pulse?.students_present_today ?? 0} siswa hadir &bull; {pulse?.trial_classes_today ?? 0} trial hari ini
                    </div>
                </div>

                <div className="bg-white rounded-2xl border border-amber-200 bg-amber-50/40 p-4 shadow-2xs">
                    <div className="text-[11px] font-bold uppercase text-amber-700">Inbox Persetujuan</div>
                    <div className="text-xl font-extrabold text-amber-800 mt-1">
                        {stats.approvals_pending.total} Menunggu
                    </div>
                    <div className="text-[11px] text-amber-700 mt-1">
                        {stats.approvals_pending.employee_leaves} cuti &bull; {stats.approvals_pending.dispensations} dispensasi &bull; {(stats.approvals_pending.branch_transfers ?? 0) + (stats.approvals_pending.reimbursements ?? 0)} mutasi/klaim
                    </div>
                </div>
            </div>

            {/* Blok 2: Pusat Persetujuan Ketua Yayasan (Actionable) */}
            <div className="bg-white rounded-2xl border border-amber-200/80 shadow-2xs overflow-hidden">
                <div className="px-5 py-3.5 bg-amber-50/60 border-b border-amber-100 flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h3 className="text-sm font-bold text-slate-900">
                            ✍️ Pusat Persetujuan Ketua Yayasan
                        </h3>
                        <p className="text-xs text-slate-500">
                            Tinjau dan berikan persetujuan langsung dari dasbor eksekutif.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 bg-white p-1 rounded-xl border border-amber-200/80 text-xs">
                        <button
                            type="button"
                            onClick={() => setApprovalTab('leaves')}
                            className={`px-3 py-1.5 rounded-lg font-bold transition ${
                                approvalTab === 'leaves' ? 'bg-amber-600 text-white' : 'text-slate-600 hover:bg-slate-50'
                            }`}
                        >
                            Cuti Pegawai ({leaveItems.length})
                        </button>
                        <button
                            type="button"
                            onClick={() => setApprovalTab('dispensations')}
                            className={`px-3 py-1.5 rounded-lg font-bold transition ${
                                approvalTab === 'dispensations' ? 'bg-amber-600 text-white' : 'text-slate-600 hover:bg-slate-50'
                            }`}
                        >
                            Dispensasi ({dispItems.length})
                        </button>
                        <button
                            type="button"
                            onClick={() => setApprovalTab('transfers')}
                            className={`px-3 py-1.5 rounded-lg font-bold transition ${
                                approvalTab === 'transfers' ? 'bg-amber-600 text-white' : 'text-slate-600 hover:bg-slate-50'
                            }`}
                        >
                            Mutasi Cabang ({transferItems.length})
                        </button>
                    </div>
                </div>

                <div className="p-4">
                    {approvalTab === 'leaves' && (
                        leaveItems.length > 0 ? (
                            <div className="divide-y divide-slate-100">
                                {leaveItems.map((lv) => (
                                    <div key={lv.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                                        <div>
                                            <div className="font-bold text-slate-900">
                                                {lv.employee?.name || 'Pegawai'}{' '}
                                                <span className="font-normal text-slate-500">({lv.employee?.position || '-'})</span>
                                            </div>
                                            <div className="text-slate-600 mt-0.5">
                                                <span className="uppercase font-semibold text-indigo-700">{lv.leave_type}</span> &bull; {lv.start_date} s.d. {lv.end_date} ({lv.total_days} hari)
                                            </div>
                                            {lv.reason && <p className="text-[11px] text-slate-500 mt-0.5">Alasan: {lv.reason}</p>}
                                            {rejectLeaveId === lv.id && (
                                                <div className="mt-2 flex items-center gap-2">
                                                    <input
                                                        type="text"
                                                        value={rejectReason}
                                                        onChange={(e) => setRejectReason(e.target.value)}
                                                        placeholder="Alasan penolakan (min 3 karakter)..."
                                                        className="rounded-lg border-slate-300 text-xs py-1 px-2.5 w-64"
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={() => handleRejectLeave(lv.id)}
                                                        disabled={rejectReason.trim().length < 3 || processingKey === `leave-reject-${lv.id}`}
                                                        className="px-2.5 py-1 rounded-lg bg-rose-600 text-white font-bold text-[11px] disabled:opacity-50"
                                                    >
                                                        Konfirmasi Tolak
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => { setRejectLeaveId(null); setRejectReason(''); }}
                                                        className="text-[11px] text-slate-500 hover:text-slate-700"
                                                    >
                                                        Batal
                                                    </button>
                                                </div>
                                            )}
                                        </div>

                                        <div className="flex items-center gap-2 shrink-0">
                                            <button
                                                type="button"
                                                onClick={() => handleApproveLeave(lv.id)}
                                                disabled={processingKey === `leave-${lv.id}`}
                                                className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] transition disabled:opacity-50"
                                            >
                                                ✓ Setujui
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setRejectLeaveId(lv.id)}
                                                className="px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold text-[11px] transition"
                                            >
                                                ✕ Tolak
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="py-5 text-center text-xs text-slate-400">
                                Tidak ada pengajuan cuti pegawai yang menunggu persetujuan.
                            </div>
                        )
                    )}

                    {approvalTab === 'dispensations' && (
                        dispItems.length > 0 ? (
                            <div className="divide-y divide-slate-100">
                                {dispItems.map((dp) => (
                                    <div key={dp.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                                        <div>
                                            <div className="font-bold text-slate-900">
                                                {dp.student?.name || 'Siswa'} <span className="font-mono text-slate-400">({dp.student?.nis || '-'})</span>
                                            </div>
                                            <div className="text-slate-600 mt-0.5">
                                                TA: {dp.to_academic_year?.name || '-'} &bull; Tunggakan: <strong className="text-rose-700">{formatRupiah(dp.total_arrears_amount || 0)}</strong>
                                            </div>
                                            {dp.dispensation_reason && <p className="text-[11px] text-slate-500 mt-0.5">Catatan: {dp.dispensation_reason}</p>}
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() => handleApproveDispensation(dp.id)}
                                            disabled={processingKey === `disp-${dp.id}`}
                                            className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] shrink-0 transition disabled:opacity-50"
                                        >
                                            ✓ Setujui Dispensasi
                                        </button>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="py-5 text-center text-xs text-slate-400">
                                Tidak ada pengajuan dispensasi biaya yang menunggu persetujuan.
                            </div>
                        )
                    )}

                    {approvalTab === 'transfers' && (
                        transferItems.length > 0 ? (
                            <div className="divide-y divide-slate-100">
                                {transferItems.map((tr) => (
                                    <div key={tr.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                                        <div>
                                            <div className="font-bold text-slate-900">
                                                {tr.student?.name || 'Siswa'} <span className="font-mono text-slate-400">({tr.transfer_number})</span>
                                            </div>
                                            <div className="text-slate-600 mt-0.5">
                                                {tr.from_branch?.name || '-'} &rarr; <strong>{tr.to_branch?.name || '-'}</strong>
                                            </div>
                                            {tr.reason && <p className="text-[11px] text-slate-500 mt-0.5">Alasan: {tr.reason}</p>}
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() => handleApproveTransfer(tr.id)}
                                            disabled={processingKey === `transfer-${tr.id}`}
                                            className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] shrink-0 transition disabled:opacity-50"
                                        >
                                            ✓ Sahkan Mutasi
                                        </button>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="py-5 text-center text-xs text-slate-400">
                                Tidak ada pengajuan mutasi cabang yang menunggu pengesahan pusat.
                            </div>
                        )
                    )}
                </div>
            </div>

            {/* Blok 3: Arus Kas Detail (Apa Saja yang Masuk & Keluar) */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                        <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide">
                            Rincian Arus Kas Masuk &amp; Keluar
                        </h3>
                        <p className="text-xs text-slate-500">
                            Rekap sumber pemasukan dan pos pengeluaran bulan ini beserta mutasi kas terbaru.
                        </p>
                    </div>
                    <Link
                        href={route('financial-reports.index')}
                        className="text-xs font-semibold text-indigo-600 hover:underline"
                    >
                        Laporan Keuangan Lengkap &rarr;
                    </Link>
                </div>

                {/* 2 Kolom Ringkasan Kategori Masuk & Keluar */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50/30 p-3.5 space-y-2">
                        <div className="flex items-center justify-between text-xs font-bold text-emerald-900">
                            <span>📈 Pos Pemasukan Bulan Ini</span>
                            <span>+{formatRupiah(stats.monthly_cash_in || 0)}</span>
                        </div>
                        <div className="divide-y divide-emerald-100 text-xs">
                            {(cashFlow?.inflow_by_category || []).map((row, idx) => (
                                <div key={idx} className="py-1.5 flex items-center justify-between">
                                    <span className="text-slate-700 font-medium">
                                        {row.label} <span className="text-[10px] text-slate-400">({row.count}x)</span>
                                    </span>
                                    <span className="font-bold text-emerald-700">+{formatRupiah(row.total)}</span>
                                </div>
                            ))}
                            {(!cashFlow?.inflow_by_category || cashFlow.inflow_by_category.length === 0) && (
                                <div className="py-3 text-center text-slate-400">Belum ada pemasukan tercatat bulan ini.</div>
                            )}
                        </div>
                    </div>

                    <div className="rounded-xl border border-rose-200 bg-rose-50/30 p-3.5 space-y-2">
                        <div className="flex items-center justify-between text-xs font-bold text-rose-900">
                            <span>📉 Pos Pengeluaran Bulan Ini</span>
                            <span>-{formatRupiah(stats.monthly_cash_out || 0)}</span>
                        </div>
                        <div className="divide-y divide-rose-100 text-xs">
                            {(cashFlow?.outflow_by_category || []).map((row, idx) => (
                                <div key={idx} className="py-1.5 flex items-center justify-between">
                                    <span className="text-slate-700 font-medium">
                                        {row.label} <span className="text-[10px] text-slate-400">({row.count}x)</span>
                                    </span>
                                    <span className="font-bold text-rose-700">-{formatRupiah(row.total)}</span>
                                </div>
                            ))}
                            {(!cashFlow?.outflow_by_category || cashFlow.outflow_by_category.length === 0) && (
                                <div className="py-3 text-center text-slate-400">Belum ada pengeluaran tercatat bulan ini.</div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Mutasi Transaksi Kas Terbaru */}
                <div className="space-y-2 pt-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-bold text-slate-800">Mutasi Transaksi Kas Terbaru</span>
                        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg text-[11px]">
                            {(['all', 'in', 'out'] as const).map((f) => (
                                <button
                                    key={f}
                                    type="button"
                                    onClick={() => setCashFilter(f)}
                                    className={`px-2.5 py-1 rounded-md font-bold transition ${
                                        cashFilter === f ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500 hover:text-slate-800'
                                    }`}
                                >
                                    {f === 'all' ? 'Semua' : f === 'in' ? 'Kas Masuk' : 'Kas Keluar'}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="overflow-x-auto border border-slate-200 rounded-xl">
                        <table className="w-full text-left text-xs text-slate-600">
                            <thead className="bg-slate-50 border-b border-slate-200 text-[10px] uppercase font-bold text-slate-500">
                                <tr>
                                    <th className="py-2 px-3">Tanggal</th>
                                    <th className="py-2 px-3">Kategori / Keterangan</th>
                                    <th className="py-2 px-3">Pihak Terkait</th>
                                    <th className="py-2 px-3">Akun Kas</th>
                                    <th className="py-2 px-3 text-right">Nominal</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {filteredTransactions.map((tx) => {
                                    const categoryLabel =
                                        tx.type === 'in'
                                            ? tx.income_category?.name || tx.source_type || 'Pemasukan'
                                            : tx.expense_category?.name || tx.source_type || 'Pengeluaran';
                                    return (
                                        <tr key={tx.id} className="hover:bg-slate-50/70">
                                            <td className="py-2 px-3 whitespace-nowrap text-slate-700">
                                                <span className="font-semibold block">{tx.transaction_date}</span>
                                                <span className="text-[10px] font-mono text-slate-400">{tx.transaction_number}</span>
                                            </td>
                                            <td className="py-2 px-3">
                                                <span className="font-bold text-slate-900 block">{categoryLabel}</span>
                                                {tx.description && (
                                                    <span className="text-[11px] text-slate-500 line-clamp-1">{tx.description}</span>
                                                )}
                                            </td>
                                            <td className="py-2 px-3 text-slate-700">{tx.recipient_or_payer || '-'}</td>
                                            <td className="py-2 px-3 text-slate-600">{tx.cash_account?.name || '-'}</td>
                                            <td className={`py-2 px-3 text-right font-extrabold whitespace-nowrap ${
                                                tx.type === 'in' ? 'text-emerald-700' : 'text-rose-600'
                                            }`}>
                                                {tx.type === 'in' ? '+' : '-'}{formatRupiah(tx.amount)}
                                            </td>
                                        </tr>
                                    );
                                })}
                                {filteredTransactions.length === 0 && (
                                    <tr>
                                        <td colSpan={5} className="py-4 text-center text-slate-400">
                                            Belum ada mutasi transaksi kas pada filter ini.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Blok 4: Kantong Akun Kas & Bank + Indikator Mutu Pembelajaran */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs space-y-3">
                    <div className="flex items-center justify-between">
                        <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide">
                            Saldo per Akun Kas &amp; Bank
                        </h3>
                        <Link href={route('cash-book.index')} className="text-xs font-bold text-indigo-600 hover:underline">
                            Buku Kas &rarr;
                        </Link>
                    </div>
                    {(stats.cash_pockets || []).length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {(stats.cash_pockets || []).map((acc) => (
                                <div key={acc.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2">
                                    <div className="min-w-0">
                                        <div className="text-xs font-bold text-slate-800 truncate">{acc.name}</div>
                                        <div className="text-[10px] text-slate-500 uppercase">
                                            {acc.bank_name || acc.type} {acc.account_number ? `• ${acc.account_number}` : ''}
                                        </div>
                                    </div>
                                    <div className="text-sm font-extrabold text-emerald-700 shrink-0">
                                        {formatRupiah(acc.current_balance)}
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-xs text-slate-400 py-3">
                            Belum ada akun kas/bank aktif.
                        </div>
                    )}
                </div>

                <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs space-y-3">
                    <div className="flex items-center justify-between">
                        <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide">
                            Indikator Mutu Pembelajaran (CPA &amp; Montessori)
                        </h3>
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700">
                            Satu Unit Data
                        </span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                        <div className="p-3 rounded-xl bg-indigo-50/60 border border-indigo-200">
                            <span className="text-[10px] font-bold text-indigo-700 uppercase block">Rencana (HS Plan)</span>
                            <span className="text-base font-black text-indigo-950">{quality?.agreed_plans ?? 0} / {quality?.total_plans ?? 0}</span>
                            <span className="text-[10px] text-slate-500 block">Disepakati Ortu</span>
                        </div>
                        <div className="p-3 rounded-xl bg-sky-50/60 border border-sky-200">
                            <span className="text-[10px] font-bold text-sky-700 uppercase block">Metode CPA / Mont.</span>
                            <span className="text-base font-black text-sky-950">{quality?.cpa_plans ?? 0} / {quality?.montessori_plans ?? 0}</span>
                            <span className="text-[10px] text-slate-500 block">CPA / Montessori</span>
                        </div>
                        <div className="p-3 rounded-xl bg-emerald-50/60 border border-emerald-200">
                            <span className="text-[10px] font-bold text-emerald-700 uppercase block">Rata-Rata Mastery</span>
                            <span className="text-base font-black text-emerald-950">{quality?.avg_mastery_score ?? 0}%</span>
                            <span className="text-[10px] text-slate-500 block">{quality?.total_evaluations ?? 0} evaluasi</span>
                        </div>
                        <div className="p-3 rounded-xl bg-amber-50/60 border border-amber-200">
                            <span className="text-[10px] font-bold text-amber-700 uppercase block">Feedback Ortu</span>
                            <span className="text-base font-black text-amber-950">{quality?.parent_feedback_count ?? 0}</span>
                            <span className="text-[10px] text-slate-500 block">Evaluasi 2 arah</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Blok 5: Funnel Penerimaan Siswa & Unit Kampus Aktif */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs space-y-3">
                    <div className="flex items-center justify-between">
                        <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide">
                            Funnel Penerimaan Siswa
                        </h3>
                        <Link
                            href={route('trial-classes.index')}
                            className="text-xs font-semibold text-indigo-600 hover:underline"
                        >
                            Lihat Pipeline &rarr;
                        </Link>
                    </div>
                    <div className="grid grid-cols-2 gap-2.5 text-xs">
                        <div className="p-2.5 rounded-xl bg-amber-50/70 border border-amber-200">
                            <span className="text-[10px] font-bold text-amber-700 uppercase block">Minat Ortu</span>
                            <span className="text-base font-black text-amber-900">{stats.crm_pipeline.inquiries ?? 0}</span>
                        </div>
                        <div className="p-2.5 rounded-xl bg-blue-50/70 border border-blue-200">
                            <span className="text-[10px] font-bold text-blue-700 uppercase block">Daftar &amp; Trial</span>
                            <span className="text-base font-black text-blue-900">{stats.crm_pipeline.pending_scheduled ?? 0}</span>
                        </div>
                        <div className="p-2.5 rounded-xl bg-indigo-50/70 border border-indigo-200">
                            <span className="text-[10px] font-bold text-indigo-700 uppercase block">Menunggu Kontrak</span>
                            <span className="text-base font-black text-indigo-900">{stats.crm_pipeline.awaiting_contract ?? 0}</span>
                        </div>
                        <div className="p-2.5 rounded-xl bg-emerald-50/70 border border-emerald-200">
                            <span className="text-[10px] font-bold text-emerald-700 uppercase block">Resmi Buku Induk</span>
                            <span className="text-base font-black text-emerald-900">{stats.crm_pipeline.converted}</span>
                        </div>
                    </div>
                </div>

                <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs space-y-3">
                    <div className="flex items-center justify-between">
                        <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide">
                            Unit &amp; Kampus Aktif
                        </h3>
                        <span className="text-xs text-slate-400">Ringkasan siswa aktif per cabang</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {stats.branches.map((b) => (
                            <div key={b.id} className="p-3 rounded-xl border border-slate-200/80 bg-slate-50/50 flex items-center justify-between text-xs">
                                <div>
                                    <div className="font-bold text-slate-900">{b.name}</div>
                                    <div className="text-[11px] text-slate-500">
                                        {b.city || 'Cabang'} &bull; <span className="uppercase">{b.type}</span>
                                    </div>
                                </div>
                                <span className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 font-bold text-indigo-700">
                                    {b.active_students_count ?? 0} Siswa
                                </span>
                            </div>
                        ))}
                        {stats.branches.length === 0 && (
                            <div className="col-span-full text-xs text-slate-400 py-4 text-center">Belum ada data cabang.</div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
