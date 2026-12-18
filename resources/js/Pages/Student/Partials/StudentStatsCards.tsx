import { StudentStats } from '@/types';
import React from 'react';

interface Props {
    stats: StudentStats;
    selectedStatus: string;
    selectedLearningType: string;
    onSelectFilter: (params: { status?: string; learning_type?: string }) => void;
}

export default function StudentStatsCards({
    stats,
    selectedStatus = '',
    selectedLearningType = '',
    onSelectFilter,
}: Props) {
    const safeStats = {
        total: stats?.total ?? 0,
        aktif: stats?.aktif ?? 0,
        reguler: stats?.reguler ?? 0,
        homeschooling: stats?.homeschooling ?? 0,
        calon_siswa: stats?.calon_siswa ?? 0,
        lulus: stats?.lulus ?? 0,
    };

    const isAll = selectedStatus === '' && selectedLearningType === '';
    const isAktif = selectedStatus === 'aktif' && selectedLearningType === '';
    const isRegulerAktif = selectedStatus === 'aktif' && selectedLearningType === 'reguler';
    const isHomeschoolingAktif = selectedStatus === 'aktif' && selectedLearningType === 'homeschooling';
    const isCalonSiswa = selectedStatus === 'calon_siswa';
    const isLulus = selectedStatus === 'lulus';

    return (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {/* Total Terdaftar */}
            <button
                type="button"
                onClick={() => onSelectFilter({ status: '', learning_type: '' })}
                className={`text-left rounded-2xl border bg-white p-3.5 shadow-2xs transition hover:shadow-xs ${
                    isAll ? 'border-brand-primary ring-2 ring-brand-sky bg-brand-light/20' : 'border-gray-200'
                }`}
            >
                <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">
                    Total Terdaftar
                </p>
                <p className="mt-1.5 text-2xl font-extrabold text-gray-900">{safeStats.total}</p>
                <p className="mt-0.5 text-[11px] text-gray-400">Semua Jalur & Status</p>
            </button>

            {/* Siswa Aktif */}
            <button
                type="button"
                onClick={() => onSelectFilter({ status: 'aktif', learning_type: '' })}
                className={`text-left rounded-2xl border p-3.5 shadow-2xs transition hover:shadow-xs ${
                    isAktif
                        ? 'border-emerald-500 ring-2 ring-emerald-200 bg-emerald-50'
                        : 'border-emerald-100 bg-emerald-50/40 hover:bg-emerald-50/70'
                }`}
            >
                <p className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider">
                    Siswa Aktif
                </p>
                <p className="mt-1.5 text-2xl font-extrabold text-emerald-600">{safeStats.aktif}</p>
                <p className="mt-0.5 text-[11px] text-emerald-700">Sedang Bersekolah</p>
            </button>

            {/* Reguler Aktif */}
            <button
                type="button"
                onClick={() => onSelectFilter({ status: 'aktif', learning_type: 'reguler' })}
                className={`text-left rounded-2xl border p-3.5 shadow-2xs transition hover:shadow-xs ${
                    isRegulerAktif
                        ? 'border-blue-500 ring-2 ring-blue-200 bg-blue-50'
                        : 'border-blue-100 bg-blue-50/40 hover:bg-blue-50/70'
                }`}
            >
                <p className="text-[10px] font-bold text-blue-800 uppercase tracking-wider">
                    Jalur Reguler
                </p>
                <p className="mt-1.5 text-2xl font-extrabold text-blue-600">{safeStats.reguler}</p>
                <p className="mt-0.5 text-[11px] text-blue-700">Kelas Tatap Muka</p>
            </button>

            {/* Homeschooling */}
            <button
                type="button"
                onClick={() => onSelectFilter({ status: 'aktif', learning_type: 'homeschooling' })}
                className={`text-left rounded-2xl border p-3.5 shadow-2xs transition hover:shadow-xs ${
                    isHomeschoolingAktif
                        ? 'border-purple-500 ring-2 ring-purple-200 bg-purple-50'
                        : 'border-purple-100 bg-purple-50/40 hover:bg-purple-50/70'
                }`}
            >
                <p className="text-[10px] font-bold text-purple-800 uppercase tracking-wider">
                    Homeschooling
                </p>
                <p className="mt-1.5 text-2xl font-extrabold text-purple-600">{safeStats.homeschooling}</p>
                <p className="mt-0.5 text-[11px] text-purple-700">Mandiri / Fleksibel</p>
            </button>

            {/* Calon Siswa (PPDB) */}
            <button
                type="button"
                onClick={() => onSelectFilter({ status: 'calon_siswa', learning_type: '' })}
                className={`text-left rounded-2xl border p-3.5 shadow-2xs transition hover:shadow-xs ${
                    isCalonSiswa
                        ? 'border-amber-500 ring-2 ring-amber-200 bg-amber-50'
                        : 'border-amber-100 bg-amber-50/40 hover:bg-amber-50/70'
                }`}
            >
                <p className="text-[10px] font-bold text-amber-800 uppercase tracking-wider">
                    Calon Siswa (PPDB)
                </p>
                <p className="mt-1.5 text-2xl font-extrabold text-amber-600">{safeStats.calon_siswa}</p>
                <p className="mt-0.5 text-[11px] text-amber-700">Tahap Pendaftaran</p>
            </button>

            {/* Alumni / Lulus */}
            <button
                type="button"
                onClick={() => onSelectFilter({ status: 'lulus', learning_type: '' })}
                className={`text-left rounded-2xl border p-3.5 shadow-2xs transition hover:shadow-xs ${
                    isLulus
                        ? 'border-brand-primary ring-2 ring-brand-sky bg-brand-light'
                        : 'border-brand-sky bg-brand-light/30 hover:bg-brand-light/60'
                }`}
            >
                <p className="text-[10px] font-bold text-brand-dark uppercase tracking-wider">
                    Alumni / Lulus
                </p>
                <p className="mt-1.5 text-2xl font-extrabold text-brand-primary">{safeStats.lulus}</p>
                <p className="mt-0.5 text-[11px] text-brand-primary">Tamat Pendidikan</p>
            </button>
        </div>
    );
}
