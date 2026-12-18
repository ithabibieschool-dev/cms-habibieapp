import { BillingStats } from '@/types';
import React from 'react';

interface Props {
    stats: BillingStats;
    selectedAgingBucket: string;
    onSelectAgingBucket: (bucket: string) => void;
    formatCurrency: (val: number) => string;
}

export default function BillingKpiOverview({
    stats,
    selectedAgingBucket,
    onSelectAgingBucket,
    formatCurrency,
}: Props) {
    return (
        <div className="space-y-4">
            {/* Top 4 KPI Cards */}
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                {/* Total Tagihan */}
                <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs">
                    <div className="flex items-center justify-between text-slate-500 mb-1">
                        <span className="text-xs font-bold uppercase tracking-wider">Total Tagihan Terbit</span>
                        <span className="text-base">📄</span>
                    </div>
                    <div className="text-2xl font-black text-slate-900 tracking-tight">
                        {formatCurrency(stats.total_billed)}
                    </div>
                    <p className="mt-1 text-[11px] text-slate-400 font-medium">
                        Akumulasi seluruh invoice aktif
                    </p>
                </div>

                {/* Terkumpul */}
                <div className="rounded-2xl border border-emerald-100 bg-emerald-50/40 p-4 shadow-2xs">
                    <div className="flex items-center justify-between text-emerald-700 mb-1">
                        <span className="text-xs font-bold uppercase tracking-wider">Kas Masuk (Terkumpul)</span>
                        <span className="text-base">💰</span>
                    </div>
                    <div className="text-2xl font-black text-emerald-700 tracking-tight">
                        {formatCurrency(stats.total_paid)}
                    </div>
                    <p className="mt-1 text-[11px] text-emerald-600/80 font-medium">
                        Realisasi pembayaran siswa
                    </p>
                </div>

                {/* Piutang Menunggak */}
                <div className="rounded-2xl border border-rose-100 bg-rose-50/40 p-4 shadow-2xs">
                    <div className="flex items-center justify-between text-rose-700 mb-1">
                        <span className="text-xs font-bold uppercase tracking-wider">Sisa Piutang Berjalan</span>
                        <span className="text-base">⏳</span>
                    </div>
                    <div className="text-2xl font-black text-rose-700 tracking-tight">
                        {formatCurrency(stats.total_unpaid)}
                    </div>
                    <p className="mt-1 text-[11px] text-rose-600/80 font-medium">
                        Piutang yang belum terbayar
                    </p>
                </div>

                {/* Kolektibilitas */}
                <div className="rounded-2xl border border-indigo-100 bg-indigo-50/40 p-4 shadow-2xs flex flex-col justify-between">
                    <div>
                        <div className="flex items-center justify-between text-indigo-700 mb-1">
                            <span className="text-xs font-bold uppercase tracking-wider">Tingkat Kolektibilitas</span>
                            <span className="text-base">📈</span>
                        </div>
                        <div className="flex items-baseline justify-between mt-1">
                            <span className="text-2xl font-black text-indigo-700 tracking-tight">
                                {stats.collection_rate}%
                            </span>
                            <span className="text-[11px] font-semibold text-slate-500">
                                Target Ideal: 90%
                            </span>
                        </div>
                    </div>
                    <div className="mt-2.5">
                        <div className="h-1.5 w-full bg-indigo-100 rounded-full overflow-hidden">
                            <div
                                className="h-full bg-indigo-600 rounded-full transition-all duration-500"
                                style={{ width: `${Math.min(100, stats.collection_rate)}%` }}
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Aging Receivables Breakdown Bar */}
            {stats.aging && (
                <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-slate-900">
                                📊 Pemantauan Umur Piutang (Aging Receivables)
                            </span>
                            <span className="text-[11px] text-slate-400 font-medium">
                                &bull; Klik kartu untuk filter langsung
                            </span>
                        </div>
                        {selectedAgingBucket && (
                            <button
                                type="button"
                                onClick={() => onSelectAgingBucket(selectedAgingBucket)}
                                className="text-xs text-rose-600 hover:text-rose-800 font-bold self-start sm:self-center"
                            >
                                &times; Hapus Filter Aging
                            </button>
                        )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                        {/* Current (Lancar) */}
                        <button
                            type="button"
                            onClick={() => onSelectAgingBucket('current')}
                            className={`p-3 rounded-xl border text-left transition ${
                                selectedAgingBucket === 'current'
                                    ? 'border-emerald-500 bg-emerald-50/70 shadow-2xs ring-2 ring-emerald-500/20'
                                    : 'border-slate-200/80 bg-slate-50/50 hover:bg-emerald-50/30 hover:border-emerald-200'
                            }`}
                        >
                            <div className="flex items-center justify-between">
                                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">
                                    Lancar (Belum Tempo)
                                </span>
                                <span className="text-xs font-bold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800">
                                    {stats.aging.current.count} Inv
                                </span>
                            </div>
                            <div className="mt-2">
                                <span className="text-base font-black text-emerald-700 block tracking-tight">
                                    {formatCurrency(stats.aging.current.amount)}
                                </span>
                                <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500">
                                    <span>Porsi Piutang</span>
                                    <span className="font-semibold text-emerald-700">{stats.aging.current.percentage}%</span>
                                </div>
                                <div className="mt-1 h-1 w-full bg-slate-100 rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-emerald-500 rounded-full"
                                        style={{ width: `${stats.aging.current.percentage}%` }}
                                    />
                                </div>
                            </div>
                        </button>

                        {/* Days 1 - 30 */}
                        <button
                            type="button"
                            onClick={() => onSelectAgingBucket('days_1_30')}
                            className={`p-3 rounded-xl border text-left transition ${
                                selectedAgingBucket === 'days_1_30'
                                    ? 'border-amber-500 bg-amber-50/70 shadow-2xs ring-2 ring-amber-500/20'
                                    : 'border-slate-200/80 bg-slate-50/50 hover:bg-amber-50/30 hover:border-amber-200'
                            }`}
                        >
                            <div className="flex items-center justify-between">
                                <span className="text-[11px] font-bold uppercase tracking-wider text-amber-800">
                                    Telat 1 - 30 Hari
                                </span>
                                <span className="text-xs font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-800">
                                    {stats.aging.days_1_30.count} Inv
                                </span>
                            </div>
                            <div className="mt-2">
                                <span className="text-base font-black text-amber-700 block tracking-tight">
                                    {formatCurrency(stats.aging.days_1_30.amount)}
                                </span>
                                <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500">
                                    <span>Porsi Piutang</span>
                                    <span className="font-semibold text-amber-700">{stats.aging.days_1_30.percentage}%</span>
                                </div>
                                <div className="mt-1 h-1 w-full bg-slate-100 rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-amber-500 rounded-full"
                                        style={{ width: `${stats.aging.days_1_30.percentage}%` }}
                                    />
                                </div>
                            </div>
                        </button>

                        {/* Days 31 - 60 */}
                        <button
                            type="button"
                            onClick={() => onSelectAgingBucket('days_31_60')}
                            className={`p-3 rounded-xl border text-left transition ${
                                selectedAgingBucket === 'days_31_60'
                                    ? 'border-orange-500 bg-orange-50/70 shadow-2xs ring-2 ring-orange-500/20'
                                    : 'border-slate-200/80 bg-slate-50/50 hover:bg-orange-50/30 hover:border-orange-200'
                            }`}
                        >
                            <div className="flex items-center justify-between">
                                <span className="text-[11px] font-bold uppercase tracking-wider text-orange-800">
                                    Telat 31 - 60 Hari
                                </span>
                                <span className="text-xs font-bold px-1.5 py-0.5 rounded bg-orange-100 text-orange-800">
                                    {stats.aging.days_31_60.count} Inv
                                </span>
                            </div>
                            <div className="mt-2">
                                <span className="text-base font-black text-orange-700 block tracking-tight">
                                    {formatCurrency(stats.aging.days_31_60.amount)}
                                </span>
                                <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500">
                                    <span>Porsi Piutang</span>
                                    <span className="font-semibold text-orange-700">{stats.aging.days_31_60.percentage}%</span>
                                </div>
                                <div className="mt-1 h-1 w-full bg-slate-100 rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-orange-500 rounded-full"
                                        style={{ width: `${stats.aging.days_31_60.percentage}%` }}
                                    />
                                </div>
                            </div>
                        </button>

                        {/* Days > 60 */}
                        <button
                            type="button"
                            onClick={() => onSelectAgingBucket('days_over_60')}
                            className={`p-3 rounded-xl border text-left transition ${
                                selectedAgingBucket === 'days_over_60'
                                    ? 'border-rose-500 bg-rose-50/70 shadow-2xs ring-2 ring-rose-500/20'
                                    : 'border-slate-200/80 bg-slate-50/50 hover:bg-rose-50/30 hover:border-rose-200'
                            }`}
                        >
                            <div className="flex items-center justify-between">
                                <span className="text-[11px] font-bold uppercase tracking-wider text-rose-800 flex items-center gap-1.5">
                                    <span className="w-1.5 h-1.5 rounded-full bg-rose-600 animate-ping"></span>
                                    Kritis &gt; 60 Hari
                                </span>
                                <span className="text-xs font-bold px-1.5 py-0.5 rounded bg-rose-100 text-rose-800">
                                    {stats.aging.days_over_60.count} Inv
                                </span>
                            </div>
                            <div className="mt-2">
                                <span className="text-base font-black text-rose-700 block tracking-tight">
                                    {formatCurrency(stats.aging.days_over_60.amount)}
                                </span>
                                <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500">
                                    <span>Porsi Piutang</span>
                                    <span className="font-semibold text-rose-700">{stats.aging.days_over_60.percentage}%</span>
                                </div>
                                <div className="mt-1 h-1 w-full bg-slate-100 rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-rose-500 rounded-full"
                                        style={{ width: `${stats.aging.days_over_60.percentage}%` }}
                                    />
                                </div>
                            </div>
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
