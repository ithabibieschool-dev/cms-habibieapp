import React from 'react';
import { formatDate } from '@/Utils/formatters';

interface JournalDetailModalProps {
    journal: any | null;
    onClose: () => void;
    onDelete?: (journal: any) => void;
    canDelete?: boolean;
}

export default function JournalDetailModal({
    journal,
    onClose,
    onDelete,
    canDelete = false,
}: JournalDetailModalProps) {
    if (!journal) return null;

    const evaluations = journal.evaluations || [];

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs overflow-y-auto">
            <div className="w-full max-w-4xl overflow-hidden rounded-2xl bg-white shadow-2xl animate-in fade-in zoom-in-95 duration-200 my-8">
                {/* Header Modal */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/70">
                    <div>
                        <div className="flex items-center gap-2">
                            <h3 className="text-base font-bold text-slate-900">
                                {journal.topic}
                            </h3>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                                {journal.subject?.name}
                            </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">
                            {journal.school_class?.name} &bull; Guru: {journal.employee?.name} &bull; {formatDate(journal.journal_date)} ({journal.duration_hours} Jam KBM)
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg transition cursor-pointer"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* Konten Detail */}
                <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto text-xs">
                    {/* Ringkasan Capaian & Kendala */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
                            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                                Capaian Modul / Rangkuman Materi
                            </span>
                            <p className="text-slate-800 leading-relaxed font-medium">
                                {journal.module_achievement || 'Tidak ada catatan capaian modul.'}
                            </p>
                        </div>

                        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
                            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                                Kendala Pembelajaran &amp; Sarpras
                            </span>
                            <p className="text-slate-800 leading-relaxed font-medium">
                                {journal.class_obstacles || 'Tidak ada kendala yang dilaporkan.'}
                            </p>
                        </div>
                    </div>

                    {/* Foto Dokumentasi */}
                    {journal.documentation_photo_url && (
                        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
                            <div className="flex items-center justify-between">
                                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                                    Dokumentasi Kegiatan Kelas
                                </span>
                                <a
                                    href={journal.documentation_photo_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-indigo-600 hover:text-indigo-800 font-semibold underline text-xs"
                                >
                                    Buka Foto Penuh &rarr;
                                </a>
                            </div>
                            <div className="max-w-md rounded-xl overflow-hidden border border-slate-200 shadow-2xs">
                                <img
                                    src={journal.documentation_photo_url}
                                    alt="Dokumentasi Kelas"
                                    className="w-full h-48 object-cover"
                                />
                            </div>
                        </div>
                    )}

                    {/* Rekapitulasi Evaluasi Siswa */}
                    <div className="space-y-3">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                            <h4 className="font-bold text-slate-900 text-sm">
                                Evaluasi Progres Siswa ({evaluations.length} Anak)
                            </h4>
                            <span className="text-slate-400 text-xs">
                                Nilai &amp; Catatan Per Siswa
                            </span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {evaluations.map((ev: any) => {
                                const tagCls =
                                    ev.achievement_tag === 'sangat_aktif'
                                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                        : ev.achievement_tag === 'perlu_bimbingan'
                                        ? 'bg-amber-50 text-amber-700 border-amber-200'
                                        : 'bg-indigo-50 text-indigo-700 border-indigo-200';

                                const tagLabel =
                                    ev.achievement_tag === 'sangat_aktif'
                                        ? 'Sangat Aktif'
                                        : ev.achievement_tag === 'perlu_bimbingan'
                                        ? 'Perlu Bimbingan'
                                        : 'Paham Mandiri';

                                return (
                                    <div
                                        key={ev.id}
                                        className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2"
                                    >
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <span className="font-bold text-slate-900 block">
                                                    {ev.student?.name || 'Siswa'}
                                                </span>
                                                <span className="text-[10px] text-slate-400">
                                                    NIS: {ev.student?.nis || '-'}
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-1.5">
                                                <span className="px-2 py-0.5 rounded-md text-[10px] font-black bg-indigo-50 text-indigo-700 border border-indigo-200">
                                                    {ev.comprehension_score} / 100
                                                </span>
                                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${tagCls}`}>
                                                    {tagLabel}
                                                </span>
                                            </div>
                                        </div>

                                        <p className="text-slate-700 leading-relaxed">
                                            {ev.formal_narrative || '-'}
                                        </p>

                                        {/* Kriteria Scores Breakdown */}
                                        {ev.criteria_scores && ev.criteria_scores.length > 0 && (
                                            <div className="pt-2 border-t border-slate-200/60 space-y-1">
                                                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                                                    Rincian Poin:
                                                </span>
                                                <div className="space-y-1">
                                                    {ev.criteria_scores.map((cs: any, idx: number) => (
                                                        <div
                                                            key={idx}
                                                            className="p-1.5 rounded-lg bg-white border border-slate-200/80 text-[11px] flex items-center justify-between gap-2"
                                                        >
                                                            <span className="font-semibold text-slate-800">
                                                                {cs.criterion?.name || 'Kriteria'}
                                                            </span>
                                                            <span className="font-bold text-indigo-700 font-mono">
                                                                {cs.score}/100
                                                            </span>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {/* Footer Modal */}
                <div className="flex items-center justify-between px-6 py-4 border-t border-slate-100 bg-slate-50/70">
                    {canDelete && onDelete ? (
                        <button
                            type="button"
                            onClick={() => {
                                onClose();
                                onDelete(journal);
                            }}
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-rose-600 hover:bg-rose-50 text-xs font-semibold transition cursor-pointer"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                            <span>Hapus Jurnal Ini</span>
                        </button>
                    ) : (
                        <div />
                    )}

                    <button
                        type="button"
                        onClick={onClose}
                        className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition cursor-pointer shadow-xs"
                    >
                        Tutup
                    </button>
                </div>
            </div>
        </div>
    );
}

