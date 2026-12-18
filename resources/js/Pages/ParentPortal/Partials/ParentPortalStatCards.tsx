import { ParentPortalOverview } from '@/types';
import React from 'react';
import { formatRupiah } from '../types';

interface Props {
    attendance: ParentPortalOverview['attendance'];
    academics: ParentPortalOverview['academics'];
    portfolios: ParentPortalOverview['portfolios'];
    iep: ParentPortalOverview['iep'];
    billing: ParentPortalOverview['billing'];
}

export default function ParentPortalStatCards({
    attendance,
    academics,
    portfolios,
    iep,
    billing,
}: Props) {
    return (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {/* Kehadiran */}
            <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-xs transition hover:shadow-sm">
                <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-500">Presensi Kehadiran</span>
                    <span className="rounded-full bg-emerald-50 p-1.5 text-emerald-600">
                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    </span>
                </div>
                <div className="mt-2 flex items-baseline gap-1">
                    <span className="text-2xl font-bold tracking-tight text-slate-900">{attendance.rate}%</span>
                    <span className="text-xs font-semibold text-emerald-600">Hadir</span>
                </div>
                <div className="mt-1 text-[11px] text-slate-400">
                    {attendance.present} hadir, {attendance.sick} sakit, {attendance.permit} izin, {attendance.absent} alpha
                </div>
            </div>

            {/* Nilai Akademik */}
            <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-xs transition hover:shadow-sm">
                <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-500">Rerata Nilai Tugas</span>
                    <span className="rounded-full bg-indigo-50 p-1.5 text-indigo-600">
                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M4.26 10.147a60.436 60.436 0 00-.491 6.347A48.627 48.627 0 0112 20.904a48.627 48.627 0 018.232-4.41 60.46 60.46 0 00-.491-6.347m-15.482 0a50.57 50.57 0 00-2.658-.813A59.905 59.905 0 0112 3.493a59.902 59.902 0 0110.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.697 50.697 0 0112 13.489a50.702 50.702 0 017.74-3.342"
                            />
                        </svg>
                    </span>
                </div>
                <div className="mt-2 flex items-baseline gap-1">
                    <span className="text-2xl font-bold tracking-tight text-indigo-600">
                        {academics.average_score > 0 ? academics.average_score : '-'}
                    </span>
                    <span className="text-xs text-slate-400">/ 100</span>
                </div>
                <div className="mt-1 text-[11px] text-slate-400">
                    Dari {academics.submissions.length} tugas terakhir
                </div>
            </div>

            {/* Portofolio & IEP */}
            <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-xs transition hover:shadow-sm">
                <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-500">Karya & Capaian IEP</span>
                    <span className="rounded-full bg-amber-50 p-1.5 text-amber-600">
                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25"
                            />
                        </svg>
                    </span>
                </div>
                <div className="mt-2 flex items-baseline gap-1">
                    <span className="text-2xl font-bold tracking-tight text-amber-600">
                        {portfolios.total_approved}
                    </span>
                    <span className="text-xs font-medium text-slate-400">Karya Disetujui</span>
                </div>
                <div className="mt-1 text-[11px] text-slate-400">
                    {iep.active_plan ? `IEP: ${iep.progress_rate}% sasaran tercapai` : 'Pembelajaran Terstruktur'}
                </div>
            </div>

            {/* Tagihan Keuangan */}
            <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-xs transition hover:shadow-sm">
                <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-500">Tagihan & SPP</span>
                    <span
                        className={`rounded-full p-1.5 ${
                            billing.total_arrears > 0
                                ? 'bg-rose-50 text-rose-600'
                                : 'bg-emerald-50 text-emerald-600'
                        }`}
                    >
                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M2.25 18.75a60.07 60.07 0 0115.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 013 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-12H3.75m16.5 0v12m0 0H3.75m16.5 0H21"
                            />
                        </svg>
                    </span>
                </div>
                <div className="mt-2">
                    <span
                        className={`text-xl font-bold tracking-tight truncate block ${
                            billing.total_arrears > 0 ? 'text-rose-600' : 'text-emerald-600'
                        }`}
                    >
                        {billing.total_arrears > 0 ? formatRupiah(billing.total_arrears) : 'Lunas'}
                    </span>
                </div>
                <div className="mt-1 text-[11px] font-medium text-slate-400">
                    {billing.overdue_count > 0 ? (
                        <span className="text-rose-500 font-semibold">{billing.overdue_count} tagihan jatuh tempo</span>
                    ) : (
                        'Semua kewajiban terbayar'
                    )}
                </div>
            </div>
        </div>
    );
}
