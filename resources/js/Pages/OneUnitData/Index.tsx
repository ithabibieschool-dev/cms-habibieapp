import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { PageProps } from '@/types';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import React, { useState } from 'react';

interface StudentOption {
    id: number;
    name: string;
    nis: string;
    learning_type?: string | null;
    current_class?: { id: number; name: string } | null;
}

interface HsPlanItem {
    id: number;
    title: string;
    target_competencies: string;
    learning_method: string;
    singapore_math_cpa_stage?: string | null;
    wakasek_status: string;
    wakasek_notes?: string | null;
    parent_agreed: boolean;
    parent_agreement_notes?: string | null;
    creator?: { id: number; name: string } | null;
    wakasek_reviewer?: { id: number; name: string } | null;
    parent_consenter?: { id: number; name: string } | null;
}

interface HsEvalItem {
    id: number;
    evaluation_date: string;
    subject_area: string;
    cpa_stage?: string | null;
    mastery_score?: number | null;
    teacher_notes: string;
    support_recommendation?: string | null;
    parent_feedback?: string | null;
    parent_rating?: number | null;
    evaluator?: { id: number; name: string } | null;
}

interface FuturePlanItem {
    id: number;
    career_goal: string;
    interests_talents?: string | null;
    skill_targets?: string | null;
    short_term_action?: string | null;
    self_reflection?: string | null;
    status: string;
}

interface ProjectItem {
    id: number;
    title: string;
    project_type: string;
    category?: string | null;
    description?: string | null;
    stage: string;
    progress_percent: number;
    deliverable_url?: string | null;
    mentor_feedback?: string | null;
    due_date?: string | null;
    mentor?: { id: number; name: string } | null;
}

interface SupportLogItem {
    id: number;
    observed_at: string;
    focus_area: string;
    observation_notes: string;
    follow_up_plan?: string | null;
    mood_score: number;
    support_teacher?: { id: number; name: string } | null;
}

interface PartnerActivityItem {
    id: number;
    role_note?: string | null;
    predicate?: string | null;
    extracurricular?: {
        id: number;
        name: string;
        category: string;
        day_of_week?: string | null;
        start_time?: string | null;
        end_time?: string | null;
    } | null;
}

interface Props {
    students: StudentOption[];
    selectedStudent: StudentOption | null;
    activeAcademicYear?: { id: number; name: string } | null;
    activeSemester?: { id: number; name: string } | null;
    plans: HsPlanItem[];
    evaluations: HsEvalItem[];
    futurePlans: FuturePlanItem[];
    projects: ProjectItem[];
    supportLogs: SupportLogItem[];
    partnerActivities: PartnerActivityItem[];
    capabilities: {
        can_create_plan: boolean;
        can_review_plan: boolean;
        can_agree_plan: boolean;
        can_evaluate: boolean;
        can_parent_feedback: boolean;
        can_student_workspace: boolean;
        can_mentor_project: boolean;
        can_support_log: boolean;
    };
}

