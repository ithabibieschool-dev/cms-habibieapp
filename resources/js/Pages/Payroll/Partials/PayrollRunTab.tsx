import { formatCurrency } from '@/Utils/formatters';
import { Link, router, useForm } from '@inertiajs/react';
import React, { useMemo } from 'react';
import { MONTH_LABELS, PayrollRunItem, PayrollSlipItem } from '../types';
import PayrollStatusBadge from './PayrollStatusBadge';

interface Props {
    runs: PayrollRunItem[];
    activeRun: PayrollRunItem | null;
    selectedSlipIds: number[];
    onToggleSelectSlip: (slipId: number) => void;
    onToggleSelectAllUnpaid: () => void;
    onClearSelection: () => void;
    onOpenDisburseModal: (initialIds?: number[]) => void;
    onOpenEditSlip: (slip: PayrollSlipItem) => void;
    onPublishRun: () => void;
}

export default function PayrollRunTab({
    runs,
    activeRun,
    selectedSlipIds,
    onToggleSelectSlip,
    onToggleSelectAllUnpaid,
    onClearSelection,
    onOpenDisburseModal,
    onOpenEditSlip,
    onPublishRun,
}: Props) {
    const now = new Date();
    const generateForm = useForm({
        month: activeRun?.month || now.getMonth() + 1,
        year: activeRun?.year || now.getFullYear(),
        notes: '',
    });

    const handleGenerateRun = (e: React.FormEvent) => {
        e.preventDefault();
        generateForm.post(route('payroll.runs.generate'), {
            preserveScroll: true,
        });
    };

    const unpaidSlips = useMemo(() => {
        return activeRun?.slips?.filter((s) => s.status !== 'paid') || [];
    }, [activeRun]);

    const paidSlips = useMemo(() => {
        return activeRun?.slips?.filter((s) => s.status === 'paid') || [];
    }, [activeRun]);

    const paidNetAmount = useMemo(() => {
        return paidSlips.reduce((sum, s) => sum + s.net_amount, 0);
    }, [paidSlips]);

    const unpaidNetAmount = useMemo(() => {
        return unpaidSlips.reduce((sum, s) => sum + s.net_amount, 0);
    }, [unpaidSlips]);

    const selectedSlipsNetTotal = useMemo(() => {
        if (!activeRun?.slips) return 0;
        return activeRun.slips
            .filter((s) => selectedSlipIds.includes(s.id))
            .reduce((sum, s) => sum + s.net_amount, 0);
    }, [activeRun, selectedSlipIds]);

    return (
        <div className="space-y-6">
            {/* Panel Generate / Pilih Periode */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
                    <form onSubmit={handleGenerateRun} className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">Bulan Penggajian</label>
                            <select
                                value={generateForm.data.month}
                                onChange={(e) => generateForm.setData('month', Number(e.target.value))}
                                className="w-full rounded-xl border-slate-300 text-xs"
                            >
                                {Object.entries(MONTH_LABELS).map(([m, name]) => (
                                    <option key={m} value={m}>
                                        {name}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">Tahun</label>
                            <input
                                type="number"
                                value={generateForm.data.year}
                                onChange={(e) => generateForm.setData('year', Number(e.target.value))}
                                className="w-full rounded-xl border-slate-300 text-xs"
                            />
                        </div>
                        <div>
                            <button
                                type="submit"
                                disabled={generateForm.processing}
                                className="w-full px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs transition disabled:opacity-50"
                            >
                                {generateForm.processing ? 'Memproses...' : 'Hitung / Generate Payroll'}
                            </button>
                        </div>
                    </form>

                    <div className="lg:col-span-5 flex flex-col sm:flex-row sm:items-center justify-end gap-2">
                        {runs.length > 0 && (
                            <select
                                value={activeRun?.id || ''}
                                onChange={(e) =>
                                    router.get(
                                        route('payroll.index'),
                                        { run_id: e.target.value },
                                        { preserveState: true }
                                    )
                                }
                                className="rounded-xl border-slate-300 text-xs"
                            >
                                {runs.map((r) => (
                                    <option key={r.id} value={r.id}>
                                        {r.period_code} — {MONTH_LABELS[r.month]} {r.year} ({r.status.toUpperCase()})
                                    </option>
                                ))}
                            </select>
                        )}

                        {activeRun && activeRun.status === 'draft' && (
                            <button
                                type="button"
                                onClick={onPublishRun}
                                className="px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold transition"
                            >
                                Terbitkan Slip ke Staf
                            </button>
                        )}

                        {activeRun && unpaidSlips.length > 0 && (
                            <button
                                type="button"
                                onClick={() => onOpenDisburseModal()}
                                className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition flex items-center gap-1.5 shadow-xs"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="2"
                                        d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"
                                    />
                                </svg>
                                <span>
                                    {selectedSlipIds.length > 0
                                        ? `Cairkan ${selectedSlipIds.length} Terpilih`
                                        : 'Cairkan & Serap ke Buku Kas'}
                                </span>
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* Banner Ringkasan Pencairan Bertahap jika ada yang sudah dan belum cair */}
            {activeRun && paidSlips.length > 0 && unpaidSlips.length > 0 && (
                <div className="bg-amber-50/80 border border-amber-200/80 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs shadow-2xs">
                    <div className="space-y-1">
                        <div className="flex items-center gap-2">
                            <span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-pulse shrink-0" />
                            <span className="font-bold text-amber-950">
                                Progres Pencairan Bertahap ({paidSlips.length} dari {activeRun.slips?.length} Pegawai Sudah Dicairkan)
                            </span>
                        </div>
                        <p className="text-slate-600 text-[11px]">
                            Dana tercairkan: <strong className="text-emerald-700">{formatCurrency(paidNetAmount)}</strong> • Sisa belum dicairkan:{' '}
                            <strong className="text-amber-800">{formatCurrency(unpaidNetAmount)}</strong> ({unpaidSlips.length} pegawai)
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={() => onOpenDisburseModal(unpaidSlips.map((s) => s.id))}
                        className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs transition shrink-0 self-start sm:self-auto"
                    >
                        Cairkan Sisa {unpaidSlips.length} Pegawai &rarr;
                    </button>
                </div>
            )}

            {/* Banner Aksi Seleksi Massal Checkbox */}
            {selectedSlipIds.length > 0 && (
                <div className="bg-indigo-50 border border-indigo-200 rounded-2xl p-3.5 flex items-center justify-between gap-3 text-xs shadow-xs">
                    <div className="flex items-center gap-2.5 font-semibold text-indigo-950">
                        <span className="px-2 py-0.5 rounded-full bg-indigo-600 text-white font-extrabold text-[11px]">
                            {selectedSlipIds.length}
                        </span>
                        <span>
                            Pegawai dipilih • Total Gaji Bersih:{' '}
                            <strong className="text-indigo-900">{formatCurrency(selectedSlipsNetTotal)}</strong>
                        </span>
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={onClearSelection}
                            className="px-3 py-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-600 font-semibold text-xs transition"
                        >
                            Batal Pilih
                        </button>
                        <button
                            type="button"
                            onClick={() => onOpenDisburseModal(selectedSlipIds)}
                            className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs transition shadow-2xs"
                        >
                            Cairkan {selectedSlipIds.length} Pegawai Ini &rarr;
                        </button>
                    </div>
                </div>
            )}

            {/* Tabel Rincian Slip Gaji Periode Aktif */}
            {activeRun ? (
                <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
                    <div className="px-5 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
                        <div>
                            <h3 className="text-sm font-bold text-slate-900">
                                Daftar Slip Gaji Periode {MONTH_LABELS[activeRun.month]} {activeRun.year} ({activeRun.period_code})
                            </h3>
                            <p className="text-xs text-slate-500">
                                Total Bruto: <strong>{formatCurrency(activeRun.total_gross_amount)}</strong> • Total Potongan:{' '}
                                <strong className="text-rose-600">{formatCurrency(activeRun.total_deduction_amount)}</strong> • Take Home Pay:{' '}
                                <strong className="text-emerald-600">{formatCurrency(activeRun.total_net_amount)}</strong>
                            </p>
                        </div>
                        <PayrollStatusBadge status={activeRun.status} />
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-xs text-left">
                            <thead className="bg-slate-50 text-slate-600 uppercase border-b border-slate-200">
                                <tr>
                                    <th className="px-3 py-3 w-10 text-center">
                                        <input
                                            type="checkbox"
                                            disabled={unpaidSlips.length === 0}
                                            checked={unpaidSlips.length > 0 && selectedSlipIds.length === unpaidSlips.length}
                                            onChange={onToggleSelectAllUnpaid}
                                            className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                                            title="Pilih semua pegawai yang belum dicairkan"
                                        />
                                    </th>
                                    <th className="px-4 py-3">Pegawai</th>
                                    <th className="px-4 py-3 text-center">Kehadiran (H/T/A)</th>
                                    <th className="px-4 py-3 text-center">Jam KBM</th>
                                    <th className="px-4 py-3 text-right">Gaji Pokok & Tunjangan</th>
                                    <th className="px-4 py-3 text-right">Honor Mengajar</th>
                                    <th className="px-4 py-3 text-right">Bonus Performa</th>
                                    <th className="px-4 py-3 text-right">Potongan</th>
                                    <th className="px-4 py-3 text-right">Gaji Bersih (Net)</th>
                                    <th className="px-4 py-3 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {activeRun.slips?.map((slip) => {
                                    const fixedAllowances =
                                        slip.base_salary +
                                        slip.transport_allowance +
                                        slip.meal_allowance +
                                        slip.position_allowance +
                                        slip.other_allowance;

                                    return (
                                        <tr
                                            key={slip.id}
                                            className={`hover:bg-slate-50/80 ${selectedSlipIds.includes(slip.id) ? 'bg-indigo-50/40' : ''}`}
                                        >
                                            <td className="px-3 py-3 text-center">
                                                {slip.status === 'paid' ? (
                                                    <span
                                                        className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-emerald-100 text-emerald-700"
                                                        title="Gaji pegawai ini sudah dicairkan"
                                                    >
                                                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
                                                        </svg>
                                                    </span>
                                                ) : (
                                                    <input
                                                        type="checkbox"
                                                        checked={selectedSlipIds.includes(slip.id)}
                                                        onChange={() => onToggleSelectSlip(slip.id)}
                                                        className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                                                    />
                                                )}
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="flex items-center gap-2">
                                                    <div className="font-bold text-slate-900">{slip.employee?.name}</div>
                                                    {slip.status === 'paid' ? (
                                                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                                            ✓ Sudah Cair
                                                        </span>
                                                    ) : (
                                                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                                                            Belum Cair
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="text-[11px] text-slate-400">
                                                    {slip.slip_number} • {slip.employee?.type.toUpperCase()}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3 text-center">
                                                <span className="text-emerald-600 font-semibold">{slip.present_days}H</span> /{' '}
                                                <span className="text-amber-600 font-semibold">{slip.late_days}T</span> /{' '}
                                                <span className="text-rose-600 font-semibold">{slip.absent_days}A</span>
                                            </td>
                                            <td className="px-4 py-3 text-center font-semibold text-slate-700">
                                                {slip.teaching_hours} Jam
                                            </td>
                                            <td className="px-4 py-3 text-right font-medium text-slate-700">
                                                {formatCurrency(fixedAllowances)}
                                            </td>
                                            <td className="px-4 py-3 text-right font-medium text-indigo-600">
                                                {formatCurrency(slip.teaching_honor_amount)}
                                            </td>
                                            <td className="px-4 py-3 text-right font-medium text-emerald-600">
                                                {formatCurrency(slip.performance_bonus)}
                                            </td>
                                            <td className="px-4 py-3 text-right font-medium text-rose-600">
                                                -{formatCurrency(slip.total_deduction)}
                                            </td>
                                            <td className="px-4 py-3 text-right font-bold text-slate-900">
                                                {formatCurrency(slip.net_amount)}
                                            </td>
                                            <td className="px-4 py-3 text-right space-x-1.5 whitespace-nowrap">
                                                {slip.status !== 'paid' && (
                                                    <button
                                                        type="button"
                                                        onClick={() => onOpenDisburseModal([slip.id])}
                                                        className="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold border border-emerald-200 text-xs transition"
                                                        title="Cairkan gaji pegawai ini saja"
                                                    >
                                                        Cairkan
                                                    </button>
                                                )}
                                                {slip.status !== 'paid' && (
                                                    <button
                                                        type="button"
                                                        onClick={() => onOpenEditSlip(slip)}
                                                        className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium"
                                                    >
                                                        Sesuaikan
                                                    </button>
                                                )}
                                                <Link
                                                    href={route('payroll.slips.show', slip.id)}
                                                    className="inline-block px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold"
                                                >
                                                    Slip PDF
                                                </Link>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            ) : (
                <div className="bg-white p-10 rounded-2xl border border-slate-200 text-center text-slate-500 text-sm">
                    Belum ada periode penggajian. Pilih bulan & tahun di atas lalu klik <strong>Hitung / Generate Payroll</strong>.
                </div>
            )}
        </div>
    );
}
