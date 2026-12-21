import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { PageProps } from '@/types';
import { canAny, hasRole } from '@/Utils/authorization';
import { Head, Link, router, usePage } from '@inertiajs/react';
import axios from 'axios';
import React, { FormEvent, useEffect, useRef, useState } from 'react';
import EvaluationCriteriaTab from './Partials/EvaluationCriteriaTab';
import JournalHistoryTab from './Partials/JournalHistoryTab';
import JournalInputTab, {
    AchievementTag,
    EvaluationFormState,
} from './Partials/JournalInputTab';
import ProgressHierarchyTab from './Partials/ProgressHierarchyTab';

export interface ClassItem {
    id: number;
    name: string;
    grade_level?: { id: number; name: string } | null;
}

export interface SubjectItem {
    id: number;
    code: string;
    name: string;
}

export interface StudentItem {
    id: number;
    nis: string;
    nisn: string | null;
    name: string;
    gender: string;
}

export interface EvaluationCriterionItem {
    id: number;
    name: string;
    code: string | null;
    weight: number;
    description: string | null;
    default_narrative_template: string | null;
    order: number;
    is_active: boolean;
}

export interface Props {
    classes: ClassItem[];
    subjects: SubjectItem[];
    students: StudentItem[];
    recentJournals: any[];
    classReportPreview: {
        daily_feed: any[];
        weekly_compilation: any[];
        monthly_summary: any[];
    };
    previewStudent: StudentItem | null;
    evaluationCriteria: EvaluationCriterionItem[];
    lockedSession?: {
        is_locked: boolean;
        teaching_schedule_id: number | null;
        schedule_label?: string;
        teacher_name?: string | null;
    };
    filters: {
        school_class_id: number | null;
        subject_id: number | null;
        journal_date: string;
        student_id?: number | null;
    };
}

