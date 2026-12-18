import { Link } from '@inertiajs/react';
import React from 'react';

export interface VicePrincipalStats {
    total_teachers: number;
    total_classes: number;
    total_ieps: number;
    journals_today: number;
    teachers: Array<{
        id: number;
        name: string;
        nip?: string | null;
        employment_status?: string | null;
        subjects_count: number;
    }>;
}

export default function VicePrincipalDashboardView({ stats }: { stats: VicePrincipalStats }) {
    return (
        <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs">
                    <div className="text-[11px] font-bold uppercase text-slate-500">Tim Pengajar Aktif</div>
                    <div className="text-2xl font-extrabold text-slate-900 mt-1">{stats.total_teachers}</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">Guru &amp; Tutor Kurikulum</div>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs">
                    <div className="text-[11px] font-bold uppercase text-slate-500">Rombongan Belajar</div>
                    <div className="text-2xl font-extrabold text-indigo-700 mt-1">{stats.total_classes}</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">Kelas aktif terdaftar</div>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs">
                    <div className="text-[11px] font-bold uppercase text-slate-500">Dokumen IEP</div>
                    <div className="text-2xl font-extrabold text-teal-700 mt-1">{stats.total_ieps}</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">Rencana belajar individual</div>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs">
                    <div className="text-[11px] font-bold uppercase text-slate-500">Jurnal KBM Hari Ini</div>
                    <div className="text-2xl font-extrabold text-emerald-700 mt-1">{stats.journals_today}</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">Sesi pembelajaran tercatat</div>
                </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-slate-900 uppercase">Beban Ajar Tim Guru</h3>
                    <div className="flex items-center gap-3 text-xs font-semibold">
                        <Link href={route('curriculum.index')} className="text-indigo-600 hover:underline">Kurikulum →</Link>
                        <Link href={route('teaching-journals.index')} className="text-indigo-600 hover:underline">Jurnal KBM →</Link>
                    </div>
                </div>
                <div className="divide-y divide-slate-100">
                    {stats.teachers.map((t) => (
                        <div key={t.id} className="py-2.5 flex items-center justify-between text-xs">
                            <div>
                                <div className="font-bold text-slate-800">{t.name}</div>
                                <div className="text-[11px] text-slate-400">{t.nip || 'NIP -'} • {t.employment_status || 'Tetap'}</div>
                            </div>
                            <span className="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 font-bold text-[11px]">
                                {t.subjects_count} Mapel Diampu
                            </span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
