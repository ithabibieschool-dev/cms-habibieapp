import React, { FormEvent, useEffect, useMemo, useState } from 'react';
import { EvaluationCriterionItem, StudentItem } from '../Index';

export type AchievementTag = 'paham_mandiri' | 'perlu_bimbingan' | 'sangat_aktif';

export interface EvaluationFormState {
    student_id: number;
    student_name: string;
    achievement_tag: AchievementTag;
    raw_voice_transcript: string;
    formal_narrative: string;
    comprehension_score?: number;
    criteria_scores?: Record<number, { score: number; narrative: string; notes?: string }>;
}

export const TAG_META: Record<AchievementTag, { label: string; activeCls: string; badgeCls: string }> = {
    paham_mandiri: {
        label: 'Paham Mandiri',
        activeCls: 'bg-indigo-600 text-white border-indigo-600',
        badgeCls: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    },
    sangat_aktif: {
        label: 'Sangat Aktif',
        activeCls: 'bg-emerald-600 text-white border-emerald-600',
        badgeCls: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    },
    perlu_bimbingan: {
        label: 'Perlu Bimbingan',
        activeCls: 'bg-amber-600 text-white border-amber-600',
        badgeCls: 'bg-amber-50 text-amber-700 border-amber-200',
    },
};

interface JournalInputTabProps {
    topic: string;
    setTopic: (val: string) => void;
    durationHours: number;
    setDurationHours: (val: number) => void;
    moduleAchievement: string;
    setModuleAchievement: (val: string) => void;
    classObstacles: string;
    setClassObstacles: (val: string) => void;
    photoFile: File | null;
    setPhotoFile: (file: File | null) => void;
    classNarrativeRaw: string;
    setClassNarrativeRaw: React.Dispatch<React.SetStateAction<string>>;
    evaluations: Record<number, EvaluationFormState>;
    setEvaluations: React.Dispatch<React.SetStateAction<Record<number, EvaluationFormState>>>;
    students: StudentItem[];
    activeCriteria: EvaluationCriterionItem[];
    totalActiveWeight: number;
    recordingTarget: 'class' | number | string | null;
    toggleVoiceRecording: (target: 'class' | number | string) => void;
    isParsingClass: boolean;
    handleParseClassNarrative: () => void;
    handleCriterionChange: (
        studentId: number,
        criterionId: number,
        newScore?: number,
        newNarrative?: string,
        notes?: string
    ) => void;
    generateDraftNarrative: (criterion: EvaluationCriterionItem, score: number, studentName: string) => string;
    compileOverallNarrative: (
        criteriaScores: Record<number, { score: number; narrative: string; notes?: string }>,
        criteriaList: EvaluationCriterionItem[]
    ) => string;
    onSubmit: (e: FormEvent) => void;
    isSubmitting: boolean;
}

