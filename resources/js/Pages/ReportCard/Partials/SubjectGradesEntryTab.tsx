import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import { SchoolClass, Semester, Subject, SubjectGradingData, SubjectGradingStudentItem } from '@/types';
import { router } from '@inertiajs/react';
import {
    IconAlertCircle,
    IconCheck,
    IconCheckCircle,
    IconFilter,
    IconInfo,
    IconRefresh,
    IconSave,
    IconSparkles,
    IconUser,
} from '@/Components/ReportCardIcons';
import React, { useEffect, useState } from 'react';

interface Props {
    classes: SchoolClass[];
    semesters: Semester[];
    subjects: Subject[];
    selectedClassId: number;
    selectedSemesterId: number | null;
    selectedSubjectId: number;
    subjectGradingData: SubjectGradingData | null;
}

export default function SubjectGradesEntryTab({
    classes,
    semesters,
    subjects,
    selectedClassId,
    selectedSemesterId,
    selectedSubjectId,
    subjectGradingData,
}: Props) {
    const [classId, setClassId] = useState(selectedClassId);
    const [semesterId, setSemesterId] = useState(selectedSemesterId);
    const [subjectId, setSubjectId] = useState(selectedSubjectId);

    const [rows, setRows] = useState<SubjectGradingStudentItem[]>([]);
    const [isSaving, setIsSaving] = useState(false);
    const [saveSuccessMsg, setSaveSuccessMsg] = useState<string | null>(null);

    // Sync rows when data from props changes
    useEffect(() => {
        if (subjectGradingData?.students) {
            setRows(
                subjectGradingData.students.map((s) => ({
                    ...s,
                    final_score: s.final_score !== null ? Number(s.final_score) : null,
                }))
            );
        } else {
            setRows([]);
        }
    }, [subjectGradingData]);

    const handleFilterSubmit = (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        router.get(
            route('report-cards.index'),
            {
                class_id: classId,
                semester_id: semesterId ?? undefined,
                subject_id: subjectId,
                tab: 'subject',
            },
            {
                preserveState: true,
                preserveScroll: true,
            }
        );
    };

    const calculateAutoPredicate = (score: number | null): string => {
        if (score === null || isNaN(score)) return '-';
        if (score >= 90) return 'A';
        if (score >= 80) return 'B';
        if (score >= 75) return 'C';
        return 'D';
    };

    const handleScoreChange = (index: number, val: string) => {
        const newRows = [...rows];
        const numVal = val === '' ? null : Math.min(100, Math.max(0, parseFloat(val) || 0));

        newRows[index].final_score = numVal;
        newRows[index].predicate = calculateAutoPredicate(numVal);

        // Auto suggestion if empty
        if (numVal !== null && !newRows[index].competence_achieved) {
            const currentSub = subjects.find((s) => s.id === subjectId)?.name || 'Mata Pelajaran';
            if (numVal >= 90) {
                newRows[index].competence_achieved = `Sangat menguasai materi dan mampu menyelesaikan tugas analisis pada mata pelajaran ${currentSub} secara mandiri.`;
            } else if (numVal >= 80) {
                newRows[index].competence_achieved = `Mencapai kompetensi dasar dengan baik dan tuntas dalam pembelajaran ${currentSub}.`;
            } else if (numVal >= 75) {
                newRows[index].competence_achieved = `Cukup menguasai kompetensi dasar pada pembelajaran ${currentSub}.`;
                newRows[index].competence_improved = `Perlu meningkatkan ketelitian dan latihan soal berkelanjutan.`;
            } else {
                newRows[index].competence_improved = `Perlu bimbingan dan remedial intensif pada capaian materi ${currentSub}.`;
            }
        }

        setRows(newRows);
    };

    const handleFieldChange = (index: number, field: keyof SubjectGradingStudentItem, val: any) => {
        const newRows = [...rows];
        newRows[index] = { ...newRows[index], [field]: val };
        setRows(newRows);
    };

    const handleGenerateAllDescriptions = () => {
        const currentSub = subjects.find((s) => s.id === subjectId)?.name || 'Mata Pelajaran';
        const updated = rows.map((r) => {
            if (r.final_score === null) return r;
            let achieved = r.competence_achieved;
            let improved = r.competence_improved;

            if (r.final_score >= 90) {
                achieved = `Menunjukkan pemahaman sangat istimewa dan teladan dalam menguasai seluruh capaian pembelajaran ${currentSub}.`;
                improved = '';
            } else if (r.final_score >= 80) {
                achieved = `Menunjukkan pemahaman yang baik dan konsisten dalam menyelesaikan target materi ${currentSub}.`;
                improved = '';
            } else if (r.final_score >= 75) {
                achieved = `Cukup memahami capaian esensial pada materi ${currentSub}.`;
                improved = `Perlu sedikit pendampingan pada latihan soal analisis tingkat lanjut.`;
            } else {
                achieved = '';
                improved = `Memerlukan bimbingan khusus dan remedial terarah pada penguasaan materi dasar ${currentSub}.`;
            }

            return {
                ...r,
                competence_achieved: achieved,
                competence_improved: improved,
            };
        });

        setRows(updated);
    };

    const handleSaveGrades = (e: React.FormEvent) => {
        e.preventDefault();
        if (!classId || !subjectId || !semesterId) return;

        setIsSaving(true);
        setSaveSuccessMsg(null);

        router.post(
            route('report-cards.batch-save-subject-grades'),
            {
                school_class_id: classId,
                subject_id: subjectId,
                semester_id: semesterId,
                grades: rows.map((r) => ({
                    student_id: r.student_id,
                    final_score: r.final_score,
                    predicate: r.predicate,
                    competence_achieved: r.competence_achieved,
                    competence_improved: r.competence_improved,
                    notes: r.notes,
                })),
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setIsSaving(false);
                    setSaveSuccessMsg(`Nilai untuk ${rows.length} siswa berhasil disimpan ke sistem rapor.`);
                    setTimeout(() => setSaveSuccessMsg(null), 4000);
                },
                onError: () => {
                    setIsSaving(false);
                },
            }
        );
    };

    // Calculate quick stats
    const totalCount = rows.length;
    const filledCount = rows.filter((r) => r.final_score !== null && !isNaN(r.final_score)).length;
    const scoresSum = rows.reduce((acc, curr) => acc + (curr.final_score || 0), 0);
    const avgScore = filledCount > 0 ? (scoresSum / filledCount).toFixed(1) : '-';

    return (
        <div className="space-y-6">
            {/* FILTER & SELECTOR BAR */}
            <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm">
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        handleFilterSubmit();
                    }}
                    className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end"
                >
                    <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                            Pilih Kelas
                        </label>
                        <select
                            value={classId}
                            onChange={(e) => setClassId(Number(e.target.value))}
                            className="w-full rounded-xl border-gray-300 text-sm focus:border-blue-500 focus:ring-blue-500 font-medium"
                        >
                            {classes.map((cls) => (
                                <option key={cls.id} value={cls.id}>
                                    {cls.name} ({cls.grade_level?.name || 'Kelas'})
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                            Pilih Semester
                        </label>
                        <select
                            value={semesterId || ''}
                            onChange={(e) => setSemesterId(Number(e.target.value))}
                            className="w-full rounded-xl border-gray-300 text-sm focus:border-blue-500 focus:ring-blue-500 font-medium"
                        >
                            {semesters.map((sem) => (
                                <option key={sem.id} value={sem.id}>
                                    {sem.name} ({sem.academic_year?.name || ''})
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                            Mata Pelajaran yang Diampu
                        </label>
                        <select
                            value={subjectId}
                            onChange={(e) => setSubjectId(Number(e.target.value))}
                            className="w-full rounded-xl border-gray-300 text-sm focus:border-blue-500 focus:ring-blue-500 font-medium"
                        >
                            {subjects.map((sub) => (
                                <option key={sub.id} value={sub.id}>
                                    {sub.name} ({sub.code})
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <PrimaryButton
                            type="submit"
                            className="w-full justify-center py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold shadow-sm"
                        >
                            <IconFilter className="w-4 h-4 mr-2" />
                            Tampilkan Siswa
                        </PrimaryButton>
                    </div>
                </form>
            </div>

            {/* QUICK STATS & ACTIONS STRIP */}
            {rows.length > 0 && (
                <div className="bg-gradient-to-r from-blue-900 to-indigo-900 text-white rounded-2xl p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex flex-wrap items-center gap-6">
                        <div>
                            <span className="text-xs text-blue-200 block uppercase font-bold tracking-wider">
                                Total Siswa
                            </span>
                            <span className="text-2xl font-black">{totalCount} Siswa</span>
                        </div>
                        <div className="h-8 w-px bg-blue-700/60 hidden sm:block" />
                        <div>
                            <span className="text-xs text-blue-200 block uppercase font-bold tracking-wider">
                                Kelengkapan Nilai
                            </span>
                            <div className="flex items-center gap-2">
                                <span className="text-2xl font-black text-emerald-300">
                                    {filledCount}/{totalCount}
                                </span>
                                <span className="text-xs text-blue-200">
                                    ({totalCount > 0 ? Math.round((filledCount / totalCount) * 100) : 0}%)
                                </span>
                            </div>
                        </div>
                        <div className="h-8 w-px bg-blue-700/60 hidden sm:block" />
                        <div>
                            <span className="text-xs text-blue-200 block uppercase font-bold tracking-wider">
                                Rata-rata Kelas
                            </span>
                            <span className="text-2xl font-black text-amber-300">{avgScore}</span>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={handleGenerateAllDescriptions}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold backdrop-blur transition-all"
                            title="Generate narasi otomatis untuk siswa yang sudah memiliki nilai"
                        >
                            <IconSparkles className="w-4 h-4 text-amber-300" />
                            Buat Narasi Otomatis
                        </button>

                        <button
                            type="button"
                            onClick={handleFilterSubmit}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold backdrop-blur transition-all"
                            title="Segarkan data dari server"
                        >
                            <IconRefresh className="w-4 h-4" />
                            Segarkan
                        </button>
                    </div>
                </div>
            )}

            {saveSuccessMsg && (
                <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center gap-3 text-emerald-800 text-sm font-semibold">
                    <IconCheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                    <span>{saveSuccessMsg}</span>
                </div>
            )}

            {/* GRADES TABLE */}
            <form onSubmit={handleSaveGrades}>
                <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-gray-50 border-b border-gray-200 text-gray-700 text-xs font-bold uppercase tracking-wider">
                                    <th className="py-3.5 px-4 w-12 text-center">No</th>
                                    <th className="py-3.5 px-4 w-64">Nama & Identitas Siswa</th>
                                    <th className="py-3.5 px-3 w-28 text-center">Nilai Akhir (0-100)</th>
                                    <th className="py-3.5 px-3 w-20 text-center">Predikat</th>
                                    <th className="py-3.5 px-4">Capaian Kompetensi Tertinggi (Tercapai)</th>
                                    <th className="py-3.5 px-4">Kompetensi yang Perlu Peningkatan (Bimbingan)</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 text-sm">
                                {rows.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className="py-12 text-center text-gray-500">
                                            <div className="flex flex-col items-center justify-center gap-2">
                                                <IconInfo className="w-8 h-8 text-gray-400" />
                                                <p className="font-semibold text-gray-700">Tidak ada data siswa ditemukan</p>
                                                <p className="text-xs text-gray-500">
                                                    Silakan pilih kelas dan mata pelajaran pada filter di atas.
                                                </p>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    rows.map((row, idx) => (
                                        <tr
                                            key={row.student_id}
                                            className="hover:bg-blue-50/30 transition-colors group"
                                        >
                                            <td className="py-3 px-4 text-center text-xs font-bold text-gray-500">
                                                {idx + 1}
                                            </td>

                                            <td className="py-3 px-4">
                                                <div className="font-bold text-gray-900 group-hover:text-blue-600 transition-colors">
                                                    {row.name}
                                                </div>
                                                <div className="flex items-center gap-2 text-xs text-gray-500 mt-0.5">
                                                    <span>NIS: {row.nis || '-'}</span>
                                                    <span>•</span>
                                                    <span
                                                        className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                                                            row.gender === 'L'
                                                                ? 'bg-blue-100 text-blue-800'
                                                                : 'bg-pink-100 text-pink-800'
                                                        }`}
                                                    >
                                                        {row.gender}
                                                    </span>
                                                    {row.updated_by_homeroom && (
                                                        <span className="px-1.5 py-0.5 rounded bg-purple-100 text-purple-800 text-[10px] font-bold">
                                                            Disesuaikan Wali Kelas
                                                        </span>
                                                    )}
                                                </div>
                                            </td>

                                            {/* INPUT NILAI AKHIR */}
                                            <td className="py-3 px-3 text-center">
                                                <input
                                                    type="number"
                                                    min="0"
                                                    max="100"
                                                    step="0.1"
                                                    value={row.final_score ?? ''}
                                                    onChange={(e) => handleScoreChange(idx, e.target.value)}
                                                    placeholder="-"
                                                    className="w-20 text-center font-bold text-base rounded-xl border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                                                />
                                            </td>

                                            {/* PREDIKAT BADGE */}
                                            <td className="py-3 px-3 text-center">
                                                <span
                                                    className={`inline-flex items-center justify-center w-8 h-8 rounded-xl font-black text-sm ${
                                                        row.predicate === 'A'
                                                            ? 'bg-emerald-100 text-emerald-800 ring-1 ring-emerald-300'
                                                            : row.predicate === 'B'
                                                            ? 'bg-blue-100 text-blue-800 ring-1 ring-blue-300'
                                                            : row.predicate === 'C'
                                                            ? 'bg-amber-100 text-amber-800 ring-1 ring-amber-300'
                                                            : row.predicate === 'D'
                                                            ? 'bg-red-100 text-red-800 ring-1 ring-red-300'
                                                            : 'bg-gray-100 text-gray-500'
                                                    }`}
                                                >
                                                    {row.predicate || '-'}
                                                </span>
                                            </td>

                                            {/* CAPAIAN TERCAPAI */}
                                            <td className="py-3 px-4">
                                                <textarea
                                                    rows={2}
                                                    value={row.competence_achieved || ''}
                                                    onChange={(e) =>
                                                        handleFieldChange(idx, 'competence_achieved', e.target.value)
                                                    }
                                                    placeholder="Tuliskan materi/kompetensi yang dikuasai dengan baik..."
                                                    className="w-full text-xs rounded-xl border-gray-300 focus:border-blue-500 focus:ring-blue-500 placeholder-gray-400"
                                                />
                                            </td>

                                            {/* PERLU PENINGKATAN */}
                                            <td className="py-3 px-4">
                                                <textarea
                                                    rows={2}
                                                    value={row.competence_improved || ''}
                                                    onChange={(e) =>
                                                        handleFieldChange(idx, 'competence_improved', e.target.value)
                                                    }
                                                    placeholder="Tuliskan materi yang perlu bimbingan lanjutan (jika ada)..."
                                                    className="w-full text-xs rounded-xl border-gray-300 focus:border-blue-500 focus:ring-blue-500 placeholder-gray-400"
                                                />
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* STICKY BOTTOM SAVE ACTION BAR */}
                {rows.length > 0 && (
                    <div className="sticky bottom-4 z-10 mt-6 flex items-center justify-between gap-4 p-4 bg-white/95 backdrop-blur rounded-2xl border border-gray-200 shadow-xl">
                        <div className="flex items-center gap-2 text-xs text-gray-600 font-medium">
                            <IconInfo className="w-4 h-4 text-blue-600 flex-shrink-0" />
                            <span>
                                Siswa yang nilainya dikosongkan akan ditampilkan tanda strip (<code>-</code>) di lembar rapor tanpa menimbulkan kendala sistem.
                            </span>
                        </div>

                        <PrimaryButton
                            type="submit"
                            disabled={isSaving}
                            className="inline-flex items-center gap-2 px-6 py-3 text-sm font-bold bg-[#005A9C] hover:bg-[#00487c] text-white shadow-md shadow-blue-900/15"
                        >
                            <IconSave className="w-4 h-4" />
                            {isSaving ? 'Menyimpan Nilai...' : 'Simpan Nilai Mata Pelajaran Kelas Ini'}
                        </PrimaryButton>
                    </div>
                )}
            </form>
        </div>
    );
}
