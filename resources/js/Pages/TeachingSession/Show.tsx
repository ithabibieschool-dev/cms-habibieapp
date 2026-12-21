import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { PageProps, SubjectTopicOption, TeachingScheduleItem } from '@/types';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { FormEventHandler, useEffect, useMemo, useState } from 'react';

type AttendanceStatus = 'hadir' | 'terlambat' | 'izin' | 'sakit' | 'alpa';

interface SheetStudentRow {
    id: number;
    student_id?: number;
    nisn?: string | null;
    nis?: string | null;
    name: string;
    gender?: string | null;
    learning_type?: string | null;
    enrollment_type?: string | null;
    attendance?: {
        id: number;
        status: AttendanceStatus;
        check_in?: string | null;
        notes?: string | null;
        session_name?: string | null;
    } | null;
    status?: AttendanceStatus | null;
    check_in?: string | null;
    notes?: string | null;
}

const getStudentId = (s: SheetStudentRow): number => s.student_id ?? s.id;
const getStudentStatus = (s: SheetStudentRow): AttendanceStatus | null =>
    s.attendance?.status ?? s.status ?? null;
const getStudentNotes = (s: SheetStudentRow): string =>
    s.attendance?.notes ?? s.notes ?? '';

interface SheetData {
    students: SheetStudentRow[];
    summary?: Record<string, number>;
}

interface WeeklyTopicRecord {
    id: number;
    teaching_schedule_id: number;
    week_start_date: string;
    subject_topic_id?: number | null;
    topic: string;
    notes?: string | null;
}

interface JournalEvaluationRecord {
    id: number;
    student_id: number;
    achievement_tag: 'paham_mandiri' | 'perlu_bimbingan' | 'sangat_aktif';
    formal_narrative?: string | null;
    comprehension_score?: number | null;
    student?: { id: number; name: string; nis?: string | null } | null;
}

interface EvaluationCriterionRecord {
    id: number;
    name: string;
    code?: string | null;
    description?: string | null;
    weight: number;
}

interface JournalRecord {
    id: number;
    journal_date: string;
    start_time?: string | null;
    end_time?: string | null;
    duration_hours?: number | null;
    topic: string;
    module_achievement?: string | null;
    class_obstacles?: string | null;
    employee?: { id: number; name: string } | null;
    evaluations?: JournalEvaluationRecord[];
}

interface MaterialRecord {
    id: number;
    title: string;
    description?: string | null;
    type: string;
    file_name?: string | null;
    external_url?: string | null;
    is_published: boolean;
    created_at: string;
}

interface AssignmentRecord {
    id: number;
    title: string;
    due_date?: string | null;
    max_score?: number | null;
    status: string;
    submission_type: string;
    created_at: string;
}

interface AttendanceHistoryRecord {
    student_id: number;
    student_name: string;
    status: AttendanceStatus;
    notes?: string | null;
}

interface AttendanceHistorySession {
    date: string;
    date_formatted: string;
    total: number;
    counts: Record<AttendanceStatus, number>;
    recorded_by?: string | null;
    records: AttendanceHistoryRecord[];
}

interface Props {
    schedule: TeachingScheduleItem;
    sessionDate: string;
    sessionDateFormatted: string;
    weekStart: string;
    weeklyTopic: WeeklyTopicRecord | null;
    subjectTopics: SubjectTopicOption[];
    sheetData: SheetData;
    todayJournal: JournalRecord | null;
    evaluationCriteria?: EvaluationCriterionRecord[];
    recentJournals: JournalRecord[];
    attendanceHistory?: AttendanceHistorySession[];
    materials: MaterialRecord[];
    assignments: AssignmentRecord[];
    defaultDurationHours: number;
}

const STATUS_OPTIONS: Array<{
    value: AttendanceStatus;
    label: string;
    activeClass: string;
    idleClass: string;
}> = [
    {
        value: 'hadir',
        label: 'Hadir',
        activeClass: 'bg-emerald-600 text-white border-emerald-600',
        idleClass: 'bg-white text-slate-600 border-slate-200 hover:bg-emerald-50 hover:text-emerald-700',
    },
    {
        value: 'terlambat',
        label: 'Terlambat',
        activeClass: 'bg-amber-500 text-white border-amber-500',
        idleClass: 'bg-white text-slate-600 border-slate-200 hover:bg-amber-50 hover:text-amber-700',
    },
    {
        value: 'izin',
        label: 'Izin',
        activeClass: 'bg-sky-600 text-white border-sky-600',
        idleClass: 'bg-white text-slate-600 border-slate-200 hover:bg-sky-50 hover:text-sky-700',
    },
    {
        value: 'sakit',
        label: 'Sakit',
        activeClass: 'bg-indigo-600 text-white border-indigo-600',
        idleClass: 'bg-white text-slate-600 border-slate-200 hover:bg-indigo-50 hover:text-indigo-700',
    },
    {
        value: 'alpa',
        label: 'Alpa',
        activeClass: 'bg-rose-600 text-white border-rose-600',
        idleClass: 'bg-white text-slate-600 border-slate-200 hover:bg-rose-50 hover:text-rose-700',
    },
];

