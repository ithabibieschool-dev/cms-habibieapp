import { AssessmentItem, GradebookData } from '@/types';
import React from 'react';

interface Props {
    gradebookData: GradebookData | null;
    onOpenInputGrades: (ass: AssessmentItem) => void;
    onOpenEditAssessment: (ass: AssessmentItem) => void;
}

export default function GradebookMatrixTable({
    gradebookData,
    onOpenInputGrades,
    onOpenEditAssessment,
}: Props) {
    if (!gradebookData || gradebookData.students.length === 0) {
        return (
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs py-16 text-center">
                <div className="mx-auto w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center text-xl mb-3">
                    📋
                </div>
                <h4 className="text-sm font-bold text-slate-800">
                    Belum ada data siswa di rombel kelas ini
                </h4>
                <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                    Pastikan siswa sudah dialokasikan ke rombel kelas yang dipilih.
                </p>
            </div>
        );
    }

    const formatifList = gradebookData.assessments.filter((a) => a.type === 'formatif') || [];
    const sumatifList = gradebookData.assessments.filter((a) => a.type === 'sumatif') || [];

    return (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                    {/* Multi-Header */}
                    <thead className="bg-slate-50/90 text-slate-700 uppercase font-semibold text-[11px]">
                        <tr className="border-b border-slate-200">
                            <th rowSpan={2} className="py-3.5 pl-4 pr-2 w-10 text-center border-r border-slate-200">
                                No
                            </th>
                            <th rowSpan={2} className="py-3.5 px-3 min-w-[200px] border-r border-slate-200 sticky left-0 bg-slate-50/95 z-10 shadow-2xs">
                                Nama Siswa & Identitas
                            </th>

                            {/* Header Group Formatif */}
                            {formatifList.length > 0 && (
                                <th
                                    colSpan={formatifList.length}
                                    className="py-2 px-2 text-center bg-blue-50/70 text-blue-900 border-r border-slate-200 font-bold"
                                >
                                    📝 Asesmen Formatif (Proses & Tugas)
                                </th>
                            )}
                            <th rowSpan={2} className="py-3 px-2 text-center bg-blue-50/40 text-blue-900 font-black border-r border-slate-200 w-16">
                                Rata Formatif
                            </th>

                            {/* Header Group Sumatif */}
                            {sumatifList.length > 0 && (
                                <th
                                    colSpan={sumatifList.length}
                                    className="py-2 px-2 text-center bg-purple-50/70 text-purple-900 border-r border-slate-200 font-bold"
                                >
                                    🎯 Asesmen Sumatif (STS & SAS)
                                </th>
                            )}
                            <th rowSpan={2} className="py-3 px-2 text-center bg-purple-50/40 text-purple-900 font-black border-r border-slate-200 w-16">
                                Rata Sumatif
                            </th>

                            {/* Hasil Akhir */}
                            <th rowSpan={2} className="py-3 px-3 text-center bg-emerald-50 text-emerald-900 font-black border-r border-slate-200 w-20">
                                Nilai Akhir
                            </th>
                            <th rowSpan={2} className="py-3 px-2 text-center border-r border-slate-200 w-16 font-bold">
                                Predikat
                            </th>
                            <th rowSpan={2} className="py-3 pr-4 pl-2 text-center w-24 font-bold">
                                Status
                            </th>
                        </tr>

                        {/* Sub-Header Row: Assessment Titles & Controls */}
                        <tr className="border-b border-slate-200 text-[10px]">
                            {/* Formatif Columns */}
                            {formatifList.map((ass) => (
                                <th
                                    key={ass.id}
                                    className="py-2 px-2 text-center border-r border-slate-200 bg-blue-50/20 max-w-[120px]"
                                >
                                    <div className="flex flex-col items-center gap-1">
                                        <span className="font-bold text-slate-800 uppercase truncate max-w-[110px]" title={ass.title}>
                                            {ass.title}
                                        </span>
                                        <div className="flex items-center gap-1">
                                            <span className="rounded bg-blue-100 text-blue-800 px-1 py-0.5 text-[9px] font-bold">
                                                {ass.weight}%
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() => onOpenInputGrades(ass)}
                                                className="rounded p-0.5 text-indigo-600 hover:bg-indigo-100 transition"
                                                title="Input Nilai Siswa"
                                            >
                                                ✎
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => onOpenEditAssessment(ass)}
                                                className="rounded p-0.5 text-slate-400 hover:bg-slate-200 transition"
                                                title="Pengaturan Komponen"
                                            >
                                                ⚙
                                            </button>
                                        </div>
                                    </div>
                                </th>
                            ))}

                            {/* Sumatif Columns */}
                            {sumatifList.map((ass) => (
                                <th
                                    key={ass.id}
                                    className="py-2 px-2 text-center border-r border-slate-200 bg-purple-50/20 max-w-[120px]"
                                >
                                    <div className="flex flex-col items-center gap-1">
                                        <span className="font-bold text-slate-800 uppercase truncate max-w-[110px]" title={ass.title}>
                                            {ass.title}
                                        </span>
                                        <div className="flex items-center gap-1">
                                            <span className="rounded bg-purple-100 text-purple-800 px-1 py-0.5 text-[9px] font-bold">
                                                {ass.weight}%
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() => onOpenInputGrades(ass)}
                                                className="rounded p-0.5 text-purple-600 hover:bg-purple-100 transition"
                                                title="Input Nilai Siswa"
                                            >
                                                ✎
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => onOpenEditAssessment(ass)}
                                                className="rounded p-0.5 text-slate-400 hover:bg-slate-200 transition"
                                                title="Pengaturan Komponen"
                                            >
                                                ⚙
                                            </button>
                                        </div>
                                    </div>
                                </th>
                            ))}
                        </tr>
                    </thead>

                    {/* Table Body */}
                    <tbody className="divide-y divide-slate-100">
                        {gradebookData.students.map((student, idx) => (
                            <tr key={student.id} className="transition hover:bg-slate-50/80">
                                {/* No */}
                                <td className="py-2.5 pl-4 pr-2 text-center text-slate-400 font-mono border-r border-slate-100">
                                    {idx + 1}
                                </td>

                                {/* Siswa Info */}
                                <td className="py-2.5 px-3 border-r border-slate-100 sticky left-0 bg-white hover:bg-slate-50 z-10">
                                    <div className="flex items-center gap-2.5">
                                        <span
                                            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-[10px] font-bold ${
                                                student.gender === 'L'
                                                    ? 'bg-blue-100 text-blue-700'
                                                    : 'bg-rose-100 text-rose-700'
                                            }`}
                                        >
                                            {student.name.charAt(0)}
                                        </span>
                                        <div>
                                            <p className="font-bold text-slate-900 leading-tight">
                                                {student.name}
                                            </p>
                                            <p className="text-[10px] text-slate-400 font-mono">
                                                {student.nisn ? `NISN: ${student.nisn}` : student.nis ? `NIS: ${student.nis}` : '-'}
                                            </p>
                                        </div>
                                    </div>
                                </td>

                                {/* Formatif Scores */}
                                {formatifList.map((ass) => {
                                    const g = student.grades[ass.id];
                                    return (
                                        <td
                                            key={ass.id}
                                            className="py-2.5 px-2 text-center font-mono border-r border-slate-100"
                                        >
                                            {g?.score !== null && g?.score !== undefined ? (
                                                <span
                                                    className={`font-bold ${
                                                        g.score >= ass.passing_score
                                                            ? 'text-slate-800'
                                                            : 'text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded'
                                                    }`}
                                                >
                                                    {g.score}
                                                </span>
                                            ) : (
                                                <span className="text-slate-300">-</span>
                                            )}
                                        </td>
                                    );
                                })}

                                {/* Rata-rata Formatif */}
                                <td className="py-2.5 px-2 text-center font-mono font-bold bg-blue-50/20 text-blue-900 border-r border-slate-100">
                                    {student.formatif_avg ?? '-'}
                                </td>

                                {/* Sumatif Scores */}
                                {sumatifList.map((ass) => {
                                    const g = student.grades[ass.id];
                                    return (
                                        <td
                                            key={ass.id}
                                            className="py-2.5 px-2 text-center font-mono border-r border-slate-100"
                                        >
                                            {g?.score !== null && g?.score !== undefined ? (
                                                <span
                                                    className={`font-bold ${
                                                        g.score >= ass.passing_score
                                                            ? 'text-slate-800'
                                                            : 'text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded'
                                                    }`}
                                                >
                                                    {g.score}
                                                </span>
                                            ) : (
                                                <span className="text-slate-300">-</span>
                                            )}
                                        </td>
                                    );
                                })}

                                {/* Rata-rata Sumatif */}
                                <td className="py-2.5 px-2 text-center font-mono font-bold bg-purple-50/20 text-purple-900 border-r border-slate-100">
                                    {student.sumatif_avg ?? '-'}
                                </td>

                                {/* Nilai Akhir Terbobot */}
                                <td className="py-2.5 px-3 text-center font-mono text-sm font-black bg-emerald-50/40 border-r border-slate-100">
                                    {student.final_score !== null ? (
                                        <span
                                            className={
                                                student.is_passing
                                                    ? 'text-emerald-700'
                                                    : 'text-rose-600'
                                            }
                                        >
                                            {student.final_score}
                                        </span>
                                    ) : (
                                        <span className="text-slate-300 font-sans text-xs">-</span>
                                    )}
                                </td>

                                {/* Predikat */}
                                <td className="py-2.5 px-2 text-center border-r border-slate-100">
                                    <span
                                        className={`inline-block w-6 py-0.5 text-center rounded-lg font-bold text-xs ${
                                            student.predicate === 'A'
                                                ? 'bg-emerald-100 text-emerald-800'
                                                : student.predicate === 'B'
                                                ? 'bg-blue-100 text-blue-800'
                                                : student.predicate === 'C'
                                                ? 'bg-amber-100 text-amber-800'
                                                : student.predicate === 'D'
                                                ? 'bg-rose-100 text-rose-800'
                                                : 'text-slate-300'
                                        }`}
                                    >
                                        {student.predicate || '-'}
                                    </span>
                                </td>

                                {/* Status Tuntas */}
                                <td className="py-2.5 pr-4 pl-2 text-center">
                                    {student.final_score !== null ? (
                                        student.is_passing ? (
                                            <span className="rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 px-2 py-0.5 text-[10px] font-bold">
                                                ✓ Tuntas
                                            </span>
                                        ) : (
                                            <span className="rounded-full bg-rose-50 border border-rose-200 text-rose-700 px-2 py-0.5 text-[10px] font-bold">
                                                Remidi
                                            </span>
                                        )
                                    ) : (
                                        <span className="text-[10px] text-slate-400 font-medium">Belum Lengkap</span>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
