import DangerButton from '@/Components/DangerButton';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import {
    AcademicYear,
    IepDetailData,
    IepGoalCategory,
    IepGoalItem,
    IepGoalStatus,
    IepStatus,
    LearningStyle,
    PageProps,
    Semester,
    Subject,
    User,
} from '@/types';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { FormEventHandler, useState } from 'react';

interface Props {
    iepData: IepDetailData;
    academicYears: AcademicYear[];
    semesters: Semester[];
    mentors: User[];
    subjects: Subject[];
}

export default function IepShow({
    iepData,
    academicYears,
    semesters,
    mentors,
    subjects,
}: Props) {
    const { iep, metrics } = iepData;
    const { flash } = usePage<PageProps>().props;
    const [dismissFlash, setDismissFlash] = useState(false);

    // Kategori Filter untuk Goals
    const [selectedCategory, setSelectedCategory] = useState<string>('all');

    // Modal Goal Add / Edit
    const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);
    const [editingGoal, setEditingGoal] = useState<IepGoalItem | null>(null);
    const [deletingGoal, setDeletingGoal] = useState<IepGoalItem | null>(null);

    // Modal Edit IEP Profil
    const [isIepEditModalOpen, setIsIepEditModalOpen] = useState(false);

    // Form Goal
    const goalForm = useForm({
        category: 'akademik' as IepGoalCategory,
        subject_id: '' as string | number,
        title: '',
        description: '',
        target_date: '',
        status: 'belum_mulai' as IepGoalStatus,
        evidence_notes: '',
        order: (iep.goals?.length || 0) + 1,
    });

    // Form IEP Profil Edit
    const iepForm = useForm({
        academic_year_id: iep.academic_year_id || '',
        semester_id: iep.semester_id || '',
        mentor_id: iep.mentor_id || '',
        learning_style: iep.learning_style,
        curriculum_focus: iep.curriculum_focus || '',
        strengths: iep.strengths || '',
        challenges: iep.challenges || '',
        accommodations: iep.accommodations || '',
        parent_notes: iep.parent_notes || '',
        review_date: iep.review_date ? iep.review_date.substring(0, 10) : '',
        status: iep.status,
    });

    const openCreateGoalModal = () => {
        setEditingGoal(null);
        goalForm.clearErrors();
        goalForm.setData({
            category: 'akademik',
            subject_id: '',
            title: '',
            description: '',
            target_date: '',
            status: 'belum_mulai',
            evidence_notes: '',
            order: (iep.goals?.length || 0) + 1,
        });
        setIsGoalModalOpen(true);
    };

    const openEditGoalModal = (goal: IepGoalItem) => {
        setEditingGoal(goal);
        goalForm.clearErrors();
        goalForm.setData({
            category: goal.category,
            subject_id: goal.subject_id || '',
            title: goal.title,
            description: goal.description || '',
            target_date: goal.target_date ? goal.target_date.substring(0, 10) : '',
            status: goal.status,
            evidence_notes: goal.evidence_notes || '',
            order: goal.order,
        });
        setIsGoalModalOpen(true);
    };

    const handleSaveGoal: FormEventHandler = (e) => {
        e.preventDefault();
        if (editingGoal) {
            goalForm.put(route('ieps.goals.update', editingGoal.id), {
                onSuccess: () => {
                    setIsGoalModalOpen(false);
                    setEditingGoal(null);
                    setDismissFlash(false);
                },
            });
        } else {
            goalForm.post(route('ieps.goals.store', iep.id), {
                onSuccess: () => {
                    setIsGoalModalOpen(false);
                    setDismissFlash(false);
                },
            });
        }
    };

    const handleDeleteGoal = () => {
        if (!deletingGoal) return;
        router.delete(route('ieps.goals.destroy', deletingGoal.id), {
            onSuccess: () => {
                setDeletingGoal(null);
                setDismissFlash(false);
            },
        });
    };

    const handleQuickStatusChange = (goal: IepGoalItem, newStatus: IepGoalStatus) => {
        router.put(
            route('ieps.goals.update', goal.id),
            {
                category: goal.category,
                subject_id: goal.subject_id || null,
                title: goal.title,
                status: newStatus,
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setDismissFlash(false);
                },
            }
        );
    };

    const handleSaveIep: FormEventHandler = (e) => {
        e.preventDefault();
        iepForm.put(route('ieps.update', iep.id), {
            onSuccess: () => {
                setIsIepEditModalOpen(false);
                setDismissFlash(false);
            },
        });
    };

    const getLearningStyleLabel = (style: LearningStyle) => {
        switch (style) {
            case 'visual':
                return 'Visual (Spasial, Mindmap & Gambar)';
            case 'auditori':
                return 'Auditori (Mendengar, Diskusi & Storytelling)';
            case 'kinestetik':
                return 'Kinestetik (Praktik Nyata, Sensorik & Gerak)';
            case 'baca_tulis':
                return 'Baca & Tulis (Verbal, Jurnal & Buku)';
            default:
                return 'Campuran (Multimodal Adaptif)';
        }
    };

    const getGoalCategoryBadge = (cat: IepGoalCategory) => {
        switch (cat) {
            case 'akademik':
                return { label: 'Akademik & Kognitif', color: 'bg-blue-100 text-blue-800 border-blue-200' };
            case 'keterampilan_hidup':
                return { label: 'Keterampilan Hidup (Life Skills)', color: 'bg-emerald-100 text-emerald-800 border-emerald-200' };
            case 'karakter_sosial':
                return { label: 'Karakter & Sosial Emosional', color: 'bg-purple-100 text-purple-800 border-purple-200' };
            case 'minat_bakat':
                return { label: 'Eksplorasi Minat & Bakat', color: 'bg-amber-100 text-amber-800 border-amber-200' };
            default:
                return { label: cat, color: 'bg-slate-100 text-slate-800 border-slate-200' };
        }
    };

    const getGoalStatusBadge = (status: IepGoalStatus) => {
        switch (status) {
            case 'tercapai':
                return { label: 'Tercapai', color: 'bg-emerald-100 text-emerald-800 border-emerald-200' };
            case 'dalam_proses':
                return { label: 'Dalam Proses', color: 'bg-blue-100 text-blue-800 border-blue-200' };
            case 'perlu_penyesuaian':
                return { label: 'Perlu Revisi', color: 'bg-amber-100 text-amber-800 border-amber-200' };
            default:
                return { label: 'Belum Mulai', color: 'bg-slate-100 text-slate-600 border-slate-200' };
        }
    };

    const filteredGoals = (iep.goals || []).filter((g) => {
        if (selectedCategory === 'all') return true;
        return g.category === selectedCategory;
    });

    return (
        <AuthenticatedLayout>
            <Head title={`IEP: ${iep.student?.name}`} />

            <div className="py-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
                {/* Flash Alert */}
                {flash?.success && !dismissFlash && (
                    <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl flex items-center justify-between shadow-sm">
                        <div className="flex items-center gap-2">
                            <svg className="w-5 h-5 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                            </svg>
                            <span className="text-sm font-medium">{flash.success}</span>
                        </div>
                        <button
                            type="button"
                            onClick={() => setDismissFlash(true)}
                            className="text-emerald-500 hover:text-emerald-700 text-sm font-bold ml-4"
                        >
                            ✕
                        </button>
                    </div>
                )}

                {/* Header Navigation & Summary */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                    <div className="space-y-1.5">
                        <div className="flex items-center gap-2 text-sm text-slate-500">
                            <Link
                                href={route('ieps.index')}
                                className="inline-flex items-center gap-1 text-teal-600 hover:text-teal-700 font-medium"
                            >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                                </svg>
                                Daftar Dokumen IEP
                            </Link>
                            <span>/</span>
                            <span className="text-slate-700 font-semibold truncate max-w-md">
                                {iep.student?.name}
                            </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
                                {iep.student?.name}
                            </h1>
                            <span
                                className={`text-xs px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider border ${
                                    iep.status === 'aktif'
                                        ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                                        : iep.status === 'ditinjau'
                                        ? 'bg-amber-100 text-amber-800 border-amber-200'
                                        : 'bg-slate-100 text-slate-800 border-slate-200'
                                }`}
                            >
                                Status: {iep.status}
                            </span>
                            <span className="text-xs px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-800 font-medium border border-teal-200">
                                {iep.student?.learning_type === 'homeschooling'
                                    ? 'Siswa Homeschooling Mandiri'
                                    : 'Siswa Kelas Reguler'}
                            </span>
                        </div>

                        <p className="text-sm text-slate-500">
                            NISN:{' '}
                            <strong className="text-slate-700 font-semibold">
                                {iep.student?.nisn || '-'}
                            </strong>{' '}
                            • Tahun Ajaran:{' '}
                            <strong className="text-slate-700 font-semibold">
                                {iep.academic_year?.name || '-'}
                            </strong>{' '}
                            • Guru Pembimbing:{' '}
                            <strong className="text-slate-700 font-semibold">
                                {iep.mentor?.name || 'Belum Ditugaskan'}
                            </strong>
                        </p>
                    </div>

                    <div className="flex items-center gap-2">
                        <SecondaryButton onClick={() => setIsIepEditModalOpen(true)}>
                            Edit Profil IEP
                        </SecondaryButton>
                        <PrimaryButton
                            onClick={openCreateGoalModal}
                            className="bg-teal-600 hover:bg-teal-700 focus:bg-teal-700 active:bg-teal-800 inline-flex items-center gap-1.5"
                        >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                            </svg>
                            Tambah Sasaran Target
                        </PrimaryButton>
                    </div>
                </div>

                {/* Progress Card & Goal Metrics */}
                <div className="bg-gradient-to-r from-teal-900 via-emerald-950 to-slate-900 rounded-2xl p-6 text-white shadow-md">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div className="space-y-1.5 flex-1">
                            <div className="text-xs font-semibold text-teal-300 uppercase tracking-wider flex items-center gap-1.5">
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                Ringkasan Kemajuan Target Belajar Individual
                            </div>
                            <h2 className="text-xl font-bold">
                                {metrics.achieved_goals} dari {metrics.total_goals} Sasaran Capaian Telah Tuntas
                            </h2>
                            <p className="text-xs text-teal-200">
                                {metrics.in_progress_goals} Target sedang berproses • {metrics.needs_revision_goals} Membutuhkan penyesuaian strategi
                            </p>
                        </div>

                        {/* Progress Bar Visual */}
                        <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/10 min-w-[280px]">
                            <div className="flex items-center justify-between text-xs font-medium text-teal-200 mb-1.5">
                                <span>Pencapaian IEP Semester Ini</span>
                                <span className="font-bold text-white text-base">
                                    {metrics.achievement_percentage}%
                                </span>
                            </div>
                            <div className="w-full bg-black/30 rounded-full h-3 overflow-hidden">
                                <div
                                    className="bg-teal-400 h-3 rounded-full transition-all duration-500 ease-out"
                                    style={{ width: `${metrics.achievement_percentage}%` }}
                                />
                            </div>
                            <div className="mt-2 text-[11px] text-teal-300 flex items-center justify-between">
                                <span>Status: {iep.status.toUpperCase()}</span>
                                {iep.review_date && (
                                    <span>Review: {iep.review_date.substring(0, 10)}</span>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Profil Belajar & Akomodasi Siswa (2 Kolom Kartu) */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Kolom 1: Karakteristik Siswa & Gaya Belajar */}
                    <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <h2 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                                <svg className="w-4 h-4 text-teal-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                </svg>
                                Profil Karakteristik & Gaya Belajar
                            </h2>
                            <span className="text-xs px-2.5 py-0.5 rounded-md bg-teal-50 text-teal-700 font-semibold">
                                {getLearningStyleLabel(iep.learning_style)}
                            </span>
                        </div>

                        <div className="space-y-3 text-xs leading-relaxed">
                            <div>
                                <span className="font-semibold text-slate-500 uppercase tracking-wider block text-[10px]">
                                    Fokus / Pendekatan Kurikulum
                                </span>
                                <p className="text-slate-800 text-sm font-medium mt-0.5">
                                    {iep.curriculum_focus || 'Kurikulum Fleksibel / Terintegrasi Minat'}
                                </p>
                            </div>

                            <div>
                                <span className="font-semibold text-slate-500 uppercase tracking-wider block text-[10px]">
                                    Kekuatan, Minat & Potensi Unggul
                                </span>
                                <p className="text-slate-700 whitespace-pre-line mt-0.5 bg-slate-50 p-3 rounded-xl border border-slate-100">
                                    {iep.strengths || 'Belum diisi catatan kekuatan anak.'}
                                </p>
                            </div>

                            <div>
                                <span className="font-semibold text-slate-500 uppercase tracking-wider block text-[10px]">
                                    Tantangan / Area Kebutuhan Khusus
                                </span>
                                <p className="text-slate-700 whitespace-pre-line mt-0.5 bg-slate-50 p-3 rounded-xl border border-slate-100">
                                    {iep.challenges || 'Belum diisi catatan area pengembangan.'}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Kolom 2: Akomodasi Belajar & Sinergi Orang Tua */}
                    <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <h2 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                                <svg className="w-4 h-4 text-teal-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                                </svg>
                                Akomodasi Belajar & Sinergi Orang Tua
                            </h2>
                            <span className="text-xs text-slate-500">
                                Review: {iep.review_date ? iep.review_date.substring(0, 10) : 'Belum Dijadwalkan'}
                            </span>
                        </div>

                        <div className="space-y-3 text-xs leading-relaxed">
                            <div>
                                <span className="font-semibold text-slate-500 uppercase tracking-wider block text-[10px]">
                                    Akomodasi & Modifikasi Lingkungan Belajar
                                </span>
                                <p className="text-slate-700 whitespace-pre-line mt-0.5 bg-slate-50 p-3 rounded-xl border border-slate-100">
                                    {iep.accommodations || 'Penugasan dan ritme belajar standar.'}
                                </p>
                            </div>

                            <div>
                                <span className="font-semibold text-slate-500 uppercase tracking-wider block text-[10px]">
                                    Catatan / Harapan Orang Tua
                                </span>
                                <p className="text-slate-700 whitespace-pre-line mt-0.5 bg-slate-50 p-3 rounded-xl border border-slate-100">
                                    {iep.parent_notes || 'Belum ada catatan khusus dari orang tua.'}
                                </p>
                            </div>

                            <div className="pt-2 flex items-center justify-between text-slate-500 text-[11px] border-t border-slate-100">
                                <span>Guru Pendamping: <strong className="text-slate-800">{iep.mentor?.name || '-'}</strong></span>
                                <span>Tahun Ajaran: <strong className="text-slate-800">{iep.academic_year?.name || '-'}</strong></span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Roadmap Sasaran Capaian (IEP Goals Section) */}
                <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden space-y-4 p-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                        <div>
                            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                                <svg className="w-5 h-5 text-teal-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                                </svg>
                                Roadmap Sasaran Target Capaian ({filteredGoals.length})
                            </h2>
                            <p className="text-xs text-slate-500">
                                Target capaian spesifik per kategori untuk membimbing pembelajaran mandiri siswa.
                            </p>
                        </div>

                        {/* Filter Tab Kategori */}
                        <div className="flex items-center gap-1.5 overflow-x-auto">
                            {[
                                { id: 'all', label: 'Semua Kategori' },
                                { id: 'akademik', label: 'Akademik' },
                                { id: 'keterampilan_hidup', label: 'Life Skills' },
                                { id: 'karakter_sosial', label: 'Karakter & Sosial' },
                                { id: 'minat_bakat', label: 'Minat & Bakat' },
                            ].map((tab) => (
                                <button
                                    key={tab.id}
                                    type="button"
                                    onClick={() => setSelectedCategory(tab.id)}
                                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition ${
                                        selectedCategory === tab.id
                                            ? 'bg-teal-600 text-white shadow-sm'
                                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                    }`}
                                >
                                    {tab.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Daftar Goals */}
                    {filteredGoals.length === 0 ? (
                        <div className="p-8 text-center text-slate-400 space-y-2">
                            <svg className="w-10 h-10 mx-auto text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                            </svg>
                            <p className="text-sm font-medium">Belum ada target sasaran untuk kategori ini.</p>
                            <button
                                type="button"
                                onClick={openCreateGoalModal}
                                className="text-xs text-teal-600 font-semibold hover:underline"
                            >
                                + Tambah Sasaran Pertama
                            </button>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {filteredGoals.map((goal, idx) => {
                                const catBadge = getGoalCategoryBadge(goal.category);
                                const statBadge = getGoalStatusBadge(goal.status);
                                return (
                                    <div
                                        key={goal.id}
                                        className="p-5 rounded-2xl border border-slate-200 hover:border-teal-200 bg-white transition shadow-sm space-y-3"
                                    >
                                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                                            <div className="space-y-1 flex-1">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <span className="text-xs font-bold text-slate-400">
                                                        #{idx + 1}
                                                    </span>
                                                    <span className={`px-2.5 py-0.5 text-[11px] font-semibold rounded-md border ${catBadge.color}`}>
                                                        {catBadge.label}
                                                    </span>
                                                    {goal.subject && (
                                                        <span className="px-2 py-0.5 text-[11px] font-medium rounded-md bg-slate-100 text-slate-700">
                                                            Mapel: {goal.subject.name}
                                                        </span>
                                                    )}
                                                    {goal.target_date && (
                                                        <span className="text-[11px] text-slate-400 flex items-center gap-1">
                                                            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                                            </svg>
                                                            Target: {goal.target_date.substring(0, 10)}
                                                        </span>
                                                    )}
                                                </div>

                                                <h3 className="text-base font-bold text-slate-900 mt-1">
                                                    {goal.title}
                                                </h3>

                                                {goal.description && (
                                                    <p className="text-xs text-slate-600 leading-relaxed">
                                                        {goal.description}
                                                    </p>
                                                )}
                                            </div>

                                            {/* Status Badge & Actions */}
                                            <div className="flex items-center gap-2 self-start">
                                                <span className={`px-3 py-1 rounded-xl text-xs font-bold border ${statBadge.color}`}>
                                                    {statBadge.label}
                                                </span>

                                                <button
                                                    type="button"
                                                    onClick={() => openEditGoalModal(goal)}
                                                    className="p-1.5 text-slate-400 hover:text-teal-600 hover:bg-slate-100 rounded-lg transition"
                                                    title="Edit Sasaran"
                                                >
                                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                                                    </svg>
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => setDeletingGoal(goal)}
                                                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-slate-100 rounded-lg transition"
                                                    title="Hapus Sasaran"
                                                >
                                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                    </svg>
                                                </button>
                                            </div>
                                        </div>

                                        {/* Evidence / Catatan Evaluasi Capaian */}
                                        {goal.evidence_notes && (
                                            <div className="p-3 bg-teal-50/60 border border-teal-100 rounded-xl text-xs text-teal-900 space-y-1">
                                                <div className="font-semibold text-teal-800 flex items-center gap-1">
                                                    <svg className="w-3.5 h-3.5 text-teal-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                                                    </svg>
                                                    Catatan Bukti Capaian / Evaluasi Mentor:
                                                </div>
                                                <p className="whitespace-pre-line text-slate-700">
                                                    {goal.evidence_notes}
                                                </p>
                                            </div>
                                        )}

                                        {/* Quick Status Buttons */}
                                        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 text-xs">
                                            <span className="text-slate-400 font-medium">Ubah Cepat Status:</span>
                                            {goal.status !== 'tercapai' && (
                                                <button
                                                    type="button"
                                                    onClick={() => handleQuickStatusChange(goal, 'tercapai')}
                                                    className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 font-semibold transition"
                                                >
                                                    ✓ Tandai Tercapai
                                                </button>
                                            )}
                                            {goal.status !== 'dalam_proses' && (
                                                <button
                                                    type="button"
                                                    onClick={() => handleQuickStatusChange(goal, 'dalam_proses')}
                                                    className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 font-semibold transition"
                                                >
                                                    Sedang Berproses
                                                </button>
                                            )}
                                            {goal.status !== 'perlu_penyesuaian' && (
                                                <button
                                                    type="button"
                                                    onClick={() => handleQuickStatusChange(goal, 'perlu_penyesuaian')}
                                                    className="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-700 hover:bg-amber-100 font-semibold transition"
                                                >
                                                    Perlu Revisi
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>

            {/* Modal Tambah / Edit Goal */}
            <Modal show={isGoalModalOpen} onClose={() => setIsGoalModalOpen(false)} maxWidth="xl">
                <form onSubmit={handleSaveGoal} className="p-6 space-y-4">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                        <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                            <svg className="w-5 h-5 text-teal-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                            </svg>
                            {editingGoal ? 'Edit Sasaran Target Capaian' : 'Tambah Sasaran Target Capaian Baru'}
                        </h3>
                        <button
                            type="button"
                            onClick={() => setIsGoalModalOpen(false)}
                            className="text-slate-400 hover:text-slate-600 text-lg font-semibold"
                        >
                            ✕
                        </button>
                    </div>

                    <div>
                        <InputLabel htmlFor="goal_title" value="Judul Sasaran Target *" />
                        <TextInput
                            id="goal_title"
                            type="text"
                            required
                            value={goalForm.data.title}
                            onChange={(e) => goalForm.setData('title', e.target.value)}
                            placeholder="Contoh: Menyelesaikan proyek berkebun hidroponik & laporan siklus fotosintesis"
                            className="mt-1 block w-full"
                        />
                        <InputError message={goalForm.errors.title} className="mt-1" />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <InputLabel htmlFor="goal_category" value="Kategori Sasaran *" />
                            <select
                                id="goal_category"
                                value={goalForm.data.category}
                                onChange={(e) =>
                                    goalForm.setData('category', e.target.value as IepGoalCategory)
                                }
                                className="mt-1 block w-full border-gray-300 focus:border-teal-500 focus:ring-teal-500 rounded-md shadow-sm text-sm"
                            >
                                <option value="akademik">Akademik & Kognitif</option>
                                <option value="keterampilan_hidup">Keterampilan Hidup (Life Skills)</option>
                                <option value="karakter_sosial">Karakter & Sosial Emosional</option>
                                <option value="minat_bakat">Eksplorasi Minat & Bakat</option>
                            </select>
                        </div>

                        <div>
                            <InputLabel htmlFor="goal_subject_id" value="Mata Pelajaran Terkait (Opsional)" />
                            <select
                                id="goal_subject_id"
                                value={goalForm.data.subject_id || ''}
                                onChange={(e) => goalForm.setData('subject_id', e.target.value)}
                                className="mt-1 block w-full border-gray-300 focus:border-teal-500 focus:ring-teal-500 rounded-md shadow-sm text-sm"
                            >
                                <option value="">-- Tidak Terikat Mapel Tertentu --</option>
                                {subjects.map((sub) => (
                                    <option key={sub.id} value={sub.id}>
                                        {sub.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <InputLabel htmlFor="goal_target_date" value="Target Waktu Pencapaian" />
                            <TextInput
                                id="goal_target_date"
                                type="date"
                                value={goalForm.data.target_date}
                                onChange={(e) => goalForm.setData('target_date', e.target.value)}
                                className="mt-1 block w-full"
                            />
                        </div>

                        <div>
                            <InputLabel htmlFor="goal_status" value="Status Capaian *" />
                            <select
                                id="goal_status"
                                value={goalForm.data.status}
                                onChange={(e) =>
                                    goalForm.setData('status', e.target.value as IepGoalStatus)
                                }
                                className="mt-1 block w-full border-gray-300 focus:border-teal-500 focus:ring-teal-500 rounded-md shadow-sm text-sm"
                            >
                                <option value="belum_mulai">Belum Mulai</option>
                                <option value="dalam_proses">Sedang Dalam Proses</option>
                                <option value="tercapai">Tercapai (Tuntas)</option>
                                <option value="perlu_penyesuaian">Perlu Penyesuaian Strategi</option>
                            </select>
                        </div>
                    </div>

                    <div>
                        <InputLabel htmlFor="goal_description" value="Deskripsi / Indikator Ketercapaian" />
                        <textarea
                            id="goal_description"
                            rows={3}
                            value={goalForm.data.description}
                            onChange={(e) => goalForm.setData('description', e.target.value)}
                            placeholder="Jelaskan kriteria sukses: Siswa mampu mendokumentasikan pertumbuhan tanaman selama 3 pekan..."
                            className="mt-1 block w-full border-gray-300 focus:border-teal-500 focus:ring-teal-500 rounded-md shadow-sm text-sm"
                        />
                    </div>

                    <div>
                        <InputLabel htmlFor="goal_evidence" value="Catatan Bukti Capaian & Evaluasi Guru/Mentor" />
                        <textarea
                            id="goal_evidence"
                            rows={3}
                            value={goalForm.data.evidence_notes}
                            onChange={(e) => goalForm.setData('evidence_notes', e.target.value)}
                            placeholder="Tuliskan tanggal pencapaian, observasi karya portofolio, atau feedback evaluasi..."
                            className="mt-1 block w-full border-gray-300 focus:border-teal-500 focus:ring-teal-500 rounded-md shadow-sm text-sm"
                        />
                    </div>

                    <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                        <SecondaryButton onClick={() => setIsGoalModalOpen(false)}>
                            Batal
                        </SecondaryButton>
                        <PrimaryButton
                            disabled={goalForm.processing}
                            className="bg-teal-600 hover:bg-teal-700"
                        >
                            {goalForm.processing
                                ? 'Menyimpan...'
                                : editingGoal
                                ? 'Perbarui Sasaran'
                                : 'Simpan Sasaran Baru'}
                        </PrimaryButton>
                    </div>
                </form>
            </Modal>

            {/* Modal Edit Profil IEP */}
            <Modal show={isIepEditModalOpen} onClose={() => setIsIepEditModalOpen(false)} maxWidth="2xl">
                <form onSubmit={handleSaveIep} className="p-6 space-y-4">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                        <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                            <svg className="w-5 h-5 text-teal-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                            </svg>
                            Edit Profil & Akomodasi Belajar IEP
                        </h3>
                        <button
                            type="button"
                            onClick={() => setIsIepEditModalOpen(false)}
                            className="text-slate-400 hover:text-slate-600 text-lg font-semibold"
                        >
                            ✕
                        </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <InputLabel htmlFor="edit_mentor_id" value="Mentor / Guru Pembimbing" />
                            <select
                                id="edit_mentor_id"
                                value={iepForm.data.mentor_id}
                                onChange={(e) => iepForm.setData('mentor_id', e.target.value)}
                                className="mt-1 block w-full border-gray-300 focus:border-teal-500 focus:ring-teal-500 rounded-md shadow-sm text-sm"
                            >
                                <option value="">-- Pilih Guru Mentor --</option>
                                {mentors.map((m) => (
                                    <option key={m.id} value={m.id}>
                                        {m.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <InputLabel htmlFor="edit_status" value="Status Dokumen IEP *" />
                            <select
                                id="edit_status"
                                value={iepForm.data.status}
                                onChange={(e) => iepForm.setData('status', e.target.value as IepStatus)}
                                className="mt-1 block w-full border-gray-300 focus:border-teal-500 focus:ring-teal-500 rounded-md shadow-sm text-sm"
                            >
                                <option value="draft">Draft</option>
                                <option value="aktif">Aktif Berjalan</option>
                                <option value="ditinjau">Sedang Ditinjau</option>
                                <option value="selesai">Selesai</option>
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <InputLabel htmlFor="edit_learning_style" value="Gaya Belajar *" />
                            <select
                                id="edit_learning_style"
                                value={iepForm.data.learning_style}
                                onChange={(e) =>
                                    iepForm.setData('learning_style', e.target.value as LearningStyle)
                                }
                                className="mt-1 block w-full border-gray-300 focus:border-teal-500 focus:ring-teal-500 rounded-md shadow-sm text-sm"
                            >
                                <option value="campuran">Campuran (Multimodal)</option>
                                <option value="visual">Visual (Grafis, Diagram)</option>
                                <option value="auditori">Auditori (Mendengar, Diskusi)</option>
                                <option value="kinestetik">Kinestetik (Praktik, Eksperimen)</option>
                                <option value="baca_tulis">Baca & Tulis (Verbal, Teks)</option>
                            </select>
                        </div>

                        <div>
                            <InputLabel htmlFor="edit_curriculum_focus" value="Fokus / Pendekatan Kurikulum" />
                            <TextInput
                                id="edit_curriculum_focus"
                                type="text"
                                value={iepForm.data.curriculum_focus}
                                onChange={(e) => iepForm.setData('curriculum_focus', e.target.value)}
                                className="mt-1 block w-full"
                            />
                        </div>
                    </div>

                    <div>
                        <InputLabel htmlFor="edit_strengths" value="Kekuatan & Minat Unggul" />
                        <textarea
                            id="edit_strengths"
                            rows={2}
                            value={iepForm.data.strengths}
                            onChange={(e) => iepForm.setData('strengths', e.target.value)}
                            className="mt-1 block w-full border-gray-300 focus:border-teal-500 focus:ring-teal-500 rounded-md shadow-sm text-sm"
                        />
                    </div>

                    <div>
                        <InputLabel htmlFor="edit_challenges" value="Tantangan / Area Kebutuhan Khusus" />
                        <textarea
                            id="edit_challenges"
                            rows={2}
                            value={iepForm.data.challenges}
                            onChange={(e) => iepForm.setData('challenges', e.target.value)}
                            className="mt-1 block w-full border-gray-300 focus:border-teal-500 focus:ring-teal-500 rounded-md shadow-sm text-sm"
                        />
                    </div>

                    <div>
                        <InputLabel htmlFor="edit_accommodations" value="Akomodasi & Modifikasi Belajar" />
                        <textarea
                            id="edit_accommodations"
                            rows={2}
                            value={iepForm.data.accommodations}
                            onChange={(e) => iepForm.setData('accommodations', e.target.value)}
                            className="mt-1 block w-full border-gray-300 focus:border-teal-500 focus:ring-teal-500 rounded-md shadow-sm text-sm"
                        />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <InputLabel htmlFor="edit_review_date" value="Tanggal Review Berkala" />
                            <TextInput
                                id="edit_review_date"
                                type="date"
                                value={iepForm.data.review_date}
                                onChange={(e) => iepForm.setData('review_date', e.target.value)}
                                className="mt-1 block w-full"
                            />
                        </div>

                        <div>
                            <InputLabel htmlFor="edit_parent_notes" value="Catatan Orang Tua" />
                            <TextInput
                                id="edit_parent_notes"
                                type="text"
                                value={iepForm.data.parent_notes}
                                onChange={(e) => iepForm.setData('parent_notes', e.target.value)}
                                className="mt-1 block w-full"
                            />
                        </div>
                    </div>

                    <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                        <SecondaryButton onClick={() => setIsIepEditModalOpen(false)}>
                            Batal
                        </SecondaryButton>
                        <PrimaryButton
                            disabled={iepForm.processing}
                            className="bg-teal-600 hover:bg-teal-700"
                        >
                            {iepForm.processing ? 'Menyimpan...' : 'Perbarui IEP'}
                        </PrimaryButton>
                    </div>
                </form>
            </Modal>

            {/* Modal Delete Goal Confirmation */}
            <Modal show={!!deletingGoal} onClose={() => setDeletingGoal(null)} maxWidth="md">
                <div className="p-6 space-y-4">
                    <div className="flex items-center gap-3 text-rose-600">
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                        </svg>
                        <h3 className="text-lg font-bold text-slate-900">
                            Konfirmasi Hapus Sasaran
                        </h3>
                    </div>
                    <p className="text-sm text-slate-600">
                        Apakah Anda yakin ingin menghapus sasaran{' '}
                        <strong className="text-slate-900 font-semibold">
                            "{deletingGoal?.title}"
                        </strong>
                        ? Data capaian dan catatan bukti ketercapaian akan ikut terhapus.
                    </p>
                    <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                        <SecondaryButton onClick={() => setDeletingGoal(null)}>
                            Batal
                        </SecondaryButton>
                        <DangerButton onClick={handleDeleteGoal}>
                            Ya, Hapus Sasaran
                        </DangerButton>
                    </div>
                </div>
            </Modal>
        </AuthenticatedLayout>
    );
}
