import React, { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { PageProps } from '@/types';

interface ExamItem {
    id: number;
    title: string;
    subject_id: number;
    school_class_id: number | null;
    semester_id: number;
    assessment_id: number | null;
    duration_minutes: number;
    randomize_questions: boolean;
    randomize_options: boolean;
    max_tab_switches: number;
    require_fullscreen: boolean;
    passing_score: number;
    status: 'draft' | 'published' | 'closed';
    token: string;
    description: string | null;
    questions_count: number;
    attempts_count: number;
    subject?: { id: number; name: string; code: string } | null;
    school_class?: { id: number; name: string } | null;
    teacher?: { id: number; name: string } | null;
    assessment?: { id: number; title: string; type: string; weight: number } | null;
}

interface QuestionItem {
    id: number;
    cbt_exam_id: number;
    question_type: 'multiple_choice' | 'multiple_answer' | 'matching' | 'essay';
    question_text: string;
    options: any;
    correct_answer: any;
    points: number;
    explanation: string | null;
    order: number;
}

interface AnswerItem {
    id: number;
    cbt_question_id: number;
    answer_value: any;
    is_correct: boolean | null;
    points_earned: number;
    teacher_feedback: string | null;
    question?: {
        id: number;
        question_type: string;
        question_text: string;
        points: number;
    } | null;
}

interface AttemptItem {
    id: number;
    cbt_exam_id: number;
    student_id: number;
    started_at: string;
    expires_at: string;
    submitted_at: string | null;
    tab_switch_count: number;
    violation_logs: Array<{ type: string; details: string | null; timestamp: string }> | null;
    objective_score: number;
    essay_score: number;
    final_score: number;
    status: 'ongoing' | 'submitted' | 'graded' | 'disqualified';
    student?: { id: number; name: string; nis: string; current_class?: { id: number; name: string } | null } | null;
    answers?: AnswerItem[];
}

interface Props extends PageProps {
    semesters: Array<{ id: number; name: string; is_active: boolean }>;
    activeSemester: { id: number; name: string; is_active: boolean } | null;
    exams: ExamItem[];
    selectedExam: ExamItem | null;
    questions: QuestionItem[];
    attempts: AttemptItem[];
    studentProfile: { id: number; name: string; nis: string; current_class_id: number | null } | null;
    studentAttemptsMap: Record<number, AttemptItem>;
    subjects: Array<{ id: number; name: string; code: string }>;
    classes: Array<{ id: number; name: string }>;
    assessments: Array<{ id: number; title: string; subject_id: number; school_class_id: number; semester_id: number; type: string }>;
    stats: {
        total_exams: number;
        published_exams: number;
        total_questions: number;
        total_attempts: number;
    };
    filters: {
        semester_id: number | null;
        exam_id: number | null;
    };
}

const QUESTION_TYPE_LABELS: Record<string, string> = {
    multiple_choice: 'Pilihan Ganda (1 Jawaban)',
    multiple_answer: 'Pilihan Jamak (Multi Jawaban)',
    matching: 'Menjodohkan Pasangan',
    essay: 'Uraian / Esai',
};

export default function CbtIndex({
    semesters,
    activeSemester,
    exams,
    selectedExam,
    questions,
    attempts,
    studentAttemptsMap,
    subjects,
    classes,
    assessments,
    stats,
    filters,
}: Props) {
    const { auth, activeTemplate } = usePage<PageProps>().props;
    const isFm27 = activeTemplate?.slug === 'fm27' || activeTemplate?.layout_shell === 'dual-topbar-widescreen';
    const roleNames = (auth.user?.roles || []).map((r: string | { name: string }) =>
        typeof r === 'string' ? r : r.name
    );
    const isStudent = roleNames.includes('Siswa') && !roleNames.includes('Superadmin');

    const [activeTab, setActiveTab] = useState<'exams' | 'questions' | 'attempts'>('exams');
    const [showExamModal, setShowExamModal] = useState(false);
    const [editingExam, setEditingExam] = useState<ExamItem | null>(null);
    const [startingExam, setStartingExam] = useState<ExamItem | null>(null);
    const [gradingAttempt, setGradingAttempt] = useState<AttemptItem | null>(null);

    // Form Ujian CBT
    const examForm = useForm({
        title: '',
        subject_id: (subjects[0]?.id || '') as string | number,
        school_class_id: '' as string | number,
        semester_id: activeSemester?.id || '',
        assessment_id: '' as string | number,
        duration_minutes: 60,
        randomize_questions: true,
        randomize_options: true,
        max_tab_switches: 3,
        require_fullscreen: true,
        passing_score: 75,
        status: 'published' as 'draft' | 'published' | 'closed',
        token: '',
        description: '',
    });

    // Form Tambah Butir Soal Multi-Format
    const [qType, setQType] = useState<'multiple_choice' | 'multiple_answer' | 'matching' | 'essay'>('multiple_choice');
    const [qText, setQText] = useState('');
    const [qPoints, setQPoints] = useState(10);
    const [mcOptions, setMcOptions] = useState([
        { key: 'A', text: '' },
        { key: 'B', text: '' },
        { key: 'C', text: '' },
        { key: 'D', text: '' },
    ]);
    const [mcCorrect, setMcCorrect] = useState('A');
    const [maCorrect, setMaCorrect] = useState<string[]>(['A']);
    const [matchPairs, setMatchPairs] = useState([
        { left_key: '1', left_text: '', right_key: 'X', right_text: '' },
        { left_key: '2', left_text: '', right_key: 'Y', right_text: '' },
    ]);
    const [savingQuestion, setSavingQuestion] = useState(false);

    // Form Mulai Ujian Siswa (Token)
    const startForm = useForm({
        token: '',
    });

    // State Koreksi Esai Guru
    const [essayGrades, setEssayGrades] = useState<
        Array<{ cbt_question_id: number; points_earned: number; teacher_feedback: string }>
    >([]);

    const handleFilterChange = (newSemesterId?: number | null, newExamId?: number | null) => {
        router.get(
            route('cbt.index'),
            {
                semester_id: newSemesterId ?? filters.semester_id,
                exam_id: newExamId ?? selectedExam?.id,
            },
            { preserveState: true, preserveScroll: true }
        );
    };

    const openCreateExam = () => {
        setEditingExam(null);
        examForm.setData({
            title: '',
            subject_id: subjects[0]?.id || '',
            school_class_id: '',
            semester_id: activeSemester?.id || '',
            assessment_id: '',
            duration_minutes: 60,
            randomize_questions: true,
            randomize_options: true,
            max_tab_switches: 3,
            require_fullscreen: true,
            passing_score: 75,
            status: 'published',
            token: `CBT${Math.floor(100 + Math.random() * 900)}`,
            description: '',
        });
        setShowExamModal(true);
    };

    const openEditExam = (ex: ExamItem) => {
        setEditingExam(ex);
        examForm.setData({
            title: ex.title,
            subject_id: ex.subject_id,
            school_class_id: ex.school_class_id || '',
            semester_id: ex.semester_id,
            assessment_id: ex.assessment_id || '',
            duration_minutes: ex.duration_minutes,
            randomize_questions: ex.randomize_questions,
            randomize_options: ex.randomize_options,
            max_tab_switches: ex.max_tab_switches,
            require_fullscreen: ex.require_fullscreen,
            passing_score: Number(ex.passing_score),
            status: ex.status,
            token: ex.token,
            description: ex.description || '',
        });
        setShowExamModal(true);
    };

    const submitExam = (e: React.FormEvent) => {
        e.preventDefault();
        if (editingExam) {
            examForm.put(route('cbt.exams.update', editingExam.id), {
                onSuccess: () => setShowExamModal(false),
            });
        } else {
            examForm.post(route('cbt.exams.store'), {
                onSuccess: () => setShowExamModal(false),
            });
        }
    };

    const submitQuestion = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedExam) return;

        let optionsPayload: any = null;
        let correctPayload: any = null;

        if (qType === 'multiple_choice') {
            optionsPayload = mcOptions;
            correctPayload = mcCorrect;
        } else if (qType === 'multiple_answer') {
            optionsPayload = mcOptions;
            correctPayload = maCorrect;
        } else if (qType === 'matching') {
            optionsPayload = matchPairs;
            const mapObj: Record<string, string> = {};
            matchPairs.forEach((p) => {
                mapObj[p.left_key] = p.right_key;
            });
            correctPayload = mapObj;
        }

        setSavingQuestion(true);
        router.post(
            route('cbt.questions.store', selectedExam.id),
            {
                question_type: qType,
                question_text: qText,
                options: optionsPayload,
                correct_answer: correctPayload,
                points: qPoints,
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setQText('');
                },
                onFinish: () => setSavingQuestion(false),
            }
        );
    };

    const openEssayGrader = (att: AttemptItem) => {
        setGradingAttempt(att);
        const essayAns = (att.answers || []).filter((a) => a.question?.question_type === 'essay');
        setEssayGrades(
            essayAns.map((a) => ({
                cbt_question_id: a.cbt_question_id,
                points_earned: Number(a.points_earned) || 0,
                teacher_feedback: a.teacher_feedback || '',
            }))
        );
    };

    const submitEssayGrade = (e: React.FormEvent) => {
        e.preventDefault();
        if (!gradingAttempt) return;
        router.post(
            route('cbt.attempts.grade-essay', gradingAttempt.id),
            { grades: essayGrades },
            {
                preserveScroll: true,
                onSuccess: () => setGradingAttempt(null),
            }
        );
    };

    return (
        <AuthenticatedLayout
            header={
                isFm27 ? undefined : (
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                        <h2 className="text-xl font-bold text-slate-900">
                            Ujian Daring CBT (Computer-Based Test)
                        </h2>
                        <p className="text-xs text-slate-500 mt-0.5">
                            Bank soal multi-format, pelaksanaan ujian berwaktu dengan proteksi anti-curang & sinkronisasi otomatis ke Buku Nilai
                        </p>
                    </div>
                    {!isStudent && (
                        <div className="flex items-center gap-2">
                            <select
                                value={activeSemester?.id || ''}
                                onChange={(e) => handleFilterChange(Number(e.target.value), selectedExam?.id)}
                                className="rounded-xl border-slate-200 text-xs font-medium py-2 px-3"
                            >
                                {semesters.map((s) => (
                                    <option key={s.id} value={s.id}>
                                        {s.name}
                                    </option>
                                ))}
                            </select>
                            <button
                                type="button"
                                onClick={openCreateExam}
                                className="px-3.5 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 transition shadow-xs"
                            >
                                + Buat Ujian CBT
                            </button>
                        </div>
                    )}
                </div>
                )
            }
        >
            <Head title="Ujian Daring CBT" />

            <div className={isFm27 ? 'flex-1 flex flex-col gap-2 min-h-0 h-full select-none' : 'py-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6'}>
                {isFm27 && (
                    <div className="fm-panel p-2 shrink-0 flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] font-extrabold text-blue-700 uppercase">
                            🖥️ UJIAN DARING CBT (COMPUTER-BASED TEST)
                        </span>
                        {!isStudent && (
                            <div className="flex items-center gap-1.5">
                                <select
                                    value={activeSemester?.id || ''}
                                    onChange={(e) => handleFilterChange(Number(e.target.value), selectedExam?.id)}
                                    className="rounded-sm border-slate-300 text-[11px] font-semibold py-1 px-2 bg-white"
                                >
                                    {semesters.map((s) => (
                                        <option key={s.id} value={s.id}>
                                            {s.name}
                                        </option>
                                    ))}
                                </select>
                                <button
                                    type="button"
                                    onClick={openCreateExam}
                                    className="px-2.5 py-1 rounded-sm bg-blue-600 text-white text-[11px] font-bold hover:bg-blue-700 transition"
                                >
                                    + Buat Ujian CBT
                                </button>
                            </div>
                        )}
                    </div>
                )}

                <div className={isFm27 ? 'flex-1 min-h-0 overflow-y-auto pr-0.5 space-y-3' : 'space-y-6'}>
                {/* TAMPILAN KHUSUS SISWA */}
                {isStudent ? (
                <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {exams.map((ex) => {
                            const myAttempt = studentAttemptsMap?.[ex.id];
                            return (
                                <div
                                    key={ex.id}
                                    className="bg-white rounded-2xl border border-slate-100 p-5 shadow-xs flex flex-col justify-between"
                                >
                                    <div>
                                        <div className="flex items-center justify-between">
                                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700">
                                                {ex.subject?.name || 'Mata Pelajaran'}
                                            </span>
                                            <span className="text-xs font-bold text-slate-500">
                                                ⏱ {ex.duration_minutes} Menit
                                            </span>
                                        </div>
                                        <h3 className="text-base font-bold text-slate-900 mt-3">{ex.title}</h3>
                                        <p className="text-xs text-slate-500 mt-1">
                                            Jumlah Soal: {ex.questions_count} Butir • KKM: {ex.passing_score}
                                        </p>

                                        {myAttempt && (
                                            <div className="mt-4 p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs space-y-1">
                                                <div className="flex justify-between">
                                                    <span className="text-slate-500">Status Pengerjaan:</span>
                                                    <span className="font-bold uppercase text-indigo-700">
                                                        {myAttempt.status}
                                                    </span>
                                                </div>
                                                {myAttempt.status !== 'ongoing' && (
                                                    <div className="flex justify-between">
                                                        <span className="text-slate-500">Nilai Akhir:</span>
                                                        <span className="text-sm font-extrabold text-emerald-600">
                                                            {myAttempt.final_score}
                                                        </span>
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>

                                    <div className="mt-4 pt-3 border-t border-slate-100">
                                        {!myAttempt ? (
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setStartingExam(ex);
                                                    startForm.setData('token', '');
                                                }}
                                                className="w-full py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700 transition"
                                            >
                                                Mulai Kerjakan Ujian
                                            </button>
                                        ) : myAttempt.status === 'ongoing' ? (
                                            <Link
                                                href={route('cbt.attempts.take', myAttempt.id)}
                                                className="block w-full text-center py-2 rounded-xl bg-amber-500 text-white text-xs font-bold hover:bg-amber-600 transition"
                                            >
                                                Lanjutkan Ujian Berjalan
                                            </Link>
                                        ) : (
                                            <span className="block text-center text-xs font-semibold text-emerald-600 py-1">
                                                ✓ Ujian Telah Dikumpulkan
                                            </span>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                        {exams.length === 0 && (
                            <div className="col-span-full bg-white rounded-2xl border border-slate-100 p-10 text-center text-xs text-slate-400">
                                Belum ada sesi ujian CBT yang aktif untuk kelas Anda.
                            </div>
                        )}
                    </div>
                </div>
            ) : (
                /* TAMPILAN GURU / ADMIN */
                <div className="space-y-6">
                    {/* KPI Cards */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                        <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-xs">
                            <span className="text-xs text-slate-500">Total Sesi Ujian CBT</span>
                            <div className="text-2xl font-extrabold text-slate-900 mt-1">{stats.total_exams}</div>
                            <span className="text-[11px] text-emerald-600">{stats.published_exams} ujian dipublikasikan</span>
                        </div>
                        <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-xs">
                            <span className="text-xs text-slate-500">Total Bank Soal</span>
                            <div className="text-2xl font-extrabold text-indigo-600 mt-1">{stats.total_questions} Butir</div>
                            <span className="text-[11px] text-slate-400">PG, Jamak, Menjodohkan, Esai</span>
                        </div>
                        <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-xs">
                            <span className="text-xs text-slate-500">Total Partisipasi Siswa</span>
                            <div className="text-2xl font-extrabold text-amber-600 mt-1">{stats.total_attempts} Peserta</div>
                            <span className="text-[11px] text-slate-400">Terekam dengan pengawas anti-curang</span>
                        </div>
                        <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-xs">
                            <span className="text-xs text-slate-500">Token Ujian Dipilih</span>
                            <div className="text-xl font-mono font-extrabold text-indigo-700 mt-1">
                                {selectedExam?.token || '-'}
                            </div>
                            <span className="text-[11px] text-slate-400 truncate block">
                                {selectedExam?.title || 'Pilih ujian'}
                            </span>
                        </div>
                    </div>

                    {/* Tab Switcher & Exam Selector */}
                    <div className="bg-white rounded-2xl border border-slate-100 shadow-xs p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-2 overflow-x-auto">
                            <button
                                type="button"
                                onClick={() => setActiveTab('exams')}
                                className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
                                    activeTab === 'exams'
                                        ? 'bg-indigo-600 text-white'
                                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                }`}
                            >
                                1. Daftar Ujian CBT ({exams.length})
                            </button>
                            <button
                                type="button"
                                onClick={() => setActiveTab('questions')}
                                className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
                                    activeTab === 'questions'
                                        ? 'bg-indigo-600 text-white'
                                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                }`}
                            >
                                2. Bank Soal Multi-Format ({questions.length})
                            </button>
                            <button
                                type="button"
                                onClick={() => setActiveTab('attempts')}
                                className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
                                    activeTab === 'attempts'
                                        ? 'bg-indigo-600 text-white'
                                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                }`}
                            >
                                3. Hasil, Anti-Curang & Koreksi Esai ({attempts.length})
                            </button>
                        </div>

                        {exams.length > 0 && (
                            <select
                                value={selectedExam?.id || ''}
                                onChange={(e) => handleFilterChange(activeSemester?.id, Number(e.target.value))}
                                className="rounded-xl border-slate-200 text-xs font-semibold py-1.5 px-3"
                            >
                                {exams.map((ex) => (
                                    <option key={ex.id} value={ex.id}>
                                        [{ex.token}] {ex.title}
                                    </option>
                                ))}
                            </select>
                        )}
                    </div>

                    {/* TAB 1: DAFTAR SESI UJIAN */}
                    {activeTab === 'exams' && (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {exams.map((ex) => (
                                <div
                                    key={ex.id}
                                    className={`bg-white rounded-2xl border p-5 shadow-xs flex flex-col justify-between ${
                                        selectedExam?.id === ex.id ? 'border-indigo-400 ring-2 ring-indigo-100' : 'border-slate-100'
                                    }`}
                                >
                                    <div>
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700">
                                                {ex.subject?.name || '-'} • {ex.school_class?.name || 'Semua Kelas'}
                                            </span>
                                            <span className="px-2 py-0.5 rounded font-mono text-xs font-extrabold bg-amber-50 text-amber-800 border border-amber-200">
                                                TOKEN: {ex.token}
                                            </span>
                                        </div>

                                        <h3 className="text-base font-bold text-slate-900 mt-3">{ex.title}</h3>

                                        <div className="mt-3 pt-3 border-t border-slate-100 space-y-1.5 text-xs text-slate-600">
                                            <div className="flex justify-between">
                                                <span className="text-slate-400">Durasi & Soal:</span>
                                                <span className="font-semibold">
                                                    {ex.duration_minutes} Menit • {ex.questions_count} Soal
                                                </span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-slate-400">Proteksi Anti-Curang:</span>
                                                <span className="font-semibold text-rose-600">
                                                    Maks {ex.max_tab_switches}x Pindah Tab {ex.require_fullscreen ? '• Fullscreen' : ''}
                                                </span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-slate-400">Sinkronisasi Buku Nilai:</span>
                                                <span className="font-semibold text-indigo-600 truncate max-w-[170px]">
                                                    {ex.assessment?.title || 'Tidak dihubungkan'}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                                        <button
                                            type="button"
                                            onClick={() => {
                                                handleFilterChange(activeSemester?.id, ex.id);
                                                setActiveTab('questions');
                                            }}
                                            className="px-3 py-1.5 rounded-xl bg-indigo-50 text-indigo-700 text-xs font-semibold hover:bg-indigo-100"
                                        >
                                            Kelola Soal ({ex.questions_count})
                                        </button>
                                        <div className="flex items-center gap-1">
                                            <button
                                                type="button"
                                                onClick={() => openEditExam(ex)}
                                                className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-600"
                                            >
                                                Edit
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    if (confirm(`Hapus ujian "${ex.title}"?`)) {
                                                        router.delete(route('cbt.exams.destroy', ex.id));
                                                    }
                                                }}
                                                className="px-2.5 py-1.5 rounded-lg border border-rose-200 text-xs text-rose-600"
                                            >
                                                Hapus
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* TAB 2: BANK SOAL MULTI-FORMAT */}
                    {activeTab === 'questions' && selectedExam && (
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                            {/* Form Tambah Soal */}
                            <form
                                onSubmit={submitQuestion}
                                className="lg:col-span-5 bg-white rounded-2xl border border-slate-100 p-5 shadow-xs space-y-3 text-xs h-fit"
                            >
                                <h3 className="text-sm font-bold text-slate-900">
                                    Tambah Butir Soal — {selectedExam.title}
                                </h3>

                                <div className="grid grid-cols-3 gap-2">
                                    <div className="col-span-2">
                                        <label className="block font-bold text-slate-700 mb-1">Tipe Soal</label>
                                        <select
                                            value={qType}
                                            onChange={(e) => setQType(e.target.value as any)}
                                            className="w-full rounded-xl border-slate-200 text-xs py-2 px-3 font-semibold"
                                        >
                                            {Object.entries(QUESTION_TYPE_LABELS).map(([k, v]) => (
                                                <option key={k} value={k}>
                                                    {v}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block font-bold text-slate-700 mb-1">Bobot Poin</label>
                                        <input
                                            type="number"
                                            min={1}
                                            value={qPoints}
                                            onChange={(e) => setQPoints(Number(e.target.value))}
                                            className="w-full rounded-xl border-slate-200 text-xs py-2 px-3"
                                            required
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block font-bold text-slate-700 mb-1">Pertanyaan / Stimulus Soal</label>
                                    <textarea
                                        rows={3}
                                        value={qText}
                                        onChange={(e) => setQText(e.target.value)}
                                        placeholder="Tuliskan pertanyaan dengan jelas..."
                                        className="w-full rounded-xl border-slate-200 text-xs py-2 px-3"
                                        required
                                    />
                                </div>

                                {/* Editor Opsi Pilihan Ganda / Pilihan Jamak */}
                                {(qType === 'multiple_choice' || qType === 'multiple_answer') && (
                                    <div className="space-y-2 pt-1">
                                        <label className="block font-bold text-slate-700">
                                            Opsi Jawaban & Tandai Kunci Jawaban Benar
                                        </label>
                                        {mcOptions.map((opt, idx) => (
                                            <div key={opt.key} className="flex items-center gap-2">
                                                {qType === 'multiple_choice' ? (
                                                    <input
                                                        type="radio"
                                                        name="mc_correct"
                                                        checked={mcCorrect === opt.key}
                                                        onChange={() => setMcCorrect(opt.key)}
                                                        className="text-indigo-600"
                                                    />
                                                ) : (
                                                    <input
                                                        type="checkbox"
                                                        checked={maCorrect.includes(opt.key)}
                                                        onChange={(e) => {
                                                            if (e.target.checked) {
                                                                setMaCorrect([...maCorrect, opt.key]);
                                                            } else {
                                                                setMaCorrect(maCorrect.filter((k) => k !== opt.key));
                                                            }
                                                        }}
                                                        className="rounded text-indigo-600"
                                                    />
                                                )}
                                                <span className="font-bold w-5">{opt.key}.</span>
                                                <input
                                                    type="text"
                                                    value={opt.text}
                                                    onChange={(e) => {
                                                        const next = [...mcOptions];
                                                        next[idx] = { ...opt, text: e.target.value };
                                                        setMcOptions(next);
                                                    }}
                                                    placeholder={`Teks opsi ${opt.key}...`}
                                                    className="flex-1 rounded-lg border-slate-200 text-xs py-1.5 px-2.5"
                                                    required
                                                />
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {/* Editor Pasangan Menjodohkan */}
                                {qType === 'matching' && (
                                    <div className="space-y-2 pt-1">
                                        <label className="block font-bold text-slate-700">
                                            Pasangan Pernyataan Kiri & Jawaban Kanan
                                        </label>
                                        {matchPairs.map((pair, idx) => (
                                            <div key={pair.left_key} className="grid grid-cols-2 gap-2">
                                                <input
                                                    type="text"
                                                    value={pair.left_text}
                                                    onChange={(e) => {
                                                        const next = [...matchPairs];
                                                        next[idx] = { ...pair, left_text: e.target.value };
                                                        setMatchPairs(next);
                                                    }}
                                                    placeholder={`Pernyataan ${pair.left_key}`}
                                                    className="rounded-lg border-slate-200 text-xs py-1.5 px-2.5"
                                                    required
                                                />
                                                <input
                                                    type="text"
                                                    value={pair.right_text}
                                                    onChange={(e) => {
                                                        const next = [...matchPairs];
                                                        next[idx] = { ...pair, right_text: e.target.value };
                                                        setMatchPairs(next);
                                                    }}
                                                    placeholder={`Pasangan ${pair.right_key}`}
                                                    className="rounded-lg border-slate-200 text-xs py-1.5 px-2.5"
                                                    required
                                                />
                                            </div>
                                        ))}
                                    </div>
                                )}

                                <button
                                    type="submit"
                                    disabled={savingQuestion}
                                    className="w-full py-2.5 rounded-xl bg-indigo-600 text-white font-bold hover:bg-indigo-700 transition"
                                >
                                    {savingQuestion ? 'Menyimpan...' : '+ Simpan Butir Soal'}
                                </button>
                            </form>

                            {/* Daftar Butir Soal */}
                            <div className="lg:col-span-7 space-y-3">
                                {questions.map((q, idx) => (
                                    <div key={q.id} className="bg-white rounded-2xl border border-slate-100 p-4 shadow-xs text-xs">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <span className="px-2 py-0.5 rounded bg-slate-100 font-bold text-slate-700">
                                                    Soal #{idx + 1}
                                                </span>
                                                <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 font-semibold">
                                                    {QUESTION_TYPE_LABELS[q.question_type] || q.question_type}
                                                </span>
                                                <span className="font-bold text-emerald-600">{q.points} Poin</span>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => router.delete(route('cbt.questions.destroy', q.id), { preserveScroll: true })}
                                                className="text-rose-600 hover:underline font-semibold"
                                            >
                                                Hapus
                                            </button>
                                        </div>
                                        <p className="text-sm font-medium text-slate-900 mt-2">{q.question_text}</p>
                                        {q.correct_answer && (
                                            <div className="mt-2 pt-2 border-t border-slate-100 text-[11px] text-slate-500">
                                                Kunci Jawaban:{' '}
                                                <span className="font-mono font-bold text-indigo-700">
                                                    {JSON.stringify(q.correct_answer)}
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                ))}
                                {questions.length === 0 && (
                                    <div className="bg-white rounded-2xl border border-slate-100 p-10 text-center text-xs text-slate-400">
                                        Belum ada butir soal pada ujian ini.
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* TAB 3: PANTAUAN PESERTA, ANTI-CURANG & KOREKSI ESAI */}
                    {activeTab === 'attempts' && selectedExam && (
                        <div className="bg-white rounded-2xl border border-slate-100 shadow-xs overflow-hidden">
                            <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                <div>
                                    <h3 className="text-sm font-bold text-slate-900">
                                        Hasil Ujian, Log Anti-Curang & Koreksi Esai — {selectedExam.title}
                                    </h3>
                                    <p className="text-xs text-slate-500">
                                        Komponen Buku Nilai Terhubung: {selectedExam.assessment?.title || 'Belum dihubungkan'}
                                    </p>
                                </div>
                                {selectedExam.assessment_id && (
                                    <button
                                        type="button"
                                        onClick={() => router.post(route('cbt.exams.sync-gradebook', selectedExam.id))}
                                        className="px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 transition"
                                    >
                                        Sinkronkan Semua Nilai ke Buku Nilai
                                    </button>
                                )}
                            </div>

                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-xs">
                                    <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-100">
                                        <tr>
                                            <th className="p-3">Peserta Siswa</th>
                                            <th className="p-3 text-center">Status</th>
                                            <th className="p-3 text-center">Pindah Tab (Anti-Curang)</th>
                                            <th className="p-3 text-center">Poin Objektif</th>
                                            <th className="p-3 text-center">Poin Esai</th>
                                            <th className="p-3 text-center">Nilai Akhir (0-100)</th>
                                            <th className="p-3 text-right">Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {attempts.map((att) => (
                                            <tr key={att.id} className="hover:bg-slate-50/60">
                                                <td className="p-3 font-semibold text-slate-900">
                                                    {att.student?.name || '-'}
                                                    <span className="block text-[10px] text-slate-400">
                                                        NIS: {att.student?.nis || '-'} • {att.student?.current_class?.name || '-'}
                                                    </span>
                                                </td>
                                                <td className="p-3 text-center">
                                                    <span
                                                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                                            att.status === 'graded'
                                                                ? 'bg-emerald-50 text-emerald-700'
                                                                : att.status === 'disqualified'
                                                                ? 'bg-rose-50 text-rose-700'
                                                                : 'bg-amber-50 text-amber-700'
                                                        }`}
                                                    >
                                                        {att.status}
                                                    </span>
                                                </td>
                                                <td className="p-3 text-center">
                                                    <span
                                                        className={`font-bold ${
                                                            att.tab_switch_count > 0 ? 'text-rose-600' : 'text-emerald-600'
                                                        }`}
                                                    >
                                                        {att.tab_switch_count} / {selectedExam.max_tab_switches}x
                                                    </span>
                                                </td>
                                                <td className="p-3 text-center font-semibold">{att.objective_score}</td>
                                                <td className="p-3 text-center font-semibold">{att.essay_score}</td>
                                                <td className="p-3 text-center font-extrabold text-indigo-700 text-sm">
                                                    {att.final_score}
                                                </td>
                                                <td className="p-3 text-right">
                                                    <button
                                                        type="button"
                                                        onClick={() => openEssayGrader(att)}
                                                        className="px-3 py-1 rounded-lg bg-indigo-50 text-indigo-700 font-semibold hover:bg-indigo-100"
                                                    >
                                                        Koreksi Esai
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                        {attempts.length === 0 && (
                                            <tr>
                                                <td colSpan={7} className="p-8 text-center text-slate-400">
                                                    Belum ada siswa yang memulai atau mengumpulkan ujian ini.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </div>
            )}
                </div>
            </div>

            {/* MODAL BUAT / EDIT UJIAN CBT */}
            {showExamModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 overflow-y-auto">
                    <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl space-y-4">
                        <h3 className="text-base font-bold text-slate-900">
                            {editingExam ? 'Edit Konfigurasi Ujian CBT' : 'Buat Sesi Ujian CBT Baru'}
                        </h3>
                        <form onSubmit={submitExam} className="space-y-3 text-xs">
                            <div>
                                <label className="block font-bold text-slate-700 mb-1">Judul Ujian CBT</label>
                                <input
                                    type="text"
                                    value={examForm.data.title}
                                    onChange={(e) => examForm.setData('title', e.target.value)}
                                    className="w-full rounded-xl border-slate-200 text-xs py-2 px-3"
                                    required
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block font-bold text-slate-700 mb-1">Mata Pelajaran</label>
                                    <select
                                        value={examForm.data.subject_id}
                                        onChange={(e) => examForm.setData('subject_id', Number(e.target.value))}
                                        className="w-full rounded-xl border-slate-200 text-xs py-2 px-3"
                                    >
                                        {subjects.map((sub) => (
                                            <option key={sub.id} value={sub.id}>
                                                {sub.name} ({sub.code})
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block font-bold text-slate-700 mb-1">Target Kelas</label>
                                    <select
                                        value={examForm.data.school_class_id}
                                        onChange={(e) => examForm.setData('school_class_id', e.target.value)}
                                        className="w-full rounded-xl border-slate-200 text-xs py-2 px-3"
                                    >
                                        <option value="">Semua Kelas</option>
                                        {classes.map((c) => (
                                            <option key={c.id} value={c.id}>
                                                {c.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                            <div>
                                <label className="block font-bold text-slate-700 mb-1">
                                    Hubungkan ke Komponen Buku Nilai (Sinkronisasi Skor Otomatis)
                                </label>
                                <select
                                    value={examForm.data.assessment_id}
                                    onChange={(e) => examForm.setData('assessment_id', e.target.value)}
                                    className="w-full rounded-xl border-slate-200 text-xs py-2 px-3"
                                >
                                    <option value="">-- Tidak Dihubungkan --</option>
                                    {assessments.map((as) => (
                                        <option key={as.id} value={as.id}>
                                            {as.title} ({as.type.toUpperCase()})
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="grid grid-cols-3 gap-3">
                                <div>
                                    <label className="block font-bold text-slate-700 mb-1">Durasi (Menit)</label>
                                    <input
                                        type="number"
                                        min={5}
                                        value={examForm.data.duration_minutes}
                                        onChange={(e) => examForm.setData('duration_minutes', Number(e.target.value))}
                                        className="w-full rounded-xl border-slate-200 text-xs py-2 px-3"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block font-bold text-slate-700 mb-1">Maks Pindah Tab</label>
                                    <input
                                        type="number"
                                        min={0}
                                        value={examForm.data.max_tab_switches}
                                        onChange={(e) => examForm.setData('max_tab_switches', Number(e.target.value))}
                                        className="w-full rounded-xl border-slate-200 text-xs py-2 px-3"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block font-bold text-slate-700 mb-1">Token Ujian</label>
                                    <input
                                        type="text"
                                        value={examForm.data.token}
                                        onChange={(e) => examForm.setData('token', e.target.value.toUpperCase())}
                                        className="w-full rounded-xl border-slate-200 text-xs py-2 px-3 font-mono font-bold"
                                        required
                                    />
                                </div>
                            </div>
                            <div className="flex flex-wrap gap-4 pt-1">
                                <label className="flex items-center gap-2">
                                    <input
                                        type="checkbox"
                                        checked={examForm.data.randomize_questions}
                                        onChange={(e) => examForm.setData('randomize_questions', e.target.checked)}
                                        className="rounded text-indigo-600"
                                    />
                                    <span>Acak Nomor Soal</span>
                                </label>
                                <label className="flex items-center gap-2">
                                    <input
                                        type="checkbox"
                                        checked={examForm.data.randomize_options}
                                        onChange={(e) => examForm.setData('randomize_options', e.target.checked)}
                                        className="rounded text-indigo-600"
                                    />
                                    <span>Acak Opsi Jawaban</span>
                                </label>
                                <label className="flex items-center gap-2">
                                    <input
                                        type="checkbox"
                                        checked={examForm.data.require_fullscreen}
                                        onChange={(e) => examForm.setData('require_fullscreen', e.target.checked)}
                                        className="rounded text-indigo-600"
                                    />
                                    <span>Wajib Layar Penuh (Fullscreen)</span>
                                </label>
                            </div>
                            <div className="flex justify-end gap-2 pt-3">
                                <button
                                    type="button"
                                    onClick={() => setShowExamModal(false)}
                                    className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={examForm.processing}
                                    className="px-4 py-2 rounded-xl bg-indigo-600 text-white font-semibold hover:bg-indigo-700"
                                >
                                    Simpan Ujian CBT
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL MULAI UJIAN SISWA (MASUKKAN TOKEN) */}
            {startingExam && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
                    <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4">
                        <h3 className="text-base font-bold text-slate-900">Mulai Ujian: {startingExam.title}</h3>
                        <p className="text-xs text-slate-500">
                            Masukkan kode Token Ujian dari guru pengawas. Selama ujian berlangsung, dilarang berpindah tab browser (Maksimal {startingExam.max_tab_switches}x).
                        </p>
                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                startForm.post(route('cbt.exams.start', startingExam.id));
                            }}
                            className="space-y-3 text-xs"
                        >
                            <div>
                                <label className="block font-bold text-slate-700 mb-1">Kode Token Ujian</label>
                                <input
                                    type="text"
                                    value={startForm.data.token}
                                    onChange={(e) => startForm.setData('token', e.target.value.toUpperCase())}
                                    placeholder="CONTOH: BIO2026"
                                    className="w-full rounded-xl border-slate-200 text-center font-mono text-base font-extrabold py-2.5 px-3 tracking-widest uppercase"
                                    required
                                />
                                {startForm.errors.token && (
                                    <p className="text-rose-600 mt-1">{startForm.errors.token}</p>
                                )}
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setStartingExam(null)}
                                    className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={startForm.processing}
                                    className="px-5 py-2 rounded-xl bg-indigo-600 text-white font-bold hover:bg-indigo-700"
                                >
                                    Verifikasi Token & Mulai
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL KOREKSI ESAI GURU */}
            {gradingAttempt && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 overflow-y-auto">
                    <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-xl space-y-4">
                        <h3 className="text-base font-bold text-slate-900">
                            Koreksi Jawaban Esai — {gradingAttempt.student?.name}
                        </h3>
                        <form onSubmit={submitEssayGrade} className="space-y-4 text-xs">
                            {(gradingAttempt.answers || [])
                                .filter((a) => a.question?.question_type === 'essay')
                                .map((ans, idx) => {
                                    const row = essayGrades[idx] || {
                                        cbt_question_id: ans.cbt_question_id,
                                        points_earned: 0,
                                        teacher_feedback: '',
                                    };
                                    return (
                                        <div key={ans.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                                            <div className="font-bold text-slate-800">
                                                Soal: {ans.question?.question_text} (Maks {ans.question?.points} Poin)
                                            </div>
                                            <div className="p-2.5 rounded-lg bg-white border border-slate-200 text-slate-700">
                                                <span className="block text-[10px] font-bold text-slate-400 uppercase">
                                                    Jawaban Siswa:
                                                </span>
                                                {String(ans.answer_value || '-')}
                                            </div>
                                            <div className="grid grid-cols-3 gap-2">
                                                <div>
                                                    <label className="block font-bold text-slate-700 mb-1">
                                                        Poin Diberikan
                                                    </label>
                                                    <input
                                                        type="number"
                                                        min={0}
                                                        max={ans.question?.points || 100}
                                                        step="0.5"
                                                        value={row.points_earned}
                                                        onChange={(e) => {
                                                            const next = [...essayGrades];
                                                            next[idx] = { ...row, points_earned: Number(e.target.value) };
                                                            setEssayGrades(next);
                                                        }}
                                                        className="w-full rounded-lg border-slate-200 text-xs py-1.5 px-2.5 font-bold"
                                                        required
                                                    />
                                                </div>
                                                <div className="col-span-2">
                                                    <label className="block font-bold text-slate-700 mb-1">
                                                        Umpan Balik Guru
                                                    </label>
                                                    <input
                                                        type="text"
                                                        value={row.teacher_feedback}
                                                        onChange={(e) => {
                                                            const next = [...essayGrades];
                                                            next[idx] = { ...row, teacher_feedback: e.target.value };
                                                            setEssayGrades(next);
                                                        }}
                                                        className="w-full rounded-lg border-slate-200 text-xs py-1.5 px-2.5"
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}

                            {essayGrades.length === 0 && (
                                <p className="text-slate-400 text-center py-4">
                                    Tidak ada butir soal esai pada ujian ini.
                                </p>
                            )}

                            <div className="flex justify-end gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setGradingAttempt(null)}
                                    className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold"
                                >
                                    Tutup
                                </button>
                                {essayGrades.length > 0 && (
                                    <button
                                        type="submit"
                                        className="px-4 py-2 rounded-xl bg-indigo-600 text-white font-semibold hover:bg-indigo-700"
                                    >
                                        Simpan Nilai Esai & Sinkronkan
                                    </button>
                                )}
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}

