import { Link } from '@inertiajs/react';
import React from 'react';

export interface SupportTeacherStats {
    active_ieps_count: number;
    mentoring_sessions_count: number;
    trial_observations_count: number;
    ieps: Array<{
        id: number;
        student_name: string;
        nis: string;
        learning_style: string;
        status: string;
    }>;
    shadow_candidates: Array<{
        id: number;
        student_name: string;
        registration_number: string;
        status: string;
        scheduled_date?: string | null;
    }>;
}

export default function SupportTeacherDashboardView({ stats }: { stats: SupportTeacherStats }) {
    return (
        <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <Link href={route('lms.ieps.index')} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs hover:border-teal-300 transition">
                    <div className="text-[11px] font-bold uppercase text-slate-500">Siswa IEP Aktif</div>
                    <div className="text-2xl font-extrabold text-teal-700 mt-1">{stats.active_ieps_count}</div>
                    <div className="text-[11px] text-teal-600 mt-0.5">Lihat Rencana IEP →</div>
                </Link>
                <Link href={route('lms.mentoring.index')} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs hover:border-indigo-300 transition">
                    <div className="text-[11px] font-bold uppercase text-slate-500">Sesi Mentoring 1-on-1</div>
                    <div className="text-2xl font-extrabold text-indigo-700 mt-1">{stats.mentoring_sessions_count}</div>
                    <div className="text-[11px] text-indigo-600 mt-0.5">Kelola Pendampingan →</div>
                </Link>
                <Link href={route('trial-classes.index')} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs hover:border-amber-300 transition">
                    <div className="text-[11px] font-bold uppercase text-slate-500">Observasi Trial Class</div>
                    <div className="text-2xl font-extrabold text-amber-700 mt-1">{stats.trial_observations_count}</div>
                    <div className="text-[11px] text-amber-600 mt-0.5">Buka Lembar Observasi →</div>
                </Link>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs space-y-3">
                    <h3 className="text-sm font-bold text-slate-900 uppercase">Daftar Siswa Pendampingan (IEP)</h3>
                    <div className="divide-y divide-slate-100">
                        {stats.ieps.map((item) => (
                            <div key={item.id} className="py-2.5 flex items-center justify-between text-xs">
                                <div>
                                    <div className="font-bold text-slate-800">{item.student_name}</div>
                                    <div className="text-[11px] text-slate-400">NIS: {item.nis} • Gaya: {item.learning_style}</div>
                                </div>
                                <span className="px-2 py-0.5 rounded bg-teal-50 text-teal-700 font-bold text-[10px] uppercase">
                                    {item.status}
                                </span>
                            </div>
                        ))}
                        {stats.ieps.length === 0 && (
                            <div className="text-xs text-slate-400 py-4 text-center">Belum ada data IEP aktif.</div>
                        )}
                    </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs space-y-3">
                    <h3 className="text-sm font-bold text-slate-900 uppercase">Antrean Observasi Calon Siswa</h3>
                    <div className="divide-y divide-slate-100">
                        {stats.shadow_candidates.map((cand) => (
                            <Link key={cand.id} href={route('trial-classes.show', cand.id)} className="py-2.5 flex items-center justify-between text-xs hover:bg-slate-50 px-1 rounded">
                                <div>
                                    <div className="font-bold text-slate-800">{cand.student_name}</div>
                                    <div className="text-[11px] text-slate-400">{cand.registration_number}</div>
                                </div>
                                <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-700 font-bold text-[10px] uppercase">
                                    {cand.status}
                                </span>
                            </Link>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
