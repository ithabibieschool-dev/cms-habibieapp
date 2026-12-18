import DangerButton from '@/Components/DangerButton';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import { AssessmentItem, AssessmentType, GradebookData, SchoolClass, Semester } from '@/types';
import { useForm } from '@inertiajs/react';
import React, { FormEventHandler, useEffect } from 'react';

interface Props {
    show: boolean;
    onClose: () => void;
    editingAssessment: AssessmentItem | null;
    selectedClassId: number;
    selectedSubjectId: number;
    selectedSemesterId: number | null;
    classes: Array<SchoolClass & { grade_level?: { name: string } }>;
    semesters: Semester[];
    gradebookData: GradebookData | null;
    onDelete: (ass: AssessmentItem) => void;
}

export default function AssessmentFormModal({
    show,
    onClose,
    editingAssessment,
    selectedClassId,
    selectedSubjectId,
    selectedSemesterId,
    classes,
    semesters,
    gradebookData,
    onDelete,
}: Props) {
    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm<{
        school_class_id: number;
        subject_id: number;
        semester_id: number;
        academic_year_id: number;
        parent_id: number | null;
        title: string;
        type: AssessmentType;
        weight: number;
        max_score: number;
        passing_score: number;
        date: string;
        description: string;
        is_attendance_synced: boolean;
        drop_lowest_count: number;
    }>({
        school_class_id: selectedClassId,
        subject_id: selectedSubjectId,
        semester_id: selectedSemesterId || 0,
        academic_year_id: 0,
        parent_id: null,
        title: '',
        type: 'formatif',
        weight: 15,
        max_score: 100,
        passing_score: 75,
        date: new Date().toISOString().split('T')[0],
        description: '',
        is_attendance_synced: false,
        drop_lowest_count: 0,
    });

    useEffect(() => {
        if (editingAssessment) {
            setData({
                school_class_id: editingAssessment.school_class_id,
                subject_id: editingAssessment.subject_id,
                semester_id: editingAssessment.semester_id,
                academic_year_id: editingAssessment.academic_year_id,
                parent_id: editingAssessment.parent_id ?? null,
                title: editingAssessment.title,
                type: editingAssessment.type,
                weight: editingAssessment.weight,
                max_score: editingAssessment.max_score,
                passing_score: editingAssessment.passing_score,
                date: editingAssessment.date || '',
                description: editingAssessment.description || '',
                is_attendance_synced: Boolean(editingAssessment.is_attendance_synced),
                drop_lowest_count: editingAssessment.drop_lowest_count ?? 0,
            });
        } else {
            reset();
            const activeYearId =
                gradebookData?.class.academic_year_id ||
                classes.find((c) => c.id === selectedClassId)?.academic_year_id ||
                0;
            setData({
                school_class_id: selectedClassId,
                subject_id: selectedSubjectId,
                semester_id: selectedSemesterId || semesters[0]?.id || 0,
                academic_year_id: activeYearId,
                parent_id: null,
                title: '',
                type: 'formatif',
                weight: 15,
                max_score: 100,
                passing_score: 75,
                date: new Date().toISOString().split('T')[0],
                description: '',
                is_attendance_synced: false,
                drop_lowest_count: 0,
            });
        }
        clearErrors();
    }, [editingAssessment, show, selectedClassId, selectedSubjectId, selectedSemesterId]);

    const handleSubmit: FormEventHandler = (e) => {
        e.preventDefault();
        if (editingAssessment) {
            put(route('gradebook.assessments.update', editingAssessment.id), {
                preserveScroll: true,
                onSuccess: () => {
                    onClose();
                },
            });
        } else {
            post(route('gradebook.assessments.store'), {
                preserveScroll: true,
                onSuccess: () => {
                    onClose();
                },
            });
        }
    };

    return (
        <Modal show={show} onClose={onClose} maxWidth="lg">
            <form onSubmit={handleSubmit} className="p-6">
                {/* Header */}
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-lg shadow-2xs">
                            {editingAssessment ? '⚙️' : '📝'}
                        </div>
                        <div>
                            <h3 className="text-base font-bold text-slate-900 leading-tight">
                                {editingAssessment ? 'Pengaturan Komponen Penilaian' : 'Tambah Komponen Penilaian Baru'}
                            </h3>
                            <p className="text-xs text-slate-500 mt-0.5">
                                Atur nama penilaian, jenis formatif/sumatif, bobot persentase, dan KKM
                            </p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-xl p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition"
                    >
                        ✕
                    </button>
                </div>

                <div className="mt-5 space-y-4 text-xs">
                    {/* Judul Asesmen */}
                    <div>
                        <InputLabel htmlFor="title" value="Judul Asesmen / Penilaian *" className="text-xs font-semibold" />
                        <TextInput
                            id="title"
                            type="text"
                            className="mt-1 block w-full text-xs rounded-xl"
                            placeholder="Contoh: Tugas 1: Aljabar / STS Semester Ganjil"
                            value={data.title}
                            onChange={(e) => setData('title', e.target.value)}
                            required
                        />
                        <InputError message={errors.title} className="mt-1" />
                    </div>

                    {/* Tipe Penilaian Cards */}
                    <div>
                        <InputLabel value="Tipe Penilaian *" className="text-xs font-semibold mb-1.5" />
                        <div className="grid grid-cols-2 gap-2.5">
                            <label
                                className={`flex cursor-pointer items-center justify-center rounded-xl border p-2.5 text-center transition shadow-2xs ${
                                    data.type === 'formatif'
                                        ? 'border-blue-500 bg-blue-50/70 text-blue-900 font-bold ring-2 ring-blue-300'
                                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                                }`}
                            >
                                <input
                                    type="radio"
                                    name="type"
                                    value="formatif"
                                    checked={data.type === 'formatif'}
                                    onChange={() => setData('type', 'formatif')}
                                    className="sr-only"
                                />
                                <div className="text-center">
                                    <span className="block text-sm mb-0.5">📝</span>
                                    <span>Formatif (Proses & Tugas)</span>
                                </div>
                            </label>

                            <label
                                className={`flex cursor-pointer items-center justify-center rounded-xl border p-2.5 text-center transition shadow-2xs ${
                                    data.type === 'sumatif'
                                        ? 'border-purple-500 bg-purple-50/70 text-purple-900 font-bold ring-2 ring-purple-300'
                                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                                }`}
                            >
                                <input
                                    type="radio"
                                    name="type"
                                    value="sumatif"
                                    checked={data.type === 'sumatif'}
                                    onChange={() => setData('type', 'sumatif')}
                                    className="sr-only"
                                />
                                <div className="text-center">
                                    <span className="block text-sm mb-0.5">🎯</span>
                                    <span>Sumatif (STS & SAS)</span>
                                </div>
                            </label>
                        </div>
                    </div>

                    {/* Bobot, KKM, Skor Maksimal */}
                    <div className="grid grid-cols-3 gap-3">
                        <div>
                            <InputLabel htmlFor="weight" value="Bobot (%) *" className="text-xs font-semibold" />
                            <TextInput
                                id="weight"
                                type="number"
                                step="0.1"
                                min={0}
                                max={100}
                                className="mt-1 block w-full text-xs rounded-xl"
                                value={data.weight}
                                onChange={(e) => setData('weight', parseFloat(e.target.value) || 0)}
                                required
                            />
                            <InputError message={errors.weight} className="mt-1" />
                        </div>

                        <div>
                            <InputLabel htmlFor="passing_score" value="KKM *" className="text-xs font-semibold" />
                            <TextInput
                                id="passing_score"
                                type="number"
                                step="0.1"
                                min={0}
                                max={100}
                                className="mt-1 block w-full text-xs rounded-xl"
                                value={data.passing_score}
                                onChange={(e) => setData('passing_score', parseFloat(e.target.value) || 75)}
                                required
                            />
                        </div>

                        <div>
                            <InputLabel htmlFor="max_score" value="Skor Maks *" className="text-xs font-semibold" />
                            <TextInput
                                id="max_score"
                                type="number"
                                step="0.1"
                                min={1}
                                max={1000}
                                className="mt-1 block w-full text-xs rounded-xl"
                                value={data.max_score}
                                onChange={(e) => setData('max_score', parseFloat(e.target.value) || 100)}
                                required
                            />
                        </div>
                    </div>

                    {/* Tanggal Pelaksanaan */}
                    <div>
                        <InputLabel htmlFor="date" value="Tanggal Pelaksanaan" className="text-xs font-semibold" />
                        <TextInput
                            id="date"
                            type="date"
                            className="mt-1 block w-full text-xs rounded-xl"
                            value={data.date}
                            onChange={(e) => setData('date', e.target.value)}
                        />
                    </div>

                    {/* Keterangan / Capaian Pembelajaran */}
                    <div>
                        <InputLabel htmlFor="description" value="Keterangan / Capaian Pembelajaran (TP)" className="text-xs font-semibold" />
                        <textarea
                            id="description"
                            rows={2}
                            className="mt-1 block w-full rounded-xl border-slate-300 text-xs shadow-2xs focus:border-indigo-500 focus:ring-indigo-500"
                            placeholder="Tujuan pembelajaran atau indikator kompetensi dasar yang diuji..."
                            value={data.description}
                            onChange={(e) => setData('description', e.target.value)}
                        />
                    </div>

                    {/* Grading Tree & Attendance Sync */}
                    <div className="rounded-2xl border border-indigo-100 bg-indigo-50/40 p-3.5 space-y-3">
                        <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-800">
                            🌲 Pohon Penilaian (Grading Tree) & Otomatisasi
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                                <InputLabel htmlFor="parent_id" value="Induk Komponen (Sub-Penilaian)" className="text-[11px] font-semibold" />
                                <select
                                    id="parent_id"
                                    value={data.parent_id ?? ''}
                                    onChange={(e) =>
                                        setData('parent_id', e.target.value ? Number(e.target.value) : null)
                                    }
                                    className="mt-1 block w-full rounded-xl border-slate-300 text-xs shadow-2xs font-semibold"
                                >
                                    <option value="">-- Komponen Utama / Mandiri --</option>
                                    {gradebookData?.assessments
                                        .filter((a) => !a.parent_id && a.id !== editingAssessment?.id)
                                        .map((a) => (
                                            <option key={a.id} value={a.id}>
                                                Sub dari: {a.title} ({a.weight}%)
                                            </option>
                                        ))}
                                </select>
                            </div>

                            <div>
                                <InputLabel htmlFor="drop_lowest_count" value="Drop Nilai Terendah" className="text-[11px] font-semibold" />
                                <TextInput
                                    id="drop_lowest_count"
                                    type="number"
                                    min={0}
                                    max={10}
                                    className="mt-1 block w-full text-xs rounded-xl"
                                    value={data.drop_lowest_count}
                                    onChange={(e) =>
                                        setData('drop_lowest_count', parseInt(e.target.value, 10) || 0)
                                    }
                                />
                            </div>
                        </div>

                        <label className="flex items-center gap-2 cursor-pointer pt-1">
                            <input
                                type="checkbox"
                                checked={data.is_attendance_synced}
                                onChange={(e) => setData('is_attendance_synced', e.target.checked)}
                                className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 h-4 w-4"
                            />
                            <span className="text-xs font-semibold text-slate-700">
                                Sinkronkan otomatis nilai dari Persentase Presensi Siswa ((Hadir / Sesi) × 100)
                            </span>
                        </label>
                    </div>
                </div>

                {/* Footer Buttons */}
                <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
                    {editingAssessment ? (
                        <DangerButton
                            type="button"
                            onClick={() => {
                                onClose();
                                onDelete(editingAssessment);
                            }}
                            className="text-xs rounded-xl"
                        >
                            Hapus Komponen
                        </DangerButton>
                    ) : (
                        <div></div>
                    )}

                    <div className="flex gap-2">
                        <SecondaryButton type="button" onClick={onClose} className="text-xs rounded-xl">
                            Batal
                        </SecondaryButton>
                        <PrimaryButton
                            type="submit"
                            disabled={processing}
                            className="text-xs rounded-xl bg-indigo-600 hover:bg-indigo-700 focus:bg-indigo-700 shadow-2xs font-bold"
                        >
                            {processing ? 'Menyimpan...' : 'Simpan Komponen'}
                        </PrimaryButton>
                    </div>
                </div>
            </form>
        </Modal>
    );
}
