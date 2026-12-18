import { ClassAttendanceStats } from '@/types';
import React from 'react';

interface Props {
    stats: ClassAttendanceStats;
}

export default function AttendanceSummaryBar({ stats }: Props) {
    const total = stats.total_students || 1;
    const hadirPct = Math.round((stats.hadir / total) * 100);
    const terlambatPct = Math.round((stats.terlambat / total) * 100);
    const izinPct = Math.round((stats.izin / total) * 100);
    const sakitPct = Math.round((stats.sakit / total) * 100);
    const alpaPct = Math.round((stats.alpa / total) * 100);
    const belumPct = Math.max(0, 100 - (hadirPct + terlambatPct + izinPct + sakitPct + alpaPct));

    return (
        <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-xs">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                {/* Left: Overall Attendance Score */}
                <div className="flex items-center gap-3.5 shrink-0">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-light text-brand-primary border border-brand-sky font-extrabold text-base">
                        {stats.attendance_rate}%
                    </div>
                    <div>
                        <div className="flex items-center gap-2">
                            <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider">
                                Rekap Kehadiran Rombel
                            </h4>
                            <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-semibold text-gray-700">
                                Total: {stats.total_students} Siswa
                            </span>
                        </div>
                        <p className="text-[11px] text-gray-500 mt-0.5">
                            {stats.hadir + stats.terlambat} dari {stats.total_students} siswa hadir di sekolah
                        </p>
                    </div>
                </div>

                {/* Right: Breakdown Indicators */}
                <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs">
                    {/* Hadir */}
                    <div className="flex items-center gap-1.5 rounded-lg bg-emerald-50 px-2.5 py-1.5 border border-emerald-100">
                        <span className="h-2 w-2 rounded-full bg-emerald-500" />
                        <span className="text-[11px] font-medium text-emerald-800">Hadir:</span>
                        <strong className="text-xs font-bold text-emerald-900">{stats.hadir}</strong>
                    </div>

                    {/* Terlambat */}
                    <div className="flex items-center gap-1.5 rounded-lg bg-amber-50 px-2.5 py-1.5 border border-amber-100">
                        <span className="h-2 w-2 rounded-full bg-amber-500" />
                        <span className="text-[11px] font-medium text-amber-800">Terlambat:</span>
                        <strong className="text-xs font-bold text-amber-900">{stats.terlambat}</strong>
                    </div>

                    {/* Izin */}
                    <div className="flex items-center gap-1.5 rounded-lg bg-sky-50 px-2.5 py-1.5 border border-sky-100">
                        <span className="h-2 w-2 rounded-full bg-sky-500" />
                        <span className="text-[11px] font-medium text-sky-800">Izin:</span>
                        <strong className="text-xs font-bold text-sky-900">{stats.izin}</strong>
                    </div>

                    {/* Sakit */}
                    <div className="flex items-center gap-1.5 rounded-lg bg-purple-50 px-2.5 py-1.5 border border-purple-100">
                        <span className="h-2 w-2 rounded-full bg-purple-500" />
                        <span className="text-[11px] font-medium text-purple-800">Sakit:</span>
                        <strong className="text-xs font-bold text-purple-900">{stats.sakit}</strong>
                    </div>

                    {/* Alpa */}
                    <div className="flex items-center gap-1.5 rounded-lg bg-rose-50 px-2.5 py-1.5 border border-rose-100">
                        <span className="h-2 w-2 rounded-full bg-rose-500" />
                        <span className="text-[11px] font-medium text-rose-800">Alpa:</span>
                        <strong className="text-xs font-bold text-rose-900">{stats.alpa}</strong>
                    </div>

                    {/* Belum Absen (if any) */}
                    {stats.belum_absen > 0 && (
                        <div className="flex items-center gap-1.5 rounded-lg bg-gray-100 px-2.5 py-1.5 border border-gray-200">
                            <span className="h-2 w-2 rounded-full bg-gray-400" />
                            <span className="text-[11px] font-medium text-gray-700">Belum:</span>
                            <strong className="text-xs font-bold text-gray-900">{stats.belum_absen}</strong>
                        </div>
                    )}
                </div>
            </div>

            {/* Segmented Visual Progress Bar */}
            <div className="mt-3.5 flex h-2 w-full overflow-hidden rounded-full bg-gray-100">
                {stats.hadir > 0 && (
                    <div
                        style={{ width: `${hadirPct}%` }}
                        className="bg-emerald-500 transition-all duration-300"
                        title={`Hadir: ${stats.hadir} (${hadirPct}%)`}
                    />
                )}
                {stats.terlambat > 0 && (
                    <div
                        style={{ width: `${terlambatPct}%` }}
                        className="bg-amber-500 transition-all duration-300"
                        title={`Terlambat: ${stats.terlambat} (${terlambatPct}%)`}
                    />
                )}
                {stats.izin > 0 && (
                    <div
                        style={{ width: `${izinPct}%` }}
                        className="bg-sky-500 transition-all duration-300"
                        title={`Izin: ${stats.izin} (${izinPct}%)`}
                    />
                )}
                {stats.sakit > 0 && (
                    <div
                        style={{ width: `${sakitPct}%` }}
                        className="bg-purple-500 transition-all duration-300"
                        title={`Sakit: ${stats.sakit} (${sakitPct}%)`}
                    />
                )}
                {stats.alpa > 0 && (
                    <div
                        style={{ width: `${alpaPct}%` }}
                        className="bg-rose-500 transition-all duration-300"
                        title={`Alpa: ${stats.alpa} (${alpaPct}%)`}
                    />
                )}
                {stats.belum_absen > 0 && (
                    <div
                        style={{ width: `${belumPct}%` }}
                        className="bg-gray-300 transition-all duration-300"
                        title={`Belum Absen: ${stats.belum_absen}`}
                    />
                )}
            </div>
        </div>
    );
}
