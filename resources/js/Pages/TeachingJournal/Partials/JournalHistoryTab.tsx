import React, { useState } from 'react';
import { formatDate } from '@/Utils/formatters';
import JournalDetailModal from './JournalDetailModal';

interface JournalHistoryTabProps {
    recentJournals: any[];
    onDeleteJournal: (journal: any) => void;
    canDeleteJournal: (journal: any) => boolean;
}

export default function JournalHistoryTab({
    recentJournals,
    onDeleteJournal,
    canDeleteJournal,
}: JournalHistoryTabProps) {
    const [selectedJournal, setSelectedJournal] = useState<any | null>(null);

    return (
        <div className="space-y-4">
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
                <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                    <div>
                        <h3 className="font-bold text-sm text-slate-900">
                            Riwayat Jurnal Mengajar &amp; KBM ({recentJournals.length} sesi)
                        </h3>
                        <p className="text-xs text-slate-400 mt-0.5">
                            Daftar dokumentasi kegiatan pembelajaran dan evaluasi siswa yang telah diterbitkan
                        </p>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs text-slate-600">
                        <thead className="bg-slate-50/75 text-[11px] uppercase tracking-wider text-slate-500 border-b border-slate-100">
                            <tr>
                                <th className="py-3 px-4 font-semibold w-40">Tanggal &amp; Durasi</th>
                                <th className="py-3 px-4 font-semibold w-48">Kelas &amp; Mapel</th>
                                <th className="py-3 px-4 font-semibold">Topik Pembelajaran</th>
                                <th className="py-3 px-4 font-semibold text-center w-32">Siswa Dinilai</th>
                                <th className="py-3 px-4 font-semibold text-center w-32">Dokumentasi</th>
                                <th className="py-3 px-4 font-semibold text-center w-28">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {recentJournals.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="py-12 text-center text-slate-400 text-sm">
                                        Belum ada riwayat jurnal mengajar untuk kelas dan mata pelajaran yang dipilih.
                                    </td>
                                </tr>
                            ) : (
                                recentJournals.map((j) => {
                                    const evalCount = j.evaluations?.length || 0;
                                    const canDelete = canDeleteJournal(j);

                                    return (
                                        <tr key={j.id} className="hover:bg-slate-50/60 transition">
                                            {/* 1. Tanggal & Durasi */}
                                            <td className="py-3.5 px-4 align-top">
                                                <div className="font-bold text-slate-900">
                                                    {formatDate(j.journal_date)}
                                                </div>
                                                <div className="text-[11px] text-slate-400 mt-0.5">
                                                    Durasi: <strong className="text-slate-700">{j.duration_hours} Jam</strong>
                                                </div>
                                            </td>

                                            {/* 2. Kelas & Mapel */}
                                            <td className="py-3.5 px-4 align-top">
                                                <div className="font-semibold text-slate-900 text-xs">
                                                    {j.school_class?.name || '-'}
                                                </div>
                                                <div className="text-[11px] text-slate-500 mt-0.5">
                                                    {j.subject?.name}
                                                </div>
                                                <div className="text-[10px] text-slate-400 mt-0.5">
                                                    Guru: {j.employee?.name || '-'}
                                                </div>
                                            </td>

                                            {/* 3. Topik Pembelajaran */}
                                            <td className="py-3.5 px-4 align-top">
                                                <div className="font-bold text-slate-800 text-xs line-clamp-1">
                                                    {j.topic}
                                                </div>
                                                {j.module_achievement && (
                                                    <div className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">
                                                        {j.module_achievement}
                                                    </div>
                                                )}
                                            </td>

                                            {/* 4. Siswa Dinilai */}
                                            <td className="py-3.5 px-4 text-center align-top">
                                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-200/60">
                                                    {evalCount} Siswa
                                                </span>
                                            </td>

                                            {/* 5. Dokumentasi Foto */}
                                            <td className="py-3.5 px-4 text-center align-top">
                                                {j.documentation_photo_url ? (
                                                    <a
                                                        href={j.documentation_photo_url}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 px-2 py-1 rounded-lg transition"
                                                    >
                                                        <span>📷 Lihat</span>
                                                    </a>
                                                ) : (
                                                    <span className="text-slate-300 text-[11px]">-</span>
                                                )}
                                            </td>

                                            {/* 6. Aksi */}
                                            <td className="py-3.5 px-4 text-center align-top">
                                                <div className="flex items-center justify-center gap-1.5">
                                                    <button
                                                        type="button"
                                                        onClick={() => setSelectedJournal(j)}
                                                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 text-xs font-semibold transition cursor-pointer"
                                                        title="Lihat Rincian Sesi KBM & Evaluasi Siswa"
                                                    >
                                                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                        </svg>
                                                        <span>Detail</span>
                                                    </button>

                                                    {canDelete && (
                                                        <button
                                                            type="button"
                                                            onClick={() => onDeleteJournal(j)}
                                                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer"
                                                            title="Hapus Jurnal Mengajar"
                                                        >
                                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                            </svg>
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal Detail Jurnal KBM */}
            <JournalDetailModal
                journal={selectedJournal}
                onClose={() => setSelectedJournal(null)}
                onDelete={(j) => {
                    setSelectedJournal(null);
                    onDeleteJournal(j);
                }}
                canDelete={selectedJournal ? canDeleteJournal(selectedJournal) : false}
            />
        </div>
    );
}

