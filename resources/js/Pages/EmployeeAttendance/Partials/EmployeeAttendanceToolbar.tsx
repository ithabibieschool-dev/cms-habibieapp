import TextInput from '@/Components/TextInput';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import React from 'react';

interface Props {
    date: string;
    activeTab: string;
    searchQuery: string;
    onDateChange: (date: string) => void;
    onShiftDate: (days: number) => void;
    onTabChange: (type: string) => void;
    onSearchChange: (search: string) => void;
    onMarkAllPresent: () => void;
}

export default function EmployeeAttendanceToolbar({
    date,
    activeTab,
    searchQuery,
    onDateChange,
    onShiftDate,
    onTabChange,
    onSearchChange,
    onMarkAllPresent,
}: Props) {
    const todayStr = new Date().toISOString().split('T')[0];
    const isToday = date === todayStr;

    return (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-4 space-y-3.5">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                {/* Date Controls */}
                <div className="flex flex-wrap items-center gap-2">
                    <button
                        type="button"
                        onClick={() => onShiftDate(-1)}
                        className="inline-flex items-center justify-center w-8 h-8 rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition shadow-2xs"
                        title="Hari Sebelumnya"
                    >
                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 19l-7-7 7-7" />
                        </svg>
                    </button>

                    <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1.5 shadow-2xs focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-100">
                        <svg className="h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        <input
                            type="date"
                            value={date}
                            onChange={(e) => onDateChange(e.target.value)}
                            className="border-0 p-0 text-xs font-bold text-slate-800 focus:ring-0 cursor-pointer"
                        />
                    </div>

                    <button
                        type="button"
                        onClick={() => onShiftDate(1)}
                        className="inline-flex items-center justify-center w-8 h-8 rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition shadow-2xs"
                        title="Hari Berikutnya"
                    >
                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" />
                        </svg>
                    </button>

                    <SecondaryButton
                        type="button"
                        onClick={() => onDateChange(todayStr)}
                        className={`text-xs py-1.5 px-3 rounded-xl ${isToday ? 'bg-indigo-50 text-indigo-700 border-indigo-200' : ''}`}
                    >
                        Hari Ini
                    </SecondaryButton>

                    <PrimaryButton
                        type="button"
                        onClick={onMarkAllPresent}
                        className="text-xs py-1.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 focus:bg-emerald-700 shadow-2xs inline-flex items-center gap-1.5"
                    >
                        <span>✓</span> Tandai Semua Hadir
                    </PrimaryButton>
                </div>

                {/* Search Bar */}
                <div className="relative w-full lg:w-72">
                    <TextInput
                        type="text"
                        placeholder="Cari nama atau NIP pegawai..."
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

            {/* Filter Tabs Row */}
            <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mr-2">
                    Tipe Pegawai:
                </span>
                <button
                    type="button"
                    onClick={() => onTabChange('')}
                    className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                        activeTab === ''
                            ? 'bg-indigo-600 text-white shadow-2xs'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                >
                    Semua Pegawai
                </button>
                <button
                    type="button"
                    onClick={() => onTabChange('guru')}
                    className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                        activeTab === 'guru'
                            ? 'bg-indigo-600 text-white shadow-2xs'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                >
                    👨‍🏫 Guru (Pendidik)
                </button>
                <button
                    type="button"
                    onClick={() => onTabChange('staf')}
                    className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                        activeTab === 'staf'
                            ? 'bg-indigo-600 text-white shadow-2xs'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                >
                    🏢 Staf / Karyawan
                </button>
            </div>
        </div>
    );
}
