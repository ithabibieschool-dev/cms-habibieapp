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
    student_id: number;
    nisn?: string | null;
    name: string;
    gender?: string | null;
    enrollment_type?: string | null;
    status: AttendanceStatus | null;
    check_in?: string | null;
    notes?: string | null;
}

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
    materials,
    assignments,
    defaultDurationHours,
}: Props) {
    const { flash } = usePage<PageProps>().props;
    const [activeTab, setActiveTab] = useState<'attendance' | 'journal' | 'resources'>('attendance');
    const [showTopicModal, setShowTopicModal] = useState(false);

    // State Absensi Siswa
    const [attendanceRows, setAttendanceRows] = useState<
        Record<number, { status: AttendanceStatus; notes: string }>
    >({});
    const [savingAttendance, setSavingAttendance] = useState(false);
    const [markingAll, setMarkingAll] = useState(false);

    useEffect(() => {
        const next: Record<number, { status: AttendanceStatus; notes: string }> = {};
        (sheetData?.students || []).forEach((s) => {
            next[s.student_id] = {
                status: s.status || 'hadir',
                notes: s.notes || '',
            };
        });
        setAttendanceRows(next);
    }, [sheetData]);

    const hasSavedAttendance = useMemo(
        () => (sheetData?.students || []).some((s) => Boolean(s.status)),
        [sheetData]
    );

    const attendanceCounts = useMemo(() => {
        const counts: Record<AttendanceStatus, number> = {
            hadir: 0,
            terlambat: 0,
            izin: 0,
            sakit: 0,
            alpa: 0,
        };
        Object.values(attendanceRows).forEach((row) => {
            if (counts[row.status] !== undefined) {
                counts[row.status]++;
            }
        });
        return counts;
    }, [attendanceRows]);

    const handleSaveAttendance = () => {
        const payload = (sheetData?.students || []).map((s) => ({
            student_id: s.student_id,
            status: attendanceRows[s.student_id]?.status || 'hadir',
            notes: attendanceRows[s.student_id]?.notes || '',
        }));
        setSavingAttendance(true);
        router.post(
            route('student-attendances.bulk-store'),
            {
                school_class_id: schedule.school_class_id,
                date: sessionDate,
                attendance_type: 'mapel',
                subject_id: schedule.subject_id,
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
            next[s.student_id] = {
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
                  .filter((s) => studentEvals[s.student_id]?.included !== false)
                  .map((s) => {
                      const ev = studentEvals[s.student_id];
                      const criteriaScores =
                          evaluationCriteria.length > 0 && ev
                              ? evaluationCriteria.map((c) => ({
                                    evaluation_criterion_id: c.id,
                                    score: ev.criteria_scores?.[c.id]?.score ?? ev.comprehension_score ?? 80,
                                    notes: ev.criteria_scores?.[c.id]?.notes || '',
                                }))
                              : undefined;
                      return {
                          student_id: s.student_id,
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
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <Link
                            href={route('dashboard')}
                            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                            &larr; Kembali
                        </Link>
                        <div>
                            <h2 className="text-lg font-bold text-slate-900 leading-tight">
                                Ruang Mengajar: {schedule.subject?.name} — Kelas {schedule.school_class?.name}
                            </h2>
                            <p className="text-xs text-slate-500">
                                {sessionDateFormatted} • {schedule.start_time.substring(0, 5)} - {schedule.end_time.substring(0, 5)} WIB
                                {schedule.room ? ` • Ruang ${schedule.room}` : ''}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <label className="text-xs font-semibold text-slate-500">Tanggal Sesi:</label>
                        <input
                            type="date"
                            value={sessionDate}
                            onChange={(e) => {
                                if (!e.target.value) return;
                                router.get(route('teaching-sessions.show', schedule.id), {
                                    date: e.target.value,
                                });
                            }}
                            className="rounded-xl border-slate-300 text-xs font-semibold text-slate-700 shadow-2xs focus:border-indigo-500 focus:ring-indigo-500"
                        />
                    </div>
                </div>
            }
        >
            <Head title={`Buka Kelas - ${schedule.subject?.name} (${schedule.school_class?.name})`} />

            <div className="mx-auto max-w-7xl space-y-5 px-4 py-6 sm:px-6 lg:px-8">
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
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    <div className="lg:col-span-2 rounded-2xl border border-indigo-200/80 bg-gradient-to-r from-indigo-50/80 via-white to-sky-50/70 p-4 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="space-y-1">
                            <span className="inline-flex items-center rounded-full bg-indigo-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-indigo-700">
                                Topik Pembelajaran Minggu Ini ({weekStart})
                            </span>
                            <h3 className="text-sm font-bold text-slate-900">
                                {activeTopicText || 'Topik minggu ini belum diatur'}
                            </h3>
                            {weeklyTopic?.notes && (
                                <p className="text-xs text-slate-600">{weeklyTopic.notes}</p>
                            )}
                        </div>
                        <button
                            type="button"
                            onClick={() => setShowTopicModal(true)}
                            className="shrink-0 rounded-xl border border-indigo-200 bg-white px-3 py-2 text-xs font-semibold text-indigo-700 shadow-2xs hover:bg-indigo-50"
                        >
                            {weeklyTopic ? 'Ubah Topik Minggu Ini' : '+ Atur Topik Minggu Ini'}
                        </button>
                    </div>

                    <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs flex flex-col justify-center gap-2">
                        <div className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                            Status Administrasi Sesi
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                            <span
                                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${
                                    hasSavedAttendance
                                        ? 'bg-emerald-100 text-emerald-800'
                                        : 'bg-amber-100 text-amber-800'
                                }`}
                            >
                                {hasSavedAttendance ? '✓ Absensi Tersimpan' : '• Absensi Belum Diisi'}
                            </span>
                            <span
                                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${
                                    todayJournal
                                        ? 'bg-emerald-100 text-emerald-800'
                                        : 'bg-amber-100 text-amber-800'
                                }`}
                            >
                                {todayJournal ? '✓ Jurnal Terisi' : '• Jurnal Belum Diisi'}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Tab Navigation */}
                <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
                    <button
                        type="button"
                        onClick={() => setActiveTab('attendance')}
                        className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                            activeTab === 'attendance'
                                ? 'bg-indigo-600 text-white shadow-xs'
                                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                        }`}
                    >
                        1. Absensi Siswa ({sheetData?.students?.length || 0})
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveTab('journal')}
                        className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                            activeTab === 'journal'
                                ? 'bg-indigo-600 text-white shadow-xs'
                                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                        }`}
                    >
                        2. Jurnal Mengajar {todayJournal ? '✓' : ''}
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveTab('resources')}
                        className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                            activeTab === 'resources'
                                ? 'bg-indigo-600 text-white shadow-xs'
                                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                        }`}
                    >
                        3. Materi, Tugas &amp; Riwayat ({recentJournals.length})
                    </button>
                </div>

                {/* TAB 1: ABSENSI SISWA */}
                {activeTab === 'attendance' && (
                    <div className="rounded-2xl border border-slate-200/80 bg-white shadow-2xs overflow-hidden">
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/80 px-5 py-3.5">
                            <div className="flex flex-wrap items-center gap-2 text-xs">
                                <span className="font-bold text-slate-700">Rekap Sesi:</span>
                                <span className="rounded-full bg-emerald-100 px-2 py-0.5 font-semibold text-emerald-800">
                                    Hadir: {attendanceCounts.hadir}
                                </span>
                                <span className="rounded-full bg-amber-100 px-2 py-0.5 font-semibold text-amber-800">
                                    Terlambat: {attendanceCounts.terlambat}
                                </span>
                                <span className="rounded-full bg-sky-100 px-2 py-0.5 font-semibold text-sky-800">
                                    Izin: {attendanceCounts.izin}
                                </span>
                                <span className="rounded-full bg-indigo-100 px-2 py-0.5 font-semibold text-indigo-800">
                                    Sakit: {attendanceCounts.sakit}
                                </span>
                                <span className="rounded-full bg-rose-100 px-2 py-0.5 font-semibold text-rose-800">
                                    Alpa: {attendanceCounts.alpa}
                                </span>
                            </div>

                            <div className="flex items-center gap-2">
                                <SecondaryButton
                                    type="button"
                                    disabled={markingAll || !(sheetData?.students?.length)}
                                    onClick={handleMarkAllPresent}
                                    className="text-xs"
                                >
                                    {markingAll ? 'Memproses...' : 'Hadir Semua'}
                                </SecondaryButton>
                                <PrimaryButton
                                    type="button"
                                    disabled={savingAttendance || !(sheetData?.students?.length)}
                                    onClick={handleSaveAttendance}
                                    className="text-xs"
                                >
                                    {savingAttendance ? 'Menyimpan...' : 'Simpan Absensi'}
                                </PrimaryButton>
                            </div>
                        </div>

                        {sheetData?.students?.length ? (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-xs">
                                    <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase text-slate-500">
                                        <tr>
                                            <th className="px-4 py-3 w-10">#</th>
                                            <th className="px-4 py-3">Siswa</th>
                                            <th className="px-4 py-3">Status Kehadiran</th>
                                            <th className="px-4 py-3">Catatan</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {sheetData.students.map((student, idx) => {
                                            const current = attendanceRows[student.student_id] || {
                                                status: 'hadir' as AttendanceStatus,
                                                notes: '',
                                            };
                                            return (
                                                <tr key={student.student_id} className="hover:bg-slate-50/60">
                                                    <td className="px-4 py-3 font-mono text-slate-400">
                                                        {idx + 1}
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <div className="font-bold text-slate-900">
                                                            {student.name}
                                                        </div>
                                                        <div className="text-[11px] text-slate-500">
                                                            {student.nisn ? `NISN: ${student.nisn}` : 'Siswa'}
                                                            {student.enrollment_type === 'cross_class' && (
                                                                <span className="ml-1.5 rounded bg-indigo-50 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-700">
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
                                                                                [student.student_id]: {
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
                                                                    [student.student_id]: {
                                                                        ...current,
                                                                        notes: e.target.value,
                                                                    },
                                                                }))
                                                            }
                                                            placeholder="Catatan opsional..."
                                                            className="w-full rounded-lg border-slate-200 text-xs focus:border-indigo-500 focus:ring-indigo-500"
                                                        />
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <div className="py-12 text-center text-xs text-slate-400">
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
                            className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs space-y-4"
                        >
                            <div className="border-b border-slate-100 pb-3 flex flex-wrap items-center justify-between gap-2">
                                <div>
                                    <h3 className="text-sm font-bold text-slate-900">
                                        {todayJournal ? 'Tambah Catatan Jurnal Tambahan' : 'Isi Jurnal Mengajar Sesi Ini'}
                                    </h3>
                                    <p className="text-xs text-slate-500">
                                        Topik dan jam belajar otomatis mengikuti jadwal &amp; topik minggu ini.
                                    </p>
                                </div>
                                <Link
                                    href={route('teaching-sessions.journal', {
                                        schedule: schedule.id,
                                        date: sessionDate,
                                    })}
                                    className="text-xs font-semibold text-indigo-600 hover:underline"
                                >
                                    Buka Halaman Jurnal Lengkap (Mode Suara) &rarr;
                                </Link>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                <div>
                                    <InputLabel htmlFor="j_start_time" value="Jam Mulai" className="text-xs" />
                                    <TextInput
                                        id="j_start_time"
                                        type="time"
                                        className="mt-1 block w-full text-xs font-mono"
                                        value={journalForm.data.start_time}
                                        onChange={(e) => journalForm.setData('start_time', e.target.value)}
                                    />
                                </div>
                                <div>
                                    <InputLabel htmlFor="j_end_time" value="Jam Selesai" className="text-xs" />
                                    <TextInput
                                        id="j_end_time"
                                        type="time"
                                        className="mt-1 block w-full text-xs font-mono"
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
                                        className="mt-1 block w-full text-xs"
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
                                    className="mt-1 block w-full text-xs"
                                    placeholder="Masukkan topik pembelajaran hari ini"
                                    value={journalForm.data.topic}
                                    onChange={(e) => journalForm.setData('topic', e.target.value)}
                                    required
                                />
                                <InputError message={journalForm.errors.topic} className="mt-1" />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <InputLabel htmlFor="j_achievement" value="Capaian Modul / Progres Kelas" className="text-xs" />
                                    <textarea
                                        id="j_achievement"
                                        rows={3}
                                        className="mt-1 block w-full rounded-xl border-slate-300 text-xs shadow-2xs focus:border-indigo-500 focus:ring-indigo-500"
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
                                        className="mt-1 block w-full rounded-xl border-slate-300 text-xs shadow-2xs focus:border-indigo-500 focus:ring-indigo-500"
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
                                    className="mt-1 block w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-indigo-700 hover:file:bg-indigo-100"
                                />
                                <InputError message={journalForm.errors.documentation_photo} className="mt-1" />
                            </div>

                            {/* Jurnal & Evaluasi Siswa di Kelas */}
                            {(sheetData?.students?.length || 0) > 0 && (
                                <div className="rounded-2xl border border-indigo-200/80 bg-indigo-50/30 p-4 space-y-3">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <label className="flex items-center gap-2 text-xs font-bold text-slate-900 cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={includeStudentEvals}
                                                onChange={(e) => setIncludeStudentEvals(e.target.checked)}
                                                className="rounded text-indigo-600 focus:ring-indigo-500"
                                            />
                                            <span>
                                                Isi Jurnal &amp; Evaluasi Perkembangan Siswa ({sheetData.students.length} Siswa)
                                            </span>
                                        </label>

                                        {includeStudentEvals && (
                                            <div className="flex flex-wrap items-center gap-1.5">
                                                <button
                                                    type="button"
                                                    onClick={() => applyTagToAllStudents('paham_mandiri')}
                                                    className="rounded-lg border border-indigo-200 bg-white px-2 py-1 text-[10px] font-semibold text-indigo-700 hover:bg-indigo-50"
                                                >
                                                    Semua Paham Mandiri
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => applyTagToAllStudents('sangat_aktif')}
                                                    className="rounded-lg border border-emerald-200 bg-white px-2 py-1 text-[10px] font-semibold text-emerald-700 hover:bg-emerald-50"
                                                >
                                                    Semua Sangat Aktif
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => applyTagToAllStudents('perlu_bimbingan')}
                                                    className="rounded-lg border border-amber-200 bg-white px-2 py-1 text-[10px] font-semibold text-amber-700 hover:bg-amber-50"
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
                                                    className="w-full text-xs py-1"
                                                />
                                            </div>

                                            <div className="max-h-96 overflow-y-auto space-y-2.5 pr-1">
                                                {filteredEvalStudents.map((st, idx) => {
                                                    const ev = studentEvals[st.student_id] || {
                                                        included: true,
                                                        achievement_tag: 'paham_mandiri' as AchievementTag,
                                                        comprehension_score: 80,
                                                        formal_narrative: '',
                                                        criteria_scores: {},
                                                    };
                                                    return (
                                                        <div
                                                            key={st.student_id}
                                                            className="rounded-xl border border-slate-200 bg-white p-3 space-y-2.5"
                                                        >
                                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                                                <label className="flex items-center gap-2 text-xs cursor-pointer">
                                                                    <input
                                                                        type="checkbox"
                                                                        checked={ev.included}
                                                                        onChange={(e) =>
                                                                            setStudentEvals((prev) => ({
                                                                                ...prev,
                                                                                [st.student_id]: {
                                                                                    ...ev,
                                                                                    included: e.target.checked,
                                                                                },
                                                                            }))
                                                                        }
                                                                        className="rounded text-indigo-600 focus:ring-indigo-500"
                                                                    />
                                                                    <span className="font-bold text-slate-900">
                                                                        {idx + 1}. {st.name}
                                                                    </span>
                                                                    {st.nisn && (
                                                                        <span className="font-mono text-[10px] text-slate-400">
                                                                            ({st.nisn})
                                                                        </span>
                                                                    )}
                                                                </label>

                                                                {ev.included && (
                                                                    <div className="flex flex-wrap items-center gap-1.5">
                                                                        {(
                                                                            [
                                                                                { key: 'paham_mandiri', label: 'Paham Mandiri', cls: 'bg-indigo-600 text-white border-indigo-600' },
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
                                                                                        [st.student_id]: {
                                                                                            ...ev,
                                                                                            achievement_tag: tag.key,
                                                                                        },
                                                                                    }))
                                                                                }
                                                                                className={`rounded-lg border px-2 py-0.5 text-[10px] font-semibold transition ${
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
                                                                        <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">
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
                                                                                    [st.student_id]: {
                                                                                        ...ev,
                                                                                        comprehension_score: Math.max(
                                                                                            0,
                                                                                            Math.min(100, Number(e.target.value))
                                                                                        ),
                                                                                    },
                                                                                }))
                                                                            }
                                                                            className="w-full rounded-lg border-slate-200 text-xs py-1 font-mono"
                                                                        />
                                                                    </div>
                                                                    <div className="sm:col-span-3">
                                                                        <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">
                                                                            Catatan / Jurnal Perkembangan Siswa (Opsional)
                                                                        </label>
                                                                        <input
                                                                            type="text"
                                                                            value={ev.formal_narrative}
                                                                            onChange={(e) =>
                                                                                setStudentEvals((prev) => ({
                                                                                    ...prev,
                                                                                    [st.student_id]: {
                                                                                        ...ev,
                                                                                        formal_narrative: e.target.value,
                                                                                    },
                                                                                }))
                                                                            }
                                                                            placeholder={`Catatan perkembangan ${st.name} pada sesi ini...`}
                                                                            className="w-full rounded-lg border-slate-200 text-xs py-1"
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

                            <div className="flex justify-end border-t border-slate-100 pt-4">
                                <PrimaryButton disabled={submittingJournal} className="text-xs">
                                    {submittingJournal ? 'Menyimpan...' : 'Simpan Jurnal Mengajar & Evaluasi Siswa'}
                                </PrimaryButton>
                            </div>
                        </form>
                    </div>
                )}

                {/* TAB 3: MATERI, TUGAS & RIWAYAT PERTEMUAN */}
                {activeTab === 'resources' && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                        {/* Riwayat Jurnal Terakhir */}
                        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs space-y-3">
                            <h3 className="text-sm font-bold text-slate-900">
                                Riwayat Pertemuan Terakhir
                            </h3>
                            {recentJournals.length > 0 ? (
                                <div className="divide-y divide-slate-100">
                                    {recentJournals.map((j) => (
                                        <div key={j.id} className="py-2.5 space-y-1">
                                            <div className="flex items-center justify-between text-xs">
                                                <span className="font-bold text-indigo-700">
                                                    {j.journal_date}
                                                </span>
                                                <span className="text-[11px] text-slate-500">
                                                    {j.employee?.name || 'Guru'}
                                                </span>
                                            </div>
                                            <p className="text-xs font-semibold text-slate-900">{j.topic}</p>
                                            {j.module_achievement && (
                                                <p className="text-[11px] text-slate-600">{j.module_achievement}</p>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="py-6 text-center text-xs text-slate-400">
                                    Belum ada riwayat jurnal mengajar untuk kelas &amp; mapel ini.
                                </p>
                            )}
                        </div>

                        {/* Materi & Tugas */}
                        <div className="space-y-5">
                            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs space-y-3">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-sm font-bold text-slate-900">
                                        Materi Pembelajaran ({materials.length})
                                    </h3>
                                    <Link
                                        href={route('learning-materials.index')}
                                        className="text-xs font-semibold text-indigo-600 hover:underline"
                                    >
                                        Kelola Materi &rarr;
                                    </Link>
                                </div>
                                {materials.length > 0 ? (
                                    <div className="divide-y divide-slate-100 text-xs">
                                        {materials.map((m) => (
                                            <div key={m.id} className="py-2 flex items-center justify-between gap-2">
                                                <div className="min-w-0">
                                                    <p className="font-semibold text-slate-900 truncate">{m.title}</p>
                                                    <p className="text-[11px] text-slate-500 capitalize">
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
                                    <p className="py-4 text-center text-xs text-slate-400">
                                        Belum ada materi untuk mapel &amp; kelas ini.
                                    </p>
                                )}
                            </div>

                            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs space-y-3">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-sm font-bold text-slate-900">
                                        Tugas &amp; Penilaian ({assignments.length})
                                    </h3>
                                    <Link
                                        href={route('assignments.index')}
                                        className="text-xs font-semibold text-indigo-600 hover:underline"
                                    >
                                        Kelola Tugas &rarr;
                                    </Link>
                                </div>
                                {assignments.length > 0 ? (
                                    <div className="divide-y divide-slate-100 text-xs">
                                        {assignments.map((a) => (
                                            <div key={a.id} className="py-2 flex items-center justify-between gap-2">
                                                <div className="min-w-0">
                                                    <p className="font-semibold text-slate-900 truncate">{a.title}</p>
                                                    <p className="text-[11px] text-slate-500">
                                                        {a.due_date ? `Batas: ${a.due_date.substring(0, 10)}` : 'Tanpa batas waktu'}
                                                    </p>
                                                </div>
                                                <span className="shrink-0 rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-700 capitalize">
                                                    {a.status}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="py-4 text-center text-xs text-slate-400">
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
                <form onSubmit={handleSaveTopic} className="p-6 space-y-4">
                    <div className="border-b border-slate-100 pb-3">
                        <h3 className="text-base font-bold text-slate-900">
                            Atur Topik Pembelajaran Minggu Ini
                        </h3>
                        <p className="text-xs text-slate-500 mt-0.5">
                            {schedule.subject?.name} • Kelas {schedule.school_class?.name} (Minggu {weekStart})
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
                                className="mt-1 block w-full rounded-xl border-slate-300 text-xs shadow-2xs focus:border-indigo-500 focus:ring-indigo-500"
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
                            className="mt-1 block w-full text-xs"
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
                            className="mt-1 block w-full rounded-xl border-slate-300 text-xs shadow-2xs focus:border-indigo-500 focus:ring-indigo-500"
                            value={topicForm.data.notes}
                            onChange={(e) => topicForm.setData('notes', e.target.value)}
                        />
                    </div>

                    <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
                        <SecondaryButton type="button" onClick={() => setShowTopicModal(false)} className="text-xs">
                            Batal
                        </SecondaryButton>
                        <PrimaryButton disabled={topicForm.processing} className="text-xs">
                            {topicForm.processing ? 'Menyimpan...' : 'Simpan Topik'}
                        </PrimaryButton>
                    </div>
                </form>
            </Modal>
        </AuthenticatedLayout>
    );
}
