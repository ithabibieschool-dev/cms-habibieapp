import { UserStats } from '@/types';
import React from 'react';

interface Props {
    stats: UserStats;
}

export default function UserStatsCards({ stats }: Props) {
    return (
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs space-y-1">
                <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">Total Akun</span>
                <div className="text-2xl font-bold text-slate-900">{stats.total_users}</div>
                <p className="text-[11px] text-slate-400">Seluruh pengguna aktif</p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs space-y-1">
                <span className="text-xs font-medium text-blue-600 uppercase tracking-wider">Admin & Superadmin</span>
                <div className="text-2xl font-bold text-blue-700">{stats.total_admin}</div>
                <p className="text-[11px] text-slate-400">Akses kontrol sistem</p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs space-y-1">
                <span className="text-xs font-medium text-emerald-600 uppercase tracking-wider">Guru & Tenaga SDM</span>
                <div className="text-2xl font-bold text-emerald-700">{stats.total_guru_staff}</div>
                <p className="text-[11px] text-slate-400">Pengajar & staf sekolah</p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs space-y-1">
                <span className="text-xs font-medium text-amber-600 uppercase tracking-wider">Siswa Terdaftar</span>
                <div className="text-2xl font-bold text-amber-700">{stats.total_siswa}</div>
                <p className="text-[11px] text-slate-400">Peserta didik aktif</p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs space-y-1">
                <span className="text-xs font-medium text-rose-600 uppercase tracking-wider">Orang Tua / Wali</span>
                <div className="text-2xl font-bold text-rose-700">{stats.total_orang_tua}</div>
                <p className="text-[11px] text-slate-400">Wali murid terhubung</p>
            </div>
        </div>
    );
}