export default function TeachingSessionShow({
    schedule,
    sessionDate,
    sessionDateFormatted,
    weekStart,
    weeklyTopic,
    subjectTopics,
    sheetData,
    todayJournal,
    evaluationCriteria = [],
    recentJournals,
    attendanceHistory = [],
    materials,
    assignments,
    defaultDurationHours,
}: Props) {
    const { flash } = usePage<PageProps>().props;
    const [activeTab, setActiveTab] = useState<'attendance' | 'journal' | 'resources'>('attendance');
    const [showTopicModal, setShowTopicModal] = useState(false);
    const [expandedAttendanceDate, setExpandedAttendanceDate] = useState<string | null>(null);

    // State Absensi Siswa
    const [attendanceRows, setAttendanceRows] = useState<
        Record<number, { status: AttendanceStatus | null; notes: string }>
    >({});
    const [savingAttendance, setSavingAttendance] = useState(false);
    const [markingAll, setMarkingAll] = useState(false);

    useEffect(() => {
        const next: Record<number, { status: AttendanceStatus | null; notes: string }> = {};
        (sheetData?.students || []).forEach((s) => {
            const sid = getStudentId(s);
            next[sid] = {
                status: getStudentStatus(s),
                notes: getStudentNotes(s),
            };
        });
        setAttendanceRows(next);
    }, [sheetData]);

    const hasSavedAttendance = useMemo(
        () => (sheetData?.students || []).some((s) => Boolean(getStudentStatus(s))),
        [sheetData]
    );

    const attendanceCounts = useMemo(() => {
        const counts: Record<AttendanceStatus | 'belum', number> = {
            hadir: 0,
            terlambat: 0,
            izin: 0,
            sakit: 0,
            alpa: 0,
            belum: 0,
        };
        Object.values(attendanceRows).forEach((row) => {
            if (row.status && counts[row.status] !== undefined) {
                counts[row.status]++;
            } else {
                counts.belum++;
            }
        });
        return counts;
    }, [attendanceRows]);

    const markedAttendanceCount = useMemo(
        () => Object.values(attendanceRows).filter((row) => Boolean(row.status)).length,
        [attendanceRows]
    );

    const handleSaveAttendance = () => {
        const payload = (sheetData?.students || [])
            .filter((s) => Boolean(attendanceRows[getStudentId(s)]?.status))
            .map((s) => {
                const sid = getStudentId(s);
                return {
                    student_id: sid,
                    status: attendanceRows[sid]!.status as AttendanceStatus,
                    notes: attendanceRows[sid]?.notes || '',
                };
            });
        if (payload.length === 0) return;
        setSavingAttendance(true);
        router.post(
            route('student-attendances.bulk'),
            {
                school_class_id: schedule.school_class_id,
                date: sessionDate,
                attendance_type: 'mapel',
                subject_id: schedule.subject_id,
                session_name: 'Sesi Mapel',
                attendances: payload,
            },
            {
                preserveScroll: true,
                onFinish: () => setSavingAttendance(false),
            }
        );
    };

    const handleMarkAllPresent = () => {
        setMarkingAll(true);
        router.post(
            route('student-attendances.mark-all-present'),
            {
                school_class_id: schedule.school_class_id,
                date: sessionDate,
                attendance_type: 'mapel',
                subject_id: schedule.subject_id,
            },
            {
                preserveScroll: true,
                onFinish: () => setMarkingAll(false),
            }
        );
    };

    // State Topik Mingguan
    const activeTopicText = weeklyTopic?.topic || schedule.topic || '';
    const topicForm = useForm({
        teaching_schedule_id: schedule.id,
        week_start_date: weekStart,
        subject_topic_id: (weeklyTopic?.subject_topic_id || '') as number | '',
        topic: activeTopicText,
        notes: weeklyTopic?.notes || '',
    });

    const handleSaveTopic: FormEventHandler = (e) => {
        e.preventDefault();
        topicForm.post(route('schedule-weekly-topics.upsert'), {
            preserveScroll: true,
            onSuccess: () => {
                setShowTopicModal(false);
            },
        });
    };

    // Form Jurnal Mengajar + Evaluasi Siswa
    type AchievementTag = 'paham_mandiri' | 'sangat_aktif' | 'perlu_bimbingan';
    interface StudentEvalDraft {
        included: boolean;
        achievement_tag: AchievementTag;
        comprehension_score: number;
        formal_narrative: string;
        criteria_scores: Record<number, { score: number; notes: string }>;
    }

    const [includeStudentEvals, setIncludeStudentEvals] = useState(true);
    const [evalSearch, setEvalSearch] = useState('');
    const [studentEvals, setStudentEvals] = useState<Record<number, StudentEvalDraft>>({});
    const [submittingJournal, setSubmittingJournal] = useState(false);

    useEffect(() => {
        const next: Record<number, StudentEvalDraft> = {};
        (sheetData?.students || []).forEach((s) => {
            const criteriaMap: Record<number, { score: number; notes: string }> = {};
            evaluationCriteria.forEach((c) => {
                criteriaMap[c.id] = { score: 80, notes: '' };
            });
            next[getStudentId(s)] = {
                included: true,
                achievement_tag: 'paham_mandiri',
                comprehension_score: 80,
                formal_narrative: '',
                criteria_scores: criteriaMap,
            };
        });
        setStudentEvals(next);
    }, [sheetData, evaluationCriteria]);

    const filteredEvalStudents = useMemo(() => {
        const q = evalSearch.trim().toLowerCase();
        return (sheetData?.students || []).filter(
            (s) => !q || s.name.toLowerCase().includes(q) || (s.nisn || '').toLowerCase().includes(q)
        );
    }, [sheetData, evalSearch]);

    const applyTagToAllStudents = (tag: AchievementTag) => {
        setStudentEvals((prev) => {
            const updated: Record<number, StudentEvalDraft> = {};
            Object.entries(prev).forEach(([id, val]) => {
                updated[Number(id)] = { ...val, achievement_tag: tag };
            });
            return updated;
        });
    };

    const journalForm = useForm({
        school_class_id: schedule.school_class_id,
        subject_id: schedule.subject_id,
        journal_date: sessionDate,
        start_time: schedule.start_time.substring(0, 5),
        end_time: schedule.end_time.substring(0, 5),
        duration_hours: defaultDurationHours,
        topic: activeTopicText,
        module_achievement: '',
        class_obstacles: '',
        documentation_photo: null as File | null,
    });

    useEffect(() => {
        if (!journalForm.data.topic && activeTopicText) {
            journalForm.setData('topic', activeTopicText);
        }
    }, [activeTopicText]);

    const handleSubmitJournal: FormEventHandler = (e) => {
        e.preventDefault();
        const evaluationsPayload = includeStudentEvals
            ? (sheetData?.students || [])
                  .filter((s) => studentEvals[getStudentId(s)]?.included !== false)
                  .map((s) => {
                      const sid = getStudentId(s);
                      const ev = studentEvals[sid];
                      const criteriaScores =
                          evaluationCriteria.length > 0 && ev
                              ? evaluationCriteria.map((c) => ({
                                    evaluation_criterion_id: c.id,
                                    score: ev.criteria_scores?.[c.id]?.score ?? ev.comprehension_score ?? 80,
                                    notes: ev.criteria_scores?.[c.id]?.notes || '',
                                }))
                              : undefined;
                      return {
                          student_id: sid,
                          achievement_tag: ev?.achievement_tag || 'paham_mandiri',
                          comprehension_score: ev?.comprehension_score ?? 80,
                          formal_narrative: ev?.formal_narrative || '',
                          ...(criteriaScores ? { criteria_scores: criteriaScores } : {}),
                      };
                  })
            : [];

        setSubmittingJournal(true);
        router.post(
            route('teaching-journals.store'),
            {
                ...journalForm.data,
                evaluations: evaluationsPayload,
            },
            {
                forceFormData: true,
                preserveScroll: true,
                onSuccess: () => {
                    journalForm.reset('module_achievement', 'class_obstacles', 'documentation_photo');
                },
                onFinish: () => setSubmittingJournal(false),
            }
        );
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-start sm:items-center gap-3">
                        <Link
                            href={route('dashboard')}
                            className="inline-flex items-center justify-center gap-1 rounded-xl border border-line-subtle bg-white px-3 py-2 min-h-[44px] sm:min-h-[38px] text-xs font-semibold text-ink-main hover:bg-brand-light hover:text-brand-primary transition shrink-0"
                        >
                            &larr; <span className="hidden sm:inline">Kembali</span>
                        </Link>
                        <div className="min-w-0">
                            <h2 className="text-base sm:text-lg font-bold text-ink-main leading-tight">
                                {schedule.subject?.name} &mdash; Kelas {schedule.school_class?.name}
                            </h2>
                            <p className="text-xs text-ink-muted mt-0.5">
                                {sessionDateFormatted} &bull; {schedule.start_time.substring(0, 5)} - {schedule.end_time.substring(0, 5)} WIB
                                {schedule.room ? ` • Ruang ${schedule.room}` : ''}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-2">
                        <label htmlFor="session_date_picker" className="text-xs font-semibold text-ink-muted shrink-0">
                            Tanggal Sesi:
                        </label>
                        <input
                            id="session_date_picker"
                            type="date"
                            value={sessionDate}
                            onChange={(e) => {
                                if (!e.target.value) return;
                                router.get(route('teaching-sessions.show', schedule.id), {
                                    date: e.target.value,
                                });
                            }}
                            className="w-full sm:w-auto rounded-xl border-slate-300 text-base sm:text-xs min-h-[44px] sm:min-h-[38px] font-semibold text-ink-main shadow-2xs focus:border-brand-primary focus:ring-brand-primary"
                        />
                    </div>
                </div>
            }
        >
            <Head title={`Buka Kelas - ${schedule.subject?.name} (${schedule.school_class?.name})`} />

            <div className="mx-auto max-w-7xl space-y-4 sm:space-y-5 px-4 py-4 sm:py-6 sm:px-6 lg:px-8">
                {flash?.success && (
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
                        {flash.success}
                    </div>
                )}
                {flash?.error && (
                    <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-800">
                        {flash.error}
                    </div>
                )}

                {/* Header Kontekstual: Topik Minggu Ini & Status Progres Sesi */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 sm:gap-4">
                    <div className="lg:col-span-2 rounded-2xl border border-brand-sky bg-gradient-to-r from-brand-light/70 via-white to-sky-50/70 p-4 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="space-y-1">
                            <span className="inline-flex items-center rounded-full bg-brand-light border border-brand-sky px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-brand-primary">
                                Topik Pembelajaran Minggu Ini ({weekStart})
                            </span>
                            <h3 className="text-sm font-bold text-ink-main">
                                {activeTopicText || 'Topik minggu ini belum diatur'}
                            </h3>
                            {weeklyTopic?.notes && (
                                <p className="text-xs text-ink-muted">{weeklyTopic.notes}</p>
                            )}
                        </div>
                        <button
                            type="button"
                            onClick={() => setShowTopicModal(true)}
                            className="w-full sm:w-auto justify-center inline-flex items-center shrink-0 rounded-xl border border-brand-sky bg-white px-3.5 py-2 min-h-[44px] sm:min-h-[38px] text-xs font-semibold text-brand-primary shadow-2xs hover:bg-brand-light transition"
                        >
                            {weeklyTopic ? 'Ubah Topik Minggu Ini' : '+ Atur Topik Minggu Ini'}
                        </button>
                    </div>

                    <div className="rounded-2xl border border-line-subtle bg-white p-4 shadow-2xs flex flex-col justify-center gap-2">
                        <div className="text-[11px] font-bold uppercase tracking-wide text-ink-muted">
                            Status Administrasi Sesi
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                            <span
                                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                                    hasSavedAttendance
                                        ? 'bg-emerald-100 text-emerald-800'
                                        : 'bg-amber-100 text-amber-800'
                                }`}
                            >
                                {hasSavedAttendance ? 'Absensi Tersimpan' : 'Absensi Belum Diisi'}
                            </span>
                            <span
                                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                                    todayJournal
                                        ? 'bg-emerald-100 text-emerald-800'
                                        : 'bg-amber-100 text-amber-800'
                                }`}
                            >
                                {todayJournal ? 'Jurnal Terisi' : 'Jurnal Belum Diisi'}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Tab Navigation (Mobile Horizontal Scroll / Segmented) */}
                <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-line-subtle">
                    <button
                        type="button"
                        onClick={() => setActiveTab('attendance')}
                        className={`shrink-0 rounded-xl px-4 py-2.5 min-h-[44px] sm:min-h-[38px] text-xs font-bold transition ${
                            activeTab === 'attendance'
                                ? 'bg-brand-primary text-white shadow-xs'
                                : 'bg-white text-ink-muted border border-line-subtle hover:bg-slate-50 hover:text-ink-main'
                        }`}
                    >
                        1. Absensi ({sheetData?.students?.length || 0})
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveTab('journal')}
                        className={`shrink-0 rounded-xl px-4 py-2.5 min-h-[44px] sm:min-h-[38px] text-xs font-bold transition inline-flex items-center gap-1.5 ${
                            activeTab === 'journal'
                                ? 'bg-brand-primary text-white shadow-xs'
                                : 'bg-white text-ink-muted border border-line-subtle hover:bg-slate-50 hover:text-ink-main'
                        }`}
                    >
                        <span>2. Jurnal Mengajar</span>
                        {todayJournal && (
                            <span className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                                activeTab === 'journal' ? 'bg-white/20 text-white' : 'bg-emerald-100 text-emerald-800'
                            }`}>
                                Terisi
                            </span>
                        )}
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveTab('resources')}
                        className={`shrink-0 rounded-xl px-4 py-2.5 min-h-[44px] sm:min-h-[38px] text-xs font-bold transition ${
                            activeTab === 'resources'
                                ? 'bg-brand-primary text-white shadow-xs'
                                : 'bg-white text-ink-muted border border-line-subtle hover:bg-slate-50 hover:text-ink-main'
                        }`}
                    >
                        3. Materi &amp; Riwayat ({recentJournals.length})
                    </button>
                </div>

                {/* TAB 1: ABSENSI SISWA */}
                {activeTab === 'attendance' && (
                    <div className="rounded-2xl border border-line-subtle bg-white shadow-2xs overflow-hidden">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-line-subtle bg-slate-50/80 px-4 sm:px-5 py-3.5">
                            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-xs">
                                <span className="font-bold text-ink-main">Rekap:</span>
                                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 font-semibold text-emerald-800">
                                    Hadir: {attendanceCounts.hadir}
                                </span>
                                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 font-semibold text-amber-800">
                                    Terlambat: {attendanceCounts.terlambat}
                                </span>
                                <span className="rounded-full bg-sky-100 px-2.5 py-0.5 font-semibold text-sky-800">
                                    Izin: {attendanceCounts.izin}
                                </span>
                                <span className="rounded-full bg-brand-light px-2.5 py-0.5 font-semibold text-brand-primary">
                                    Sakit: {attendanceCounts.sakit}
                                </span>
                                <span className="rounded-full bg-rose-100 px-2.5 py-0.5 font-semibold text-rose-800">
                                    Alpa: {attendanceCounts.alpa}
                                </span>
                                {attendanceCounts.belum > 0 && (
                                    <span className="rounded-full bg-slate-200 px-2.5 py-0.5 font-semibold text-slate-700">
                                        Belum: {attendanceCounts.belum}
                                    </span>
                                )}
                            </div>

                            <div className="grid grid-cols-2 sm:flex items-center gap-2 w-full sm:w-auto">
                                <SecondaryButton
                                    type="button"
                                    disabled={markingAll || !(sheetData?.students?.length)}
                                    onClick={handleMarkAllPresent}
                                    className="justify-center min-h-[44px] sm:min-h-[36px] text-xs"
                                >
                                    {markingAll ? 'Memproses...' : 'Hadir Semua'}
                                </SecondaryButton>
                                <PrimaryButton
                                    type="button"
                                    disabled={savingAttendance || markedAttendanceCount === 0}
                                    onClick={handleSaveAttendance}
                                    className="justify-center min-h-[44px] sm:min-h-[36px] text-xs"
                                >
                                    {savingAttendance ? 'Menyimpan...' : 'Simpan Absensi'}
                                </PrimaryButton>
                            </div>
                        </div>

                        {sheetData?.students?.length ? (
                            <>
                                {/* Tampilan Kartu Mobile (< md) */}
                                <div className="md:hidden divide-y divide-line-subtle">
                                    {sheetData.students.map((student, idx) => {
                                        const sid = getStudentId(student);
                                        const current = attendanceRows[sid] || {
                                            status: null,
                                            notes: '',
                                        };
                                        return (
                                            <div key={sid} className="p-4 space-y-3">
                                                <div className="flex items-start justify-between gap-2">
                                                    <div>
                                                        <div className="text-sm font-bold text-ink-main">
                                                            {idx + 1}. {student.name}
                                                        </div>
                                                        <div className="text-[11px] text-ink-muted mt-0.5">
                                                            {student.nisn ? `NISN: ${student.nisn}` : 'Siswa'}
                                                            {student.enrollment_type === 'cross_class' && (
                                                                <span className="ml-1.5 rounded bg-brand-light px-1.5 py-0.5 text-[10px] font-semibold text-brand-primary">
                                                                    Lintas Kelas
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="grid grid-cols-3 gap-1.5">
                                                    {STATUS_OPTIONS.map((opt) => {
                                                        const isSelected = current.status === opt.value;
                                                        return (
                                                            <button
                                                                key={opt.value}
                                                                type="button"
                                                                onClick={() =>
                                                                    setAttendanceRows((prev) => ({
                                                                        ...prev,
                                                                        [sid]: {
                                                                            ...current,
                                                                            status: opt.value,
                                                                        },
                                                                    }))
                                                                }
                                                                className={`rounded-xl border px-2.5 py-2 min-h-[40px] text-xs font-semibold transition ${
                                                                    isSelected ? opt.activeClass : opt.idleClass
                                                                }`}
                                                            >
                                                                {opt.label}
                                                            </button>
                                                        );
                                                    })}
                                                </div>

                                                <input
                                                    type="text"
                                                    value={current.notes}
                                                    onChange={(e) =>
                                                        setAttendanceRows((prev) => ({
                                                            ...prev,
                                                            [sid]: {
                                                                ...current,
                                                                notes: e.target.value,
                                                            },
                                                        }))
                                                    }
                                                    placeholder="Catatan opsional..."
                                                    className="w-full rounded-xl border-slate-200 text-base sm:text-xs min-h-[42px] focus:border-brand-primary focus:ring-brand-primary"
                                                />
                                            </div>
                                        );
                                    })}
                                </div>

                                {/* Tampilan Tabel Desktop (>= md) */}
                                <div className="hidden md:block overflow-x-auto">
                                    <table className="w-full text-left text-xs">
                                        <thead className="border-b border-line-subtle bg-slate-50 text-[11px] font-bold uppercase text-ink-muted">
                                            <tr>
                                                <th className="px-4 py-3 w-10">#</th>
                                                <th className="px-4 py-3">Siswa</th>
                                                <th className="px-4 py-3">Status Kehadiran</th>
                                                <th className="px-4 py-3">Catatan</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-line-subtle">
                                            {sheetData.students.map((student, idx) => {
                                                const sid = getStudentId(student);
                                                const current = attendanceRows[sid] || {
                                                    status: null,
                                                    notes: '',
                                                };
                                                return (
                                                    <tr key={sid} className="hover:bg-slate-50/60">
                                                        <td className="px-4 py-3 font-mono text-ink-muted">
                                                            {idx + 1}
                                                        </td>
                                                        <td className="px-4 py-3">
                                                            <div className="font-bold text-ink-main">
                                                                {student.name}
                                                            </div>
                                                            <div className="text-[11px] text-ink-muted">
                                                                {student.nisn ? `NISN: ${student.nisn}` : 'Siswa'}
                                                                {student.enrollment_type === 'cross_class' && (
                                                                    <span className="ml-1.5 rounded bg-brand-light px-1.5 py-0.5 text-[10px] font-semibold text-brand-primary">
                                                                        Lintas Kelas
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </td>
                                                        <td className="px-4 py-3">
                                                            <div className="flex flex-wrap gap-1.5">
                                                                {STATUS_OPTIONS.map((opt) => {
                                                                    const isSelected = current.status === opt.value;
                                                                    return (
                                                                        <button
                                                                            key={opt.value}
                                                                            type="button"
                                                                            onClick={() =>
                                                                                setAttendanceRows((prev) => ({
                                                                                    ...prev,
                                                                                    [sid]: {
                                                                                        ...current,
                                                                                        status: opt.value,
                                                                                    },
                                                                                }))
                                                                            }
                                                                            className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                                                                                isSelected ? opt.activeClass : opt.idleClass
                                                                            }`}
                                                                        >
                                                                            {opt.label}
                                                                        </button>
                                                                    );
                                                                })}
                                                            </div>
                                                        </td>
                                                        <td className="px-4 py-3 min-w-[200px]">
                                                            <input
                                                                type="text"
                                                                value={current.notes}
                                                                onChange={(e) =>
                                                                    setAttendanceRows((prev) => ({
                                                                        ...prev,
                                                                        [sid]: {
                                                                            ...current,
                                                                            notes: e.target.value,
                                                                        },
                                                                    }))
                                                                }
                                                                placeholder="Catatan opsional..."
                                                                className="w-full rounded-lg border-slate-200 text-xs focus:border-brand-primary focus:ring-brand-primary"
                                                            />
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            </>
                        ) : (
                            <div className="py-12 text-center text-xs text-ink-muted">
                                Belum ada siswa terdaftar pada kelas ini.
                            </div>
                        )}
                    </div>
                )}

                {/* TAB 2: JURNAL MENGAJAR */}
                {activeTab === 'journal' && (
                    <div className="space-y-4">
                        {todayJournal && (
                            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 space-y-1.5">
                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-xs font-bold text-emerald-800">
                                        ✓ Jurnal Mengajar untuk {sessionDateFormatted} Sudah Tersimpan
                                    </span>
                                    <span className="text-[11px] font-mono text-emerald-700">
                                        {todayJournal.start_time?.substring(0, 5)} - {todayJournal.end_time?.substring(0, 5)} ({todayJournal.duration_hours} jam)
                                    </span>
                                </div>
                                <p className="text-xs font-semibold text-slate-900">
                                    Topik: {todayJournal.topic}
                                </p>
                                {todayJournal.module_achievement && (
                                    <p className="text-xs text-slate-700">
                                        Capaian: {todayJournal.module_achievement}
                                    </p>
                                )}
                                {todayJournal.class_obstacles && (
                                    <p className="text-xs text-slate-600">
                                        Kendala/Catatan: {todayJournal.class_obstacles}
                                    </p>
                                )}
                                {todayJournal.evaluations && todayJournal.evaluations.length > 0 && (
                                    <div className="pt-2 border-t border-emerald-200/70">
                                        <p className="text-[11px] font-bold text-emerald-900 mb-1.5">
                                            Evaluasi Siswa Tersimpan ({todayJournal.evaluations.length} siswa):
                                        </p>
                                        <div className="flex flex-wrap gap-1.5">
                                            {todayJournal.evaluations.map((ev) => (
                                                <span
                                                    key={ev.id}
                                                    className="inline-flex items-center gap-1 rounded-lg bg-white border border-emerald-200 px-2 py-0.5 text-[11px] text-slate-700"
                                                >
                                                    <strong>{ev.student?.name || `Siswa #${ev.student_id}`}</strong>
                                                    <span className="text-emerald-700">
                                                        ({ev.achievement_tag.replace(/_/g, ' ')}
                                                        {ev.comprehension_score !== null && ev.comprehension_score !== undefined
                                                            ? ` • ${ev.comprehension_score}`
                                                            : ''}
                                                        )
                                                    </span>
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        <form
                            onSubmit={handleSubmitJournal}
                            className="rounded-2xl border border-line-subtle bg-white p-4 sm:p-5 shadow-2xs space-y-4"
                        >
                            <div className="border-b border-line-subtle pb-3 flex flex-wrap items-center justify-between gap-2">
                                <div>
                                    <h3 className="text-sm font-bold text-ink-main">
                                        {todayJournal ? 'Tambah Catatan Jurnal Tambahan' : 'Isi Jurnal Mengajar Sesi Ini'}
                                    </h3>
                                    <p className="text-xs text-ink-muted">
                                        Topik dan jam belajar otomatis mengikuti jadwal &amp; topik minggu ini.
                                    </p>
                                </div>
                                <Link
                                    href={route('teaching-sessions.journal', {
                                        schedule: schedule.id,
                                        date: sessionDate,
                                    })}
                                    className="text-xs font-semibold text-brand-primary hover:underline py-1"
                                >
                                    Buka Halaman Jurnal Lengkap (Mode Suara) &rarr;
                                </Link>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
                                <div>
                                    <InputLabel htmlFor="j_start_time" value="Jam Mulai" className="text-xs" />
                                    <TextInput
                                        id="j_start_time"
                                        type="time"
                                        className="mt-1 block w-full text-base sm:text-xs min-h-[44px] sm:min-h-[38px] font-mono"
                                        value={journalForm.data.start_time}
                                        onChange={(e) => journalForm.setData('start_time', e.target.value)}
                                    />
                                </div>
                                <div>
                                    <InputLabel htmlFor="j_end_time" value="Jam Selesai" className="text-xs" />
                                    <TextInput
                                        id="j_end_time"
                                        type="time"
                                        className="mt-1 block w-full text-base sm:text-xs min-h-[44px] sm:min-h-[38px] font-mono"
                                        value={journalForm.data.end_time}
                                        onChange={(e) => journalForm.setData('end_time', e.target.value)}
                                    />
                                </div>
                                <div>
                                    <InputLabel htmlFor="j_duration" value="Durasi (Jam) *" className="text-xs" />
                                    <TextInput
                                        id="j_duration"
                                        type="number"
                                        step="0.5"
                                        min="0.5"
                                        max="12"
                                        className="mt-1 block w-full text-base sm:text-xs min-h-[44px] sm:min-h-[38px]"
                                        value={journalForm.data.duration_hours}
                                        onChange={(e) => journalForm.setData('duration_hours', Number(e.target.value))}
                                        required
                                    />
                                    <InputError message={journalForm.errors.duration_hours} className="mt-1" />
                                </div>
                            </div>

                            <div>
                                <InputLabel htmlFor="j_topic" value="Topik / Materi yang Diajarkan *" className="text-xs" />
                                <TextInput
                                    id="j_topic"
                                    type="text"
                                    className="mt-1 block w-full text-base sm:text-xs min-h-[44px] sm:min-h-[38px]"
                                    placeholder="Masukkan topik pembelajaran hari ini"
                                    value={journalForm.data.topic}
                                    onChange={(e) => journalForm.setData('topic', e.target.value)}
                                    required
                                />
                                <InputError message={journalForm.errors.topic} className="mt-1" />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                                <div>
                                    <InputLabel htmlFor="j_achievement" value="Capaian Modul / Progres Kelas" className="text-xs" />
                                    <textarea
                                        id="j_achievement"
                                        rows={3}
                                        className="mt-1 block w-full rounded-xl border-slate-300 text-base sm:text-xs shadow-2xs focus:border-brand-primary focus:ring-brand-primary"
                                        placeholder="Ringkasan capaian materi siswa pada pertemuan ini..."
                                        value={journalForm.data.module_achievement}
                                        onChange={(e) => journalForm.setData('module_achievement', e.target.value)}
                                    />
                                </div>
                                <div>
                                    <InputLabel htmlFor="j_obstacles" value="Kendala / Catatan Kelas" className="text-xs" />
                                    <textarea
                                        id="j_obstacles"
                                        rows={3}
                                        className="mt-1 block w-full rounded-xl border-slate-300 text-base sm:text-xs shadow-2xs focus:border-brand-primary focus:ring-brand-primary"
                                        placeholder="Kendala pembelajaran, siswa yang perlu perhatian, atau PR..."
                                        value={journalForm.data.class_obstacles}
                                        onChange={(e) => journalForm.setData('class_obstacles', e.target.value)}
                                    />
                                </div>
                            </div>

                            <div>
                                <InputLabel htmlFor="j_photo" value="Foto Dokumentasi KBM (Opsional)" className="text-xs" />
                                <input
                                    id="j_photo"
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) =>
                                        journalForm.setData('documentation_photo', e.target.files?.[0] || null)
                                    }
                                    className="mt-1 block w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-brand-light file:px-3 file:py-2 file:text-xs file:font-semibold file:text-brand-primary hover:file:bg-brand-sky/50"
                                />
                                <InputError message={journalForm.errors.documentation_photo} className="mt-1" />
                            </div>

                            {/* Jurnal & Evaluasi Siswa di Kelas */}
                            {(sheetData?.students?.length || 0) > 0 && (
                                <div className="rounded-2xl border border-brand-sky bg-brand-light/30 p-3.5 sm:p-4 space-y-3">
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                                        <label className="flex items-center gap-2.5 text-xs font-bold text-ink-main cursor-pointer min-h-[36px]">
                                            <input
                                                type="checkbox"
                                                checked={includeStudentEvals}
                                                onChange={(e) => setIncludeStudentEvals(e.target.checked)}
                                                className="h-4 w-4 rounded text-brand-primary focus:ring-brand-primary"
                                            />
                                            <span>
                                                Isi Evaluasi Perkembangan Siswa ({sheetData.students.length} Siswa)
                                            </span>
                                        </label>

                                        {includeStudentEvals && (
                                            <div className="flex flex-wrap items-center gap-1.5">
                                                <button
                                                    type="button"
                                                    onClick={() => applyTagToAllStudents('paham_mandiri')}
                                                    className="rounded-lg border border-brand-sky bg-white px-2.5 py-1.5 min-h-[34px] text-[11px] font-semibold text-brand-primary hover:bg-brand-light"
                                                >
                                                    Semua Paham Mandiri
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => applyTagToAllStudents('sangat_aktif')}
                                                    className="rounded-lg border border-emerald-200 bg-white px-2.5 py-1.5 min-h-[34px] text-[11px] font-semibold text-emerald-700 hover:bg-emerald-50"
                                                >
                                                    Semua Sangat Aktif
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => applyTagToAllStudents('perlu_bimbingan')}
                                                    className="rounded-lg border border-amber-200 bg-white px-2.5 py-1.5 min-h-[34px] text-[11px] font-semibold text-amber-700 hover:bg-amber-50"
                                                >
                                                    Semua Perlu Bimbingan
                                                </button>
                                            </div>
                                        )}
                                    </div>

                                    {includeStudentEvals && (
                                        <div className="space-y-3">
                                            <div className="sm:w-64">
                                                <TextInput
                                                    type="text"
                                                    value={evalSearch}
                                                    onChange={(e) => setEvalSearch(e.target.value)}
                                                    placeholder="Cari nama siswa..."
                                                    className="w-full text-base sm:text-xs min-h-[42px] sm:min-h-[36px]"
                                                />
                                            </div>

                                            <div className="space-y-2.5">
                                                {filteredEvalStudents.map((st, idx) => {
                                                    const sid = getStudentId(st);
                                                    const ev = studentEvals[sid] || {
                                                        included: true,
                                                        achievement_tag: 'paham_mandiri' as AchievementTag,
                                                        comprehension_score: 80,
                                                        formal_narrative: '',
                                                        criteria_scores: {},
                                                    };
                                                    return (
                                                        <div
                                                            key={sid}
                                                            className="rounded-xl border border-line-subtle bg-white p-3 sm:p-3.5 space-y-2.5"
                                                        >
                                                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                                                <label className="flex items-center gap-2.5 text-xs cursor-pointer min-h-[32px]">
                                                                    <input
                                                                        type="checkbox"
                                                                        checked={ev.included}
                                                                        onChange={(e) =>
                                                                            setStudentEvals((prev) => ({
                                                                                ...prev,
                                                                                [sid]: {
                                                                                    ...ev,
                                                                                    included: e.target.checked,
                                                                                },
                                                                            }))
                                                                        }
                                                                        className="h-4 w-4 rounded text-brand-primary focus:ring-brand-primary"
                                                                    />
                                                                    <span className="font-bold text-ink-main">
                                                                        {idx + 1}. {st.name}
                                                                    </span>
                                                                    {st.nisn && (
                                                                        <span className="font-mono text-[10px] text-ink-muted">
                                                                            ({st.nisn})
                                                                        </span>
                                                                    )}
                                                                </label>

                                                                {ev.included && (
                                                                    <div className="grid grid-cols-3 sm:flex flex-wrap items-center gap-1.5">
                                                                        {(
                                                                            [
                                                                                { key: 'paham_mandiri', label: 'Paham Mandiri', cls: 'bg-brand-primary text-white border-brand-primary' },
                                                                                { key: 'sangat_aktif', label: 'Sangat Aktif', cls: 'bg-emerald-600 text-white border-emerald-600' },
                                                                                { key: 'perlu_bimbingan', label: 'Perlu Bimbingan', cls: 'bg-amber-500 text-white border-amber-500' },
                                                                            ] as const
                                                                        ).map((tag) => (
                                                                            <button
                                                                                key={tag.key}
                                                                                type="button"
                                                                                onClick={() =>
                                                                                    setStudentEvals((prev) => ({
                                                                                        ...prev,
                                                                                        [sid]: {
                                                                                            ...ev,
                                                                                            achievement_tag: tag.key,
                                                                                        },
                                                                                    }))
                                                                                }
                                                                                className={`rounded-lg border px-2 py-2 sm:py-1 min-h-[38px] sm:min-h-0 text-[11px] sm:text-[10px] font-semibold transition text-center ${
                                                                                    ev.achievement_tag === tag.key
                                                                                        ? tag.cls
                                                                                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                                                                                }`}
                                                                            >
                                                                                {tag.label}
                                                                            </button>
                                                                        ))}
                                                                    </div>
                                                                )}
                                                            </div>

                                                            {ev.included && (
                                                                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
                                                                    <div>
                                                                        <label className="block text-[10px] font-semibold text-ink-muted mb-0.5">
                                                                            Nilai Pemahaman (0-100)
                                                                        </label>
                                                                        <input
                                                                            type="number"
                                                                            min={0}
                                                                            max={100}
                                                                            value={ev.comprehension_score}
                                                                            onChange={(e) =>
                                                                                setStudentEvals((prev) => ({
                                                                                    ...prev,
                                                                                    [sid]: {
                                                                                        ...ev,
                                                                                        comprehension_score: Math.max(
                                                                                            0,
                                                                                            Math.min(100, Number(e.target.value))
                                                                                        ),
                                                                                    },
                                                                                }))
                                                                            }
                                                                            className="w-full rounded-xl border-slate-200 text-base sm:text-xs min-h-[42px] sm:min-h-0 py-1.5 font-mono focus:border-brand-primary focus:ring-brand-primary"
                                                                        />
                                                                    </div>
                                                                    <div className="sm:col-span-3">
                                                                        <label className="block text-[10px] font-semibold text-ink-muted mb-0.5">
                                                                            Catatan / Jurnal Perkembangan Siswa (Opsional)
                                                                        </label>
                                                                        <input
                                                                            type="text"
                                                                            value={ev.formal_narrative}
                                                                            onChange={(e) =>
                                                                                setStudentEvals((prev) => ({
                                                                                    ...prev,
                                                                                    [sid]: {
                                                                                        ...ev,
                                                                                        formal_narrative: e.target.value,
                                                                                    },
                                                                                }))
                                                                            }
                                                                            placeholder={`Catatan perkembangan ${st.name} pada sesi ini...`}
                                                                            className="w-full rounded-xl border-slate-200 text-base sm:text-xs min-h-[42px] sm:min-h-0 py-1.5 focus:border-brand-primary focus:ring-brand-primary"
                                                                        />
                                                                    </div>
                                                                </div>
                                                            )}
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            <div className="flex justify-end border-t border-line-subtle pt-4">
                                <PrimaryButton
                                    disabled={submittingJournal}
                                    className="w-full sm:w-auto justify-center min-h-[44px] sm:min-h-[38px] text-xs"
                                >
                                    {submittingJournal ? 'Menyimpan...' : 'Simpan Jurnal Mengajar & Evaluasi Siswa'}
                                </PrimaryButton>
                            </div>
                        </form>
                    </div>
                )}

                {/* TAB 3: MATERI, TUGAS & RIWAYAT PERTEMUAN */}
                {activeTab === 'resources' && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
                        {/* Kolom Kiri: Riwayat Jurnal & Riwayat Absensi Siswa */}
                        <div className="space-y-4 sm:space-y-5">
                            {/* Riwayat Absensi Siswa */}
                            <div className="rounded-2xl border border-line-subtle bg-white p-4 sm:p-5 shadow-2xs space-y-3">
                                <div className="flex items-center justify-between gap-2">
                                    <h3 className="text-sm font-bold text-ink-main">
                                        Riwayat Absensi Siswa ({attendanceHistory.length})
                                    </h3>
                                    <span className="text-[11px] text-ink-muted">Per pertemuan mapel</span>
                                </div>

                                {attendanceHistory.length > 0 ? (
                                    <div className="divide-y divide-line-subtle">
                                        {attendanceHistory.map((hist) => {
                                            const isExpanded = expandedAttendanceDate === hist.date;
                                            return (
                                                <div key={hist.date} className="py-3 space-y-2.5">
                                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                                                        <div>
                                                            <div className="text-xs font-bold text-brand-primary">
                                                                {hist.date_formatted}
                                                            </div>
                                                            <div className="text-[11px] text-ink-muted">
                                                                {hist.total} siswa tercatat
                                                                {hist.recorded_by ? ` • Oleh ${hist.recorded_by}` : ''}
                                                            </div>
                                                        </div>
                                                        <div className="flex items-center gap-2">
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    setExpandedAttendanceDate(isExpanded ? null : hist.date)
                                                                }
                                                                className="px-2.5 py-1.5 min-h-[34px] rounded-lg border border-line-subtle bg-slate-50 text-[11px] font-semibold text-ink-main hover:bg-slate-100 transition"
                                                            >
                                                                {isExpanded ? 'Tutup Detail' : 'Detail Siswa'}
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() => {
                                                                    setActiveTab('attendance');
                                                                    if (hist.date !== sessionDate) {
                                                                        router.get(route('teaching-sessions.show', schedule.id), {
                                                                            date: hist.date,
                                                                        });
                                                                    }
                                                                }}
                                                                className="px-2.5 py-1.5 min-h-[34px] rounded-lg bg-brand-light text-[11px] font-semibold text-brand-primary hover:bg-brand-sky/50 transition"
                                                            >
                                                                Buka Sesi
                                                            </button>
                                                        </div>
                                                    </div>

                                                    <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                                                        <span className="rounded-full bg-emerald-100 px-2 py-0.5 font-semibold text-emerald-800">
                                                            Hadir: {hist.counts.hadir}
                                                        </span>
                                                        {hist.counts.terlambat > 0 && (
                                                            <span className="rounded-full bg-amber-100 px-2 py-0.5 font-semibold text-amber-800">
                                                                Terlambat: {hist.counts.terlambat}
                                                            </span>
                                                        )}
                                                        {hist.counts.izin > 0 && (
                                                            <span className="rounded-full bg-sky-100 px-2 py-0.5 font-semibold text-sky-800">
                                                                Izin: {hist.counts.izin}
                                                            </span>
                                                        )}
                                                        {hist.counts.sakit > 0 && (
                                                            <span className="rounded-full bg-brand-light px-2 py-0.5 font-semibold text-brand-primary">
                                                                Sakit: {hist.counts.sakit}
                                                            </span>
                                                        )}
                                                        {hist.counts.alpa > 0 && (
                                                            <span className="rounded-full bg-rose-100 px-2 py-0.5 font-semibold text-rose-800">
                                                                Alpa: {hist.counts.alpa}
                                                            </span>
                                                        )}
                                                    </div>

                                                    {isExpanded && hist.records.length > 0 && (
                                                        <div className="rounded-xl border border-line-subtle bg-slate-50/70 divide-y divide-line-subtle">
                                                            {hist.records.map((rec) => {
                                                                const statusStyle =
                                                                    rec.status === 'hadir'
                                                                        ? 'bg-emerald-100 text-emerald-800'
                                                                        : rec.status === 'terlambat'
                                                                        ? 'bg-amber-100 text-amber-800'
                                                                        : rec.status === 'izin'
                                                                        ? 'bg-sky-100 text-sky-800'
                                                                        : rec.status === 'sakit'
                                                                        ? 'bg-brand-light text-brand-primary'
                                                                        : 'bg-rose-100 text-rose-800';
                                                                return (
                                                                    <div
                                                                        key={rec.student_id}
                                                                        className="px-3 py-2 flex items-center justify-between gap-2 text-xs"
                                                                    >
                                                                        <div className="min-w-0">
                                                                            <p className="font-semibold text-ink-main truncate">
                                                                                {rec.student_name}
                                                                            </p>
                                                                            {rec.notes && (
                                                                                <p className="text-[11px] text-ink-muted truncate">
                                                                                    Catatan: {rec.notes}
                                                                                </p>
                                                                            )}
                                                                        </div>
                                                                        <span
                                                                            className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold capitalize ${statusStyle}`}
                                                                        >
                                                                            {rec.status}
                                                                        </span>
                                                                    </div>
                                                                );
                                                            })}
                                                        </div>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>
                                ) : (
                                    <p className="py-6 text-center text-xs text-ink-muted">
                                        Belum ada riwayat absensi siswa untuk kelas &amp; mapel ini.
                                    </p>
                                )}
                            </div>

                            {/* Riwayat Jurnal Terakhir */}
                            <div className="rounded-2xl border border-line-subtle bg-white p-4 sm:p-5 shadow-2xs space-y-3">
                                <h3 className="text-sm font-bold text-ink-main">
                                    Riwayat Pertemuan Terakhir
                                </h3>
                                {recentJournals.length > 0 ? (
                                    <div className="divide-y divide-line-subtle">
                                        {recentJournals.map((j) => (
                                            <div key={j.id} className="py-2.5 space-y-1">
                                                <div className="flex items-center justify-between text-xs">
                                                    <span className="font-bold text-brand-primary">
                                                        {j.journal_date}
                                                    </span>
                                                    <span className="text-[11px] text-ink-muted">
                                                        {j.employee?.name || 'Guru'}
                                                    </span>
                                                </div>
                                                <p className="text-xs font-semibold text-ink-main">{j.topic}</p>
                                                {j.module_achievement && (
                                                    <p className="text-[11px] text-slate-600">{j.module_achievement}</p>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="py-6 text-center text-xs text-ink-muted">
                                        Belum ada riwayat jurnal mengajar untuk kelas &amp; mapel ini.
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Materi & Tugas */}
                        <div className="space-y-4 sm:space-y-5">
                            <div className="rounded-2xl border border-line-subtle bg-white p-4 sm:p-5 shadow-2xs space-y-3">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-sm font-bold text-ink-main">
                                        Materi Pembelajaran ({materials.length})
                                    </h3>
                                    <Link
                                        href={route('learning-materials.index')}
                                        className="text-xs font-semibold text-brand-primary hover:underline"
                                    >
                                        Kelola Materi &rarr;
                                    </Link>
                                </div>
                                {materials.length > 0 ? (
                                    <div className="divide-y divide-line-subtle text-xs">
                                        {materials.map((m) => (
                                            <div key={m.id} className="py-2 flex items-center justify-between gap-2">
                                                <div className="min-w-0">
                                                    <p className="font-semibold text-ink-main truncate">{m.title}</p>
                                                    <p className="text-[11px] text-ink-muted capitalize">
                                                        {m.type} {m.file_name ? `• ${m.file_name}` : ''}
                                                    </p>
                                                </div>
                                                <span
                                                    className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                                        m.is_published
                                                            ? 'bg-emerald-100 text-emerald-700'
                                                            : 'bg-slate-100 text-slate-600'
                                                    }`}
                                                >
                                                    {m.is_published ? 'Terbit' : 'Draft'}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="py-4 text-center text-xs text-ink-muted">
                                        Belum ada materi untuk mapel &amp; kelas ini.
                                    </p>
                                )}
                            </div>

                            <div className="rounded-2xl border border-line-subtle bg-white p-4 sm:p-5 shadow-2xs space-y-3">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-sm font-bold text-ink-main">
                                        Tugas &amp; Penilaian ({assignments.length})
                                    </h3>
                                    <Link
                                        href={route('assignments.index')}
                                        className="text-xs font-semibold text-brand-primary hover:underline"
                                    >
                                        Kelola Tugas &rarr;
                                    </Link>
                                </div>
                                {assignments.length > 0 ? (
                                    <div className="divide-y divide-line-subtle text-xs">
                                        {assignments.map((a) => (
                                            <div key={a.id} className="py-2 flex items-center justify-between gap-2">
                                                <div className="min-w-0">
                                                    <p className="font-semibold text-ink-main truncate">{a.title}</p>
                                                    <p className="text-[11px] text-ink-muted">
                                                        {a.due_date ? `Batas: ${a.due_date.substring(0, 10)}` : 'Tanpa batas waktu'}
                                                    </p>
                                                </div>
                                                <span className="shrink-0 rounded-full bg-brand-light px-2 py-0.5 text-[10px] font-bold text-brand-primary capitalize">
                                                    {a.status}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="py-4 text-center text-xs text-ink-muted">
                                        Belum ada tugas untuk mapel &amp; kelas ini.
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Modal Ubah Topik Minggu Ini */}
            <Modal show={showTopicModal} onClose={() => setShowTopicModal(false)} maxWidth="lg">
                <form onSubmit={handleSaveTopic} className="p-4 sm:p-6 space-y-4">
                    <div className="border-b border-line-subtle pb-3">
                        <h3 className="text-base font-bold text-ink-main">
                            Atur Topik Pembelajaran Minggu Ini
                        </h3>
                        <p className="text-xs text-ink-muted mt-0.5">
                            {schedule.subject?.name} &bull; Kelas {schedule.school_class?.name} (Minggu {weekStart})
                        </p>
                    </div>

                    {subjectTopics.length > 0 && (
                        <div>
                            <InputLabel htmlFor="ts_subject_topic" value="Pilih dari Materi Kurikulum (Opsional)" className="text-xs" />
                            <select
                                id="ts_subject_topic"
                                value={topicForm.data.subject_topic_id}
                                onChange={(e) => {
                                    const id = e.target.value ? Number(e.target.value) : '';
                                    const picked = subjectTopics.find((t) => t.id === id);
                                    topicForm.setData((prev) => ({
                                        ...prev,
                                        subject_topic_id: id,
                                        topic: picked ? picked.name : prev.topic,
                                        notes: picked?.description && !prev.notes ? picked.description : prev.notes,
                                    }));
                                }}
                                className="mt-1 block w-full rounded-xl border-slate-300 text-base sm:text-xs min-h-[44px] sm:min-h-[38px] shadow-2xs focus:border-brand-primary focus:ring-brand-primary"
                            >
                                <option value="">-- Ketik topik manual atau pilih dari Kurikulum --</option>
                                {subjectTopics.map((t) => (
                                    <option key={t.id} value={t.id}>
                                        {t.code ? `[${t.code}] ` : ''}{t.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                    )}

                    <div>
                        <InputLabel htmlFor="ts_topic" value="Topik / Materi Pertemuan *" className="text-xs" />
                        <TextInput
                            id="ts_topic"
                            type="text"
                            className="mt-1 block w-full text-base sm:text-xs min-h-[44px] sm:min-h-[38px]"
                            value={topicForm.data.topic}
                            onChange={(e) => topicForm.setData('topic', e.target.value)}
                            required
                        />
                        <InputError message={topicForm.errors.topic} className="mt-1" />
                    </div>

                    <div>
                        <InputLabel htmlFor="ts_notes" value="Catatan / Sub-Materi (Opsional)" className="text-xs" />
                        <textarea
                            id="ts_notes"
                            rows={2}
                            className="mt-1 block w-full rounded-xl border-slate-300 text-base sm:text-xs shadow-2xs focus:border-brand-primary focus:ring-brand-primary"
                            value={topicForm.data.notes}
                            onChange={(e) => topicForm.setData('notes', e.target.value)}
                        />
                    </div>

                    <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 border-t border-line-subtle pt-4">
                        <SecondaryButton
                            type="button"
                            onClick={() => setShowTopicModal(false)}
                            className="w-full sm:w-auto justify-center min-h-[44px] sm:min-h-0 text-xs"
                        >
                            Batal
                        </SecondaryButton>
                        <PrimaryButton
                            disabled={topicForm.processing}
                            className="w-full sm:w-auto justify-center min-h-[44px] sm:min-h-0 text-xs"
                        >
                            {topicForm.processing ? 'Menyimpan...' : 'Simpan Topik'}
                        </PrimaryButton>
                    </div>
                </form>
            </Modal>
        </AuthenticatedLayout>
    );
}
