import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import InputLabel from '@/Components/InputLabel';
import InputError from '@/Components/InputError';
import { Employee, Student, StudentLevelProgress, Subject, TopicLevel } from '@/types';
import { useForm } from '@inertiajs/react';
import React, { FormEventHandler, useState } from 'react';

interface MasterySummary {
    total_mastered: number;
    total_in_progress: number;
    total_remedial: number;
    total_tracked: number;
    average_score: number;
}

interface SubjectMasteryItem {
    subject_id: number;
    subject_name: string;
    subject_code: string;
    mastered_count: number;
    total_tracked: number;
    completion_percentage: number;
    items: StudentLevelProgress[];
}

interface StudentMasteryProgressTabProps {
    student: Student;
    masteryReport: {
        summary: MasterySummary;
        subjects: SubjectMasteryItem[];
        all_progress: StudentLevelProgress[];
    };
    allSubjects: Subject[];
    teachers: Employee[];
}

export default function StudentMasteryProgressTab({
    student,
    masteryReport,
    allSubjects,
    teachers,
}: StudentMasteryProgressTabProps) {
    const [selectedSubjectFilter, setSelectedSubjectFilter] = useState<number | 'all'>('all');
    const [editingLevelProgress, setEditingLevelProgress] = useState<{
        level: TopicLevel;
        subjectName: string;
        topicName: string;
        existingProgress?: StudentLevelProgress;
    } | null>(null);

    const { data, setData, post, processing, errors, reset } = useForm<{
        topic_level_id: number;
        status: 'belum_mulai' | 'sedang_belajar' | 'tuntas' | 'remedial';
        mastery_score: number | '';
        employee_id: number | '';
        teacher_notes: string;
        completed_at: string;
    }>({
        topic_level_id: 0,
        status: 'sedang_belajar',
        mastery_score: '',
        employee_id: '',
        teacher_notes: '',
        completed_at: '',
    });

    const openEditModal = (level: TopicLevel, subjectName: string, topicName: string, existing?: StudentLevelProgress) => {
        setEditingLevelProgress({
            level,
            subjectName,
            topicName,
            existingProgress: existing,
        });

        setData({
            topic_level_id: level.id,
            status: existing?.status || 'sedang_belajar',
            mastery_score: existing?.mastery_score ?? 85,
            employee_id: existing?.employee_id || '',
            teacher_notes: existing?.teacher_notes || '',
            completed_at: existing?.completed_at || new Date().toISOString().split('T')[0],
        });
    };

    const handleFormSubmit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('students.mastery-progress.update', student.id), {
            preserveScroll: true,
            onSuccess: () => {
                setEditingLevelProgress(null);
                reset();
            },
        });
    };

    const summary = masteryReport?.summary || {
        total_mastered: 0,
        total_in_progress: 0,
        total_remedial: 0,
        total_tracked: 0,
        average_score: 0,
    };

    const progressMap = new Map<number, StudentLevelProgress>();
    (masteryReport?.all_progress || []).forEach((p) => {
        progressMap.set(p.topic_level_id, p);
    });

    const displayedSubjects = allSubjects.filter(
        (s) => selectedSubjectFilter === 'all' || s.id === selectedSubjectFilter
    );

    return (
        <div className="space-y-6">
            {/* Header & KPI Summary Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
                {/* Total Tuntas */}
                <div className="bg-white p-4 sm:p-5 rounded-2xl border border-emerald-100 shadow-2xs flex items-center justify-between">
                    <div>
                        <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 block">
                            Tuntas Dikuasai
                        </span>
                        <div className="mt-1 flex items-baseline gap-1.5">
                            <span className="text-2xl sm:text-3xl font-extrabold text-emerald-950">
                                {summary.total_mastered}
                            </span>
                            <span className="text-xs text-gray-500 font-medium">Level</span>
                        </div>
                    </div>
                    <div className="h-10 w-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-lg">
                        ✓
                    </div>
                </div>

                {/* Sedang Belajar */}
                <div className="bg-white p-4 sm:p-5 rounded-2xl border border-blue-100 shadow-2xs flex items-center justify-between">
                    <div>
                        <span className="text-[11px] font-bold uppercase tracking-wider text-blue-700 block">
                            Sedang Dipelajari
                        </span>
                        <div className="mt-1 flex items-baseline gap-1.5">
                            <span className="text-2xl sm:text-3xl font-extrabold text-blue-950">
                                {summary.total_in_progress}
                            </span>
                            <span className="text-xs text-gray-500 font-medium">Level</span>
                        </div>
                    </div>
                    <div className="h-10 w-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-lg">
                        ⏳
                    </div>
                </div>

                {/* Remedial / Penguatan */}
                <div className="bg-white p-4 sm:p-5 rounded-2xl border border-amber-100 shadow-2xs flex items-center justify-between">
                    <div>
                        <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700 block">
                            Butuh Penguatan
                        </span>
                        <div className="mt-1 flex items-baseline gap-1.5">
                            <span className="text-2xl sm:text-3xl font-extrabold text-amber-950">
                                {summary.total_remedial}
                            </span>
                            <span className="text-xs text-gray-500 font-medium">Level</span>
                        </div>
                    </div>
                    <div className="h-10 w-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center text-lg">
                        ⚠️
                    </div>
                </div>

                {/* Rata-Rata Skor */}
                <div className="bg-white p-4 sm:p-5 rounded-2xl border border-purple-100 shadow-2xs flex items-center justify-between">
                    <div>
                        <span className="text-[11px] font-bold uppercase tracking-wider text-purple-700 block">
                            Rata-Rata Skor
                        </span>
                        <div className="mt-1 flex items-baseline gap-1.5">
                            <span className="text-2xl sm:text-3xl font-extrabold text-purple-950">
                                {summary.average_score > 0 ? summary.average_score : '-'}
                            </span>
                            <span className="text-xs text-gray-500 font-medium">/ 100</span>
                        </div>
                    </div>
                    <div className="h-10 w-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center text-lg">
                        ⭐
                    </div>
                </div>
            </div>

            {/* Filter Bar */}
            <div className="bg-white p-4 rounded-2xl border border-gray-200/80 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-gray-700">Filter Mata Pelajaran:</span>
                    <select
                        className="rounded-lg border-gray-300 text-xs shadow-xs focus:border-indigo-500 focus:ring-indigo-500"
                        value={selectedSubjectFilter}
                        onChange={(e) => {
                            const val = e.target.value;
                            setSelectedSubjectFilter(val === 'all' ? 'all' : parseInt(val, 10));
                        }}
                    >
                        <option value="all">Semua Mata Pelajaran ({allSubjects.length})</option>
                        {allSubjects.map((s) => (
                            <option key={s.id} value={s.id}>
                                {s.name} ({s.code})
                            </option>
                        ))}
                    </select>
                </div>

                <div className="flex items-center gap-3 text-xs text-gray-500">
                    <span className="flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> Tuntas
                    </span>
                    <span className="flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-full bg-blue-500" /> Sedang Belajar
                    </span>
                    <span className="flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-full bg-amber-500" /> Remedial
                    </span>
                    <span className="flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-full bg-gray-300" /> Belum Mulai
                    </span>
                </div>
            </div>

            {/* Tree View: Mapel ➔ Topik ➔ Level Materi */}
            <div className="space-y-5">
                {displayedSubjects.map((subj) => {
                    const topics = subj.topics || [];
                    const allLevelsInSubj = topics.flatMap((t) => t.levels || []);
                    const masteredInSubj = allLevelsInSubj.filter((l) => progressMap.get(l.id)?.status === 'tuntas').length;
                    const pct = allLevelsInSubj.length > 0 ? Math.round((masteredInSubj / allLevelsInSubj.length) * 100) : 0;

                    return (
                        <div key={subj.id} className="bg-white rounded-2xl border border-gray-200 shadow-2xs overflow-hidden">
                            {/* Subject Header */}
                            <div className="p-4 sm:p-5 bg-gradient-to-r from-gray-50 to-white border-b border-gray-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                <div className="flex items-center gap-3">
                                    <div className="h-10 w-10 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center font-bold text-sm">
                                        📘
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <h3 className="font-bold text-gray-900 text-sm sm:text-base">{subj.name}</h3>
                                            <span className="px-2 py-0.5 rounded-md text-[10px] font-mono bg-gray-100 text-gray-700">
                                                {subj.code}
                                            </span>
                                        </div>
                                        <p className="text-xs text-gray-500 mt-0.5">
                                            {topics.length} Pokok Bahasan • {allLevelsInSubj.length} Unit Level Materi
                                        </p>
                                    </div>
                                </div>

                                {/* Progress Bar */}
                                <div className="w-full sm:w-56 space-y-1.5">
                                    <div className="flex items-center justify-between text-xs">
                                        <span className="text-gray-500 font-medium">Ketercapaian</span>
                                        <span className="font-bold text-indigo-900">{pct}% ({masteredInSubj}/{allLevelsInSubj.length})</span>
                                    </div>
                                    <div className="h-2 w-full rounded-full bg-gray-100 overflow-hidden">
                                        <div
                                            className="h-full bg-gradient-to-r from-indigo-500 to-emerald-500 rounded-full transition-all duration-500"
                                            style={{ width: `${pct}%` }}
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Topics & Levels */}
                            <div className="p-5 space-y-5">
                                {topics.length === 0 ? (
                                    <div className="text-center py-6 text-xs text-gray-400">
                                        Belum ada pembagian materi yang dikonfigurasi untuk mapel ini.
                                    </div>
                                ) : (
                                    topics.map((topic) => {
                                        const levels = topic.levels || [];

                                        return (
                                            <div key={topic.id} className="border-l-2 border-indigo-400 pl-4 py-1 space-y-3">
                                                <div className="flex items-center gap-2">
                                                    <h4 className="font-bold text-xs sm:text-sm text-gray-900">
                                                        {topic.name}
                                                    </h4>
                                                    <span className="text-[10px] font-mono text-gray-500 px-1.5 py-0.5 rounded bg-gray-100">
                                                        {topic.code}
                                                    </span>
                                                </div>

                                                {/* Grid Cards Level Materi */}
                                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                                                    {levels.map((lvl) => {
                                                        const progress = progressMap.get(lvl.id);
                                                        const status = progress?.status || 'belum_mulai';

                                                        let badgeBg = 'bg-gray-100 text-gray-600 border-gray-200';
                                                        let badgeLabel = 'Belum Mulai';
                                                        let cardBorder = 'border-gray-200 bg-white';

                                                        if (status === 'tuntas') {
                                                            badgeBg = 'bg-emerald-100 text-emerald-800 border-emerald-300 font-bold';
                                                            badgeLabel = '✓ Tuntas Dikuasai';
                                                            cardBorder = 'border-emerald-300 bg-emerald-50/20';
                                                        } else if (status === 'sedang_belajar') {
                                                            badgeBg = 'bg-blue-100 text-blue-800 border-blue-300 font-bold';
                                                            badgeLabel = '⏳ Sedang Dipelajari';
                                                            cardBorder = 'border-blue-300 bg-blue-50/20';
                                                        } else if (status === 'remedial') {
                                                            badgeBg = 'bg-amber-100 text-amber-800 border-amber-300 font-bold';
                                                            badgeLabel = '⚠️ Remedial / Penguatan';
                                                            cardBorder = 'border-amber-300 bg-amber-50/20';
                                                        }

                                                        return (
                                                            <div
                                                                key={lvl.id}
                                                                className={`p-3.5 rounded-xl border ${cardBorder} shadow-2xs flex flex-col justify-between transition hover:shadow-xs`}
                                                            >
                                                                <div>
                                                                    <div className="flex items-start justify-between gap-2">
                                                                        <div>
                                                                            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
                                                                                Tingkat #{lvl.rank_order}
                                                                            </span>
                                                                            <h5 className="font-bold text-xs sm:text-sm text-gray-900 mt-0.5">
                                                                                {lvl.name}
                                                                            </h5>
                                                                        </div>
                                                                        <span className={`px-2 py-0.5 rounded-full text-[10px] border ${badgeBg}`}>
                                                                            {badgeLabel}
                                                                        </span>
                                                                    </div>

                                                                    <p className="mt-2 text-[11px] text-gray-600 line-clamp-2 leading-relaxed">
                                                                        {lvl.teaching_scope}
                                                                    </p>

                                                                    {/* Details progress jika ada */}
                                                                    {progress && (
                                                                        <div className="mt-2.5 pt-2 border-t border-gray-100 text-[11px] space-y-1 text-gray-600">
                                                                            {progress.teacher && (
                                                                                <p className="flex items-center gap-1 text-indigo-700 font-medium">
                                                                                    <span>👨‍🏫</span> Guru: {progress.teacher.name}
                                                                                </p>
                                                                            )}
                                                                            {progress.mastery_score !== null && progress.mastery_score !== undefined && (
                                                                                <p className="flex items-center gap-1 font-semibold text-emerald-800">
                                                                                    <span>⭐</span> Nilai: {progress.mastery_score} / 100
                                                                                </p>
                                                                            )}
                                                                            {progress.completed_at && (
                                                                                <p className="text-gray-400 text-[10px]">
                                                                                    Tuntas: {progress.completed_at}
                                                                                </p>
                                                                            )}
                                                                            {progress.teacher_notes && (
                                                                                <p className="italic text-gray-500 bg-white/80 p-1.5 rounded border border-gray-100 mt-1 line-clamp-2">
                                                                                    "{progress.teacher_notes}"
                                                                                </p>
                                                                            )}
                                                                        </div>
                                                                    )}
                                                                </div>

                                                                {/* Tombol Update Capaian */}
                                                                <div className="mt-3 pt-2.5 border-t border-gray-100 flex justify-end">
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => openEditModal(lvl, subj.name, topic.name, progress)}
                                                                        className="text-xs font-bold text-indigo-600 hover:text-indigo-900 flex items-center gap-1"
                                                                    >
                                                                        <span>✏️</span>
                                                                        <span>Update Capaian</span>
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                        );
                                    })
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Modal Update Capaian Guru */}
            {editingLevelProgress && (
                <Modal show={!!editingLevelProgress} onClose={() => setEditingLevelProgress(null)} maxWidth="md">
                    <form onSubmit={handleFormSubmit} className="p-6 space-y-4">
                        <div className="border-b border-gray-100 pb-3">
                            <h3 className="text-base font-bold text-gray-900">
                                Update Progres Belajar Siswa
                            </h3>
                            <p className="text-xs text-gray-500 mt-0.5">
                                <strong className="text-indigo-700">{editingLevelProgress.subjectName}</strong> ➔ {editingLevelProgress.topicName} ➔{' '}
                                <span className="font-semibold">{editingLevelProgress.level.name}</span>
                            </p>
                        </div>

                        <div className="space-y-3.5 text-xs">
                            {/* Status Penguasaan */}
                            <div>
                                <InputLabel value="Status Penguasaan Level" />
                                <select
                                    className="mt-1 block w-full rounded-md border-gray-300 text-xs shadow-xs focus:border-indigo-500 focus:ring-indigo-500 font-semibold"
                                    value={data.status}
                                    onChange={(e) => setData('status', e.target.value as any)}
                                    required
                                >
                                    <option value="sedang_belajar">⏳ Sedang Belajar (Dalam Bimbingan)</option>
                                    <option value="tuntas">✓ Tuntas Dikuasai (Mastered)</option>
                                    <option value="remedial">⚠️ Remedial (Butuh Penguatan Konsep)</option>
                                    <option value="belum_mulai">Belum Mulai</option>
                                </select>
                            </div>

                            {/* Nilai Skor Evaluasi */}
                            <div>
                                <InputLabel value="Nilai Capaian / Skor (0 - 100)" />
                                <TextInput
                                    type="number"
                                    min={0}
                                    max={100}
                                    step="0.5"
                                    className="mt-1 block w-full text-xs"
                                    value={data.mastery_score}
                                    onChange={(e) => setData('mastery_score', parseFloat(e.target.value) || '')}
                                    placeholder="Contoh: 88.5"
                                />
                                <InputError message={errors.mastery_score} className="mt-1" />
                            </div>

                            {/* Guru Pengajar / Pembina */}
                            <div>
                                <InputLabel value="Guru Pengajar / Pembina Level Ini" />
                                <select
                                    className="mt-1 block w-full rounded-md border-gray-300 text-xs shadow-xs focus:border-indigo-500 focus:ring-indigo-500"
                                    value={data.employee_id}
                                    onChange={(e) => setData('employee_id', parseInt(e.target.value, 10) || '')}
                                >
                                    <option value="">-- Pilih Guru Pengajar --</option>
                                    {teachers.map((t) => (
                                        <option key={t.id} value={t.id}>
                                            {t.name} ({t.nip || 'NIP -'})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Tanggal Tuntas */}
                            {data.status === 'tuntas' && (
                                <div>
                                    <InputLabel value="Tanggal Selesai / Tuntas" />
                                    <TextInput
                                        type="date"
                                        className="mt-1 block w-full text-xs"
                                        value={data.completed_at}
                                        onChange={(e) => setData('completed_at', e.target.value)}
                                    />
                                </div>
                            )}

                            {/* Catatan Evaluasi Guru */}
                            <div>
                                <InputLabel value="Catatan Evaluasi & Refleksi Guru" />
                                <textarea
                                    rows={3}
                                    className="mt-1 block w-full rounded-md border-gray-300 text-xs shadow-xs focus:border-indigo-500 focus:ring-indigo-500"
                                    placeholder="Tuliskan catatan pencapaian, pemahaman konsep, atau tips lanjutan untuk siswa..."
                                    value={data.teacher_notes}
                                    onChange={(e) => setData('teacher_notes', e.target.value)}
                                />
                                <InputError message={errors.teacher_notes} className="mt-1" />
                            </div>
                        </div>

                        <div className="flex justify-end gap-2.5 pt-3 border-t border-gray-100">
                            <SecondaryButton type="button" onClick={() => setEditingLevelProgress(null)}>
                                Batal
                            </SecondaryButton>
                            <PrimaryButton disabled={processing}>
                                {processing ? 'Menyimpan...' : 'Simpan Capaian'}
                            </PrimaryButton>
                        </div>
                    </form>
                </Modal>
            )}
        </div>
    );
}

