import { AttendanceStats } from '@/types';
import React from 'react';

interface Props {
    stats: AttendanceStats;
    date: string;
    formattedDate: string;
}

export default function EmployeeAttendanceSummaryBar({ stats, date, formattedDate }: Props) {
    const presentTotal = (stats.hadir || 0) + (stats.terlambat || 0);
    const absentTotal = (stats.belum_absen || 0) + (stats.alpa || 0);

    return (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 transition-all">
            {/* Header info row */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <div className="flex items-center gap-3.5">
                    <div className="w-11 h-11 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center font-bold text-lg shadow-2xs">
                        📅
                    </div>
                    <div>
                        <div className="flex items-center gap-2">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md">
                                Tanggal Presensi
                            </span>
                            <span className="text-xs text-slate-400 font-mono">({date})</span>
                        </div>
                        <h3 className="text-base sm:text-lg font-bold text-slate-900 mt-0.5">
                            {formattedDate}
                        </h3>
                    </div>
                </div>

                {/* Overall Attendance Rate Metric */}
                <div className="flex items-center gap-4 bg-slate-50/80 sm:bg-transparent p-3 sm:p-0 rounded-xl">
                    <div className="text-right">
                        <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
                            Tingkat Kehadiran
                        </span>
                        <div className="flex items-baseline justify-end gap-1.5 mt-0.5">
                            <span className="text-2xl font-black text-slate-900">
                                {stats.attendance_rate || 0}%
                            </span>
                            <span className="text-xs text-slate-500 font-medium">
                                ({presentTotal}/{stats.total_employees} Pegawai)
                            </span>
                        </div>
                    </div>
                    <div className="relative w-12 h-12 flex items-center justify-center">
                        <svg className="w-12 h-12 transform -rotate-90">
                            <circle
                                cx="24"
                                cy="24"
                                r="18"
                                stroke="currentColor"
                                strokeWidth="4"
                                className="text-slate-100"
                                fill="transparent"
                            />
                            <circle
                                cx="24"
                                cy="24"
                                r="18"
                                stroke="currentColor"
                                strokeWidth="4"
                                strokeDasharray={113}
                                strokeDashoffset={113 - (113 * (stats.attendance_rate || 0)) / 100}
                                strokeLinecap="round"
                                className={stats.attendance_rate >= 85 ? 'text-emerald-500' : stats.attendance_rate >= 60 ? 'text-amber-500' : 'text-rose-500'}
                                fill="transparent"
                            />
                        </svg>
                        <span className="absolute text-[10px] font-extrabold text-slate-700">
                            {Math.round(stats.attendance_rate || 0)}%
                        </span>
                    </div>
                </div>
            </div>

            {/* Micro KPI Pills Row */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pt-4">
                {/* Total Pegawai */}
                <div className="bg-slate-50/70 hover:bg-slate-50 rounded-xl p-3 border border-slate-100 transition">
                    <div className="flex items-center justify-between text-slate-500 mb-1">
                        <span className="text-[11px] font-bold uppercase tracking-wider">Total Pegawai</span>
                        <span className="text-xs">👥</span>
                    </div>
                    <div className="text-xl font-black text-slate-900">{stats.total_employees}</div>
                    <p className="text-[10px] text-slate-400 mt-0.5">Aktif Terdaftar</p>
                </div>

                {/* Hadir */}
                <div className="bg-emerald-50/50 hover:bg-emerald-50/80 rounded-xl p-3 border border-emerald-100 transition">
                    <div className="flex items-center justify-between text-emerald-700 mb-1">
                        <span className="text-[11px] font-bold uppercase tracking-wider">Tepat Waktu</span>
                        <span className="text-xs">✅</span>
                    </div>
                    <div className="text-xl font-black text-emerald-700">{stats.hadir}</div>
                    <p className="text-[10px] text-emerald-600/80 mt-0.5">Check-in Tepat</p>
                </div>

                {/* Terlambat */}
                <div className="bg-amber-50/50 hover:bg-amber-50/80 rounded-xl p-3 border border-amber-100 transition">
                    <div className="flex items-center justify-between text-amber-700 mb-1">
                        <span className="text-[11px] font-bold uppercase tracking-wider">Terlambat</span>
                        <span className="text-xs">⚠️</span>
                    </div>
                    <div className="text-xl font-black text-amber-700">{stats.terlambat}</div>
                    <p className="text-[10px] text-amber-600/80 mt-0.5">Lewat Toleransi</p>
                </div>

                {/* Izin */}
                <div className="bg-sky-50/50 hover:bg-sky-50/80 rounded-xl p-3 border border-sky-100 transition">
                    <div className="flex items-center justify-between text-sky-700 mb-1">
                        <span className="text-[11px] font-bold uppercase tracking-wider">Izin Dinas</span>
                        <span className="text-xs">📄</span>
                    </div>
                    <div className="text-xl font-black text-sky-700">{stats.izin}</div>
                    <p className="text-[10px] text-sky-600/80 mt-0.5">Tugas / Dinas Luar</p>
                </div>

                {/* Sakit */}
                <div className="bg-purple-50/50 hover:bg-purple-50/80 rounded-xl p-3 border border-purple-100 transition">
                    <div className="flex items-center justify-between text-purple-700 mb-1">
                        <span className="text-[11px] font-bold uppercase tracking-wider">Sakit</span>
                        <span className="text-xs">🏥</span>
                    </div>
                    <div className="text-xl font-black text-purple-700">{stats.sakit}</div>
                    <p className="text-[10px] text-purple-600/80 mt-0.5">Surat Dokter</p>
                </div>

                {/* Belum Absen / Alpa */}
                <div className="bg-rose-50/50 hover:bg-rose-50/80 rounded-xl p-3 border border-rose-100 transition">
                    <div className="flex items-center justify-between text-rose-700 mb-1">
                        <span className="text-[11px] font-bold uppercase tracking-wider">Belum / Alpa</span>
                        <span className="text-xs">❌</span>
                    </div>
                    <div className="text-xl font-black text-rose-700">{absentTotal}</div>
                    <p className="text-[10px] text-rose-600/80 mt-0.5">{stats.alpa > 0 ? `${stats.alpa} Alpa` : 'Belum Absen'}</p>
                </div>
            </div>
        </div>
    );
}
