import { Link } from '@inertiajs/react';
import React from 'react';

export interface PartnerStats {
    total_clubs: number;
    total_members: number;
    clubs: Array<{
        id: number;
        name: string;
        category: string;
        day_of_week?: string | null;
        start_time?: string | null;
        end_time?: string | null;
        quota: number;
        members_count: number;
    }>;
}

export default function PartnerDashboardView({ stats }: { stats: PartnerStats }) {
    return (
        <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs">
                    <div className="text-[11px] font-bold uppercase text-slate-500">Program / Klub Mitra Aktif</div>
                    <div className="text-2xl font-extrabold text-indigo-700 mt-1">{stats.total_clubs}</div>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs">
                    <div className="text-[11px] font-bold uppercase text-slate-500">Total Siswa Peserta</div>
                    <div className="text-2xl font-extrabold text-emerald-700 mt-1">{stats.total_members}</div>
                </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs space-y-3">
                <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-900 uppercase">Daftar Kelas &amp; Jadwal Mitra Les</h3>
                    <Link href={route('extracurriculars.index')} className="text-xs font-semibold text-indigo-600 hover:underline">
                        Kelola Presensi &amp; Progres →
                    </Link>
                </div>
                <div className="divide-y divide-slate-100">
                    {stats.clubs.map((club) => (
                        <div key={club.id} className="py-2.5 flex items-center justify-between text-xs">
                            <div>
                                <div className="font-bold text-slate-800">{club.name}</div>
                                <div className="text-[11px] text-slate-400">
                                    {club.day_of_week || 'Jadwal fleksibel'} {club.start_time ? `(${club.start_time} - ${club.end_time})` : ''}
                                </div>
                            </div>
                            <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 font-bold text-[11px]">
                                {club.members_count} / {club.quota} Siswa
                            </span>
                        </div>
                    ))}
                    {stats.clubs.length === 0 && (
                        <div className="text-xs text-slate-400 py-4 text-center">Belum ada kelas mitra aktif.</div>
                    )}
                </div>
            </div>
        </div>
    );
}