export default function JournalInputTab({
    topic,
    setTopic,
    durationHours,
    setDurationHours,
    moduleAchievement,
    setModuleAchievement,
    classObstacles,
    setClassObstacles,
    photoFile,
    setPhotoFile,
    classNarrativeRaw,
    setClassNarrativeRaw,
    evaluations,
    setEvaluations,
    students,
    activeCriteria,
    totalActiveWeight,
    recordingTarget,
    toggleVoiceRecording,
    isParsingClass,
    handleParseClassNarrative,
    handleCriterionChange,
    generateDraftNarrative,
    compileOverallNarrative,
    onSubmit,
    isSubmitting,
}: JournalInputTabProps) {
    const [viewMode, setViewMode] = useState<'compact' | 'expanded'>('compact');
    const [studentSearch, setStudentSearch] = useState('');
    const [expandedStudents, setExpandedStudents] = useState<Record<number, boolean>>({});
    const [photoPreview, setPhotoPreview] = useState<string | null>(null);

    // Handle foto & thumbnail preview
    const handlePhotoChange = (file: File | null) => {
        setPhotoFile(file);
        if (file) {
            const url = URL.createObjectURL(file);
            setPhotoPreview(url);
        } else {
            setPhotoPreview(null);
        }
    };

    useEffect(() => {
        if (!photoFile && photoPreview) {
            URL.revokeObjectURL(photoPreview);
            setPhotoPreview(null);
        }
    }, [photoFile]);

    // Filter siswa berdasarkan input pencarian
    const filteredStudents = useMemo(() => {
        if (!studentSearch.trim()) return students;
        const q = studentSearch.toLowerCase();
        return students.filter(
            (s) => s.name.toLowerCase().includes(q) || s.nis.toLowerCase().includes(q)
        );
    }, [students, studentSearch]);

    // Toggle expand kartu siswa
    const toggleExpandStudent = (studentId: number) => {
        setExpandedStudents((prev) => ({
            ...prev,
            [studentId]: !prev[studentId],
        }));
    };

    // Terapkan nilai standar (85 / Paham Mandiri) ke seluruh siswa dalam 1 klik
    const handleApplyStandardToAll = () => {
        if (!confirm('Terapkan nilai standar (Skor 85 / Paham Mandiri) ke SELURUH siswa di kelas ini? Catatan yang sudah diubah secara manual akan diperbarui.')) {
            return;
        }

        setEvaluations((prev) => {
            const next = { ...prev };
            students.forEach((st) => {
                const defaultCriteriaMap: Record<number, { score: number; narrative: string; notes?: string }> = {};
                activeCriteria.forEach((c) => {
                    defaultCriteriaMap[c.id] = {
                        score: 85,
                        narrative: generateDraftNarrative(c, 85, st.name),
                        notes: '',
                    };
                });
                const compiled = compileOverallNarrative(defaultCriteriaMap, activeCriteria);

                next[st.id] = {
                    student_id: st.id,
                    student_name: st.name,
                    achievement_tag: 'paham_mandiri',
                    raw_voice_transcript: '',
                    formal_narrative: compiled,
                    comprehension_score: 85,
                    criteria_scores: defaultCriteriaMap,
                };
            });
            return next;
        });
    };

    return (
        <form onSubmit={onSubmit} className="space-y-6">
            {/* Bagian A: Ringkasan Jurnal KBM Harian & Dokumentasi Kelas */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <div>
                        <h3 className="text-sm font-bold text-slate-900">
                            A. Ringkasan Jurnal KBM Harian &amp; Dokumentasi Kelas
                        </h3>
                        <p className="text-xs text-slate-400 mt-0.5">
                            Isi materi pokok pembelajaran yang diajarkan pada sesi ini.
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="sm:col-span-2">
                        <div className="flex items-center justify-between gap-2 mb-1">
                            <label className="block text-xs font-semibold text-slate-700">
                                Topik / Judul Pembelajaran KBM <span className="text-rose-500">*</span>
                            </label>
                            <button
                                type="button"
                                onClick={() => toggleVoiceRecording('topic')}
                                className={`inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-[11px] font-semibold transition cursor-pointer ${
                                    recordingTarget === 'topic'
                                        ? 'bg-rose-600 text-white animate-pulse'
                                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                                }`}
                                title={recordingTarget === 'topic' ? 'Stop Dikte' : 'Dikte Suara Topik KBM'}
                            >
                                <span>{recordingTarget === 'topic' ? '⏹ Stop' : '🎙️ Dikte'}</span>
                            </button>
                        </div>
                        <input
                            type="text"
                            value={topic}
                            onChange={(e) => setTopic(e.target.value)}
                            placeholder="Contoh: Eksperimen Perubahan Wujud Zat &amp; Kalor"
                            className="w-full rounded-xl border-slate-300 text-xs py-2 px-3 focus:border-indigo-500 focus:ring-indigo-500"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                            Durasi Mengajar (Jam Riil untuk Payroll) <span className="text-rose-500">*</span>
                        </label>
                        <input
                            type="number"
                            step="0.5"
                            min="0.5"
                            max="12"
                            value={durationHours}
                            onChange={(e) => setDurationHours(Number(e.target.value))}
                            className="w-full rounded-xl border-slate-300 text-xs py-2 px-3 focus:border-indigo-500 focus:ring-indigo-500 font-bold"
                            required
                        />
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                        <div className="flex items-center justify-between gap-2 mb-1">
                            <label className="block text-xs font-semibold text-slate-700">
                                Capaian Modul / Rangkuman Materi
                            </label>
                            <button
                                type="button"
                                onClick={() => toggleVoiceRecording('module_achievement')}
                                className={`inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-[11px] font-semibold transition cursor-pointer ${
                                    recordingTarget === 'module_achievement'
                                        ? 'bg-rose-600 text-white animate-pulse'
                                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                                }`}
                                title={
                                    recordingTarget === 'module_achievement'
                                        ? 'Stop Dikte'
                                        : 'Dikte Suara Capaian Modul'
                                }
                            >
                                <span>{recordingTarget === 'module_achievement' ? '⏹ Stop' : '🎙️ Dikte'}</span>
                            </button>
                        </div>
                        <textarea
                            rows={2}
                            value={moduleAchievement}
                            onChange={(e) => setModuleAchievement(e.target.value)}
                            placeholder="Rincian sub-topik, halaman modul yang tuntas, atau aktivitas..."
                            className="w-full rounded-xl border-slate-300 text-xs py-2 px-3 focus:border-indigo-500 focus:ring-indigo-500"
                        />
                    </div>
                    <div>
                        <div className="flex items-center justify-between gap-2 mb-1">
                            <label className="block text-xs font-semibold text-slate-700">
                                Kendala Pembelajaran &amp; Catatan Sarpras
                            </label>
                            <button
                                type="button"
                                onClick={() => toggleVoiceRecording('class_obstacles')}
                                className={`inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-[11px] font-semibold transition cursor-pointer ${
                                    recordingTarget === 'class_obstacles'
                                        ? 'bg-rose-600 text-white animate-pulse'
                                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                                }`}
                                title={
                                    recordingTarget === 'class_obstacles'
                                        ? 'Stop Dikte'
                                        : 'Dikte Suara Kendala Kelas'
                                }
                            >
                                <span>{recordingTarget === 'class_obstacles' ? '⏹ Stop' : '🎙️ Dikte'}</span>
                            </button>
                        </div>
                        <textarea
                            rows={2}
                            value={classObstacles}
                            onChange={(e) => setClassObstacles(e.target.value)}
                            placeholder="Catatan kendala alat peraga, cuaca, atau dinamika kelas..."
                            className="w-full rounded-xl border-slate-300 text-xs py-2 px-3 focus:border-indigo-500 focus:ring-indigo-500"
                        />
                    </div>
                </div>

                {/* Upload Foto Dokumentasi dengan Thumbnail Preview */}
                <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/80 space-y-2">
                    <label className="block text-xs font-semibold text-slate-700">
                        Unggah Foto Dokumentasi Kelas (Opsional, JPG/PNG maks 4MB)
                    </label>
                    <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                        <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handlePhotoChange(e.target.files?.[0] || null)}
                            className="text-xs text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 cursor-pointer"
                        />

                        {photoPreview && (
                            <div className="flex items-center gap-2">
                                <div className="w-12 h-12 rounded-lg overflow-hidden border border-indigo-200 shrink-0 shadow-2xs">
                                    <img src={photoPreview} alt="Preview" className="w-full h-full object-cover" />
                                </div>
                                <button
                                    type="button"
                                    onClick={() => handlePhotoChange(null)}
                                    className="text-[11px] text-rose-600 hover:text-rose-800 font-semibold underline cursor-pointer"
                                >
                                    Hapus Foto
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Bagian B: Mode Narasi Kelas (Speech-to-Text Multi-Siswa) */}
            <div className="bg-gradient-to-r from-indigo-50/90 to-purple-50/90 p-5 rounded-2xl border border-indigo-100 shadow-xs space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                        <h3 className="text-sm font-bold text-indigo-950 flex items-center gap-1.5">
                            <span>🎙️ Mode Narasi Kelas (Speech-to-Text Multi-Siswa)</span>
                        </h3>
                        <p className="text-xs text-indigo-700 mt-0.5">
                            Diktekan catatan kelas secara panjang. Sistem otomatis mengenali nama siswa yang disebut dan memetakan narasinya.
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={() => toggleVoiceRecording('class')}
                            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 shadow-xs cursor-pointer ${
                                recordingTarget === 'class'
                                    ? 'bg-rose-600 text-white animate-pulse'
                                    : 'bg-white hover:bg-indigo-50 text-indigo-700 border border-indigo-200'
                            }`}
                        >
                            <span>{recordingTarget === 'class' ? '⏹ Stop Rekam' : '🔴 Mulai Dikte Suara Kelas'}</span>
                        </button>
                        <button
                            type="button"
                            onClick={handleParseClassNarrative}
                            disabled={isParsingClass || !classNarrativeRaw.trim()}
                            className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold disabled:opacity-50 transition shadow-xs cursor-pointer"
                        >
                            {isParsingClass ? 'Memetakan...' : '⚡ Petakan ke Kartu Siswa'}
                        </button>
                    </div>
                </div>
                <textarea
                    rows={2}
                    value={classNarrativeRaw}
                    onChange={(e) => setClassNarrativeRaw(e.target.value)}
                    placeholder="Contoh: 'Budi hari ini sangat aktif bikin percobaan dan sudah mengerti materi. Sedangkan Siti masih perlu bimbingan karena belum paham rumus...'"
                    className="w-full rounded-xl border-indigo-200 bg-white/90 text-xs py-2 px-3 focus:ring-indigo-500"
                />
            </div>

            {/* Bagian C: Evaluasi Progres Siswa */}
            <div className="space-y-4">
                {/* Toolbar Pintar: Quick Fill, Toggle View, Cari Siswa */}
                <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <h3 className="text-sm font-bold text-slate-900">
                            B. Evaluasi Progres Siswa ({students.length} Anak)
                        </h3>
                        <span className="text-[11px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                            Bobot: {totalActiveWeight}%
                        </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        {/* Tombol Terapkan Nilai Standar Seluruh Kelas (1-Click) */}
                        <button
                            type="button"
                            onClick={handleApplyStandardToAll}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 text-xs font-semibold transition cursor-pointer shadow-2xs"
                            title="Isi seluruh siswa dengan nilai standar 85 / Paham Mandiri secara instan"
                        >
                            <span>✨ Isi Standar Semua Siswa (85)</span>
                        </button>

                        {/* Mode Tampilan Toggle (Compact vs Expanded) */}
                        <div className="flex rounded-xl bg-slate-100 p-0.5 border border-slate-200">
                            <button
                                type="button"
                                onClick={() => setViewMode('compact')}
                                className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition ${
                                    viewMode === 'compact'
                                        ? 'bg-white text-slate-900 shadow-2xs'
                                        : 'text-slate-500 hover:text-slate-800'
                                }`}
                            >
                                Ringkas
                            </button>
                            <button
                                type="button"
                                onClick={() => setViewMode('expanded')}
                                className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition ${
                                    viewMode === 'expanded'
                                        ? 'bg-white text-slate-900 shadow-2xs'
                                        : 'text-slate-500 hover:text-slate-800'
                                }`}
                            >
                                Rinci Semua
                            </button>
                        </div>

                        {/* Bilah Cari Siswa */}
                        <div className="relative">
                            <input
                                type="text"
                                value={studentSearch}
                                onChange={(e) => setStudentSearch(e.target.value)}
                                placeholder="Cari siswa..."
                                className="w-36 sm:w-44 text-xs rounded-xl border-slate-300 py-1.5 pl-7 pr-2 focus:ring-indigo-500 focus:border-indigo-500"
                            />
                            <svg className="w-3.5 h-3.5 text-slate-400 absolute left-2 top-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            </svg>
                        </div>
                    </div>
                </div>

                {/* Kartu Daftar Siswa */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {filteredStudents.map((st) => {
                        const ev = evaluations[st.id] || {
                            student_id: st.id,
                            student_name: st.name,
                            achievement_tag: 'paham_mandiri' as AchievementTag,
                            raw_voice_transcript: '',
                            formal_narrative: '',
                            comprehension_score: 85,
                            criteria_scores: {},
                        };
                        const isRec = recordingTarget === st.id;
                        const weightedScore = ev.comprehension_score ?? 85;
                        const isExpanded = viewMode === 'expanded' || !!expandedStudents[st.id];

                        return (
                            <div
                                key={st.id}
                                className={`bg-white rounded-2xl border transition shadow-xs ${
                                    isExpanded ? 'border-indigo-200 ring-1 ring-indigo-100 p-4 space-y-3.5' : 'border-slate-200/80 p-4 space-y-3'
                                }`}
                            >
                                {/* Baris Header Siswa */}
                                <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-2.5">
                                    <div>
                                        <div className="font-bold text-sm text-slate-900">{st.name}</div>
                                        <div className="text-[11px] text-slate-400">NIS: {st.nis}</div>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        {/* Skor Terbobot & Predikat */}
                                        <span className="inline-block px-2 py-0.5 rounded-lg text-xs font-black bg-indigo-50 text-indigo-700 border border-indigo-200 font-mono">
                                            {weightedScore} / 100
                                        </span>

                                        {/* Tombol Mikrofon per Siswa */}
                                        <button
                                            type="button"
                                            onClick={() => toggleVoiceRecording(st.id)}
                                            className={`p-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                                                isRec
                                                    ? 'bg-rose-600 text-white animate-pulse'
                                                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                                            }`}
                                            title={isRec ? 'Stop Rekam' : 'Dikte Suara Individu Siswa Ini'}
                                        >
                                            🎙️
                                        </button>

                                        {/* Tombol Toggle Expand (hanya saat mode compact) */}
                                        {viewMode === 'compact' && (
                                            <button
                                                type="button"
                                                onClick={() => toggleExpandStudent(st.id)}
                                                className={`px-2 py-1 rounded-lg text-[11px] font-semibold transition cursor-pointer ${
                                                    isExpanded
                                                        ? 'bg-indigo-100 text-indigo-800'
                                                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                                }`}
                                            >
                                                {isExpanded ? 'Tutup Poin ▲' : 'Rincian Poin ▼'}
                                            </button>
                                        )}
                                    </div>
                                </div>

                                {/* POIN-POIN EVALUASI BERBOBOT (Expanded / Accordion) */}
                                {isExpanded && activeCriteria.length > 0 && (
                                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-2.5">
                                        <div className="flex items-center justify-between text-[11px] font-bold text-slate-700">
                                            <span>📋 Penilaian Poin KBM:</span>
                                            <span className="text-[10px] text-slate-400 font-normal">
                                                Bobot terhitung otomatis
                                            </span>
                                        </div>

                                        <div className="space-y-2">
                                            {activeCriteria.map((criterion) => {
                                                const currentCritData =
                                                    ev.criteria_scores?.[criterion.id] || {
                                                        score: 85,
                                                        narrative: '',
                                                        notes: '',
                                                    };
                                                const currentCritScore = currentCritData.score;
                                                const currentCritNarrative = currentCritData.narrative || '';
                                                const critRecKey = `crit_${st.id}_${criterion.id}`;
                                                const isCritRec = recordingTarget === critRecKey;

                                                return (
                                                    <div
                                                        key={criterion.id}
                                                        className="bg-white p-2.5 rounded-xl border border-slate-200 text-xs space-y-1.5 shadow-2xs"
                                                    >
                                                        {/* Baris 1: Nama, Bobot, Presets, Input Nilai */}
                                                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 border-b border-slate-100 pb-1.5">
                                                            <div>
                                                                <span className="font-bold text-slate-800">
                                                                    {criterion.name}
                                                                </span>
                                                                <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-indigo-50 text-indigo-700 ml-1.5 border border-indigo-100">
                                                                    {criterion.weight}%
                                                                </span>
                                                            </div>

                                                            <div className="flex items-center gap-1.5">
                                                                {/* Presets Nilai Cepat */}
                                                                <div className="flex items-center gap-1">
                                                                    {[65, 75, 85, 95].map((presetScore) => (
                                                                        <button
                                                                            key={presetScore}
                                                                            type="button"
                                                                            onClick={() =>
                                                                                handleCriterionChange(
                                                                                    st.id,
                                                                                    criterion.id,
                                                                                    presetScore
                                                                                )
                                                                            }
                                                                            className={`px-1.5 py-0.5 rounded text-[10px] font-medium border transition cursor-pointer ${
                                                                                currentCritScore === presetScore
                                                                                    ? 'bg-indigo-600 text-white border-indigo-600 font-bold'
                                                                                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                                                                            }`}
                                                                        >
                                                                            {presetScore}
                                                                        </button>
                                                                    ))}
                                                                </div>

                                                                {/* Input Nilai Numerik */}
                                                                <div className="flex items-center gap-1">
                                                                    <input
                                                                        type="number"
                                                                        min="0"
                                                                        max="100"
                                                                        value={currentCritScore}
                                                                        onChange={(e) =>
                                                                            handleCriterionChange(
                                                                                st.id,
                                                                                criterion.id,
                                                                                Number(e.target.value)
                                                                            )
                                                                        }
                                                                        className="w-12 rounded-lg border-slate-300 text-xs font-bold text-center py-0.5 px-1"
                                                                    />
                                                                    <span className="text-[10px] text-slate-400">/100</span>
                                                                </div>
                                                            </div>
                                                        </div>

                                                        {/* Baris 2: Draf Narasi & Input */}
                                                        <div className="space-y-1">
                                                            <div className="flex items-center justify-between text-[10px]">
                                                                <span className="font-semibold text-slate-600">Catatan Khusus:</span>
                                                                <div className="flex items-center gap-1.5">
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => {
                                                                            const draft = generateDraftNarrative(
                                                                                criterion,
                                                                                currentCritScore,
                                                                                st.name
                                                                            );
                                                                            handleCriterionChange(
                                                                                st.id,
                                                                                criterion.id,
                                                                                undefined,
                                                                                draft
                                                                            );
                                                                        }}
                                                                        className="text-indigo-600 hover:text-indigo-800 font-semibold cursor-pointer"
                                                                    >
                                                                        ✨ Draf
                                                                    </button>
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => toggleVoiceRecording(critRecKey)}
                                                                        className={`px-1 py-0.2 rounded font-semibold transition cursor-pointer ${
                                                                            isCritRec
                                                                                ? 'bg-rose-600 text-white animate-pulse'
                                                                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                                                        }`}
                                                                    >
                                                                        🎙️ {isCritRec ? 'Rekam' : 'Dikte'}
                                                                    </button>
                                                                </div>
                                                            </div>
                                                            <input
                                                                type="text"
                                                                value={currentCritNarrative}
                                                                onChange={(e) =>
                                                                    handleCriterionChange(
                                                                        st.id,
                                                                        criterion.id,
                                                                        undefined,
                                                                        e.target.value
                                                                    )
                                                                }
                                                                placeholder={`Catatan capaian ${criterion.name}...`}
                                                                className="w-full rounded-lg border-slate-200 text-xs py-1 px-2.5 bg-slate-50/50 focus:bg-white focus:border-indigo-400"
                                                            />
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}

                                {/* Tag Predikat Capaian */}
                                <div className="flex items-center justify-between gap-1 pt-1">
                                    <span className="text-[11px] font-semibold text-slate-500">Predikat:</span>
                                    <div className="flex gap-1">
                                        {(Object.keys(TAG_META) as AchievementTag[]).map((tagKey) => {
                                            const meta = TAG_META[tagKey];
                                            const selected = ev.achievement_tag === tagKey;
                                            return (
                                                <button
                                                    key={tagKey}
                                                    type="button"
                                                    onClick={() =>
                                                        setEvaluations((prev) => ({
                                                            ...prev,
                                                            [st.id]: {
                                                                ...ev,
                                                                achievement_tag: tagKey,
                                                            },
                                                        }))
                                                    }
                                                    className={`px-2 py-0.5 rounded-lg text-[10px] font-semibold border transition cursor-pointer ${
                                                        selected
                                                            ? meta.activeCls
                                                            : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                                                    }`}
                                                >
                                                    {meta.label}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>

                                {/* Kompilasi Narasi Terbitan (Otomatis Terpadu) */}
                                <div className="p-3 rounded-xl bg-indigo-50/60 border border-indigo-100 space-y-1">
                                    <div className="flex items-center justify-between">
                                        <label className="block text-[11px] font-bold text-indigo-950">
                                            Rangkuman Terbitan Portal Orang Tua:
                                        </label>
                                        <span className="text-[9px] text-indigo-700 font-bold bg-white px-1.5 py-0.2 rounded border border-indigo-100">
                                            Otomatis
                                        </span>
                                    </div>
                                    <textarea
                                        rows={5}
                                        value={ev.formal_narrative}
                                        onChange={(e) =>
                                            setEvaluations((prev) => ({
                                                ...prev,
                                                [st.id]: {
                                                    ...ev,
                                                    formal_narrative: e.target.value,
                                                },
                                            }))
                                        }
                                        placeholder="Narasi kompilasi otomatis..."
                                        className="w-full min-h-[150px] rounded-lg border-indigo-200 bg-white text-xs text-slate-800 leading-relaxed focus:ring-indigo-500 py-1.5 px-2.5"
                                    />
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Tombol Simpan Jurnal */}
            <div className="flex justify-end pt-4 border-t border-slate-200">
                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-6 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-md transition disabled:opacity-50 flex items-center gap-2 cursor-pointer"
                >
                    <span>{isSubmitting ? 'Menyimpan & Menerbitkan...' : 'Simpan Jurnal & Terbitkan Evaluasi Siswa'}</span>
                </button>
            </div>
        </form>
    );
}

