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

export default function SupportTeacherDashboardView({
    user,
    stats,
}: {
    user?: { name?: string };
    stats: SupportTeacherStats;
}) {
    return (
        <div className="space-y-4 sm:space-y-6 animate-fadeIn">
            {/* Hero Banner Guru Support */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-brand-dark via-[#004B82] to-brand-primary p-4 sm:p-7 text-white shadow-xs">
                <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1.5">
                        <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-medium backdrop-blur-xs">
                            <span>Guru Support &amp; Pendampingan IEP</span>
                        </div>
                        <h1 className="text-lg sm:text-2xl font-bold tracking-tight">
                            Selamat Bertugas{user?.name ? `, ${user.name}` : ''}
                        </h1>
                        <p className="text-xs sm:text-sm text-sky-100 max-w-xl">
                            Pantau rencana belajar individual (IEP), sesi mentoring 1-on-1, serta antrean observasi calon siswa.
                        </p>
                    </div>
                    <div className="flex items-center gap-2.5 shrink-0 w-full md:w-auto">
                        <Link
                            href={route('lms.mentoring.index')}
                            className="w-full md:w-auto justify-center inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-white text-brand-dark hover:bg-brand-light hover:text-brand-primary shadow-2xs transition min-h-[44px]"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                            <span>Jadwal Mentoring</span>
                        </Link>
                    </div>
                </div>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Link
                    href={route('lms.ieps.index')}
                    className="group bg-white rounded-2xl border border-line-subtle p-5 shadow-2xs hover:border-brand-sky hover:shadow-md transition"
                >
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-ink-muted">Siswa IEP Aktif</span>
                        <span className="p-2 rounded-xl bg-brand-light text-brand-primary">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                        </span>
                    </div>
                    <div className="text-2xl font-extrabold text-ink-main mt-2">{stats.active_ieps_count}</div>
                    <div className="text-xs font-semibold text-brand-primary mt-1 group-hover:text-brand-dark">
                        Lihat Rencana IEP &rarr;
                    </div>
                </Link>

                <Link
                    href={route('lms.mentoring.index')}
                    className="group bg-white rounded-2xl border border-line-subtle p-5 shadow-2xs hover:border-brand-sky hover:shadow-md transition"
                >
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-ink-muted">Sesi Mentoring 1-on-1</span>
                        <span className="p-2 rounded-xl bg-brand-light text-brand-primary">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                        </span>
                    </div>
                    <div className="text-2xl font-extrabold text-ink-main mt-2">{stats.mentoring_sessions_count}</div>
                    <div className="text-xs font-semibold text-brand-primary mt-1 group-hover:text-brand-dark">
                        Kelola Pendampingan &rarr;
                    </div>
                </Link>

                <Link
                    href={route('trial-classes.index')}
                    className="group bg-white rounded-2xl border border-line-subtle p-5 shadow-2xs hover:border-brand-sky hover:shadow-md transition"
                >
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-ink-muted">Observasi Trial Class</span>
                        <span className="p-2 rounded-xl bg-amber-100 text-amber-800">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                            </svg>
                        </span>
                    </div>
                    <div className="text-2xl font-extrabold text-ink-main mt-2">{stats.trial_observations_count}</div>
                    <div className="text-xs font-semibold text-brand-primary mt-1 group-hover:text-brand-dark">
                        Buka Lembar Observasi &rarr;
                    </div>
                </Link>
            </div>

            {/* Daftar IEP & Antrean Observasi */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="bg-white rounded-2xl border border-line-subtle p-5 shadow-2xs space-y-3">
                    <h3 className="text-sm font-bold text-ink-main">Daftar Siswa Pendampingan (IEP)</h3>
                    <div className="divide-y divide-line-subtle">
                        {stats.ieps.map((item) => (
                            <div key={item.id} className="py-2.5 flex items-center justify-between text-xs">
                                <div>
                                    <div className="font-bold text-ink-main">{item.student_name}</div>
                                    <div className="text-[11px] text-ink-muted">NIS: {item.nis} &bull; Gaya: {item.learning_style}</div>
                                </div>
                                <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 font-bold text-[10px] uppercase">
                                    {item.status}
                                </span>
                            </div>
                        ))}
                        {stats.ieps.length === 0 && (
                            <div className="text-xs text-ink-muted py-6 text-center">Belum ada data IEP aktif.</div>
                        )}
                    </div>
                </div>

                <div className="bg-white rounded-2xl border border-line-subtle p-5 shadow-2xs space-y-3">
                    <h3 className="text-sm font-bold text-ink-main">Antrean Observasi Calon Siswa</h3>
                    <div className="divide-y divide-line-subtle">
                        {stats.shadow_candidates.map((cand) => (
                            <Link
                                key={cand.id}
                                href={route('trial-classes.show', cand.id)}
                                className="py-2.5 flex items-center justify-between text-xs hover:bg-slate-50 px-2 -mx-2 rounded-lg transition"
                            >
                                <div>
                                    <div className="font-bold text-ink-main">{cand.student_name}</div>
                                    <div className="text-[11px] text-ink-muted">{cand.registration_number}</div>
                                </div>
                                <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold text-[10px] uppercase">
                                    {cand.status}
                                </span>
                            </Link>
                        ))}
                        {stats.shadow_candidates.length === 0 && (
                            <div className="text-xs text-ink-muted py-6 text-center">Belum ada antrean observasi calon siswa.</div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
