import { ParentPortalOverview } from '@/types';
import React from 'react';

interface Props {
    academics: ParentPortalOverview['academics'];
}

export default function ParentAcademicsTab({ academics }: Props) {
    return (
        <div className="rounded-2xl border border-slate-100 bg-white shadow-xs overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                <div>
                    <h3 className="text-sm font-bold text-slate-900">Riwayat Tugas & Asesmen Terkini</h3>
                    <p className="text-xs text-slate-500">
                        Hasil pengerjaan tugas, skor penilaian guru, serta umpan balik koreksi.
                    </p>
                </div>
            </div>

            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-100 text-left text-xs">
                    <thead className="bg-slate-50/75 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        <tr>
                            <th className="px-5 py-3">Mata Pelajaran & Tugas</th>
                            <th className="px-5 py-3">Waktu Pengumpulan</th>
                            <th className="px-5 py-3 text-center">Nilai Angka</th>
                            <th className="px-5 py-3">Umpan Balik Guru</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-600">
                        {academics.submissions.length === 0 ? (
                            <tr>
                                <td colSpan={4} className="px-5 py-8 text-center text-slate-400">
                                    Belum ada riwayat pengumpulan tugas untuk anak ini.
                                </td>
                            </tr>
                        ) : (
                            academics.submissions.map((sub) => (
                                <tr key={sub.id} className="hover:bg-slate-50/50">
                                    <td className="px-5 py-3.5">
                                        <div className="font-semibold text-slate-900">
                                            {sub.assignment?.title || 'Tugas Belajar'}
                                        </div>
                                        <div className="text-[11px] text-indigo-600 font-medium">
                                            {sub.assignment?.subject?.name || 'Mata Pelajaran'}
                                        </div>
                                    </td>
                                    <td className="px-5 py-3.5 text-slate-500">
                                        {sub.submitted_at || sub.created_at || '-'}
                                    </td>
                                    <td className="px-5 py-3.5 text-center">
                                        {sub.score !== null && sub.score !== undefined ? (
                                            <span className="font-mono text-sm font-bold text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-lg border border-emerald-100">
                                                {sub.score}
                                            </span>
                                        ) : (
                                            <span className="text-[11px] text-amber-600 bg-amber-50 px-2 py-0.5 rounded-lg">
                                                Menunggu Koreksi
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-5 py-3.5 text-slate-500 italic max-w-xs">
                                        {sub.feedback ? `"${sub.feedback}"` : '-'}
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
