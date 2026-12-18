import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import { FeeTariffItem, SchoolClass } from '@/types';
import React, { FormEvent, useState } from 'react';

interface Props {
    search: string;
    selectedStatus: string;
    selectedAgingBucket: string;
    selectedPeriod: string;
    selectedTariff: string;
    selectedLearningType: string;
    selectedClass: string;
    startDate: string;
    endDate: string;
    dateType: string;
    tariffs: FeeTariffItem[];
    classes: SchoolClass[];
    onSearchChange: (val: string) => void;
    onStatusChange: (val: string) => void;
    onAgingBucketChange: (val: string) => void;
    onPeriodChange: (val: string) => void;
    onTariffChange: (val: string) => void;
    onLearningTypeChange: (val: string) => void;
    onClassChange: (val: string) => void;
    onStartDateChange: (val: string) => void;
    onEndDateChange: (val: string) => void;
    onDateTypeChange: (val: string) => void;
    onApplyFilter: (e?: FormEvent) => void;
    onResetFilter: () => void;
    onOpenCreateModal: () => void;
    onOpenPrintRecapModal: () => void;
    exportUrl: string;
}

export default function BillingFilterToolbar({
    search,
    selectedStatus,
    selectedAgingBucket,
    selectedPeriod,
    selectedTariff,
    selectedLearningType,
    selectedClass,
    startDate,
    endDate,
    dateType,
    tariffs,
    classes,
    onSearchChange,
    onStatusChange,
    onAgingBucketChange,
    onPeriodChange,
    onTariffChange,
    onLearningTypeChange,
    onClassChange,
    onStartDateChange,
    onEndDateChange,
    onDateTypeChange,
    onApplyFilter,
    onResetFilter,
    onOpenCreateModal,
    onOpenPrintRecapModal,
    exportUrl,
}: Props) {
    const [showAdvanced, setShowAdvanced] = useState(
        !!(startDate || endDate || selectedLearningType || selectedClass || selectedTariff || selectedAgingBucket)
    );

    const hasActiveFilters = Boolean(
        search ||
            selectedStatus ||
            selectedPeriod ||
            selectedAgingBucket ||
            selectedTariff ||
            selectedLearningType ||
            selectedClass ||
            startDate ||
            endDate
    );

    return (
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs space-y-3.5">
            {/* Top Row: Actions */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <div className="flex flex-wrap items-center gap-2">
                    <a
                        href={exportUrl}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700 hover:bg-emerald-100 transition shadow-2xs"
                        title="Unduh seluruh rekap tagihan & tunggakan sesuai filter aktif dalam format Excel"
                    >
                        <span>📥</span> Ekspor Excel
                    </a>

                    <button
                        type="button"
                        onClick={onOpenPrintRecapModal}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 transition shadow-2xs"
                        title="Cetak format A4 resmi rekapitulasi piutang & tagihan siswa"
                    >
                        <span>🖨️</span> Cetak Rekap (A4)
                    </button>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <PrimaryButton
                        type="button"
                        onClick={onOpenCreateModal}
                        className="text-xs py-1.5 px-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 focus:bg-indigo-700 shadow-2xs font-bold inline-flex items-center gap-1.5"
                    >
                        <span className="text-sm font-bold">+</span> Buat Tagihan Satuan
                    </PrimaryButton>
                </div>
            </div>

            {/* Filter Controls Form */}
            <form onSubmit={onApplyFilter} className="space-y-3">
                {/* Main Filter Row */}
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 items-center">
                    {/* Search */}
                    <div className="lg:col-span-2 relative">
                        <TextInput
                            type="text"
                            value={search}
                            onChange={(e) => onSearchChange(e.target.value)}
                            placeholder="Cari siswa, NIS, atau no invoice..."
                            className="w-full text-xs py-1.5 pl-8 pr-3 rounded-xl"
                        />
                        <svg
                            className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                            />
                        </svg>
                    </div>

                    {/* Status Filter */}
                    <div>
                        <select
                            value={selectedStatus}
                            onChange={(e) => onStatusChange(e.target.value)}
                            className="w-full rounded-xl border-slate-300 py-1.5 text-xs font-semibold text-slate-700 focus:border-indigo-500 focus:ring-indigo-500"
                        >
                            <option value="">Semua Status</option>
                            <option value="belum_bayar">Belum Bayar</option>
                            <option value="sebagian">Sebagian</option>
                            <option value="lunas">Lunas</option>
                            <option value="jatuh_tempo">Lewat Jatuh Tempo</option>
                        </select>
                    </div>

                    {/* Periode Tagihan */}
                    <div>
                        <input
                            type="month"
                            value={selectedPeriod}
                            onChange={(e) => onPeriodChange(e.target.value)}
                            className="w-full rounded-xl border-slate-300 py-1.5 text-xs font-semibold text-slate-700 focus:border-indigo-500 focus:ring-indigo-500"
                            title="Filter Bulan Periode SPP"
                        />
                    </div>

                    {/* Toggle Advanced & Apply Button */}
                    <div className="lg:col-span-2 flex items-center gap-2">
                        <button
                            type="button"
                            onClick={() => setShowAdvanced(!showAdvanced)}
                            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition shadow-2xs ${
                                showAdvanced
                                    ? 'border-indigo-300 bg-indigo-50 text-indigo-700'
                                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                            }`}
                        >
                            <span>⚙️</span>
                            <span>{showAdvanced ? 'Tutup Filter' : 'Filter Lanjutan'}</span>
                        </button>

                        <button
                            type="submit"
                            className="flex-1 rounded-xl bg-slate-900 py-1.5 text-xs font-bold text-white hover:bg-slate-800 transition shadow-2xs"
                        >
                            Terapkan
                        </button>

                        {hasActiveFilters && (
                            <button
                                type="button"
                                onClick={onResetFilter}
                                className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-50 transition shadow-2xs"
                                title="Reset semua filter pencarian"
                            >
                                Reset
                            </button>
                        )}
                    </div>
                </div>

                {/* Collapsible Advanced Filters */}
                {showAdvanced && (
                    <div className="pt-3 border-t border-slate-100 space-y-3 animate-in fade-in duration-150">
                        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-5">
                            {/* Aging Filter */}
                            <div>
                                <label className="mb-1 block text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                                    Umur Piutang
                                </label>
                                <select
                                    value={selectedAgingBucket}
                                    onChange={(e) => onAgingBucketChange(e.target.value)}
                                    className="w-full rounded-xl border-slate-300 py-1.5 text-xs text-slate-700 focus:border-indigo-500 focus:ring-indigo-500 font-semibold"
                                >
                                    <option value="">Semua Piutang</option>
                                    <option value="current">Lancar (Belum Tempo)</option>
                                    <option value="days_1_30">Telat 1 - 30 Hari</option>
                                    <option value="days_31_60">Telat 31 - 60 Hari</option>
                                    <option value="days_over_60">Kritis &gt; 60 Hari</option>
                                </select>
                            </div>

                            {/* Jalur Belajar */}
                            <div>
                                <label className="mb-1 block text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                                    Jalur Belajar
                                </label>
                                <select
                                    value={selectedLearningType}
                                    onChange={(e) => onLearningTypeChange(e.target.value)}
                                    className="w-full rounded-xl border-slate-300 py-1.5 text-xs text-slate-700 focus:border-indigo-500 focus:ring-indigo-500 font-semibold"
                                >
                                    <option value="">Semua Jalur</option>
                                    <option value="reguler">Reguler</option>
                                    <option value="homeschooling">Homeschooling</option>
                                </select>
                            </div>

                            {/* Rombel Kelas */}
                            <div>
                                <label className="mb-1 block text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                                    Rombel Kelas
                                </label>
                                <select
                                    value={selectedClass}
                                    onChange={(e) => onClassChange(e.target.value)}
                                    className="w-full rounded-xl border-slate-300 py-1.5 text-xs text-slate-700 focus:border-indigo-500 focus:ring-indigo-500 font-semibold"
                                >
                                    <option value="">Semua Kelas</option>
                                    {classes.map((c) => (
                                        <option key={c.id} value={c.id}>
                                            {c.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Pos Tarif */}
                            <div>
                                <label className="mb-1 block text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                                    Pos Tarif
                                </label>
                                <select
                                    value={selectedTariff}
                                    onChange={(e) => onTariffChange(e.target.value)}
                                    className="w-full rounded-xl border-slate-300 py-1.5 text-xs text-slate-700 focus:border-indigo-500 focus:ring-indigo-500 font-semibold"
                                >
                                    <option value="">Semua Pos Tarif</option>
                                    {tariffs.map((t) => (
                                        <option key={t.id} value={t.id}>
                                            {t.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Basis Tanggal */}
                            <div>
                                <label className="mb-1 block text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                                    Basis Tanggal
                                </label>
                                <select
                                    value={dateType}
                                    onChange={(e) => onDateTypeChange(e.target.value)}
                                    className="w-full rounded-xl border-slate-300 py-1.5 text-xs text-slate-700 focus:border-indigo-500 focus:ring-indigo-500 font-semibold"
                                >
                                    <option value="due_date">Tanggal Jatuh Tempo</option>
                                    <option value="invoice_date">Tanggal Terbit Tagihan</option>
                                </select>
                            </div>
                        </div>

                        {/* Tanggal Mulai & Selesai */}
                        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 text-xs">
                            <span className="text-slate-500 font-bold">Rentang Tanggal:</span>
                            <input
                                type="date"
                                value={startDate}
                                onChange={(e) => onStartDateChange(e.target.value)}
                                className="rounded-xl border-slate-300 py-1 px-2.5 text-xs font-semibold text-slate-700 focus:border-indigo-500 focus:ring-indigo-500"
                            />
                            <span className="text-slate-400">s/d</span>
                            <input
                                type="date"
                                value={endDate}
                                onChange={(e) => onEndDateChange(e.target.value)}
                                className="rounded-xl border-slate-300 py-1 px-2.5 text-xs font-semibold text-slate-700 focus:border-indigo-500 focus:ring-indigo-500"
                            />
                            <button
                                type="button"
                                onClick={() => {
                                    const today = new Date().toISOString().slice(0, 10);
                                    onStartDateChange(today);
                                    onEndDateChange(today);
                                }}
                                className="px-2.5 py-1 text-[11px] rounded-lg border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 font-bold transition"
                            >
                                Hari Ini
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    const now = new Date();
                                    const firstDay = new Date(now.getFullYear(), now.getMonth(), 1)
                                        .toISOString()
                                        .slice(0, 10);
                                    const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0)
                                        .toISOString()
                                        .slice(0, 10);
                                    onStartDateChange(firstDay);
                                    onEndDateChange(lastDay);
                                }}
                                className="px-2.5 py-1 text-[11px] rounded-lg border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 font-bold transition"
                            >
                                Bulan Ini
                            </button>
                        </div>
                    </div>
                )}
            </form>
        </div>
    );
}
