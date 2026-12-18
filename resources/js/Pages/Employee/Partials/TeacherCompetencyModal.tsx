import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import InputLabel from '@/Components/InputLabel';
import InputError from '@/Components/InputError';
import { Employee, GradeLevel, Subject, TopicLevel } from '@/types';
import { useForm } from '@inertiajs/react';
import React, { FormEventHandler, useEffect, useState } from 'react';

interface TeacherCompetencyModalProps {
    show: boolean;
    onClose: () => void;
    employee: Employee | null;
    allSubjects: Subject[];
    allGradeLevels: GradeLevel[];
}

const PRESET_STYLES = [
    'Visual & Grafis',
    'Auditori & Diskusi',
    'Kinestetik & Praktik',
    'Sabar & Bertahap',
    'Penguatan Konsep Dasar',
    'Akselerasi & Tantangan',
    'Pendampingan Remedial',
    'Struktur Logika Kuat',
];

export default function TeacherCompetencyModal({
    show,
    onClose,
    employee,
    allSubjects,
    allGradeLevels,
}: TeacherCompetencyModalProps) {
    if (!employee) return null;

    const { data, setData, put, processing, errors, reset } = useForm<{
        subject_ids: number[];
        grade_level_ids: number[];
        topic_level_ids: number[];
        specialization_notes: string;
        teaching_styles: string[];
        max_student_capacity: number | '';
    }>({
        subject_ids: [],
        grade_level_ids: [],
        topic_level_ids: [],
        specialization_notes: '',
        teaching_styles: [],
        max_student_capacity: 15,
    });

    const [activeTab, setActiveTab] = useState<'mapel_grade' | 'topic_levels' | 'characteristics'>('mapel_grade');
    const [customStyleInput, setCustomStyleInput] = useState('');
    const [subjectSearch, setSubjectSearch] = useState('');
    const [gradeSearch, setGradeSearch] = useState('');

    useEffect(() => {
        if (employee) {
            setSubjectSearch('');
            setGradeSearch('');
            setData({
                subject_ids: employee.subjects?.map((s) => s.id) || [],
                grade_level_ids: employee.grade_levels?.map((g) => g.id) || [],
                topic_level_ids: employee.topic_levels?.map((t) => t.id) || [],
                specialization_notes: employee.specialization_notes || '',
                teaching_styles: employee.teaching_styles || [],
                max_student_capacity: employee.max_student_capacity || 15,
            });
        }
    }, [employee, show]);

    const toggleSubject = (subjectId: number) => {
        const next = data.subject_ids.includes(subjectId)
            ? data.subject_ids.filter((id) => id !== subjectId)
            : [...data.subject_ids, subjectId];
        setData('subject_ids', next);
    };

    const toggleGradeLevel = (gradeId: number) => {
        const next = data.grade_level_ids.includes(gradeId)
            ? data.grade_level_ids.filter((id) => id !== gradeId)
            : [...data.grade_level_ids, gradeId];
        setData('grade_level_ids', next);
    };

    const toggleTopicLevel = (levelId: number) => {
        const next = data.topic_level_ids.includes(levelId)
            ? data.topic_level_ids.filter((id) => id !== levelId)
            : [...data.topic_level_ids, levelId];
        setData('topic_level_ids', next);
    };

    const toggleTeachingStyle = (style: string) => {
        const next = data.teaching_styles.includes(style)
            ? data.teaching_styles.filter((s) => s !== style)
            : [...data.teaching_styles, style];
        setData('teaching_styles', next);
    };

    const addCustomTeachingStyle = () => {
        const trimmed = customStyleInput.trim();
        if (trimmed && !data.teaching_styles.includes(trimmed)) {
            setData('teaching_styles', [...data.teaching_styles, trimmed]);
            setCustomStyleInput('');
        }
    };

    const handleSubmit: FormEventHandler = (e) => {
        e.preventDefault();
        put(route('academic.teachers.competencies.update', employee.id), {
            preserveScroll: true,
            onSuccess: () => {
                onClose();
            },
        });
    };

    // Filter topik & level yang relevan dengan mapel & grade yang dipilih
    const relevantSubjects = allSubjects.filter((s) => data.subject_ids.includes(s.id));

    return (
        <Modal show={show} onClose={onClose} maxWidth="3xl">
            <form onSubmit={handleSubmit} className="flex flex-col max-h-[90vh]">
                {/* Header */}
                <div className="p-6 pb-4 border-b border-gray-100 flex items-start justify-between bg-gradient-to-r from-indigo-50/50 to-white">
                    <div>
                        <div className="flex items-center gap-2">
                            <span className="text-xl">🎯</span>
                            <h3 className="text-lg font-bold text-gray-900">
                                Profil Keahlian & Kompetensi Guru
                            </h3>
                        </div>
                        <p className="mt-1 text-xs text-gray-600">
                            Konfigurasi penguasaan mata pelajaran, tingkatan kelas, dan level materi yang diajarkan oleh{' '}
                            <strong className="text-indigo-700">{employee.name}</strong> ({employee.nip || 'NIP -'})
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="text-gray-400 hover:text-gray-600 rounded-lg p-1"
                    >
                        ✕
                    </button>
                </div>

                {/* Tab Navigation */}
                <div className="px-6 border-b border-gray-200 flex gap-4 text-xs font-semibold">
                    <button
                        type="button"
                        onClick={() => setActiveTab('mapel_grade')}
                        className={`py-3 border-b-2 transition ${
                            activeTab === 'mapel_grade'
                                ? 'border-indigo-600 text-indigo-600'
                                : 'border-transparent text-gray-500 hover:text-gray-800'
                        }`}
                    >
                        1. Mata Pelajaran & Tingkatan ({data.subject_ids.length} Mapel, {data.grade_level_ids.length} Tingkat)
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveTab('topic_levels')}
                        className={`py-3 border-b-2 transition ${
                            activeTab === 'topic_levels'
                                ? 'border-indigo-600 text-indigo-600'
                                : 'border-transparent text-gray-500 hover:text-gray-800'
                        }`}
                    >
                        2. Level Pembagian Materi ({data.topic_level_ids.length} Level Dipilih)
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveTab('characteristics')}
                        className={`py-3 border-b-2 transition ${
                            activeTab === 'characteristics'
                                ? 'border-indigo-600 text-indigo-600'
                                : 'border-transparent text-gray-500 hover:text-gray-800'
                        }`}
                    >
                        3. Gaya Ajar & Kapasitas ({data.teaching_styles.length} Karakter)
                    </button>
                </div>

                {/* Content Area */}
                <div className="p-6 overflow-y-auto space-y-6 flex-1 text-sm">
                    {/* TAB 1: Mapel & Grade Level */}
                    {activeTab === 'mapel_grade' && (
                        <div className="space-y-6">
                            {/* Mata Pelajaran */}
                            <div>
                                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-2">
                                    <label className="block text-xs font-bold text-gray-800">
                                        Mata Pelajaran yang Dikuasai (Bisa lebih dari 1)
                                    </label>
                                    <input
                                        type="text"
                                        value={subjectSearch}
                                        onChange={(e) => setSubjectSearch(e.target.value)}
                                        placeholder="Cari nama atau kode mapel..."
                                        className="w-full sm:w-64 rounded-lg border-gray-300 py-1 px-2.5 text-xs focus:border-indigo-500 focus:ring-indigo-500"
                                    />
                                </div>
                                {(() => {
                                    const q = subjectSearch.trim().toLowerCase();
                                    const filtered = q
                                        ? allSubjects.filter(
                                              (s) =>
                                                  s.name.toLowerCase().includes(q) ||
                                                  s.code.toLowerCase().includes(q)
                                          )
                                        : allSubjects;
                                    return filtered.length === 0 ? (
                                        <div className="rounded-lg border border-dashed border-gray-200 py-6 text-center text-xs text-gray-400">
                                            Tidak ada mata pelajaran yang cocok dengan pencarian.
                                        </div>
                                    ) : (
                                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                                            {filtered.map((subj) => {
                                                const isChecked = data.subject_ids.includes(subj.id);
                                                return (
                                                    <label
                                                        key={subj.id}
                                                        className={`flex items-start gap-2.5 p-3 rounded-lg border text-xs cursor-pointer transition ${
                                                            isChecked
                                                                ? 'border-indigo-500 bg-indigo-50/40 text-indigo-900 font-semibold shadow-xs'
                                                                : 'border-gray-200 bg-white hover:bg-gray-50 text-gray-700'
                                                        }`}
                                                    >
                                                        <input
                                                            type="checkbox"
                                                            checked={isChecked}
                                                            onChange={() => toggleSubject(subj.id)}
                                                            className="mt-0.5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                                                        />
                                                        <div>
                                                            <span className="block">{subj.name}</span>
                                                            <span className="text-[10px] text-gray-400 font-mono">{subj.code}</span>
                                                        </div>
                                                    </label>
                                                );
                                            })}
                                        </div>
                                    );
                                })()}
                            </div>

                            {/* Tingkatan Kelas */}
                            <div>
                                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-2">
                                    <label className="block text-xs font-bold text-gray-800">
                                        Tingkatan Kelas yang Diajarkan (Bisa lintas tingkatan)
                                    </label>
                                    <input
                                        type="text"
                                        value={gradeSearch}
                                        onChange={(e) => setGradeSearch(e.target.value)}
                                        placeholder="Cari tingkatan kelas..."
                                        className="w-full sm:w-64 rounded-lg border-gray-300 py-1 px-2.5 text-xs focus:border-emerald-500 focus:ring-emerald-500"
                                    />
                                </div>
                                {(() => {
                                    const q = gradeSearch.trim().toLowerCase();
                                    const filtered = q
                                        ? allGradeLevels.filter((g) => g.name.toLowerCase().includes(q))
                                        : allGradeLevels;
                                    return filtered.length === 0 ? (
                                        <div className="rounded-lg border border-dashed border-gray-200 py-6 text-center text-xs text-gray-400">
                                            Tidak ada tingkatan kelas yang cocok dengan pencarian.
                                        </div>
                                    ) : (
                                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                                            {filtered.map((grade) => {
                                                const isChecked = data.grade_level_ids.includes(grade.id);
                                                return (
                                                    <label
                                                        key={grade.id}
                                                        className={`flex items-center gap-2 p-3 rounded-lg border text-xs cursor-pointer transition ${
                                                            isChecked
                                                                ? 'border-emerald-500 bg-emerald-50/40 text-emerald-900 font-semibold shadow-xs'
                                                                : 'border-gray-200 bg-white hover:bg-gray-50 text-gray-700'
                                                        }`}
                                                    >
                                                        <input
                                                            type="checkbox"
                                                            checked={isChecked}
                                                            onChange={() => toggleGradeLevel(grade.id)}
                                                            className="rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
                                                        />
                                                        <span>{grade.name}</span>
                                                    </label>
                                                );
                                            })}
                                        </div>
                                    );
                                })()}
                            </div>
                        </div>
                    )}

                    {/* TAB 2: Level Pembagian Materi */}
                    {activeTab === 'topic_levels' && (
                        <div className="space-y-5">
                            <div className="bg-blue-50/60 p-3.5 rounded-lg border border-blue-200 text-xs text-blue-900">
                                💡 Pilih level penguasaan materi yang sanggup diajarkan guru ini. Ini berguna untuk mencocokkan guru dengan hasil asesmen diagnostik siswa saat trial class.
                            </div>

                            {relevantSubjects.length === 0 ? (
                                <div className="text-center py-10 text-gray-400 text-xs">
                                    Pilih mata pelajaran terlebih dahulu di Tab 1.
                                </div>
                            ) : (
                                relevantSubjects.map((subj) => (
                                    <div key={subj.id} className="border border-gray-200 rounded-xl overflow-hidden bg-white shadow-2xs">
                                        <div className="bg-gray-50 px-4 py-2.5 border-b border-gray-200 flex items-center justify-between">
                                            <span className="font-bold text-gray-800 text-xs flex items-center gap-2">
                                                <span>📘</span> {subj.name} ({subj.code})
                                            </span>
                                            <span className="text-[11px] text-gray-500">
                                                {subj.topics?.length ?? 0} pokok materi
                                            </span>
                                        </div>

                                        <div className="p-4 space-y-4">
                                            {(!subj.topics || subj.topics.length === 0) ? (
                                                <div className="text-xs text-gray-400 italic">
                                                    Belum ada pembagian materi yang didefinisikan pada mapel ini.
                                                </div>
                                            ) : (
                                                subj.topics
                                                    // Filter hanya topik pada tingkatan kelas yang dipilih guru
                                                    .filter((top) => data.grade_level_ids.length === 0 || data.grade_level_ids.includes(top.grade_level_id))
                                                    .map((top) => (
                                                        <div key={top.id} className="border-l-2 border-indigo-400 pl-3 py-1">
                                                            <div className="flex items-center gap-2">
                                                                <h5 className="text-xs font-bold text-gray-900">{top.name}</h5>
                                                                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-gray-100 text-gray-600">
                                                                    {top.grade_level?.name || `Tingkat #${top.grade_level_id}`}
                                                                </span>
                                                            </div>

                                                            <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2">
                                                                {top.levels?.map((lvl) => {
                                                                    const isLvlChecked = data.topic_level_ids.includes(lvl.id);
                                                                    return (
                                                                        <label
                                                                            key={lvl.id}
                                                                            className={`p-2.5 rounded-lg border text-xs flex items-start gap-2 cursor-pointer transition ${
                                                                                isLvlChecked
                                                                                    ? 'border-indigo-500 bg-indigo-50/50 text-indigo-950 font-medium'
                                                                                    : 'border-gray-100 bg-gray-50/50 hover:bg-gray-100/60 text-gray-700'
                                                                            }`}
                                                                        >
                                                                            <input
                                                                                type="checkbox"
                                                                                checked={isLvlChecked}
                                                                                onChange={() => toggleTopicLevel(lvl.id)}
                                                                                className="mt-0.5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                                                                            />
                                                                            <div>
                                                                                <div className="flex items-center gap-1.5">
                                                                                    <span className="font-semibold">{lvl.name}</span>
                                                                                    <span className="text-[10px] text-gray-400 font-mono">({lvl.code})</span>
                                                                                </div>
                                                                                <p className="mt-0.5 text-[11px] text-gray-500 line-clamp-1">
                                                                                    {lvl.teaching_scope}
                                                                                </p>
                                                                            </div>
                                                                        </label>
                                                                    );
                                                                })}
                                                            </div>
                                                        </div>
                                                    ))
                                            )}
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    )}

                    {/* TAB 3: Gaya Ajar, Catatan Spesialisasi & Kapasitas */}
                    {activeTab === 'characteristics' && (
                        <div className="space-y-5">
                            {/* Preset Gaya Ajar */}
                            <div>
                                <label className="block text-xs font-bold text-gray-800 mb-1.5">
                                    Gaya Pengajaran & Pendekatan Guru
                                </label>
                                <div className="flex flex-wrap gap-2 mt-2">
                                    {PRESET_STYLES.map((style) => {
                                        const isSelected = data.teaching_styles.includes(style);
                                        return (
                                            <button
                                                key={style}
                                                type="button"
                                                onClick={() => toggleTeachingStyle(style)}
                                                className={`px-3 py-1.5 rounded-full text-xs font-medium border transition ${
                                                    isSelected
                                                        ? 'bg-indigo-600 border-indigo-600 text-white shadow-xs'
                                                        : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
                                                }`}
                                            >
                                                {isSelected ? '✓ ' : '+ '} {style}
                                            </button>
                                        );
                                    })}
                                </div>

                                {/* Custom Style Input */}
                                <div className="mt-3 flex gap-2">
                                    <TextInput
                                        type="text"
                                        placeholder="Tambahkan gaya pengajaran lainnya..."
                                        className="text-xs flex-1"
                                        value={customStyleInput}
                                        onChange={(e) => setCustomStyleInput(e.target.value)}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                e.preventDefault();
                                                addCustomTeachingStyle();
                                            }
                                        }}
                                    />
                                    <SecondaryButton type="button" onClick={addCustomTeachingStyle}>
                                        + Tambah
                                    </SecondaryButton>
                                </div>
                            </div>

                            {/* Catatan Spesialisasi */}
                            <div>
                                <InputLabel htmlFor="spec_notes" value="Catatan Spesialisasi & Rekam Jejak Pengajaran" />
                                <textarea
                                    id="spec_notes"
                                    rows={3}
                                    placeholder="Contoh: Sangat telaten menangani anak lambat belajar, berpengalaman membina OSN Matematika, ahli metode gamifikasi..."
                                    className="mt-1 block w-full rounded-md border-gray-300 text-xs shadow-xs focus:border-indigo-500 focus:ring-indigo-500"
                                    value={data.specialization_notes}
                                    onChange={(e) => setData('specialization_notes', e.target.value)}
                                />
                                <InputError message={errors.specialization_notes} className="mt-1" />
                            </div>

                            {/* Kapasitas Maksimal Siswa */}
                            <div className="w-48">
                                <InputLabel htmlFor="max_cap" value="Maksimal Kapasitas Siswa Bimbingan" />
                                <TextInput
                                    id="max_cap"
                                    type="number"
                                    min={1}
                                    max={100}
                                    className="mt-1 block w-full text-xs"
                                    value={data.max_student_capacity}
                                    onChange={(e) => setData('max_student_capacity', parseInt(e.target.value, 10) || '')}
                                />
                                <InputError message={errors.max_student_capacity} className="mt-1" />
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer Buttons */}
                <div className="p-4 px-6 border-t border-gray-100 flex items-center justify-between bg-gray-50">
                    <div className="text-xs text-gray-500">
                        {data.subject_ids.length} Mapel | {data.grade_level_ids.length} Tingkat | {data.topic_level_ids.length} Level Materi
                    </div>
                    <div className="flex gap-2">
                        <SecondaryButton type="button" onClick={onClose}>
                            Batal
                        </SecondaryButton>
                        <PrimaryButton disabled={processing}>
                            {processing ? 'Menyimpan...' : 'Simpan Profil Keahlian'}
                        </PrimaryButton>
                    </div>
                </div>
            </form>
        </Modal>
    );
}

