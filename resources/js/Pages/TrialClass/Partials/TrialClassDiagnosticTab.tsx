import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import {
    GradeLevel,
    Subject,
    SubjectTopic,
    TrialClassItem,
} from '@/types';
import React from 'react';

export interface DiagnosticRow {
    subject_id: number;
    current_grade_level_id: number | '';
    recommended_grade_level_id: number | '';
    subject_topic_id: number | '';
    current_topic_level_id: number | '';
    recommended_topic_level_id: number | '';
    diagnostic_score: number | '';
    observer_notes: string;
}

interface TrialClassDiagnosticTabProps {
    trialClass: TrialClassItem;
    diagnostics: DiagnosticRow[];
    allSubjectsWithTopics: Subject[];
    allGradeLevels: GradeLevel[];
    selectingTeacherId: number | null;
    handleSelectTeacherDirect: (employeeId: number, subjectId?: number) => void;
    addDiagnosticRow: () => void;
    removeDiagnosticRow: (idx: number) => void;
    updateDiagnosticRow: (idx: number, field: keyof DiagnosticRow, value: any) => void;
}

export default function TrialClassDiagnosticTab({
    trialClass,
    diagnostics,
    allSubjectsWithTopics,
    allGradeLevels,
    selectingTeacherId,
    handleSelectTeacherDirect,
    addDiagnosticRow,
    removeDiagnosticRow,
    updateDiagnosticRow,
}: TrialClassDiagnosticTabProps) {
    return (
        <div className="space-y-6 animate-fadeIn">
            {/* CARD E: REKOMENDASI GURU PENGAJAR COCOK (TEACHER MATCHING ENGINE) */}
            <div className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6 shadow-xs space-y-4">
                <div className="border-b border-gray-100 pb-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <div>
                        <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                            <span>👨‍🏫</span> Rekomendasi Guru Pengajar Cocok (Matching Engine)
                        </h3>
                        <p className="text-xs text-gray-500 mt-0.5">
                            Pilih guru yang paling tepat untuk mendampingi calon siswa berdasarkan profil dan kebutuhan belajar.
                        </p>
                    </div>
                </div>

                {trialClass.teacher_recommendations &&
                trialClass.teacher_recommendations.length > 0 ? (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {trialClass.teacher_recommendations.map((rec) => {
                            const isSelected = rec.is_selected;

                            return (
                                <div
                                    key={rec.id}
                                    className={`rounded-2xl border p-4 space-y-3 transition ${
                                        isSelected
                                            ? 'border-emerald-500 bg-emerald-50/60 ring-2 ring-emerald-500/20 shadow-xs'
                                            : 'border-gray-200 bg-white hover:border-indigo-300 shadow-xs'
                                    }`}
                                >
                                    <div className="flex items-center justify-between">
                                        <span
                                            className={`rounded-full px-2.5 py-0.5 text-xs font-black ${
                                                rec.match_score >= 80
                                                    ? 'bg-emerald-100 text-emerald-800'
                                                    : 'bg-indigo-100 text-indigo-800'
                                            }`}
                                        >
                                            ★ {Math.round(rec.match_score)}% Kecocokan
                                        </span>
                                        {isSelected && (
                                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white">
                                                ✓ Terpilih
                                            </span>
                                        )}
                                    </div>

                                    <div>
                                        <h4 className="text-sm font-bold text-gray-900">
                                            {rec.employee?.name || `Guru #${rec.employee_id}`}
                                        </h4>
                                        <p className="text-[11px] text-gray-500">
                                            NIP: {rec.employee?.nip || '-'} • Mapel:{' '}
                                            <strong>{rec.subject?.name || '-'}</strong>
                                        </p>
                                    </div>

                                    <div className="pt-1">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleSelectTeacherDirect(
                                                    rec.employee_id,
                                                    rec.subject_id || undefined
                                                )
                                            }
                                            disabled={selectingTeacherId === rec.employee_id}
                                            className={`w-full py-2 px-3 text-xs font-bold rounded-xl transition select-none ${
                                                isSelected
                                                    ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                                                    : 'border border-indigo-300 bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
                                            }`}
                                        >
                                            {selectingTeacherId === rec.employee_id
                                                ? 'Memproses...'
                                                : isSelected
                                                    ? '✓ Guru Pengajar Resmi'
                                                    : 'Pilih & Tetapkan Guru Ini'}
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <div className="rounded-2xl border border-dashed border-gray-300 bg-gray-50/60 p-6 text-center text-xs text-gray-500 space-y-1">
                        <p className="font-semibold text-gray-700">
                            Rekomendasi guru otomatis akan muncul begitu formulir observasi disimpan.
                        </p>
                        <p className="text-[11px] text-gray-400">
                            Sistem akan mencocokkan kualifikasi mata pelajaran dan level kelas yang sesuai.
                        </p>
                    </div>
                )}
            </div>

            {/* CARD F: DIAGNOSTIK MATERI BERJENJANG (LAYER 3 - OPSIONAL) */}
            <div className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6 shadow-xs space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-gray-100 pb-3">
                    <div>
                        <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                            <span>🧩</span> Diagnostik Materi Berjenjang (Layer 3 - Fleksibel)
                        </h3>
                        <p className="text-xs text-gray-500 mt-0.5">
                            Fitur opsional untuk memetakan capaian topik spesifik siswa jika sekolah menerapkan kurikulum fleksibel per topik.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={addDiagnosticRow}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100 transition shadow-xs"
                    >
                        <span>+</span> Tambah Mapel
                    </button>
                </div>

                <div className="space-y-3">
                    {diagnostics.length === 0 ? (
                        <div className="rounded-2xl border-2 border-dashed border-gray-200 bg-gray-50/60 p-6 text-center space-y-2">
                            <p className="text-xs font-bold text-gray-700">
                                Belum Ada Pemetaan Diagnostik Topik (Opsional)
                            </p>
                            <p className="text-[11px] text-gray-500 max-w-md mx-auto">
                                Jika tidak diperlukan, Anda dapat langsung menyimpan formulir observasi tanpa mengisi bagian ini.
                            </p>
                            <button
                                type="button"
                                onClick={addDiagnosticRow}
                                className="inline-flex items-center gap-1 rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-indigo-700 transition"
                            >
                                + Tambah Diagnostik Mapel
                            </button>
                        </div>
                    ) : (
                        diagnostics.map((row: DiagnosticRow, idx: number) => {
                            const selectedSubject = allSubjectsWithTopics.find(
                                (s) => s.id === Number(row.subject_id)
                            );
                            const availableTopics: SubjectTopic[] = selectedSubject?.topics || [];

                            return (
                                <div
                                    key={idx}
                                    className="rounded-xl border border-gray-200 bg-gray-50/70 p-4 space-y-3"
                                >
                                    <div className="flex items-center justify-between border-b border-gray-200/80 pb-2">
                                        <span className="text-xs font-bold text-gray-800 flex items-center gap-1.5">
                                            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-white text-[10px]">
                                                {idx + 1}
                                            </span>
                                            Diagnostik #{idx + 1}
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => removeDiagnosticRow(idx)}
                                            className="text-xs text-rose-600 hover:text-rose-800 font-semibold"
                                        >
                                            Hapus Baris
                                        </button>
                                    </div>

                                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                                        <div>
                                            <InputLabel value="Mata Pelajaran *" className="text-xs" />
                                            <select
                                                className="mt-1 block w-full rounded-xl border-gray-300 text-xs shadow-xs focus:border-indigo-500 focus:ring-indigo-500 py-1.5"
                                                value={row.subject_id}
                                                onChange={(e) =>
                                                    updateDiagnosticRow(
                                                        idx,
                                                        'subject_id',
                                                        Number(e.target.value)
                                                    )
                                                }
                                            >
                                                {allSubjectsWithTopics.map((sub) => (
                                                    <option key={sub.id} value={sub.id}>
                                                        {sub.name} ({sub.code})
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        <div>
                                            <InputLabel value="Jenjang Tingkatan *" className="text-xs" />
                                            <select
                                                className="mt-1 block w-full rounded-xl border-gray-300 text-xs shadow-xs focus:border-indigo-500 focus:ring-indigo-500 py-1.5"
                                                value={row.recommended_grade_level_id}
                                                onChange={(e) =>
                                                    updateDiagnosticRow(
                                                        idx,
                                                        'recommended_grade_level_id',
                                                        Number(e.target.value)
                                                    )
                                                }
                                            >
                                                {allGradeLevels.map((gl) => (
                                                    <option key={gl.id} value={gl.id}>
                                                        {gl.name}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        <div>
                                            <InputLabel value="Topik Materi *" className="text-xs" />
                                            <select
                                                className="mt-1 block w-full rounded-xl border-gray-300 text-xs shadow-xs focus:border-indigo-500 focus:ring-indigo-500 py-1.5"
                                                value={row.subject_topic_id}
                                                onChange={(e) =>
                                                    updateDiagnosticRow(
                                                        idx,
                                                        'subject_topic_id',
                                                        Number(e.target.value)
                                                    )
                                                }
                                            >
                                                {availableTopics.length === 0 ? (
                                                    <option value="">Belum ada topik</option>
                                                ) : (
                                                    availableTopics.map((tp) => (
                                                        <option key={tp.id} value={tp.id}>
                                                            {tp.name}
                                                        </option>
                                                    ))
                                                )}
                                            </select>
                                        </div>

                                        <div>
                                            <InputLabel value="Skor Diagnostik (0 - 100)" className="text-xs" />
                                            <TextInput
                                                type="number"
                                                min={0}
                                                max={100}
                                                className="mt-1 block w-full text-xs py-1.5"
                                                value={row.diagnostic_score}
                                                onChange={(e) =>
                                                    updateDiagnosticRow(
                                                        idx,
                                                        'diagnostic_score',
                                                        Number(e.target.value)
                                                    )
                                                }
                                            />
                                        </div>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            </div>
        </div>
    );
}
