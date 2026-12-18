import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import React from 'react';

interface Props {
    statusFilter: string;
    typeFilter: string;
    searchQuery: string;
    year: string | number;
    leaveTypes: Record<string, string>;
    statuses: Record<string, string>;
    onStatusChange: (status: string) => void;
    onTypeChange: (type: string) => void;
    onYearChange: (year: string) => void;
    onSearchChange: (search: string) => void;
    onOpenCreateModal: () => void;
}

export default function LeaveFilterToolbar({
    statusFilter,
    typeFilter,
    searchQuery,
    year,
    leaveTypes,
    statuses,
    onStatusChange,
    onTypeChange,
    onYearChange,
    onSearchChange,
    onOpenCreateModal,
}: Props) {
    const currentYear = new Date().getFullYear();
    const yearOptions = [currentYear - 1, currentYear, currentYear + 1];

    return (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-4 space-y-3.5">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                {/* Status Pills */}
                <div className="flex flex-wrap items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0">
                    <button
                        type="button"
                        onClick={() => onStatusChange('all')}
                        className={`rounded-xl px-3 py-1.5 text-xs font-bold transition whitespace-nowrap ${
                            statusFilter === 'all' || !statusFilter
                                ? 'bg-indigo-600 text-white shadow-2xs'
                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                    >
                        Semua Status
                    </button>
                    {Object.entries(statuses).map(([key, label]) => {
                        const isSelected = statusFilter === key;
                        return (
                            <button
                                key={key}
                                type="button"
                                onClick={() => onStatusChange(key)}
                                className={`rounded-xl px-3 py-1.5 text-xs font-bold transition whitespace-nowrap ${
                                    isSelected
                                        ? 'bg-indigo-600 text-white shadow-2xs'
                                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                }`}
                            >
                                {label}
                            </button>
                        );
                    })}
                </div>

                {/* Right Action: Button Ajukan */}
                <PrimaryButton
                    type="button"
                    onClick={onOpenCreateModal}
                    className="text-xs py-2 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 focus:bg-indigo-700 shadow-2xs whitespace-nowrap inline-flex items-center gap-1.5 shrink-0"
                >
                    <span className="text-sm font-bold">+</span> Ajukan Cuti / Izin
                </PrimaryButton>
            </div>

            {/* Sub Filter Row: Tipe Cuti, Tahun, dan Search */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-3 border-t border-slate-100">
                <div className="flex flex-wrap items-center gap-2">
                    {/* Tipe Cuti Dropdown */}
                    <select
                        value={typeFilter}
                        onChange={(e) => onTypeChange(e.target.value)}
                        className="rounded-xl border-slate-300 text-xs font-semibold py-1.5 px-3 focus:border-indigo-500 focus:ring-indigo-500"
                    >
                        <option value="all">Semua Jenis Cuti / Izin</option>
                        {Object.entries(leaveTypes).map(([key, label]) => (
                            <option key={key} value={key}>
                                {label}
                            </option>
                        ))}
                    </select>

                    {/* Tahun Dropdown */}
                    <select
                        value={year}
                        onChange={(e) => onYearChange(e.target.value)}
                        className="rounded-xl border-slate-300 text-xs font-semibold py-1.5 px-3 focus:border-indigo-500 focus:ring-indigo-500"
                    >
                        {yearOptions.map((y) => (
                            <option key={y} value={y}>
                                Tahun {y}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Search Bar */}
                <div className="relative w-full sm:w-64">
                    <TextInput
                        type="text"
                        placeholder="Cari nama pegawai atau alasan..."
                        value={searchQuery}
                        onChange={(e) => onSearchChange(e.target.value)}
                        className="w-full text-xs py-1.5 pl-8 pr-8 rounded-xl"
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
                    {searchQuery && (
                        <button
                            type="button"
                            onClick={() => onSearchChange('')}
                            className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-600 text-xs font-bold"
                        >
                            &times;
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
