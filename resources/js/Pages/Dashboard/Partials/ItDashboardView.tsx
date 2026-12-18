import { Link } from '@inertiajs/react';
import React from 'react';

export interface ItStats {
    total_users: number;
    total_roles: number;
    total_permissions: number;
    total_audits: number;
    latest_backup: {
        filename: string;
        status: string;
        created_at: string | null;
    } | null;
    recent_audits: Array<{
        id: number;
        user_name: string;
        action: string;
        module: string;
        description: string | null;
        time_ago: string | null;
    }>;
}

export default function ItDashboardView({ stats }: { stats: ItStats }) {
    return (
        <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <Link href={route('users.index')} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs hover:border-indigo-300 transition">
                    <div className="text-[11px] font-bold uppercase text-slate-500">Total Akun Pengguna</div>
                    <div className="text-2xl font-extrabold text-slate-900 mt-1">{stats.total_users}</div>
                    <div className="text-[11px] text-indigo-600 mt-0.5">Kelola User →</div>
                </Link>
                <Link href={route('roles.index')} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs hover:border-indigo-300 transition">
                    <div className="text-[11px] font-bold uppercase text-slate-500">Matriks RBAC</div>
                    <div className="text-2xl font-extrabold text-indigo-700 mt-1">{stats.total_roles} Peran</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">{stats.total_permissions} izin granular</div>
                </Link>
                <Link href={route('backups.index')} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs hover:border-emerald-300 transition">
                    <div className="text-[11px] font-bold uppercase text-slate-500">Cadangan Database</div>
                    <div className="text-sm font-extrabold text-emerald-700 mt-1 truncate">
                        {stats.latest_backup ? stats.latest_backup.filename : 'Belum ada backup'}
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                        {stats.latest_backup?.created_at || 'Klik untuk buat backup'}
                    </div>
                </Link>
                <Link href={route('audit-logs.index')} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs hover:border-amber-300 transition">
                    <div className="text-[11px] font-bold uppercase text-slate-500">Rekam Audit Trail</div>
                    <div className="text-2xl font-extrabold text-slate-900 mt-1">{stats.total_audits}</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">Log aktivitas sistem</div>
                </Link>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs space-y-3">
                <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-900 uppercase">Aktivitas Audit Sistem Terbaru</h3>
                    <Link href={route('audit-logs.index')} className="text-xs font-semibold text-indigo-600 hover:underline">
                        Lihat Semua Log →
                    </Link>
                </div>
                <div className="divide-y divide-slate-100">
                    {stats.recent_audits.map((log) => (
                        <div key={log.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                            <div>
                                <span className="font-bold text-slate-800">{log.user_name}</span>{' '}
                                <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-bold uppercase">
                                    {log.action}
                                </span>{' '}
                                <span className="text-slate-600">{log.description || log.module}</span>
                            </div>
                            <span className="text-[11px] text-slate-400 shrink-0">{log.time_ago}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
