import React from 'react';
import { formatDate } from '@/Utils/formatters';

interface ProgressHierarchyTabProps {
    students: Array<{ id: number; name: string; nis: string }>;
    selectedStudentId: number | null;
    onSelectStudent: (studentId: number) => void;
    classReportPreview: {
        daily_feed: any[];
        weekly_compilation: any[];
        monthly_summary: any[];
    };
    previewStudent: any | null;
}

export default function ProgressHierarchyTab({
    students,
    selectedStudentId,
    onSelectStudent,
    classReportPreview,
    previewStudent,
}: ProgressHierarchyTabProps) {
    return (
        <div className="space-y-6">
            {/* Header & Student Selector */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h3 className="font-bold text-sm text-slate-900">
                        Hierarki Laporan Progres Pembelajaran Siswa
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                        Kompilasi otomatis berjenjang (Harian &rarr; Mingguan &rarr; Bulanan) yang disinkronkan ke Portal Orang Tua.
                    </p>
                </div>

                <div className="flex items-center gap-2">
                    <label className="text-xs font-semibold text-slate-700 whitespace-nowrap">
                        Pilih Siswa:
                    </label>
                    <select
                        value={selectedStudentId || ''}
                        onChange={(e) => onSelectStudent(Number(e.target.value))}
                        className="rounded-xl border-slate-300 text-xs font-semibold py-1.5 px-3 min-w-[200px]"
                    >
                        {students.map((st) => (
                            <option key={st.id} value={st.id}>
                                {st.name} (NIS: {st.nis})
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Banner Keterangan Siswa Terpilih */}
            <div className="bg-indigo-50/70 border border-indigo-100 p-4 rounded-2xl text-xs text-indigo-900 flex items-center justify-between">
                <span>
                    Menampilkan laporan progres berkala untuk:{' '}
                    <strong>{previewStudent?.name || 'Siswa'}</strong>{' '}
                    {previewStudent?.nis ? `(NIS: ${previewStudent.nis})` : ''}
                </span>
                <span className="text-[11px] font-bold text-indigo-700 bg-white px-2 py-0.5 rounded-md border border-indigo-200">
                    Live Portal Orang Tua
                </span>
            </div>

            {/* 3 Kolom Hierarki Laporan */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* 1. Laporan Harian */}
                <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                        <h4 className="text-sm font-bold text-slate-900">
                            1. Feed Laporan Harian
                        </h4>
                        <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">
                            {classReportPreview.daily_feed.length} Sesi
                        </span>
                    </div>

                    <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
                        {classReportPreview.daily_feed.map((d) => (
                            <div key={d.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 text-xs space-y-1.5">
                                <div className="flex justify-between font-semibold text-slate-800">
                                    <span>{d.subject_name}</span>
                                    <span className="text-slate-400">{formatDate(d.journal_date)}</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-indigo-700 font-semibold">{d.topic}</span>
                                    <span className="text-[11px] font-bold text-indigo-700 bg-white px-1.5 py-0.2 rounded border border-indigo-100">
                                        Skor: {d.comprehension_score}
                                    </span>
                                </div>
                                <p className="text-slate-600 leading-relaxed">{d.formal_narrative}</p>

                                {d.criteria_scores && d.criteria_scores.length > 0 && (
                                    <div className="space-y-1 pt-1.5 border-t border-slate-200/50">
                                        <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                                            Poin Penilaian:
                                        </div>
                                        {d.criteria_scores.map((cs: any, cIdx: number) => (
                                            <div
                                                key={cIdx}
                                                className="p-1.5 rounded-lg bg-white border border-slate-200 text-xs space-y-0.5"
                                            >
                                                <div className="flex items-center justify-between">
                                                    <span className="font-semibold text-slate-800">
                                                        {cs.criterion_name}
                                                    </span>
                                                    <span className="text-[10px] font-bold text-indigo-700 bg-indigo-50 px-1 rounded border border-indigo-100">
                                                        {cs.score}/100
                                                    </span>
                                                </div>
                                                {cs.narrative && (
                                                    <p className="text-[11px] text-slate-600 italic">
                                                        &ldquo;{cs.narrative}&rdquo;
                                                    </p>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ))}
                        {classReportPreview.daily_feed.length === 0 && (
                            <p className="text-xs text-slate-400 py-4 text-center">
                                Belum ada catatan jurnal harian untuk siswa ini.
                            </p>
                        )}
                    </div>
                </div>

                {/* 2. Laporan Mingguan */}
                <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                        <h4 className="text-sm font-bold text-slate-900">
                            2. Kompilasi Mingguan
                        </h4>
                        <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">
                            {classReportPreview.weekly_compilation.length} Minggu
                        </span>
                    </div>

                    <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
                        {classReportPreview.weekly_compilation.map((w) => (
                            <div key={w.week_key} className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 text-xs space-y-2">
                                <div className="flex justify-between font-bold text-slate-900">
                                    <span>{w.week_label}</span>
                                    <span className="text-indigo-600 font-bold">{w.average_comprehension}% Rerata</span>
                                </div>
                                <div>
                                    <strong className="text-slate-700 font-semibold">Modul Tuntas ({w.total_sessions} sesi):</strong>
                                    <ul className="list-disc list-inside mt-0.5 text-slate-600">
                                        {w.completed_modules.map((m: string, idx: number) => (
                                            <li key={idx}>{m}</li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        ))}
                        {classReportPreview.weekly_compilation.length === 0 && (
                            <p className="text-xs text-slate-400 py-4 text-center">
                                Belum ada kompilasi mingguan untuk siswa ini.
                            </p>
                        )}
                    </div>
                </div>

                {/* 3. Laporan Bulanan */}
                <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                        <h4 className="text-sm font-bold text-slate-900">
                            3. Rekapitulasi Bulanan
                        </h4>
                        <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">
                            {classReportPreview.monthly_summary.length} Bulan
                        </span>
                    </div>

                    <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
                        {classReportPreview.monthly_summary.map((m) => (
                            <div key={m.month_key} className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 text-xs space-y-2">
                                <div className="flex justify-between font-bold text-slate-900">
                                    <span>{m.month_label}</span>
                                    <span className="text-indigo-600 font-semibold">{m.total_sessions} Sesi KBM</span>
                                </div>
                                <p className="text-slate-600 leading-relaxed font-medium">
                                    {m.executive_summary}
                                </p>
                            </div>
                        ))}
                        {classReportPreview.monthly_summary.length === 0 && (
                            <p className="text-xs text-slate-400 py-4 text-center">
                                Belum ada rekapitulasi bulanan untuk siswa ini.
                            </p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

