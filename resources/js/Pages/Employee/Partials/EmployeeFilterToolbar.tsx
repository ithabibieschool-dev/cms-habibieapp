import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import React from 'react';

interface Props {
    activeFilter: string;
    searchQuery: string;
    onFilterChange: (type: string) => void;
    onSearchChange: (search: string) => void;
    onOpenCreateModal: () => void;
    onOpenExcelSyncModal: () => void;
}

export default function EmployeeFilterToolbar({
    activeFilter,
    searchQuery,
    onFilterChange,
    onSearchChange,
    onOpenCreateModal,
    onOpenExcelSyncModal,
}: Props) {
    const roleTabs = [
        { id: 'semua', label: 'Semua' },
        { id: 'guru', label: 'Guru / Mentor' },
        { id: 'staf', label: 'Staf Karyawan' },
        { id: 'kepala_sekolah', label: 'Kepala Sekolah' },
        { id: 'konselor_bk', label: 'Konselor BK' },
    ];

    return (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
            {/* Filter Tabs */}
            <div className="flex flex-wrap items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
                {roleTabs.map((tab) => {
                    const isSelected = activeFilter === tab.id || (tab.id === 'semua' && !activeFilter);
                    return (
                        <button
                            key={tab.id}
                            type="button"
                            onClick={() => onFilterChange(tab.id)}
                            className={`rounded-xl px-3 py-1.5 text-xs font-bold transition whitespace-nowrap ${
                                isSelected
                                    ? 'bg-indigo-600 text-white shadow-2xs'
                                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                            }`}
                        >
                            {tab.label}
                        </button>
                    );
                })}
            </div>

            {/* Right actions: Search & Tambah */}
            <div className="flex items-center gap-2.5">
                <div className="relative w-full sm:w-64">
                    <TextInput
                        type="text"
                        placeholder="Cari nama, NIP, atau email..."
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

                <button
                    type="button"
                    onClick={onOpenExcelSyncModal}
                    className="text-xs py-1.5 px-3.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 font-bold shadow-2xs whitespace-nowrap inline-flex items-center gap-1.5 transition"
                >
                    <span>📊</span> Sinkron Excel
                </button>

                <PrimaryButton
                    type="button"
                    onClick={onOpenCreateModal}
                    className="text-xs py-1.5 px-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 focus:bg-indigo-700 shadow-2xs whitespace-nowrap inline-flex items-center gap-1.5"
                >
                    <span className="text-sm font-bold">+</span> Tambah Pegawai
                </PrimaryButton>
            </div>
        </div>
    );
}