export default function OneUnitDataIndex({
    students,
    selectedStudent,
    activeAcademicYear,
    activeSemester,
    plans,
    evaluations,
    futurePlans,
    projects,
    supportLogs,
    partnerActivities,
    capabilities,
}: Props) {
    const { flash, activeTemplate } = usePage<PageProps>().props;
    const isFm27 = activeTemplate?.slug === 'fm27' || activeTemplate?.layout_shell === 'dual-topbar-widescreen';

    const [activeTab, setActiveTab] = useState<
        'planning' | 'evaluation' | 'projects' | 'future' | 'support' | 'partner'
    >('planning');

    const [feedbackEvalId, setFeedbackEvalId] = useState<number | null>(null);
    const [feedbackText, setFeedbackText] = useState('');
    const [feedbackRating, setFeedbackRating] = useState(5);

    const planForm = useForm({
        student_id: selectedStudent?.id || '',
        title: '',
        target_competencies: '',
        learning_method: 'hybrid',
        singapore_math_cpa_stage: '',
        wakasek_status: 'submitted',
    });

    const evalForm = useForm({
        student_id: selectedStudent?.id || '',
        hs_learning_plan_id: '',
        evaluation_date: new Date().toISOString().split('T')[0],
        subject_area: 'Matematika (Singapore Math CPA)',
        cpa_stage: 'concrete',
        mastery_score: 85,
        teacher_notes: '',
        support_recommendation: '',
    });

    const futureForm = useForm({
        student_id: selectedStudent?.id || '',
        career_goal: '',
        interests_talents: '',
        skill_targets: '',
        short_term_action: '',
        self_reflection: '',
    });

    const projectForm = useForm({
        student_id: selectedStudent?.id || '',
        title: '',
        project_type: 'personal',
        category: 'Sains & Teknologi',
        description: '',
        stage: 'ideation',
        progress_percent: 15,
        deliverable_url: '',
        due_date: '',
    });

    const supportForm = useForm({
        student_id: selectedStudent?.id || '',
        observed_at: new Date().toISOString().split('T')[0],
        focus_area: 'Fokus & Regulasi Emosi',
        observation_notes: '',
        follow_up_plan: '',
        mood_score: 4,
        shared_with_parent: true,
    });

    const handleStudentChange = (studentId: string) => {
        router.get(route('one-unit-data.index'), { student_id: studentId }, { preserveState: false });
    };

    const submitPlan = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedStudent) return;
        router.post(route('one-unit-data.plans.store'), { ...planForm.data, student_id: selectedStudent.id }, {
            preserveScroll: true,
            onSuccess: () => planForm.reset('title', 'target_competencies'),
        });
    };

    const submitEvaluation = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedStudent) return;
        router.post(route('one-unit-data.evaluations.store'), { ...evalForm.data, student_id: selectedStudent.id }, {
            preserveScroll: true,
            onSuccess: () => evalForm.reset('teacher_notes', 'support_recommendation'),
        });
    };

    const submitFuturePlan = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedStudent) return;
        router.post(route('one-unit-data.future-plans.store'), { ...futureForm.data, student_id: selectedStudent.id }, {
            preserveScroll: true,
            onSuccess: () => futureForm.reset('career_goal', 'interests_talents', 'skill_targets', 'short_term_action', 'self_reflection'),
        });
    };

    const submitProject = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedStudent) return;
        router.post(route('one-unit-data.projects.store'), { ...projectForm.data, student_id: selectedStudent.id }, {
            preserveScroll: true,
            onSuccess: () => projectForm.reset('title', 'description', 'deliverable_url'),
        });
    };

    const submitSupportLog = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedStudent) return;
        router.post(route('one-unit-data.support-logs.store'), { ...supportForm.data, student_id: selectedStudent.id }, {
            preserveScroll: true,
            onSuccess: () => supportForm.reset('observation_notes', 'follow_up_plan'),
        });
    };

    return (
        <AuthenticatedLayout
            header={
                isFm27 ? undefined : (
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                            <h2 className="text-xl font-bold text-slate-900">
                                Alur &ldquo;Satu Unit Data&rdquo; — HS Planning, Action &amp; Evaluasi
                            </h2>
                            <p className="text-xs text-slate-500 mt-0.5">
                                Kolaborasi terpadu Wali Kelas, Wakasek, Guru Mapel/Support, Mitra Les, Orang Tua, dan Murid dalam satu rekam jejak.
                            </p>
                        </div>
                        <div className="text-xs text-slate-500 font-semibold">
                            {activeAcademicYear?.name || 'TA Aktif'} • {activeSemester?.name || 'Semester Aktif'}
                        </div>
                    </div>
                )
            }
        >
            <Head title="Satu Unit Data (HS Planning & Evaluasi)" />

            <div className={isFm27 ? 'flex-1 flex flex-col gap-2 min-h-0 h-full select-none' : 'py-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5'}>
                {flash?.success && (
                    <div className={isFm27
                        ? 'fm-panel px-3 py-1.5 bg-emerald-100 border-emerald-400 text-emerald-800 text-xs font-bold shrink-0'
                        : 'p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold'
                    }>
                        ✓ {flash.success}
                    </div>
                )}

                {/* Top Student Selector + Tab Bar */}
                <div className={isFm27 ? 'fm-panel p-2 shrink-0 flex flex-wrap items-center justify-between gap-2' : 'bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs flex flex-wrap items-center justify-between gap-3'}>
                    <div className="flex flex-wrap items-center gap-2">
                        {isFm27 && (
                            <span className="text-[11px] font-extrabold text-blue-700 uppercase">
                                🎯 SATU UNIT DATA:
                            </span>
                        )}
                        <select
                            value={selectedStudent?.id || ''}
                            onChange={(e) => handleStudentChange(e.target.value)}
                            className={`border-slate-300 font-semibold bg-white ${isFm27 ? 'rounded-sm text-[11px] py-1 px-2' : 'rounded-xl text-xs py-1.5 px-3'}`}
                        >
                            {students.map((s) => (
                                <option key={s.id} value={s.id}>
                                    {s.name} ({s.nis}) {s.current_class?.name ? `— ${s.current_class.name}` : ''}
                                </option>
                            ))}
                        </select>
                        {selectedStudent && (
                            <span className="text-[11px] px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-bold">
                                {selectedStudent.learning_type || 'Reguler'}
                            </span>
                        )}
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                        {[
                            { key: 'planning', label: `1. HS Planning (${plans.length})` },
                            { key: 'evaluation', label: `2. HS Evaluasi & CPA (${evaluations.length})` },
                            { key: 'projects', label: `3. Project Workspace (${projects.length})` },
                            { key: 'future', label: `4. Future Planner (${futurePlans.length})` },
                            { key: 'support', label: `5. Guru Support (${supportLogs.length})` },
                            { key: 'partner', label: `6. Mitra Les (${partnerActivities.length})` },
                        ].map((tab) => (
                            <button
                                key={tab.key}
                                type="button"
                                onClick={() => setActiveTab(tab.key as any)}
                                className={
                                    isFm27
                                        ? `px-2 py-1 text-[11px] font-bold rounded-sm border transition ${
                                              activeTab === tab.key
                                                  ? 'bg-slate-800 text-white border-slate-900'
                                                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                                          }`
                                        : `px-3 py-1.5 text-xs font-semibold rounded-xl transition ${
                                              activeTab === tab.key
                                                  ? 'bg-indigo-600 text-white shadow-2xs'
                                                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                          }`
                                }
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Main Scrollable Content */}
                <div className={isFm27 ? 'flex-1 min-h-0 overflow-y-auto pr-0.5 space-y-3' : 'space-y-4'}>
                    {!selectedStudent ? (
                        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">
                            Belum ada data siswa aktif yang dapat ditampilkan.
                        </div>
                    ) : (
                        <>
                            {/* TAB 1: HS PLANNING */}
                            {activeTab === 'planning' && (
                                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                                    {capabilities.can_create_plan && (
                                        <form onSubmit={submitPlan} className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-4 space-y-3 h-fit">
                                            <h3 className="text-sm font-bold text-slate-900 uppercase">Susun HS Planning Baru</h3>
                                            <div>
                                                <label className="block text-[11px] font-bold text-slate-700 mb-1">Judul Target Belajar</label>
                                                <input
                                                    type="text"
                                                    required
                                                    value={planForm.data.title}
                                                    onChange={(e) => planForm.setData('title', e.target.value)}
                                                    placeholder="Misal: Penguasaan Pecahan & Proyek Sains"
                                                    className="w-full rounded-lg border-slate-300 text-xs"
                                                />
                                            </div>
                                            <div className="grid grid-cols-2 gap-2">
                                                <div>
                                                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Metode Utama</label>
                                                    <select
                                                        value={planForm.data.learning_method}
                                                        onChange={(e) => planForm.setData('learning_method', e.target.value)}
                                                        className="w-full rounded-lg border-slate-300 text-xs"
                                                    >
                                                        <option value="hybrid">Hybrid Adaptif</option>
                                                        <option value="singapore_math">Singapore Math</option>
                                                        <option value="montessori">Montessori</option>
                                                        <option value="project_based">Project-Based</option>
                                                    </select>
                                                </div>
                                                <div>
                                                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Tahap CPA</label>
                                                    <select
                                                        value={planForm.data.singapore_math_cpa_stage}
                                                        onChange={(e) => planForm.setData('singapore_math_cpa_stage', e.target.value)}
                                                        className="w-full rounded-lg border-slate-300 text-xs"
                                                    >
                                                        <option value="">Umum / Non-CPA</option>
                                                        <option value="concrete">Concrete</option>
                                                        <option value="pictorial">Pictorial</option>
                                                        <option value="abstract">Abstract</option>
                                                    </select>
                                                </div>
                                            </div>
                                            <div>
                                                <label className="block text-[11px] font-bold text-slate-700 mb-1">Target Kompetensi &amp; Langkah Aksi</label>
                                                <textarea
                                                    rows={3}
                                                    required
                                                    value={planForm.data.target_competencies}
                                                    onChange={(e) => planForm.setData('target_competencies', e.target.value)}
                                                    className="w-full rounded-lg border-slate-300 text-xs"
                                                />
                                            </div>
                                            <button
                                                type="submit"
                                                disabled={planForm.processing}
                                                className="w-full py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold"
                                            >
                                                Simpan &amp; Ajukan ke Wakasek / Ortu
                                            </button>
                                        </form>
                                    )}

                                    <div className={`${capabilities.can_create_plan ? 'lg:col-span-8' : 'lg:col-span-12'} space-y-3`}>
                                        {plans.map((plan) => (
                                            <div key={plan.id} className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2.5">
                                                <div className="flex flex-wrap items-center justify-between gap-2">
                                                    <div>
                                                        <h4 className="text-sm font-bold text-slate-900">{plan.title}</h4>
                                                        <div className="text-[11px] text-slate-500">
                                                            Penyusun: {plan.creator?.name || '-'} • Metode: <strong className="uppercase">{plan.learning_method}</strong>
                                                            {plan.singapore_math_cpa_stage && ` • CPA: ${plan.singapore_math_cpa_stage.toUpperCase()}`}
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase">
                                                        <span className={`px-2 py-0.5 rounded-full ${
                                                            plan.wakasek_status === 'approved'
                                                                ? 'bg-emerald-100 text-emerald-800'
                                                                : plan.wakasek_status === 'revision'
                                                                ? 'bg-rose-100 text-rose-800'
                                                                : 'bg-amber-100 text-amber-800'
                                                        }`}>
                                                            Wakasek: {plan.wakasek_status}
                                                        </span>
                                                        <span className={`px-2 py-0.5 rounded-full ${
                                                            plan.parent_agreed ? 'bg-blue-100 text-blue-800' : 'bg-slate-100 text-slate-600'
                                                        }`}>
                                                            {plan.parent_agreed ? '✓ Disepakati Ortu' : 'Menunggu Ortu'}
                                                        </span>
                                                    </div>
                                                </div>

                                                <p className="text-xs text-slate-700 whitespace-pre-line">{plan.target_competencies}</p>

                                                {plan.wakasek_notes && (
                                                    <div className="text-[11px] p-2 rounded bg-slate-50 border border-slate-200 text-slate-600">
                                                        <strong>Catatan Wakasek:</strong> {plan.wakasek_notes}
                                                    </div>
                                                )}

                                                <div className="flex flex-wrap items-center gap-2 pt-1">
                                                    {capabilities.can_review_plan && plan.wakasek_status !== 'approved' && (
                                                        <>
                                                            <button
                                                                type="button"
                                                                onClick={() => router.patch(route('one-unit-data.plans.review', plan.id), { wakasek_status: 'approved' })}
                                                                className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[11px] font-bold hover:bg-emerald-700"
                                                            >
                                                                ✓ Setujui (Wakasek)
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() => router.patch(route('one-unit-data.plans.review', plan.id), { wakasek_status: 'revision', wakasek_notes: 'Mohon sesuaikan target kompetensi.' })}
                                                                className="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 text-[11px] font-bold hover:bg-rose-100"
                                                            >
                                                                Minta Revisi
                                                            </button>
                                                        </>
                                                    )}
                                                    {capabilities.can_agree_plan && !plan.parent_agreed && (
                                                        <button
                                                            type="button"
                                                            onClick={() => router.patch(route('one-unit-data.plans.agree', plan.id), {})}
                                                            className="px-2.5 py-1 rounded-lg bg-blue-600 text-white text-[11px] font-bold hover:bg-blue-700"
                                                        >
                                                            🤝 Sepakati Rencana (Orang Tua)
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                        {plans.length === 0 && (
                                            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs text-slate-400">
                                                Belum ada HS Planning untuk siswa ini.
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* TAB 2: HS ACTION & EVALUASI (SINGAPORE MATH CPA + 2-WAY PARENT FEEDBACK) */}
                            {activeTab === 'evaluation' && (
                                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                                    {capabilities.can_evaluate && (
                                        <form onSubmit={submitEvaluation} className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-4 space-y-3 h-fit">
                                            <h3 className="text-sm font-bold text-slate-900 uppercase">Input HS Evaluasi / CPA</h3>
                                            <div className="grid grid-cols-2 gap-2">
                                                <div>
                                                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Tanggal</label>
                                                    <input type="date" value={evalForm.data.evaluation_date} onChange={(e) => evalForm.setData('evaluation_date', e.target.value)} className="w-full rounded-lg border-slate-300 text-xs" />
                                                </div>
                                                <div>
                                                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Skor (0-100)</label>
                                                    <input type="number" min={0} max={100} value={evalForm.data.mastery_score} onChange={(e) => evalForm.setData('mastery_score', Number(e.target.value))} className="w-full rounded-lg border-slate-300 text-xs" />
                                                </div>
                                            </div>
                                            <div>
                                                <label className="block text-[11px] font-bold text-slate-700 mb-1">Bidang / Mata Pelajaran</label>
                                                <input type="text" required value={evalForm.data.subject_area} onChange={(e) => evalForm.setData('subject_area', e.target.value)} className="w-full rounded-lg border-slate-300 text-xs" />
                                            </div>
                                            <div>
                                                <label className="block text-[11px] font-bold text-slate-700 mb-1">Tahap Singapore Math CPA</label>
                                                <select value={evalForm.data.cpa_stage} onChange={(e) => evalForm.setData('cpa_stage', e.target.value)} className="w-full rounded-lg border-slate-300 text-xs">
                                                    <option value="concrete">Concrete (Benda Nyata)</option>
                                                    <option value="pictorial">Pictorial (Model / Gambar)</option>
                                                    <option value="abstract">Abstract (Simbol / Angka)</option>
                                                </select>
                                            </div>
                                            <div>
                                                <label className="block text-[11px] font-bold text-slate-700 mb-1">Catatan Penguasaan Konsep</label>
                                                <textarea rows={3} required value={evalForm.data.teacher_notes} onChange={(e) => evalForm.setData('teacher_notes', e.target.value)} className="w-full rounded-lg border-slate-300 text-xs" />
                                            </div>
                                            <button type="submit" disabled={evalForm.processing} className="w-full py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold">
                                                Simpan Evaluasi
                                            </button>
                                        </form>
                                    )}

                                    <div className={`${capabilities.can_evaluate ? 'lg:col-span-8' : 'lg:col-span-12'} space-y-3`}>
                                        {evaluations.map((ev) => (
                                            <div key={ev.id} className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2">
                                                <div className="flex flex-wrap items-center justify-between gap-2">
                                                    <div>
                                                        <h4 className="text-sm font-bold text-slate-900">{ev.subject_area}</h4>
                                                        <div className="text-[11px] text-slate-500">
                                                            {ev.evaluation_date} • Evaluator: {ev.evaluator?.name || '-'}
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center gap-1.5">
                                                        {ev.cpa_stage && (
                                                            <span className="px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 text-[10px] font-bold uppercase">
                                                                CPA: {ev.cpa_stage}
                                                            </span>
                                                        )}
                                                        {ev.mastery_score !== null && ev.mastery_score !== undefined && (
                                                            <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                                                                Skor: {ev.mastery_score}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                                <p className="text-xs text-slate-700">{ev.teacher_notes}</p>
                                                {ev.parent_feedback ? (
                                                    <div className="p-2.5 rounded-xl bg-blue-50/70 border border-blue-200 text-xs text-blue-900">
                                                        <strong>Umpan Balik Orang Tua ({ev.parent_rating}/5 ★):</strong> {ev.parent_feedback}
                                                    </div>
                                                ) : (
                                                    capabilities.can_parent_feedback && (
                                                        feedbackEvalId === ev.id ? (
                                                            <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                                                                <textarea
                                                                    rows={2}
                                                                    value={feedbackText}
                                                                    onChange={(e) => setFeedbackText(e.target.value)}
                                                                    placeholder="Tulis umpan balik perkembangan anak di rumah..."
                                                                    className="w-full rounded-lg border-slate-300 text-xs"
                                                                />
                                                                <div className="flex items-center justify-between">
                                                                    <select value={feedbackRating} onChange={(e) => setFeedbackRating(Number(e.target.value))} className="rounded-lg border-slate-300 text-xs py-1">
                                                                        {[5, 4, 3, 2, 1].map((r) => (
                                                                            <option key={r} value={r}>{r} Bintang</option>
                                                                        ))}
                                                                    </select>
                                                                    <div className="flex gap-1.5">
                                                                        <button type="button" onClick={() => setFeedbackEvalId(null)} className="px-2.5 py-1 text-xs text-slate-600">Batal</button>
                                                                        <button
                                                                            type="button"
                                                                            onClick={() => {
                                                                                router.patch(route('one-unit-data.evaluations.parent-feedback', ev.id), {
                                                                                    parent_feedback: feedbackText,
                                                                                    parent_rating: feedbackRating,
                                                                                }, { onSuccess: () => setFeedbackEvalId(null) });
                                                                            }}
                                                                            className="px-3 py-1 rounded-lg bg-blue-600 text-white text-xs font-bold"
                                                                        >
                                                                            Kirim Feedback
                                                                        </button>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        ) : (
                                                            <button
                                                                type="button"
                                                                onClick={() => { setFeedbackEvalId(ev.id); setFeedbackText(''); }}
                                                                className="text-xs font-bold text-blue-600 hover:underline"
                                                            >
                                                                + Beri Umpan Balik Orang Tua
                                                            </button>
                                                        )
                                                    )
                                                )}
                                            </div>
                                        ))}
                                        {evaluations.length === 0 && (
                                            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs text-slate-400">
                                                Belum ada catatan HS Evaluasi untuk siswa ini.
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* TAB 3: PROJECT WORKSPACE */}
                            {activeTab === 'projects' && (
                                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                                    {capabilities.can_student_workspace && (
                                        <form onSubmit={submitProject} className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-4 space-y-3 h-fit">
                                            <h3 className="text-sm font-bold text-slate-900 uppercase">Tambah Proyek (Workspace)</h3>
                                            <input type="text" required placeholder="Judul Proyek" value={projectForm.data.title} onChange={(e) => projectForm.setData('title', e.target.value)} className="w-full rounded-lg border-slate-300 text-xs" />
                                            <div className="grid grid-cols-2 gap-2">
                                                <select value={projectForm.data.project_type} onChange={(e) => projectForm.setData('project_type', e.target.value)} className="rounded-lg border-slate-300 text-xs">
                                                    <option value="personal">Proyek Pribadi</option>
                                                    <option value="group">Proyek Kelompok</option>
                                                </select>
                                                <select value={projectForm.data.stage} onChange={(e) => projectForm.setData('stage', e.target.value)} className="rounded-lg border-slate-300 text-xs">
                                                    <option value="ideation">1. Ideation</option>
                                                    <option value="planning">2. Planning</option>
                                                    <option value="execution">3. Execution</option>
                                                    <option value="review">4. Review</option>
                                                    <option value="completed">5. Completed</option>
                                                </select>
                                            </div>
                                            <input type="number" min={0} max={100} placeholder="Progres (%)" value={projectForm.data.progress_percent} onChange={(e) => projectForm.setData('progress_percent', Number(e.target.value))} className="w-full rounded-lg border-slate-300 text-xs" />
                                            <textarea rows={3} placeholder="Deskripsi & tahapan proyek..." value={projectForm.data.description} onChange={(e) => projectForm.setData('description', e.target.value)} className="w-full rounded-lg border-slate-300 text-xs" />
                                            <button type="submit" disabled={projectForm.processing} className="w-full py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold">
                                                Simpan Proyek
                                            </button>
                                        </form>
                                    )}

                                    <div className={`${capabilities.can_student_workspace ? 'lg:col-span-8' : 'lg:col-span-12'} space-y-3`}>
                                        {projects.map((proj) => (
                                            <div key={proj.id} className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2">
                                                <div className="flex items-center justify-between gap-2">
                                                    <div>
                                                        <h4 className="text-sm font-bold text-slate-900">{proj.title}</h4>
                                                        <div className="text-[11px] text-slate-500 uppercase font-semibold">
                                                            {proj.project_type} • Tahap: {proj.stage}
                                                        </div>
                                                    </div>
                                                    <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-extrabold">
                                                        {proj.progress_percent}%
                                                    </span>
                                                </div>
                                                {proj.description && <p className="text-xs text-slate-600">{proj.description}</p>}
                                                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                                                    <div className="bg-indigo-600 h-full transition-all" style={{ width: `${proj.progress_percent}%` }} />
                                                </div>
                                                {capabilities.can_mentor_project && proj.stage !== 'completed' && (
                                                    <div className="flex flex-wrap gap-1.5 pt-1">
                                                        <button
                                                            type="button"
                                                            onClick={() => router.patch(route('one-unit-data.projects.update', proj.id), {
                                                                stage: 'completed',
                                                                progress_percent: 100,
                                                                mentor_feedback: proj.mentor_feedback || 'Proyek selesai dengan baik!',
                                                            })}
                                                            className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[11px] font-bold"
                                                        >
                                                            ✓ Tandai Selesai (100%)
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                        {projects.length === 0 && (
                                            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs text-slate-400">
                                                Belum ada proyek di Project Workspace.
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* TAB 4: FUTURE & CAREER PLANNER */}
                            {activeTab === 'future' && (
                                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                                    {capabilities.can_student_workspace && (
                                        <form onSubmit={submitFuturePlan} className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-4 space-y-3 h-fit">
                                            <h3 className="text-sm font-bold text-slate-900 uppercase">Future &amp; Career Planner</h3>
                                            <input type="text" required placeholder="Cita-Cita / Tujuan Masa Depan" value={futureForm.data.career_goal} onChange={(e) => futureForm.setData('career_goal', e.target.value)} className="w-full rounded-lg border-slate-300 text-xs" />
                                            <textarea rows={2} placeholder="Minat & Bakat Utama" value={futureForm.data.interests_talents} onChange={(e) => futureForm.setData('interests_talents', e.target.value)} className="w-full rounded-lg border-slate-300 text-xs" />
                                            <textarea rows={2} placeholder="Target Keterampilan yang Ingin Dikuasai" value={futureForm.data.skill_targets} onChange={(e) => futureForm.setData('skill_targets', e.target.value)} className="w-full rounded-lg border-slate-300 text-xs" />
                                            <textarea rows={2} placeholder="Refleksi Diri Siswa" value={futureForm.data.self_reflection} onChange={(e) => futureForm.setData('self_reflection', e.target.value)} className="w-full rounded-lg border-slate-300 text-xs" />
                                            <button type="submit" disabled={futureForm.processing} className="w-full py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold">
                                                Simpan Rencana Masa Depan
                                            </button>
                                        </form>
                                    )}

                                    <div className={`${capabilities.can_student_workspace ? 'lg:col-span-8' : 'lg:col-span-12'} space-y-3`}>
                                        {futurePlans.map((fp) => (
                                            <div key={fp.id} className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2">
                                                <div className="flex items-center justify-between">
                                                    <h4 className="text-sm font-bold text-indigo-800">🌟 {fp.career_goal}</h4>
                                                    <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 text-[10px] font-bold uppercase">{fp.status}</span>
                                                </div>
                                                {fp.interests_talents && <p className="text-xs text-slate-700"><strong>Minat &amp; Bakat:</strong> {fp.interests_talents}</p>}
                                                {fp.skill_targets && <p className="text-xs text-slate-700"><strong>Target Keterampilan:</strong> {fp.skill_targets}</p>}
                                                {fp.self_reflection && <p className="text-xs text-slate-500 italic">&ldquo;{fp.self_reflection}&rdquo;</p>}
                                            </div>
                                        ))}
                                        {futurePlans.length === 0 && (
                                            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs text-slate-400">
                                                Belum ada catatan Future &amp; Career Planner.
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* TAB 5: CATATAN GURU SUPPORT */}
                            {activeTab === 'support' && (
                                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                                    {capabilities.can_support_log && (
                                        <form onSubmit={submitSupportLog} className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-4 space-y-3 h-fit">
                                            <h3 className="text-sm font-bold text-slate-900 uppercase">Log Observasi Guru Support</h3>
                                            <div className="grid grid-cols-2 gap-2">
                                                <input type="date" value={supportForm.data.observed_at} onChange={(e) => supportForm.setData('observed_at', e.target.value)} className="rounded-lg border-slate-300 text-xs" />
                                                <select value={supportForm.data.mood_score} onChange={(e) => supportForm.setData('mood_score', Number(e.target.value))} className="rounded-lg border-slate-300 text-xs">
                                                    {[5, 4, 3, 2, 1].map((m) => <option key={m} value={m}>Mood/Fokus: {m}/5</option>)}
                                                </select>
                                            </div>
                                            <input type="text" required placeholder="Fokus Area (mis: Regulasi Emosi)" value={supportForm.data.focus_area} onChange={(e) => supportForm.setData('focus_area', e.target.value)} className="w-full rounded-lg border-slate-300 text-xs" />
                                            <textarea rows={3} required placeholder="Catatan observasi harian..." value={supportForm.data.observation_notes} onChange={(e) => supportForm.setData('observation_notes', e.target.value)} className="w-full rounded-lg border-slate-300 text-xs" />
                                            <textarea rows={2} placeholder="Rencana tindak lanjut..." value={supportForm.data.follow_up_plan} onChange={(e) => supportForm.setData('follow_up_plan', e.target.value)} className="w-full rounded-lg border-slate-300 text-xs" />
                                            <button type="submit" disabled={supportForm.processing} className="w-full py-2 rounded-xl bg-teal-600 text-white text-xs font-bold">
                                                Simpan Log Support
                                            </button>
                                        </form>
                                    )}

                                    <div className={`${capabilities.can_support_log ? 'lg:col-span-8' : 'lg:col-span-12'} space-y-3`}>
                                        {supportLogs.map((log) => (
                                            <div key={log.id} className="bg-white rounded-2xl border border-slate-200 p-4 space-y-1.5">
                                                <div className="flex items-center justify-between">
                                                    <span className="text-xs font-bold text-teal-800">{log.focus_area}</span>
                                                    <span className="text-[11px] text-slate-500">{log.observed_at} • Skor Fokus: {log.mood_score}/5</span>
                                                </div>
                                                <p className="text-xs text-slate-700">{log.observation_notes}</p>
                                                {log.follow_up_plan && <p className="text-[11px] text-slate-500"><strong>Tindak Lanjut:</strong> {log.follow_up_plan}</p>}
                                            </div>
                                        ))}
                                        {supportLogs.length === 0 && (
                                            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs text-slate-400">
                                                Belum ada catatan observasi Guru Support.
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* TAB 6: AKTIVITAS MITRA LES */}
                            {activeTab === 'partner' && (
                                <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
                                    <h3 className="text-sm font-bold text-slate-900 uppercase">Rekam Jejak Kelas Mitra Les &amp; Ekstrakurikuler</h3>
                                    <div className="divide-y divide-slate-100">
                                        {partnerActivities.map((act) => (
                                            <div key={act.id} className="py-2.5 flex items-center justify-between text-xs">
                                                <div>
                                                    <div className="font-bold text-slate-800">{act.extracurricular?.name || 'Program Mitra'}</div>
                                                    <div className="text-[11px] text-slate-500">
                                                        {act.extracurricular?.day_of_week || 'Jadwal fleksibel'} • {act.role_note || 'Peserta Aktif'}
                                                    </div>
                                                </div>
                                                <span className="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 font-bold text-[11px]">
                                                    Predikat: {act.predicate || 'Aktif'}
                                                </span>
                                            </div>
                                        ))}
                                        {partnerActivities.length === 0 && (
                                            <div className="py-6 text-center text-xs text-slate-400">
                                                Siswa belum terdaftar pada kelas Mitra Les / Ekstrakurikuler.
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
