import React from 'react';

interface Props {
    totalSchedulesCount: number;
    teachersWithScheduleCount: number;
    totalTeachers: number;
    classesWithScheduleCount: number;
    totalClasses: number;
    fulfilled24JpCount: number;
    totalWorkload: number;
    targetJpPerWeek?: number;
}

export default function ScheduleMetricCards({
    totalSchedulesCount,
    teachersWithScheduleCount,
    totalTeachers,
    classesWithScheduleCount,
    totalClasses,
    fulfilled24JpCount,
    totalWorkload,
    targetJpPerWeek = 24,
}: Props) {
    return (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Total Sesi KBM */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
                <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                        Total Sesi KBM
                    </span>
                    <span className="p-1.5 rounded-xl bg-indigo-50 text-indigo-600">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                    </span>
                </div>
                <div className="text-2xl font-extrabold text-slate-900 mt-2">{totalSchedulesCount}</div>
                <div className="text-[11px] text-slate-400 mt-0.5">Sesi terjadwal dalam seminggu</div>
            </div>

            {/* Guru Bertugas */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
                <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                        Guru Bertugas
                    </span>
                    <span className="p-1.5 rounded-xl bg-emerald-50 text-emerald-600">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                    </span>
                </div>
                <div className="text-2xl font-extrabold text-slate-900 mt-2">
                    {teachersWithScheduleCount}{' '}
                    <span className="text-xs font-normal text-slate-400">/ {totalTeachers} guru</span>
                </div>
                <div className="text-[11px] text-emerald-700 mt-0.5 font-medium">Memiliki jadwal aktif</div>
            </div>

            {/* Rombel Terjadwal */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
                <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                        Rombel Terjadwal
                    </span>
                    <span className="p-1.5 rounded-xl bg-sky-50 text-sky-600">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                        </svg>
                    </span>
                </div>
                <div className="text-2xl font-extrabold text-slate-900 mt-2">
                    {classesWithScheduleCount}{' '}
                    <span className="text-xs font-normal text-slate-400">/ {totalClasses} rombel</span>
                </div>
                <div className="text-[11px] text-sky-700 mt-0.5 font-medium">Sudah terisi jadwal KBM</div>
            </div>

            {/* Target 24 JP Terpenuhi */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
                <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                        Target {targetJpPerWeek} JP Terpenuhi
                    </span>
                    <span className="p-1.5 rounded-xl bg-amber-50 text-amber-600">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    </span>
                </div>
                <div className="text-2xl font-extrabold text-slate-900 mt-2">
                    {fulfilled24JpCount}{' '}
                    <span className="text-xs font-normal text-slate-400">/ {totalWorkload} guru</span>
                </div>
                <div className="text-[11px] text-amber-700 mt-0.5 font-medium">Syarat sertifikasi guru</div>
            </div>
        </div>
    );
}
