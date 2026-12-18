import { GradebookStats } from '@/types';
import React from 'react';

interface Props {
    stats: GradebookStats;
}

export default function GradebookMetricCards({ stats }: Props) {
    const isWeight100 = stats.total_weight === 100;

    return (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {/* Total Siswa */}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-2xs">
                <div className="flex items-center justify-between text-slate-500 mb-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider">Total Siswa</span>
                    <span className="text-xs">👥</span>
                </div>
                <div className="text-2xl font-black text-slate-900">{stats.total_students}</div>
                <p className="text-[10px] text-slate-400 mt-0.5">Terdaftar di Rombel</p>
            </div>

            {/* Rata-Rata Kelas */}
            <div className="rounded-2xl border border-indigo-100 bg-indigo-50/40 p-3.5 shadow-2xs">
                <div className="flex items-center justify-between text-indigo-700 mb-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider">Rata-Rata Kelas</span>
                    <span className="text-xs">📊</span>
                </div>
                <div className="text-2xl font-black text-indigo-700">{stats.class_avg}</div>
                <p className="text-[10px] text-indigo-600/80 mt-0.5">Skala Nilai 0 - 100</p>
            </div>

            {/* Nilai Tertinggi */}
            <div className="rounded-2xl border border-emerald-100 bg-emerald-50/40 p-3.5 shadow-2xs">
                <div className="flex items-center justify-between text-emerald-700 mb-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider">Nilai Tertinggi</span>
                    <span className="text-xs">🏆</span>
                </div>
                <div className="text-2xl font-black text-emerald-700">{stats.highest_score}</div>
                <p className="text-[10px] text-emerald-600/80 mt-0.5">Peringkat 1 Kelas</p>
            </div>

            {/* Nilai Terendah */}
            <div className="rounded-2xl border border-amber-100 bg-amber-50/40 p-3.5 shadow-2xs">
                <div className="flex items-center justify-between text-amber-700 mb-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider">Nilai Terendah</span>
                    <span className="text-xs">📉</span>
                </div>
                <div className="text-2xl font-black text-amber-700">{stats.lowest_score}</div>
                <p className="text-[10px] text-amber-600/80 mt-0.5">Batas Bawah Nilai</p>
            </div>

            {/* Ketuntasan Belajar */}
            <div className="rounded-2xl border border-blue-100 bg-blue-50/40 p-3.5 shadow-2xs">
                <div className="flex items-center justify-between text-blue-700 mb-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider">Ketuntasan (KKM)</span>
                    <span className="text-xs">🎯</span>
                </div>
                <div className="text-2xl font-black text-blue-700">{stats.passing_rate}%</div>
                <p className="text-[10px] text-blue-600/80 mt-0.5">KKM Bawaan: 75.0</p>
            </div>

            {/* Total Bobot Terpasang */}
            <div
                className={`rounded-2xl border p-3.5 shadow-2xs ${
                    isWeight100
                        ? 'border-purple-100 bg-purple-50/40 text-purple-700'
                        : 'border-amber-200 bg-amber-50/60 text-amber-800'
                }`}
            >
                <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider">Total Bobot</span>
                    <span className="text-xs">{isWeight100 ? '✅' : '⚠️'}</span>
                </div>
                <div className="text-2xl font-black">{stats.total_weight}%</div>
                <p className="text-[10px] mt-0.5 opacity-80">
                    {isWeight100
                        ? `${stats.total_assessments} Asesmen Terpasang`
                        : 'Belum 100% (Sesuaikan)'}
                </p>
            </div>
        </div>
    );
}
