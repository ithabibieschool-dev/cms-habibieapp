import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import { AssessmentItem, GradebookData } from '@/types';
import { router } from '@inertiajs/react';
import React, { useEffect, useState } from 'react';

interface GradeInputRow {
    student_id: number;
    score: string | number;
    feedback: string;
}

interface Props {
    show: boolean;
    onClose: () => void;
    assessment: AssessmentItem | null;
    gradebookData: GradebookData | null;
}

export default function AssessmentGradesModal({
    show,
    onClose,
    assessment,
    gradebookData,
}: Props) {
    const [gradeRows, setGradeRows] = useState<Record<number, GradeInputRow>>({});
    const [saving, setSaving] = useState(false);
    const [searchStudent, setSearchStudent] = useState('');

    useEffect(() => {
        if (assessment && gradebookData?.students) {
            const initialMap: Record<number, GradeInputRow> = {};
            gradebookData.students.forEach((std) => {
                const existing = std.grades[assessment.id];
                initialMap[std.id] = {
                    student_id: std.id,
                    score:
                        existing?.score !== null && existing?.score !== undefined
                            ? existing.score
                            : '',
                    feedback: existing?.feedback || '',
                };
            });
            setGradeRows(initialMap);
            setSearchStudent('');
        }
    }, [assessment, gradebookData, show]);

    if (!assessment) return null;

    const handleBatchFill = (value: number) => {
        if (!gradebookData?.students) return;
        const updated = { ...gradeRows };
        gradebookData.students.forEach((std) => {
            updated[std.id] = {
                ...updated[std.id],
                score: value,
            };
        });
        setGradeRows(updated);
    };

    const handleClearAll = () => {
        if (!gradebookData?.students) return;
        const updated = { ...gradeRows };
        gradebookData.students.forEach((std) => {
            updated[std.id] = {
                ...updated[std.id],
                score: '',
            };
        });
        setGradeRows(updated);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);

        const gradesArray = Object.values(gradeRows).map((row) => ({
            student_id: row.student_id,
            score: row.score === '' ? null : Number(row.score),
            feedback: row.feedback || null,
        }));

        router.post(
            route('gradebook.grades.update', assessment.id),
            { grades: gradesArray },
            {
                preserveScroll: true,
                onSuccess: () => onClose(),
                onFinish: () => setSaving(false),
            }
        );
    };

    const filteredStudents =
        gradebookData?.students.filter((s) => {
            if (!searchStudent) return true;
            const q = searchStudent.toLowerCase();
            return s.name.toLowerCase().includes(q) || (s.nisn && s.nisn.includes(q));
        }) || [];

    return (
        <Modal show={show} onClose={onClose} maxWidth="3xl">
            <form onSubmit={handleSubmit} className="p-6">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                    <div>
                        <div className="flex items-center gap-2">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-md">
                                {assessment.type}
                            </span>
                            <span className="text-xs text-slate-500 font-semibold">
                                Bobot: <strong className="text-slate-900">{assessment.weight}%</strong> &bull; KKM: <strong className="text-slate-900">{assessment.passing_score}</strong>
                            </span>
                        </div>
                        <h3 className="text-base font-bold text-slate-900 mt-1">
                            Input Nilai: {assessment.title}
                        </h3>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-xl p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition self-start sm:self-center"
                    >
                        ✕
                    </button>
                </div>

                {/* Quick Fill Actions Toolbar */}
                <div className="mt-4 p-3 bg-slate-50/80 rounded-xl border border-slate-200/80 flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-slate-600">Aksi Cepat:</span>
                        <button
                            type="button"
                            onClick={() => handleBatchFill(assessment.passing_score)}
                            className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 font-bold transition shadow-2xs"
                        >
                            Set Semua KKM ({assessment.passing_score})
                        </button>
                        <button
                            type="button"
                            onClick={() => handleBatchFill(assessment.max_score)}
                            className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 font-bold transition shadow-2xs"
                        >
                            Set Nilai Maks ({assessment.max_score})
                        </button>
                        <button
                            type="button"
                            onClick={handleClearAll}
                            className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-500 hover:bg-rose-50 hover:text-rose-700 transition"
                        >
                            Kosongkan
                        </button>
                    </div>

                    <div className="w-full sm:w-56">
                        <input
                            type="text"
                            placeholder="Cari siswa di daftar..."
                            value={searchStudent}
                            onChange={(e) => setSearchStudent(e.target.value)}
                            className="w-full rounded-xl border-slate-300 text-xs py-1 px-3 shadow-2xs focus:border-indigo-500 focus:ring-indigo-500"
                        />
                    </div>
                </div>

                {/* Students Grading Table */}
                <div className="mt-4 max-h-[55vh] overflow-y-auto rounded-xl border border-slate-200/80">
                    <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 text-slate-600 uppercase font-semibold text-[11px] sticky top-0 z-10 border-b border-slate-200">
                            <tr>
                                <th className="py-2.5 pl-3 pr-2 w-10 text-center">No</th>
                                <th className="py-2.5 px-3 min-w-[200px]">Nama Siswa</th>
                                <th className="py-2.5 px-3 w-32 text-center">Skor (0 - {assessment.max_score})</th>
                                <th className="py-2.5 pr-3 pl-2 min-w-[220px]">Catatan / Feedback Guru</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filteredStudents.map((student, idx) => {
                                const row = gradeRows[student.id] || {
                                    student_id: student.id,
                                    score: '',
                                    feedback: '',
                                };

                                return (
                                    <tr key={student.id} className="transition hover:bg-slate-50/70">
                                        <td className="py-2.5 pl-3 pr-2 text-center text-slate-400 font-mono">
                                            {idx + 1}
                                        </td>
                                        <td className="py-2.5 px-3">
                                            <p className="font-bold text-slate-900 leading-tight">{student.name}</p>
                                            <p className="text-[10px] text-slate-400 font-mono mt-0.5">
                                                NISN: {student.nisn || student.nis || '-'}
                                            </p>
                                        </td>
                                        <td className="py-2.5 px-3">
                                            <input
                                                type="number"
                                                step="0.5"
                                                min={0}
                                                max={assessment.max_score}
                                                placeholder="0 - 100"
                                                value={row.score}
                                                onChange={(e) => {
                                                    const val = e.target.value;
                                                    setGradeRows((prev) => ({
                                                        ...prev,
                                                        [student.id]: {
                                                            ...prev[student.id],
                                                            score: val,
                                                        },
                                                    }));
                                                }}
                                                className={`w-full rounded-xl text-xs py-1 px-2 text-center font-bold shadow-2xs focus:ring-2 focus:ring-indigo-400 ${
                                                    row.score !== '' && Number(row.score) < assessment.passing_score
                                                        ? 'border-rose-300 text-rose-700 bg-rose-50/40'
                                                        : 'border-slate-300 text-slate-900'
                                                }`}
                                            />
                                        </td>
                                        <td className="py-2.5 pr-3 pl-2">
                                            <input
                                                type="text"
                                                placeholder="Catatan umpan balik..."
                                                value={row.feedback}
                                                onChange={(e) => {
                                                    const val = e.target.value;
                                                    setGradeRows((prev) => ({
                                                        ...prev,
                                                        [student.id]: {
                                                            ...prev[student.id],
                                                            feedback: val,
                                                        },
                                                    }));
                                                }}
                                                className="w-full rounded-xl border-slate-300 text-xs py-1 px-3 shadow-2xs focus:border-indigo-500 focus:ring-indigo-500"
                                            />
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>

                {/* Footer Buttons */}
                <div className="mt-5 flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
                    <SecondaryButton type="button" onClick={onClose} className="text-xs rounded-xl">
                        Batal
                    </SecondaryButton>
                    <PrimaryButton
                        type="submit"
                        disabled={saving}
                        className="text-xs rounded-xl bg-indigo-600 hover:bg-indigo-700 focus:bg-indigo-700 shadow-2xs font-bold"
                    >
                        {saving ? 'Menyimpan...' : 'Simpan Semua Nilai'}
                    </PrimaryButton>
                </div>
            </form>
        </Modal>
    );
}