export default function TeachingJournalIndex({
    classes,
    subjects,
    students,
    recentJournals,
    classReportPreview,
    previewStudent,
    evaluationCriteria = [],
    lockedSession,
    filters,
}: Props) {
    const isClassLocked = Boolean(lockedSession?.is_locked);
    const { auth, activeTemplate } = usePage<PageProps>().props;
    const isFm27 = activeTemplate?.slug === 'fm27' || activeTemplate?.layout_shell === 'dual-topbar-widescreen';
    const user = auth?.user;
    const canManageCriteria =
        hasRole(user, 'Superadmin') ||
        hasRole(user, 'Admin') ||
        canAny(user, ['settings.manage', 'academic.manage', 'grades.manage']);

    const [activeTab, setActiveTab] = useState<'form' | 'history' | 'hierarchy' | 'criteria'>('form');
    const [classId, setClassId] = useState<number>(filters.school_class_id || classes[0]?.id || 0);
    const [subjectId, setSubjectId] = useState<number>(filters.subject_id || subjects[0]?.id || 0);
    const [journalDate, setJournalDate] = useState<string>(filters.journal_date);
    const [durationHours, setDurationHours] = useState<number>(2);
    const [topic, setTopic] = useState<string>('');
    const [moduleAchievement, setModuleAchievement] = useState<string>('');
    const [classObstacles, setClassObstacles] = useState<string>('');
    const [photoFile, setPhotoFile] = useState<File | null>(null);
    const [classNarrativeRaw, setClassNarrativeRaw] = useState<string>('');

    const [evaluations, setEvaluations] = useState<Record<number, EvaluationFormState>>({});
    const [recordingTarget, setRecordingTarget] = useState<'class' | number | string | null>(null);
    const [isParsingClass, setIsParsingClass] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

    const recognitionRef = useRef<any>(null);

    useEffect(() => {
        setClassId(filters.school_class_id || classes[0]?.id || 0);
        setSubjectId(filters.subject_id || subjects[0]?.id || 0);
        setJournalDate(filters.journal_date);
    }, [filters.school_class_id, filters.subject_id, filters.journal_date]);

    useEffect(() => {
        return () => {
            try {
                recognitionRef.current?.stop();
            } catch {
                // ignore stop error
            }
        };
    }, []);

    // Kriteria aktif
    const activeCriteria = evaluationCriteria.filter((c) => c.is_active);
    const totalActiveWeight = activeCriteria.reduce((sum, c) => sum + Number(c.weight), 0);

    // Helper: Buat draf narasi per poin kriteria
    const generateDraftNarrative = (
        criterion: EvaluationCriterionItem,
        score: number,
        studentName: string
    ): string => {
        const template = criterion.default_narrative_template?.trim();
        const displayName = studentName || 'Siswa';
        if (template) {
            return template
                .replace(/:student|\{student\}/g, displayName)
                .replace(/:criterion|\{criterion\}/g, criterion.name)
                .replace(/:score|\{score\}/g, String(score));
        }
        if (score >= 90) {
            return `Ananda ${displayName} menunjukkan capaian ${criterion.name} yang sangat baik, konsisten, dan melampaui target pembelajaran.`;
        }
        if (score >= 75) {
            return `Ananda ${displayName} menunjukkan capaian ${criterion.name} yang baik dan memenuhi standar kompetensi yang diharapkan.`;
        }
        return `Ananda ${displayName} masih memerlukan pendampingan dan latihan tambahan untuk meningkatkan aspek ${criterion.name}.`;
    };

    // Helper: Kompilasi seluruh narasi per kriteria menjadi narasi formal terpadu
    const compileOverallNarrative = (
        criteriaScores: Record<number, { score: number; narrative: string; notes?: string }>,
        criteriaList: EvaluationCriterionItem[]
    ): string => {
        const parts: string[] = [];
        criteriaList.forEach((c) => {
            const item = criteriaScores[c.id];
            if (item && item.narrative && item.narrative.trim()) {
                parts.push(`[${c.name}]: ${item.narrative.trim()}`);
            }
        });
        return parts.join(' ');
    };

    const buildDefaultEvaluations = (): Record<number, EvaluationFormState> => {
        const nextMap: Record<number, EvaluationFormState> = {};

        students.forEach((st) => {
            const defaultCriteriaMap: Record<number, { score: number; narrative: string; notes?: string }> = {};

            activeCriteria.forEach((c) => {
                const initialScore = 85;
                defaultCriteriaMap[c.id] = {
                    score: initialScore,
                    narrative: generateDraftNarrative(c, initialScore, st.name),
                    notes: '',
                };
            });

            const initialCompiled = compileOverallNarrative(defaultCriteriaMap, activeCriteria);

            nextMap[st.id] = {
                student_id: st.id,
                student_name: st.name,
                achievement_tag: 'paham_mandiri',
                raw_voice_transcript: '',
                formal_narrative: initialCompiled,
                comprehension_score: 85,
                criteria_scores: defaultCriteriaMap,
            };
        });

        return nextMap;
    };

    // Sinkronisasi data siswa ke form saat kelas berubah
    useEffect(() => {
        setEvaluations(buildDefaultEvaluations());
    }, [students, evaluationCriteria]);

    // Ganti filter dengan proteksi draf belum tersimpan
    const handleFilterChange = (newClassId: number, newSubjectId: number, newDate: string) => {
        if (topic.trim() || classNarrativeRaw.trim()) {
            if (!confirm('Anda memiliki draf jurnal yang sedang dikerjakan. Berganti filter akan memperbarui daftar siswa. Lanjutkan?')) {
                return;
            }
        }

        setClassId(newClassId);
        setSubjectId(newSubjectId);
        setJournalDate(newDate);
        if (isClassLocked && lockedSession?.teaching_schedule_id) {
            router.get(
                route('teaching-sessions.journal', lockedSession.teaching_schedule_id),
                {
                    date: newDate,
                    student_id: filters.student_id,
                },
                { preserveState: true, preserveScroll: true }
            );
            return;
        }
        router.get(
            route('teaching-journals.index'),
            {
                school_class_id: newClassId,
                subject_id: newSubjectId,
                journal_date: newDate,
                student_id: filters.student_id,
            },
            { preserveState: true, preserveScroll: true }
        );
    };

    // Pilih siswa di Tab Hierarki
    const handleSelectHierarchyStudent = (studentId: number) => {
        if (isClassLocked && lockedSession?.teaching_schedule_id) {
            router.get(
                route('teaching-sessions.journal', lockedSession.teaching_schedule_id),
                {
                    date: journalDate,
                    student_id: studentId,
                },
                { preserveState: true, preserveScroll: true }
            );
            return;
        }
        router.get(
            route('teaching-journals.index'),
            {
                school_class_id: classId,
                subject_id: subjectId,
                journal_date: journalDate,
                student_id: studentId,
            },
            { preserveState: true, preserveScroll: true }
        );
    };

    // Fungsi pengubahan skor & narasi per kriteria
    const handleCriterionChange = (
        studentId: number,
        criterionId: number,
        newScore?: number,
        newNarrative?: string,
        notes?: string
    ) => {
        setEvaluations((prev) => {
            const current = prev[studentId];
            if (!current) return prev;

            const prevCrit = current.criteria_scores?.[criterionId];
            const critObj = activeCriteria.find((c) => c.id === criterionId);

            const scoreVal =
                newScore !== undefined
                    ? Math.max(0, Math.min(100, newScore))
                    : (prevCrit?.score ?? 85);

            const narrativeVal =
                newNarrative !== undefined
                    ? newNarrative
                    : (prevCrit?.narrative ?? (critObj ? generateDraftNarrative(critObj, scoreVal, current.student_name) : ''));

            const nextCriteriaScores = {
                ...(current.criteria_scores || {}),
                [criterionId]: {
                    score: scoreVal,
                    narrative: narrativeVal,
                    notes: notes !== undefined ? notes : current.criteria_scores?.[criterionId]?.notes || '',
                },
            };

            let totalWeighted = 0;
            let totalWeight = 0;

            activeCriteria.forEach((c) => {
                const val = nextCriteriaScores[c.id]?.score ?? 85;
                const w = Number(c.weight) || 1;
                totalWeighted += val * w;
                totalWeight += w;
            });

            const weightedScore = totalWeight > 0 ? Math.round(totalWeighted / totalWeight) : 85;
            let nextTag: AchievementTag = 'paham_mandiri';
            if (weightedScore >= 90) nextTag = 'sangat_aktif';
            else if (weightedScore >= 75) nextTag = 'paham_mandiri';
            else nextTag = 'perlu_bimbingan';

            const compiled = compileOverallNarrative(nextCriteriaScores, activeCriteria);

            return {
                ...prev,
                [studentId]: {
                    ...current,
                    criteria_scores: nextCriteriaScores,
                    comprehension_score: weightedScore,
                    achievement_tag: nextTag,
                    formal_narrative: compiled,
                },
            };
        });
    };

    // Speech-to-Text (wajib sinkron di dalam event klik agar tidak diblokir Safari/Mobile)
    const toggleVoiceRecording = (target: 'class' | number | string) => {
        if (recordingTarget === target) {
            try {
                recognitionRef.current?.stop();
            } catch {
                // ignore
            }
            setRecordingTarget(null);
            return;
        }

        const SpeechRecognition =
            (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

        if (!SpeechRecognition) {
            setStatusMessage({
                type: 'error',
                text: 'Browser Anda belum mendukung Web Speech API. Gunakan Google Chrome / Safari terbaru, atau pakai tombol mikrofon pada keyboard HP langsung di kolom teks.',
            });
            return;
        }

        if (typeof window !== 'undefined' && !window.isSecureContext) {
            setStatusMessage({
                type: 'error',
                text: 'Akses mikrofon browser diblokir karena halaman dibuka lewat HTTP (bukan HTTPS). Buka melalui domain HTTPS atau gunakan tombol mic di keyboard HP.',
            });
            return;
        }

        // Batalkan sesi sebelumnya secara langsung agar tidak bentrok dengan recognizer baru
        if (recognitionRef.current) {
            const prev = recognitionRef.current;
            recognitionRef.current = null;
            try {
                prev.abort();
            } catch {
                // ignore
            }
        }

        const isMobileDevice = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '');
        const recognition = new SpeechRecognition();
        recognition.lang = 'id-ID';
        recognition.continuous = !isMobileDevice;
        recognition.interimResults = true;

        let pendingInterim = '';

        const appendTranscriptChunk = (chunkText: string) => {
            const cleanChunk = chunkText.trim();
            if (!cleanChunk) return;

            if (target === 'class') {
                setClassNarrativeRaw((prev) => (prev ? `${prev} ${cleanChunk}` : cleanChunk));
            } else if (target === 'topic') {
                setTopic((prev) => (prev ? `${prev} ${cleanChunk}` : cleanChunk));
            } else if (target === 'module_achievement') {
                setModuleAchievement((prev) => (prev ? `${prev} ${cleanChunk}` : cleanChunk));
            } else if (target === 'class_obstacles') {
                setClassObstacles((prev) => (prev ? `${prev} ${cleanChunk}` : cleanChunk));
            } else if (typeof target === 'string' && target.startsWith('crit_')) {
                const parts = target.split('_');
                const sId = Number(parts[1]);
                const cId = Number(parts[2]);
                setEvaluations((prev) => {
                    const curr = prev[sId];
                    if (!curr) return prev;
                    const prevCritNarrative = curr.criteria_scores?.[cId]?.narrative || '';
                    const updated = prevCritNarrative ? `${prevCritNarrative} ${cleanChunk}` : cleanChunk;
                    const nextCriteriaScores = {
                        ...(curr.criteria_scores || {}),
                        [cId]: {
                            ...(curr.criteria_scores?.[cId] || { score: 85, notes: '' }),
                            narrative: updated,
                        },
                    };
                    return {
                        ...prev,
                        [sId]: {
                            ...curr,
                            criteria_scores: nextCriteriaScores,
                            formal_narrative: compileOverallNarrative(nextCriteriaScores, activeCriteria),
                        },
                    };
                });
            } else if (typeof target === 'number') {
                setEvaluations((prev) => {
                    const curr = prev[target];
                    if (!curr) return prev;
                    const updatedRaw = curr.raw_voice_transcript
                        ? `${curr.raw_voice_transcript} ${cleanChunk}`
                        : cleanChunk;
                    const updatedFormal = curr.formal_narrative
                        ? `${curr.formal_narrative} ${cleanChunk}`
                        : cleanChunk;
                    return {
                        ...prev,
                        [target]: {
                            ...curr,
                            raw_voice_transcript: updatedRaw,
                            formal_narrative: updatedFormal,
                        },
                    };
                });
            }
        };

        recognition.onresult = (event: any) => {
            if (recognitionRef.current !== recognition) return;
            let finalChunk = '';
            let interimChunk = '';
            for (let i = event.resultIndex; i < event.results.length; i++) {
                const text = event.results[i][0]?.transcript || '';
                if (event.results[i].isFinal) {
                    finalChunk += text + ' ';
                } else {
                    interimChunk += text + ' ';
                }
            }
            if (finalChunk.trim()) {
                pendingInterim = '';
                appendTranscriptChunk(finalChunk);
            } else {
                pendingInterim = interimChunk.trim();
            }
        };

        recognition.onerror = (event: any) => {
            if (recognitionRef.current !== recognition) return;
            const errCode = event?.error || 'unknown';
            const errorMessages: Record<string, string> = {
                'not-allowed': 'Izin mikrofon ditolak. Pastikan halaman dibuka lewat HTTPS dan aktifkan izin Mikrofon di Pengaturan Aplikasi Browser pada HP Anda (atau gunakan tombol mic di keyboard HP).',
                'service-not-allowed': 'Layanan pengenalan suara diblokir oleh browser/perangkat. Gunakan tombol mikrofon pada keyboard HP (Gboard / iOS) sebagai alternatif.',
                'audio-capture': 'Mikrofon tidak ditemukan atau sedang dipakai aplikasi lain.',
                'no-speech': 'Tidak ada suara yang terdeteksi. Silakan coba bicara lebih dekat ke mikrofon.',
                network: 'Gagal terhubung ke layanan pengenalan suara (periksa koneksi internet atau gunakan Chrome/Edge).',
            };
            if (errCode !== 'aborted') {
                setStatusMessage({
                    type: 'error',
                    text: errorMessages[errCode] || `Gagal menjalankan dikte suara (${errCode}).`,
                });
            }
            pendingInterim = '';
            recognitionRef.current = null;
            setRecordingTarget(null);
        };
        recognition.onend = () => {
            if (recognitionRef.current === recognition) {
                if (pendingInterim) {
                    appendTranscriptChunk(pendingInterim);
                    pendingInterim = '';
                }
                recognitionRef.current = null;
                setRecordingTarget(null);
            }
        };

        recognitionRef.current = recognition;
        try {
            setStatusMessage(null);
            setRecordingTarget(target);
            recognition.start();
        } catch (err: any) {
            if (recognitionRef.current === recognition) {
                recognitionRef.current = null;
                setRecordingTarget(null);
            }
            setStatusMessage({
                type: 'error',
                text: `Tidak dapat memulai dikte suara: ${err?.message || 'pastikan izin mikrofon aktif.'}`,
            });
        }
    };

    // Mode Narasi Kelas: Petakan Otomatis
    const handleParseClassNarrative = async () => {
        if (!classNarrativeRaw.trim() || !classId) return;
        setIsParsingClass(true);
        setStatusMessage(null);
        try {
            const res = await axios.post(route('teaching-journals.parse-narrative'), {
                school_class_id: classId,
                narrative: classNarrativeRaw,
            });
            const mapped: Array<{
                student_id: number;
                achievement_tag: AchievementTag;
                raw_voice_transcript: string;
                formal_narrative: string;
                comprehension_score?: number;
            }> = res.data.mapped_evaluations || [];

            setEvaluations((prev) => {
                const updated = { ...prev };
                mapped.forEach((item) => {
                    if (updated[item.student_id]) {
                        updated[item.student_id] = {
                            ...updated[item.student_id],
                            achievement_tag: item.achievement_tag,
                            raw_voice_transcript: item.raw_voice_transcript,
                            formal_narrative: item.formal_narrative,
                            comprehension_score: item.comprehension_score ?? updated[item.student_id].comprehension_score,
                        };
                    }
                });
                return updated;
            });

            setStatusMessage({
                type: 'success',
                text: `Berhasil memetakan narasi kelas secara otomatis ke ${mapped.length} siswa dan merapikannya menjadi bahasa evaluasi formal.`,
            });
        } catch (err: any) {
            setStatusMessage({
                type: 'error',
                text: err?.response?.data?.message || 'Gagal memetakan narasi kelas secara otomatis. Silakan coba lagi.',
            });
        } finally {
            setIsParsingClass(false);
        }
    };

    // Simpan Jurnal Mengajar & Evaluasi Siswa
    const handleSubmitJournal = (e: FormEvent) => {
        e.preventDefault();
        if (!classId || !subjectId || !topic.trim()) return;

        setIsSubmitting(true);
        const formData = new FormData();
        formData.append('school_class_id', String(classId));
        formData.append('subject_id', String(subjectId));
        if (lockedSession?.teaching_schedule_id) {
            formData.append('teaching_schedule_id', String(lockedSession.teaching_schedule_id));
        }
        formData.append('journal_date', journalDate);
        formData.append('duration_hours', String(durationHours));
        formData.append('topic', topic);
        formData.append('module_achievement', moduleAchievement);
        formData.append('class_obstacles', classObstacles);
        formData.append('class_narrative_raw', classNarrativeRaw);
        if (photoFile) {
            formData.append('documentation_photo', photoFile);
        }

        Object.values(evaluations).forEach((ev, idx) => {
            formData.append(`evaluations[${idx}][student_id]`, String(ev.student_id));
            formData.append(`evaluations[${idx}][achievement_tag]`, ev.achievement_tag);
            formData.append(`evaluations[${idx}][raw_voice_transcript]`, ev.raw_voice_transcript);
            formData.append(`evaluations[${idx}][formal_narrative]`, ev.formal_narrative);
            if (ev.comprehension_score !== undefined) {
                formData.append(`evaluations[${idx}][comprehension_score]`, String(ev.comprehension_score));
            }

            if (ev.criteria_scores) {
                Object.entries(ev.criteria_scores).forEach(([cId, cData], cIdx) => {
                    formData.append(`evaluations[${idx}][criteria_scores][${cIdx}][evaluation_criterion_id]`, cId);
                    formData.append(`evaluations[${idx}][criteria_scores][${cIdx}][score]`, String(cData.score));
                    if (cData.narrative) {
                        formData.append(`evaluations[${idx}][criteria_scores][${cIdx}][narrative]`, cData.narrative);
                    }
                    if (cData.notes) {
                        formData.append(`evaluations[${idx}][criteria_scores][${cIdx}][notes]`, cData.notes);
                    }
                });
            }
        });

        router.post(route('teaching-journals.store'), formData, {
            preserveScroll: true,
            onFinish: () => setIsSubmitting(false),
            onError: (errors) => {
                const firstErr = Object.values(errors)[0];
                setStatusMessage({
                    type: 'error',
                    text: firstErr ? String(firstErr) : 'Gagal menyimpan jurnal mengajar. Periksa kembali isian form Anda.',
                });
            },
            onSuccess: () => {
                setTopic('');
                setModuleAchievement('');
                setClassObstacles('');
                setPhotoFile(null);
                setClassNarrativeRaw('');
                setEvaluations(buildDefaultEvaluations());
                setStatusMessage({
                    type: 'success',
                    text: 'Jurnal KBM & Evaluasi Siswa berhasil disimpan dan disinkronkan ke Portal Orang Tua.',
                });
            },
        });
    };

    // Hapus Jurnal Mengajar
    const handleDeleteJournal = (journal: any) => {
        if (!confirm(`Hapus jurnal topik "${journal.topic}" tanggal ${journal.journal_date}? Tindakan ini tidak dapat dibatalkan.`)) {
            return;
        }

        router.delete(route('teaching-journals.destroy', journal.id), {
            preserveScroll: true,
            onSuccess: () => {
                setStatusMessage({ type: 'success', text: 'Jurnal mengajar berhasil dihapus.' });
            },
        });
    };

    const canDeleteJournal = (journal: any) => {
        if (!user) return false;
        if (hasRole(user, 'Superadmin') || hasRole(user, 'Admin')) return true;
        const employeeId = (user as any)?.employee?.id;
        return employeeId && Number(journal.employee_id) === Number(employeeId);
    };

    return (
        <AuthenticatedLayout
            header={
                isFm27 ? undefined : (
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                        <div className="flex items-center gap-2">
                            <h2 className="text-xl font-bold text-slate-900">
                                Jurnal Mengajar &amp; Evaluasi Siswa Berbobot
                            </h2>
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-indigo-50 text-indigo-700 border border-indigo-100">
                                Multi-Poin Kriteria
                            </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">
                            Dokumentasi kelas harian, dikte evaluasi suara instan, penilaian poin terbobot, dan kompilasi otomatis laporan.
                        </p>
                    </div>
                </div>
                )
            }
        >
            <Head title="Jurnal Mengajar & Evaluasi Siswa" />

            <div className={isFm27 ? 'flex-1 flex flex-col gap-2 min-h-0 h-full select-none' : 'py-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6'}>
                {isClassLocked && (
                    <div className="rounded-xl border border-indigo-200 bg-indigo-50/80 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-2 font-semibold text-indigo-900">
                            <span>🔒</span>
                            <span>
                                Jurnal Khusus Sesi Jadwal: {classes[0]?.name || '-'} — {subjects[0]?.name || '-'}
                                {lockedSession?.schedule_label ? ` (${lockedSession.schedule_label})` : ''}
                            </span>
                        </div>
                        {lockedSession?.teaching_schedule_id && (
                            <Link
                                href={route('teaching-sessions.show', { schedule: lockedSession.teaching_schedule_id, date: journalDate })}
                                className="font-bold text-indigo-700 hover:text-indigo-900 underline"
                            >
                                ← Kembali ke Ruang Mengajar
                            </Link>
                        )}
                    </div>
                )}

                {/* Filter Bar: Kelas, Mata Pelajaran, Tanggal */}
                <div className={isFm27
                    ? 'fm-panel p-2 shrink-0 grid grid-cols-1 sm:grid-cols-4 gap-2 items-end'
                    : 'bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs grid grid-cols-1 sm:grid-cols-3 gap-4'
                }>
                    {isFm27 && (
                        <div className="flex items-center h-full">
                            <span className="text-[11px] font-extrabold text-blue-700 uppercase">
                                📓 JURNAL MENGAJAR &amp; EVALUASI
                            </span>
                        </div>
                    )}
                    <div>
                        <label className={`block font-semibold text-slate-700 ${isFm27 ? 'text-[10px] uppercase mb-0.5' : 'text-xs mb-1'}`}>
                            Kelas / Rombel {isClassLocked && <span className="text-indigo-600">(Terkunci)</span>}
                        </label>
                        <select
                            value={classId}
                            disabled={isClassLocked}
                            onChange={(e) => handleFilterChange(Number(e.target.value), subjectId, journalDate)}
                            className={`w-full border-slate-300 text-xs focus:ring-indigo-500 ${isClassLocked ? 'bg-slate-100 text-slate-600 cursor-not-allowed' : ''} ${isFm27 ? 'rounded-sm py-1 px-2 text-[11px] bg-white' : 'rounded-xl py-2 px-3'}`}
                        >
                            {classes.map((c) => (
                                <option key={c.id} value={c.id}>
                                    {c.name}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className={`block font-semibold text-slate-700 ${isFm27 ? 'text-[10px] uppercase mb-0.5' : 'text-xs mb-1'}`}>
                            Mata Pelajaran / Modul {isClassLocked && <span className="text-indigo-600">(Terkunci)</span>}
                        </label>
                        <select
                            value={subjectId}
                            disabled={isClassLocked}
                            onChange={(e) => handleFilterChange(classId, Number(e.target.value), journalDate)}
                            className={`w-full border-slate-300 text-xs focus:ring-indigo-500 ${isClassLocked ? 'bg-slate-100 text-slate-600 cursor-not-allowed' : ''} ${isFm27 ? 'rounded-sm py-1 px-2 text-[11px] bg-white' : 'rounded-xl py-2 px-3'}`}
                        >
                            {subjects.map((s) => (
                                <option key={s.id} value={s.id}>
                                    [{s.code}] {s.name}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className={`block font-semibold text-slate-700 ${isFm27 ? 'text-[10px] uppercase mb-0.5' : 'text-xs mb-1'}`}>Tanggal Sesi KBM</label>
                        <input
                            type="date"
                            value={journalDate}
                            onChange={(e) => handleFilterChange(classId, subjectId, e.target.value)}
                            className={`w-full border-slate-300 text-xs focus:ring-indigo-500 ${isFm27 ? 'rounded-sm py-1 px-2 text-[11px] bg-white' : 'rounded-xl py-2 px-3'}`}
                        />
                    </div>
                </div>

                {/* Navigasi Tab */}
                <div className={isFm27
                    ? 'fm-panel p-1.5 shrink-0 flex flex-wrap gap-1.5'
                    : 'flex flex-wrap gap-2 border-b border-slate-200 pb-2'
                }>
                    <button
                        type="button"
                        onClick={() => setActiveTab('form')}
                        className={`font-semibold transition cursor-pointer ${
                            isFm27
                                ? `px-2.5 py-1 rounded-sm text-[11px] font-bold uppercase border ${activeTab === 'form' ? 'bg-slate-800 text-white border-slate-900' : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'}`
                                : `px-4 py-2 rounded-xl text-xs ${activeTab === 'form' ? 'bg-indigo-600 text-white shadow-xs' : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'}`
                        }`}
                    >
                        1. Input Jurnal KBM &amp; Evaluasi Siswa ({students.length} Siswa)
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveTab('history')}
                        className={`font-semibold transition cursor-pointer ${
                            isFm27
                                ? `px-2.5 py-1 rounded-sm text-[11px] font-bold uppercase border ${activeTab === 'history' ? 'bg-slate-800 text-white border-slate-900' : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'}`
                                : `px-4 py-2 rounded-xl text-xs ${activeTab === 'history' ? 'bg-indigo-600 text-white shadow-xs' : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'}`
                        }`}
                    >
                        2. Riwayat Jurnal &amp; Dokumentasi ({recentJournals.length})
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveTab('hierarchy')}
                        className={`font-semibold transition cursor-pointer ${
                            isFm27
                                ? `px-2.5 py-1 rounded-sm text-[11px] font-bold uppercase border ${activeTab === 'hierarchy' ? 'bg-slate-800 text-white border-slate-900' : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'}`
                                : `px-4 py-2 rounded-xl text-xs ${activeTab === 'hierarchy' ? 'bg-indigo-600 text-white shadow-xs' : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'}`
                        }`}
                    >
                        3. Hierarki Laporan Progres Otomatis
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveTab('criteria')}
                        className={`font-semibold transition flex items-center gap-1.5 cursor-pointer ${
                            isFm27
                                ? `px-2.5 py-1 rounded-sm text-[11px] font-bold uppercase border ${activeTab === 'criteria' ? 'bg-slate-800 text-white border-slate-900' : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'}`
                                : `px-4 py-2 rounded-xl text-xs ${activeTab === 'criteria' ? 'bg-indigo-600 text-white shadow-xs' : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'}`
                        }`}
                    >
                        <span>4. Poin Evaluasi Siswa ({evaluationCriteria.length})</span>
                        {totalActiveWeight > 0 && (
                            <span
                                className={`px-1.5 py-0.2 rounded text-[10px] font-bold ${
                                    activeTab === 'criteria'
                                        ? 'bg-indigo-800 text-indigo-100'
                                        : totalActiveWeight === 100
                                        ? 'bg-emerald-50 text-emerald-700'
                                        : 'bg-amber-50 text-amber-700'
                                }`}
                            >
                                {totalActiveWeight}%
                            </span>
                        )}
                    </button>
                </div>

                {statusMessage && (
                    <div className={isFm27
                        ? `fm-panel px-3 py-1.5 text-xs font-bold flex items-center justify-between shrink-0 ${
                              statusMessage.type === 'error'
                                  ? 'bg-rose-100 border-rose-400 text-rose-800'
                                  : 'bg-emerald-100 border-emerald-400 text-emerald-800'
                          }`
                        : `p-3.5 rounded-xl border text-xs font-medium flex items-center justify-between ${
                              statusMessage.type === 'error'
                                  ? 'bg-rose-50 border-rose-200 text-rose-800'
                                  : 'bg-emerald-50 border-emerald-200 text-emerald-800'
                          }`
                    }>
                        <span>{statusMessage.text}</span>
                        <button
                            type="button"
                            onClick={() => setStatusMessage(null)}
                            className={`font-bold ml-2 cursor-pointer ${
                                statusMessage.type === 'error'
                                    ? 'text-rose-600 hover:text-rose-800'
                                    : 'text-emerald-600 hover:text-emerald-800'
                            }`}
                        >
                            &times;
                        </button>
                    </div>
                )}

                <div className={isFm27 ? 'flex-1 min-h-0 overflow-y-auto pr-0.5' : ''}>

                {/* TAB 1: FORM JURNAL KBM & EVALUASI SISWA */}
                {activeTab === 'form' && (
                    <JournalInputTab
                        topic={topic}
                        setTopic={setTopic}
                        durationHours={durationHours}
                        setDurationHours={setDurationHours}
                        moduleAchievement={moduleAchievement}
                        setModuleAchievement={setModuleAchievement}
                        classObstacles={classObstacles}
                        setClassObstacles={setClassObstacles}
                        photoFile={photoFile}
                        setPhotoFile={setPhotoFile}
                        classNarrativeRaw={classNarrativeRaw}
                        setClassNarrativeRaw={setClassNarrativeRaw}
                        evaluations={evaluations}
                        setEvaluations={setEvaluations}
                        students={students}
                        activeCriteria={activeCriteria}
                        totalActiveWeight={totalActiveWeight}
                        recordingTarget={recordingTarget}
                        toggleVoiceRecording={toggleVoiceRecording}
                        isParsingClass={isParsingClass}
                        handleParseClassNarrative={handleParseClassNarrative}
                        handleCriterionChange={handleCriterionChange}
                        generateDraftNarrative={generateDraftNarrative}
                        compileOverallNarrative={compileOverallNarrative}
                        onSubmit={handleSubmitJournal}
                        isSubmitting={isSubmitting}
                    />
                )}

                {/* TAB 2: RIWAYAT JURNAL MENGAJAR (TABEL BERSIH & MODAL DETAIL) */}
                {activeTab === 'history' && (
                    <JournalHistoryTab
                        recentJournals={recentJournals}
                        onDeleteJournal={handleDeleteJournal}
                        canDeleteJournal={canDeleteJournal}
                    />
                )}

                {/* TAB 3: HIERARKI LAPORAN PROGRES OTOMATIS */}
                {activeTab === 'hierarchy' && (
                    <ProgressHierarchyTab
                        students={students}
                        selectedStudentId={previewStudent?.id || null}
                        onSelectStudent={handleSelectHierarchyStudent}
                        classReportPreview={classReportPreview}
                        previewStudent={previewStudent}
                    />
                )}

                {/* TAB 4: PENGATURAN POIN EVALUASI SISWA */}
                {activeTab === 'criteria' && (
                    <EvaluationCriteriaTab
                        evaluationCriteria={evaluationCriteria}
                        canManageCriteria={Boolean(canManageCriteria)}
                        onSuccess={(msg) => setStatusMessage({ type: 'success', text: msg })}
                    />
                )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
