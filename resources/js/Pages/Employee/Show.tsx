import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import {
    Employee,
    GradeLevel,
    PageProps,
    SchoolBranch,
    Subject,
    TopicLevel,
} from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import React, { Suspense, lazy, useState } from 'react';

const EmployeeEditModal = lazy(() => import('./Partials/EmployeeEditModal'));
const TeacherCompetencyModal = lazy(() => import('./Partials/TeacherCompetencyModal'));
const Fm27EmployeeStaffOverview = lazy(() => import('./Partials/Fm27EmployeeStaffOverview'));

interface MentoredProgressItem {
    id: number;
    student_id: number;
    subject_id: number;
    grade_level_id?: number | null;
    subject_topic_id: number;
    topic_level_id: number;
    employee_id: number;
    status: 'belum_mulai' | 'sedang_belajar' | 'tuntas' | 'remedial';
    mastery_score?: number | null;
    started_at?: string | null;
    completed_at?: string | null;
    teacher_notes?: string | null;
    updated_at?: string;
    student?: {
        id: number;
        name: string;
        nis?: string | null;
        nisn?: string | null;
        currentClass?: {
            id: number;
            name: string;
            gradeLevel?: {
                id: number;
                name: string;
            };
        };
    };
    subject?: {
        id: number;
        name: string;
        code: string;
    };
    gradeLevel?: {
        id: number;
        name: string;
    };
    topic?: {
        id: number;
        name: string;
        category?: string | null;
    };
    level?: {
        id: number;
        name: string;
        code?: string;
        teaching_scope?: string;
        mastery_indicators?: string | null;
    };
}

interface StatsSummary {
    total_active_schedules: number;
    total_classes_taught: number;
    total_mentored_students: number;
    total_passed_topics: number;
    total_in_progress_topics: number;
    attendance_rate: number;
    present_count: number;
    sick_count: number;
    permit_count: number;
    absent_count: number;
    average_evaluation_score?: number | null;
}

interface EmployeeShowProps {
    employee: Employee;
    mentoredProgress: MentoredProgressItem[];
    stats: StatsSummary;
    gradeLevels: GradeLevel[];
    allSubjectsWithTopics: Subject[];
    subjects: Subject[];
}

export default function EmployeeShow({
    employee,
    mentoredProgress,
    stats,
    gradeLevels,
    allSubjectsWithTopics,
    subjects,
}: EmployeeShowProps) {
    const { flash, activeTemplate } = usePage<PageProps>().props;
    const isFm27 =
        activeTemplate?.slug === 'fm27' ||
        activeTemplate?.layout_shell === 'dual-topbar-widescreen';
    const [dismissFlash, setDismissFlash] = useState(false);

    // Active Tab State
    const [activeTab, setActiveTab] = useState<
        'fm_overview' | 'profile' | 'competency' | 'schedule' | 'students' | 'attendance'
    >(isFm27 ? 'fm_overview' : 'profile');

    // Competency Modal
    const [showCompetencyModal, setShowCompetencyModal] = useState(false);

    // Edit Employee Modal
    const [showEditModal, setShowEditModal] = useState(false);

    const initials = employee.name
        .split(' ')
        .slice(0, 2)
        .map((n) => n[0])
        .join('');

    const getTypeBadge = (type: string) => {
        switch (type) {
            case 'guru':
                return (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-700/10">
                        <span className="h-1.5 w-1.5 rounded-full bg-indigo-600" />
                        Guru & Pendidik
                    </span>
                );
            case 'staf':
                return (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-700/10">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                        Staf Karyawan
                    </span>
                );
            case 'kepala_sekolah':
                return (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700 ring-1 ring-inset ring-amber-700/10">
                        <span className="h-1.5 w-1.5 rounded-full bg-amber-600" />
                        Kepala Sekolah
                    </span>
                );
            case 'konselor_bk':
                return (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-purple-50 px-3 py-1 text-xs font-semibold text-purple-700 ring-1 ring-inset ring-purple-700/10">
                        <span className="h-1.5 w-1.5 rounded-full bg-purple-600" />
                        Konselor BK
                    </span>
                );
            default:
                return (
                    <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-700">
                        {type}
                    </span>
                );
        }
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'tetap':
                return (
                    <span className="rounded-md bg-purple-50 px-2.5 py-1 text-xs font-medium text-purple-700 border border-purple-200">
                        Tetap
                    </span>
                );
            case 'kontrak':
                return (
                    <span className="rounded-md bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700 border border-blue-200">
                        Kontrak
                    </span>
                );
            case 'honorer':
                return (
                    <span className="rounded-md bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700 border border-amber-200">
                        Honorer
                    </span>
                );
            default:
                return (
                    <span className="rounded-md bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-700">
                        {status}
                    </span>
                );
        }
    };

    const getDifficultyBadge = (difficulty: string) => {
        switch (difficulty) {
            case 'mudah':
                return (
                    <span className="rounded px-2 py-0.5 text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        Mudah
                    </span>
                );
            case 'sedang':
                return (
                    <span className="rounded px-2 py-0.5 text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                        Sedang
                    </span>
                );
            case 'sulit':
                return (
                    <span className="rounded px-2 py-0.5 text-[11px] font-semibold bg-rose-50 text-rose-700 border border-rose-200">
                        Sulit
                    </span>
                );
            default:
                return (
                    <span className="rounded px-2 py-0.5 text-[11px] font-semibold bg-gray-100 text-gray-700">
                        {difficulty}
                    </span>
                );
        }
    };

    const getProgressStatusBadge = (status: string) => {
        switch (status) {
            case 'tuntas':
                return (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                        <span>✓</span> Tuntas / Lulus
                    </span>
                );
            case 'sedang_belajar':
                return (
                    <span className="inline-flex items-center gap-1 rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-semibold text-blue-800">
                        <span>⏳</span> Sedang Belajar
                    </span>
                );
            case 'remedial':
                return (
                    <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-semibold text-rose-800">
                        <span>⚠️</span> Butuh Remedial
                    </span>
                );
            case 'belum_mulai':
                return (
                    <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-semibold text-gray-700">
                        <span>○</span> Belum Mulai
                    </span>
                );
            default:
                return (
                    <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-700">
                        {status}
                    </span>
                );
        }
    };

    return (
        <AuthenticatedLayout>
            <Head title={`Profil Guru & Pendidik - ${employee.name}`} />

            <div className={isFm27 ? 'flex-1 flex flex-col gap-2 min-h-0 h-full select-none' : 'py-8'}>
                <div className={isFm27 ? 'flex-1 flex flex-col gap-2 min-h-0 h-full' : 'mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6'}>
                    {/* Top Flash Notification */}
                    {flash?.success && !dismissFlash && (
                        <div className={isFm27
                            ? 'fm-panel px-3 py-1.5 text-xs font-bold text-emerald-800 bg-emerald-100 border-emerald-400 flex items-center justify-between shrink-0'
                            : 'relative rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-800 shadow-sm flex items-center justify-between'
                        }>
                            <div className="flex items-center gap-3">
                                <span className="flex h-6 w-6 items-center justify-center rounded bg-emerald-600 text-white font-bold text-xs">
                                    ✓
                                </span>
                                <div>
                                    <p className="text-xs font-semibold">{flash.success}</p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setDismissFlash(true)}
                                className="text-emerald-500 hover:text-emerald-800 text-sm font-bold"
                            >
                                ✕
                            </button>
                        </div>
                    )}

                    {isFm27 ? (
                        /* ================================================================= */
                        /* FM27 STAFF PROFILE HEADER BANNER & TACTICAL SUB-TAB BAR           */
                        /* ================================================================= */
                        <div className="fm-panel p-2.5 shrink-0 space-y-2">
                            <div className="flex flex-wrap items-center justify-between gap-2.5">
                                <div className="flex items-center space-x-3 min-w-0">
                                    <div className="relative shrink-0">
                                        <div className="w-12 h-12 rounded bg-[#14171D] text-white border-2 border-[#1565D8] flex items-center justify-center text-lg font-black shadow-2xs">
                                            {initials}
                                        </div>
                                        <span
                                            className={`absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full border-2 border-white ${
                                                employee.is_active ? 'bg-emerald-500' : 'bg-rose-500'
                                            }`}
                                        />
                                    </div>
                                    <div className="min-w-0">
                                        <div className="flex flex-wrap items-center gap-1.5">
                                            <h1 className="text-sm font-black text-gray-900 uppercase tracking-tight truncate">
                                                {employee.name}
                                            </h1>
                                            <span className="px-1.5 py-0.2 rounded text-[10px] font-extrabold uppercase bg-blue-100 text-blue-800 border border-blue-300">
                                                {employee.type.replace('_', ' ')}
                                            </span>
                                            <span className="px-1.5 py-0.2 rounded text-[10px] font-bold uppercase bg-[#E2E7ED] text-gray-800 border border-gray-400">
                                                {employee.employment_status}
                                            </span>
                                            {employee.homeroom_class && (
                                                <span className="px-1.5 py-0.2 rounded text-[10px] font-extrabold bg-amber-100 text-amber-800 border border-amber-300">
                                                    ★ Wali Kelas {employee.homeroom_class.name}
                                                </span>
                                            )}
                                        </div>
                                        <div className="text-[11px] text-gray-600 font-semibold mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
                                            <span>NIP: <strong className="text-gray-900">{employee.nip || '-'}</strong></span>
                                            <span>•</span>
                                            <span>Mapel: <strong className="text-gray-900">{employee.subjects?.length || 0}</strong></span>
                                            <span>•</span>
                                            <span>Siswa Binaan: <strong className="text-gray-900">{stats.total_mentored_students} / {employee.max_student_capacity || '∞'}</strong></span>
                                            <span>•</span>
                                            <span>Presensi 30 Hr: <strong className="text-emerald-700">{stats.attendance_rate}%</strong></span>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex flex-wrap items-center gap-1.5">
                                    <Link
                                        href={route('employees.index')}
                                        className="px-2.5 py-1 text-[11px] font-bold text-gray-800 bg-[#E2E6EC] hover:bg-[#D5DBE3] border border-[#B5BDC6] rounded transition"
                                    >
                                        ← Direktori Pegawai
                                    </Link>
                                    {employee.type === 'guru' && (
                                        <button
                                            type="button"
                                            onClick={() => setShowCompetencyModal(true)}
                                            className="px-2.5 py-1 text-[11px] font-bold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 rounded transition"
                                        >
                                            🎯 Profil Keahlian
                                        </button>
                                    )}
                                    {(employee.type === 'guru' || employee.type === 'konselor_bk') && (
                                        <a
                                            href={route('schedules.index', { employee_id: employee.id })}
                                            className="px-2.5 py-1 text-[11px] font-bold text-blue-800 bg-blue-50 hover:bg-blue-100 border border-blue-300 rounded transition"
                                        >
                                            🗓 Jadwal KBM
                                        </a>
                                    )}
                                    <button
                                        type="button"
                                        onClick={() => setShowEditModal(true)}
                                        className="px-2.5 py-1 text-[11px] font-extrabold text-white bg-[#1565D8] hover:bg-[#104FB0] rounded transition shadow-2xs"
                                    >
                                        ✎ Edit Data
                                    </button>
                                </div>
                            </div>

                            {/* FM27 Staff Sub-Navigation Tabs Bar */}
                            <div className="pt-1.5 border-t border-gray-300 flex flex-wrap items-center gap-1.5">
                                {[
                                    { key: 'fm_overview', label: '⚡ Overview & Atribut Coaching' },
                                    { key: 'profile', label: '👤 Data Pokok & Akun' },
                                    { key: 'competency', label: `🎯 Profil Keahlian (${employee.topic_levels?.length || 0})` },
                                    { key: 'schedule', label: `🗓 Jadwal Mengajar (${stats.total_active_schedules})` },
                                    { key: 'students', label: `📈 Siswa Bimbingan (${mentoredProgress.length})` },
                                    { key: 'attendance', label: `📋 Presensi & Kinerja (${stats.attendance_rate}%)` },
                                ].map((tab) => {
                                    const active = activeTab === tab.key;
                                    return (
                                        <button
                                            key={tab.key}
                                            type="button"
                                            onClick={() => setActiveTab(tab.key as any)}
                                            className={`px-2.5 py-1 rounded text-[11px] transition border ${
                                                active
                                                    ? 'bg-[#14171D] text-white border-black font-extrabold shadow-2xs'
                                                    : 'bg-[#E2E6EC] text-gray-800 border-[#B5BDC6] font-semibold hover:bg-[#D5DBE3]'
                                            }`}
                                        >
                                            {tab.label}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    ) : (
                        <>
                            {/* Navigation & Header Actions */}
                            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                                <div className="flex items-center gap-3">
                                    <Link
                                        href={route('employees.index')}
                                        className="inline-flex items-center gap-2 rounded-xl border border-gray-300 bg-white px-3.5 py-2 text-xs font-semibold text-gray-700 shadow-sm hover:bg-gray-50 transition"
                                    >
                                        <span>←</span> Kembali ke Direktori
                                    </Link>
                                    <span className="text-gray-300">|</span>
                                    <span className="text-xs font-semibold text-gray-500">
                                        Profil Lengkap Pegawai & Pendidik
                                    </span>
                                </div>

                                <div className="flex flex-wrap items-center gap-2">
                                    {employee.type === 'guru' && (
                                        <button
                                            type="button"
                                            onClick={() => setShowCompetencyModal(true)}
                                            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-emerald-700 transition"
                                        >
                                            <span>🎯</span> Kelola Profil Keahlian (Layer 2)
                                        </button>
                                    )}
                                    <button
                                        type="button"
                                        onClick={() => setShowEditModal(true)}
                                        className="inline-flex items-center gap-2 rounded-xl border border-gray-300 bg-white px-4 py-2 text-xs font-semibold text-gray-700 shadow-sm hover:bg-gray-50 transition"
                                    >
                                        <span>✏️</span> Edit Data Pokok
                                    </button>
                                    {(employee.type === 'guru' || employee.type === 'konselor_bk') && (
                                        <a
                                            href={route('schedules.index', { employee_id: employee.id })}
                                            className="inline-flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 transition"
                                        >
                                            <span>🗓️</span> Lihat di Jadwal KBM
                                        </a>
                                    )}
                                </div>
                            </div>

                            {/* HERO Profile Summary Card */}
                            <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
                                <div className="bg-gradient-to-r from-indigo-700 via-indigo-800 to-slate-900 px-6 py-8 text-white sm:px-8">
                                    <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
                                        <div className="flex items-center gap-5">
                                            <div className="relative flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-2xl font-black text-white shadow-inner ring-4 ring-white/20 backdrop-blur-md">
                                                {initials}
                                                <span
                                                    className={`absolute -bottom-1 -right-1 h-5 w-5 rounded-full border-2 border-slate-900 ${
                                                        employee.is_active ? 'bg-emerald-400' : 'bg-rose-400'
                                                    }`}
                                                    title={employee.is_active ? 'Aktif' : 'Non-Aktif'}
                                                />
                                            </div>
                                            <div className="space-y-1.5">
                                                <div className="flex flex-wrap items-center gap-2.5">
                                                    <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                                                        {employee.name}
                                                    </h1>
                                                    {getTypeBadge(employee.type)}
                                                    {getStatusBadge(employee.employment_status)}
                                                </div>
                                                <p className="text-xs text-indigo-200 font-mono flex flex-wrap items-center gap-x-4 gap-y-1">
                                                    <span>NIP: {employee.nip || '-'}</span>
                                                    <span>•</span>
                                                    <span>NUPTK: {employee.nuptk || '-'}</span>
                                                    <span>•</span>
                                                    <span>NIK: {employee.nik || '-'}</span>
                                                </p>
                                                <div className="flex flex-wrap items-center gap-2 pt-1 text-xs text-indigo-100">
                                                    <span className="inline-flex items-center gap-1">
                                                        <span>🏢 Cabang:</span>
                                                        <strong className="text-white">
                                                            {employee.branches && employee.branches.length > 0
                                                                ? employee.branches.map((b) => b.name).join(', ')
                                                                : 'Cabang Utama'}
                                                        </strong>
                                                    </span>
                                                    {employee.homeroom_class && (
                                                        <>
                                                            <span>•</span>
                                                            <span className="inline-flex items-center gap-1 rounded-md bg-amber-400/20 px-2 py-0.5 text-amber-200 font-medium">
                                                                <span>⭐</span> Wali Kelas:{' '}
                                                                <strong>{employee.homeroom_class.name}</strong>
                                                            </span>
                                                        </>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex flex-wrap sm:flex-col items-start sm:items-end justify-between sm:justify-center border-t sm:border-t-0 sm:border-l border-white/10 pt-4 sm:pt-0 sm:pl-6 text-xs text-indigo-200 space-y-1">
                                            <div>
                                                <span className="text-indigo-300">Bergabung:</span>{' '}
                                                <strong className="text-white">
                                                    {employee.join_date ? employee.join_date.substring(0, 10) : '-'}
                                                </strong>
                                            </div>
                                            <div>
                                                <span className="text-indigo-300">Status Akun:</span>{' '}
                                                {employee.user ? (
                                                    <span className="text-emerald-300 font-semibold">
                                                        ● Terhubung ({employee.user.email})
                                                    </span>
                                                ) : (
                                                    <span className="text-amber-300">Belum ada akun</span>
                                                )}
                                            </div>
                                            {stats.average_evaluation_score && (
                                                <div className="pt-1">
                                                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 px-2.5 py-0.5 text-xs font-bold text-amber-300">
                                                        ★ Evaluasi: {stats.average_evaluation_score} / 5.0
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Quick Stats Grid */}
                                <div className="grid grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-gray-200 border-t border-gray-100 bg-gray-50/70 sm:grid-cols-6 text-center">
                                    <div className="p-4">
                                        <span className="text-[11px] font-medium text-gray-500 uppercase tracking-wider block">
                                            Mapel Diampu
                                        </span>
                                        <span className="mt-1 text-xl font-bold text-indigo-600 block">
                                            {employee.subjects?.length || 0}
                                        </span>
                                        <span className="text-[10px] text-gray-400">Mata Pelajaran</span>
                                    </div>
                                    <div className="p-4">
                                        <span className="text-[11px] font-medium text-gray-500 uppercase tracking-wider block">
                                            Tingkat Kelas
                                        </span>
                                        <span className="mt-1 text-xl font-bold text-indigo-600 block">
                                            {employee.grade_levels?.length || 0}
                                        </span>
                                        <span className="text-[10px] text-gray-400">Jenjang Tingkatan</span>
                                    </div>
                                    <div className="p-4">
                                        <span className="text-[11px] font-medium text-gray-500 uppercase tracking-wider block">
                                            Level Materi
                                        </span>
                                        <span className="mt-1 text-xl font-bold text-emerald-600 block">
                                            {employee.topic_levels?.length || 0}
                                        </span>
                                        <span className="text-[10px] text-gray-400">Kompetensi Layer 2</span>
                                    </div>
                                    <div className="p-4">
                                        <span className="text-[11px] font-medium text-gray-500 uppercase tracking-wider block">
                                            Jadwal KBM
                                        </span>
                                        <span className="mt-1 text-xl font-bold text-purple-600 block">
                                            {stats.total_active_schedules}
                                        </span>
                                        <span className="text-[10px] text-gray-400">
                                            {stats.total_classes_taught} Rombel Diajar
                                        </span>
                                    </div>
                                    <div className="p-4">
                                        <span className="text-[11px] font-medium text-gray-500 uppercase tracking-wider block">
                                            Siswa Bimbingan
                                        </span>
                                        <span className="mt-1 text-xl font-bold text-blue-600 block">
                                            {stats.total_mentored_students}
                                        </span>
                                        <span className="text-[10px] text-gray-400">
                                            Maks: {employee.max_student_capacity || '∞'}
                                        </span>
                                    </div>
                                    <div className="p-4">
                                        <span className="text-[11px] font-medium text-gray-500 uppercase tracking-wider block">
                                            Presensi
                                        </span>
                                        <span className="mt-1 text-xl font-bold text-emerald-600 block">
                                            {stats.attendance_rate}%
                                        </span>
                                        <span className="text-[10px] text-gray-400">
                                            {stats.present_count} Hadir / 30 Hari
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Tab Navigation */}
                            <div className="border-b border-gray-200">
                                <nav className="-mb-px flex flex-wrap gap-2 sm:gap-6">
                                    {[
                                        {
                                            key: 'profile',
                                            label: '👤 Data Pokok & Akun',
                                            badge: null,
                                        },
                                        {
                                            key: 'competency',
                                            label: '🎯 Profil Keahlian (Layer 2)',
                                            badge: employee.topic_levels?.length || 0,
                                        },
                                        {
                                            key: 'schedule',
                                            label: '🗓️ Jadwal Mengajar & Rombel',
                                            badge: stats.total_active_schedules,
                                        },
                                        {
                                            key: 'students',
                                            label: '📈 Siswa Bimbingan & Progress (Layer 4)',
                                            badge: mentoredProgress.length,
                                        },
                                        {
                                            key: 'attendance',
                                            label: '📋 Presensi & Riwayat Kinerja',
                                            badge: stats.attendance_rate + '%',
                                        },
                                    ].map((tab) => {
                                        const active = activeTab === tab.key;
                                        return (
                                            <button
                                                key={tab.key}
                                                type="button"
                                                onClick={() =>
                                                    setActiveTab(
                                                        tab.key as
                                                            | 'profile'
                                                            | 'competency'
                                                            | 'schedule'
                                                            | 'students'
                                                            | 'attendance'
                                                    )
                                                }
                                                className={`inline-flex items-center gap-2 border-b-2 py-3 px-2 text-xs sm:text-sm font-semibold transition ${
                                                    active
                                                        ? 'border-indigo-600 text-indigo-600'
                                                        : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
                                                }`}
                                            >
                                                <span>{tab.label}</span>
                                                {tab.badge !== null && (
                                                    <span
                                                        className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                                                            active
                                                                ? 'bg-indigo-100 text-indigo-700'
                                                                : 'bg-gray-100 text-gray-600'
                                                        }`}
                                                    >
                                                        {tab.badge}
                                                    </span>
                                                )}
                                            </button>
                                        );
                                    })}
                                </nav>
                            </div>
                        </>
                    )}

                    {/* TAB CONTENT 0 (FM27 Default): Overview & Atribut Coaching */}
                    {activeTab === 'fm_overview' && (
                        <Suspense fallback={null}>
                            <Fm27EmployeeStaffOverview
                                employee={employee}
                                mentoredProgress={mentoredProgress}
                                stats={stats}
                                onSelectTab={(tab) => setActiveTab(tab)}
                                onOpenCompetencyModal={() => setShowCompetencyModal(true)}
                            />
                        </Suspense>
                    )}

                    {/* TAB CONTENT 1: Data Pokok & Akun */}
                    {activeTab === 'profile' && (
                        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                            {/* Card 1: Identitas Pribadi */}
                            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm space-y-4">
                                <h3 className="text-sm font-bold text-gray-900 border-b border-gray-100 pb-3 flex items-center gap-2">
                                    <span className="text-indigo-600">👤</span> Identitas Pribadi
                                </h3>
                                <dl className="space-y-3 text-xs">
                                    <div>
                                        <dt className="text-gray-400 font-medium">Nama Lengkap</dt>
                                        <dd className="mt-0.5 text-gray-900 font-semibold">{employee.name}</dd>
                                    </div>
                                    <div>
                                        <dt className="text-gray-400 font-medium">Jenis Kelamin</dt>
                                        <dd className="mt-0.5 text-gray-900 font-medium">
                                            {employee.gender === 'L' ? 'Laki-laki (L)' : 'Perempuan (P)'}
                                        </dd>
                                    </div>
                                    <div>
                                        <dt className="text-gray-400 font-medium">NIP (Nomor Induk Pegawai)</dt>
                                        <dd className="mt-0.5 font-mono text-gray-900 font-semibold">
                                            {employee.nip || '-'}
                                        </dd>
                                    </div>
                                    <div>
                                        <dt className="text-gray-400 font-medium">NUPTK</dt>
                                        <dd className="mt-0.5 font-mono text-gray-900 font-semibold">
                                            {employee.nuptk || '-'}
                                        </dd>
                                    </div>
                                    <div>
                                        <dt className="text-gray-400 font-medium">NIK (KTP)</dt>
                                        <dd className="mt-0.5 font-mono text-gray-900 font-semibold">
                                            {employee.nik || '-'}
                                        </dd>
                                    </div>
                                    <div>
                                        <dt className="text-gray-400 font-medium">Tanggal Bergabung</dt>
                                        <dd className="mt-0.5 text-gray-900 font-medium">
                                            {employee.join_date ? employee.join_date.substring(0, 10) : '-'}
                                        </dd>
                                    </div>
                                </dl>
                            </div>

                            {/* Card 2: Kontak & Alamat */}
                            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm space-y-4">
                                <h3 className="text-sm font-bold text-gray-900 border-b border-gray-100 pb-3 flex items-center gap-2">
                                    <span className="text-emerald-600">📞</span> Kontak & Domisili
                                </h3>
                                <dl className="space-y-3 text-xs">
                                    <div>
                                        <dt className="text-gray-400 font-medium">Alamat Email</dt>
                                        <dd className="mt-0.5 text-indigo-600 font-semibold">
                                            {employee.email ? (
                                                <a href={`mailto:${employee.email}`} className="hover:underline">
                                                    {employee.email}
                                                </a>
                                            ) : (
                                                '-'
                                            )}
                                        </dd>
                                    </div>
                                    <div>
                                        <dt className="text-gray-400 font-medium">Nomor Telepon / WhatsApp</dt>
                                        <dd className="mt-0.5 text-gray-900 font-semibold">
                                            {employee.phone ? (
                                                <a
                                                    href={`https://wa.me/${employee.phone.replace(/[^0-9]/g, '')}`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="inline-flex items-center gap-1 text-emerald-600 hover:underline"
                                                >
                                                    <span>📱</span> {employee.phone}
                                                </a>
                                            ) : (
                                                '-'
                                            )}
                                        </dd>
                                    </div>
                                    <div>
                                        <dt className="text-gray-400 font-medium">Alamat Domisili</dt>
                                        <dd className="mt-0.5 text-gray-800 leading-relaxed">
                                            {employee.address || 'Belum diisi'}
                                        </dd>
                                    </div>
                                </dl>
                            </div>

                            {/* Card 3: Akun Sistem & Cabang Penugasan */}
                            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm space-y-4">
                                <h3 className="text-sm font-bold text-gray-900 border-b border-gray-100 pb-3 flex items-center gap-2">
                                    <span className="text-purple-600">🔐</span> Akun Sistem & Cabang
                                </h3>
                                <div className="space-y-4 text-xs">
                                    <div className="rounded-xl border border-gray-200 bg-gray-50 p-3.5 space-y-2">
                                        <div className="flex items-center justify-between">
                                            <span className="text-gray-500 font-medium">Status Akun Login</span>
                                            {employee.user ? (
                                                <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                                                    Aktif
                                                </span>
                                            ) : (
                                                <span className="rounded-full bg-gray-200 px-2 py-0.5 text-[10px] font-semibold text-gray-600">
                                                    Belum Ada Akun
                                                </span>
                                            )}
                                        </div>
                                        {employee.user && (
                                            <>
                                                <div>
                                                    <span className="text-gray-400 block text-[11px]">Email Akun</span>
                                                    <span className="font-semibold text-gray-900">
                                                        {employee.user.email}
                                                    </span>
                                                </div>
                                                <div>
                                                    <span className="text-gray-400 block text-[11px]">Role / Hak Akses</span>
                                                    <span className="inline-flex items-center gap-1 rounded bg-indigo-50 px-2 py-0.5 text-xs font-bold text-indigo-700 border border-indigo-200">
                                                        {typeof employee.user.roles?.[0] === 'object' &&
                                                        employee.user.roles[0] !== null
                                                            ? (employee.user.roles[0] as { name: string }).name
                                                            : employee.user.roles?.[0] || 'User'}
                                                    </span>
                                                </div>
                                            </>
                                        )}
                                    </div>

                                    <div>
                                        <h4 className="font-semibold text-gray-800 mb-2">Penugasan Cabang</h4>
                                        {employee.branches && employee.branches.length > 0 ? (
                                            <div className="space-y-1.5">
                                                {employee.branches.map((b) => (
                                                    <div
                                                        key={b.id}
                                                        className="flex items-center justify-between rounded-lg border border-gray-100 bg-white p-2 shadow-2xs"
                                                    >
                                                        <span className="font-medium text-gray-800">{b.name}</span>
                                                        {(b as any).pivot?.is_primary && (
                                                            <span className="rounded bg-indigo-50 px-1.5 py-0.5 text-[10px] font-bold text-indigo-700">
                                                                Utama
                                                            </span>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <p className="text-gray-400 text-xs italic">
                                                Ditempatkan di Unit / Cabang Utama Default
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* TAB CONTENT 2: Profil Keahlian & Spesialisasi (Layer 2) */}
                    {activeTab === 'competency' && (
                        <div className="space-y-6">
                            {/* Header Info Banner */}
                            <div className="rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50 via-teal-50 to-white p-6 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                                <div className="space-y-1">
                                    <h3 className="text-base font-bold text-emerald-950 flex items-center gap-2">
                                        <span>🎯</span> Pemetaan Kompetensi & Keahlian Guru (Layer 2)
                                    </h3>
                                    <p className="text-xs text-emerald-800 leading-relaxed">
                                        Data ini digunakan oleh sistem rekomendasi otomatis (Layer 3) saat Trial Class
                                        untuk mencocokkan guru pengajar yang paling ideal dengan hasil diagnostik kebutuhan
                                        siswa.
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setShowCompetencyModal(true)}
                                    className="shrink-0 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-emerald-700 transition"
                                >
                                    <span>⚙️</span> Sesuaikan Profil Keahlian
                                </button>
                            </div>

                            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                                {/* Mata Pelajaran Dikuasai */}
                                <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm space-y-4">
                                    <h4 className="text-sm font-bold text-gray-900 border-b border-gray-100 pb-3 flex items-center justify-between">
                                        <span>📚 Mata Pelajaran Dikuasai</span>
                                        <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-bold text-indigo-700">
                                            {employee.subjects?.length || 0} Mapel
                                        </span>
                                    </h4>
                                    {employee.subjects && employee.subjects.length > 0 ? (
                                        <div className="flex flex-wrap gap-2">
                                            {employee.subjects.map((sub) => (
                                                <div
                                                    key={sub.id}
                                                    className="rounded-xl border border-indigo-200 bg-indigo-50/60 px-3 py-2 text-xs text-indigo-900 font-medium"
                                                >
                                                    <span className="font-bold block">{sub.name}</span>
                                                    <span className="text-[10px] text-indigo-500 font-mono">
                                                        Kode: {sub.code}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="text-xs text-gray-400 italic">
                                            Belum ada mata pelajaran yang diatur untuk guru ini.
                                        </p>
                                    )}
                                </div>

                                {/* Tingkatan Kelas yang Diajar */}
                                <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm space-y-4">
                                    <h4 className="text-sm font-bold text-gray-900 border-b border-gray-100 pb-3 flex items-center justify-between">
                                        <span>🎓 Tingkatan Kelas yang Diajar</span>
                                        <span className="rounded-full bg-purple-50 px-2.5 py-0.5 text-xs font-bold text-purple-700">
                                            {employee.grade_levels?.length || 0} Tingkat
                                        </span>
                                    </h4>
                                    {employee.grade_levels && employee.grade_levels.length > 0 ? (
                                        <div className="flex flex-wrap gap-2">
                                            {employee.grade_levels.map((grade) => (
                                                <div
                                                    key={grade.id}
                                                    className="rounded-xl border border-purple-200 bg-purple-50/60 px-3 py-2 text-xs text-purple-900 font-medium"
                                                >
                                                    <span className="font-bold block">{grade.name}</span>
                                                    <span className="text-[10px] text-purple-500 font-mono">
                                                        Level #{grade.level_number}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="text-xs text-gray-400 italic">
                                            Belum ada tingkatan kelas yang ditugaskan.
                                        </p>
                                    )}
                                </div>

                                {/* Gaya Mengajar & Kapasitas */}
                                <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm space-y-4">
                                    <h4 className="text-sm font-bold text-gray-900 border-b border-gray-100 pb-3 flex items-center justify-between">
                                        <span>🎨 Gaya Mengajar & Kapasitas</span>
                                        <span className="text-xs text-gray-400">
                                            Maks: <strong>{employee.max_student_capacity || '∞'}</strong> siswa
                                        </span>
                                    </h4>
                                    <div className="space-y-3">
                                        <div>
                                            <span className="text-xs font-semibold text-gray-600 block mb-1.5">
                                                Gaya / Metode Pengajaran:
                                            </span>
                                            {employee.teaching_styles && employee.teaching_styles.length > 0 ? (
                                                <div className="flex flex-wrap gap-1.5">
                                                    {employee.teaching_styles.map((style, idx) => (
                                                        <span
                                                            key={idx}
                                                            className="rounded-lg bg-teal-50 px-2.5 py-1 text-xs font-semibold text-teal-800 border border-teal-200"
                                                        >
                                                            {style}
                                                        </span>
                                                    ))}
                                                </div>
                                            ) : (
                                                <span className="text-xs text-gray-400 italic">
                                                    Belum dipilih preferensi gaya mengajar
                                                </span>
                                            )}
                                        </div>

                                        <div className="pt-2 border-t border-gray-100">
                                            <span className="text-xs font-semibold text-gray-600 block mb-1">
                                                Catatan Khusus Spesialisasi:
                                            </span>
                                            <p className="text-xs text-gray-700 bg-gray-50 rounded-xl p-3 border border-gray-200/70 italic leading-relaxed">
                                                {employee.specialization_notes ||
                                                    'Belum ada catatan khusus mengenai spesialisasi atau pendekatan guru ini.'}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Level Materi yang Diampu (Pohon Kompetensi) */}
                            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm space-y-4">
                                <div className="flex items-center justify-between border-b border-gray-100 pb-4">
                                    <div>
                                        <h4 className="text-base font-bold text-gray-900">
                                            🧩 Level Pembagian Materi yang Diampu
                                        </h4>
                                        <p className="text-xs text-gray-500">
                                            Daftar rincian topik dan tingkat kesulitan materi yang dikuasai oleh guru
                                            ini untuk bimbingan tuntas.
                                        </p>
                                    </div>
                                    <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                                        {employee.topic_levels?.length || 0} Level Aktif
                                    </span>
                                </div>

                                {employee.topic_levels && employee.topic_levels.length > 0 ? (
                                    <div className="overflow-x-auto">
                                        <table className="w-full text-left text-xs">
                                            <thead>
                                                <tr className="border-b border-gray-100 text-gray-500 font-semibold">
                                                    <th className="pb-3 pl-2">Mata Pelajaran</th>
                                                    <th className="pb-3">Topik Materi</th>
                                                    <th className="pb-3">Level & Kesulitan</th>
                                                    <th className="pb-3">Deskripsi Capaian</th>
                                                    <th className="pb-3 pr-2">Catatan Kompetensi</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-gray-100">
                                                {employee.topic_levels.map((tl) => (
                                                    <tr key={tl.id} className="hover:bg-gray-50/70">
                                                        <td className="py-3 pl-2 font-semibold text-gray-900">
                                                            {tl.topic?.subject?.name || '-'}
                                                        </td>
                                                        <td className="py-3 font-medium text-gray-800">
                                                            {tl.topic?.name || '-'}
                                                        </td>
                                                        <td className="py-3">
                                                            <div className="flex items-center gap-2">
                                                                <span className="font-bold text-gray-900">
                                                                    {tl.name}
                                                                </span>
                                                                {tl.teaching_scope && (
                                                                    <span className="rounded px-2 py-0.5 text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                                                        {tl.teaching_scope}
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </td>
                                                        <td className="py-3 text-gray-600 max-w-xs truncate">
                                                            {tl.mastery_indicators || '-'}
                                                        </td>
                                                        <td className="py-3 pr-2 text-gray-500 italic">
                                                            {(tl as any).pivot?.notes || '-'}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                ) : (
                                    <div className="py-8 text-center">
                                        <p className="text-xs text-gray-400 italic">
                                            Guru ini belum memilih level pembagian materi spesifik yang diajarkan.
                                        </p>
                                        <button
                                            type="button"
                                            onClick={() => setShowCompetencyModal(true)}
                                            className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-emerald-700"
                                        >
                                            + Tambahkan Level Materi Sekarang
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* TAB CONTENT 3: Jadwal KBM & Wali Kelas */}
                    {activeTab === 'schedule' && (
                        <div className="space-y-6">
                            {/* Card Wali Kelas (jika ada) */}
                            {employee.homeroom_class ? (
                                <div className="rounded-2xl border border-amber-200 bg-gradient-to-r from-amber-50 via-yellow-50 to-white p-6 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                                    <div className="flex items-center gap-4">
                                        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-amber-500 text-white text-2xl shadow-md">
                                            ⭐
                                        </div>
                                        <div>
                                            <span className="text-xs font-bold text-amber-700 uppercase tracking-wider block">
                                                Penugasan Wali Kelas
                                            </span>
                                            <h3 className="text-lg font-bold text-gray-900">
                                                Kelas {employee.homeroom_class.name}
                                            </h3>
                                            <p className="text-xs text-gray-600 mt-0.5">
                                                Jenjang Tingkat: {employee.homeroom_class.grade_level?.name || '-'} •{' '}
                                                Total Siswa Binaan:{' '}
                                                <strong>
                                                    {employee.homeroom_class.students
                                                        ? employee.homeroom_class.students.length
                                                        : (employee.homeroom_class.students_count || 0)}{' '}
                                                    Siswa
                                                </strong>
                                            </p>
                                        </div>
                                    </div>
                                    <Link
                                        href={route('academic.index')}
                                        className="rounded-xl border border-amber-300 bg-white px-4 py-2 text-xs font-semibold text-amber-900 shadow-sm hover:bg-amber-50"
                                    >
                                        Buka Data Kelas Rombel →
                                    </Link>
                                </div>
                            ) : (
                                <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4 text-xs text-gray-500 flex items-center justify-between">
                                    <span>Guru ini saat ini bukan merupakan Wali Kelas (Homeroom Teacher).</span>
                                </div>
                            )}

                            {/* Jadwal Pelajaran Mingguan */}
                            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm space-y-4">
                                <div className="flex items-center justify-between border-b border-gray-100 pb-4">
                                    <div>
                                        <h3 className="text-base font-bold text-gray-900">
                                            🗓️ Jadwal Pelajaran Mingguan Aktif
                                        </h3>
                                        <p className="text-xs text-gray-500">
                                            Daftar seluruh sesi Kegiatan Belajar Mengajar (KBM) yang ditugaskan kepada
                                            guru ini.
                                        </p>
                                    </div>
                                    <a
                                        href={route('schedules.index', { employee_id: employee.id })}
                                        className="rounded-xl border border-gray-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50 shadow-sm"
                                    >
                                        Kelola di Modul Jadwal →
                                    </a>
                                </div>

                                {employee.schedules && employee.schedules.length > 0 ? (
                                    <div className="overflow-x-auto">
                                        <table className="w-full text-left text-xs">
                                            <thead>
                                                <tr className="border-b border-gray-100 text-gray-500 font-semibold">
                                                    <th className="pb-3 pl-2">Hari</th>
                                                    <th className="pb-3">Jam Mengajar</th>
                                                    <th className="pb-3">Mata Pelajaran</th>
                                                    <th className="pb-3">Kelas / Rombel</th>
                                                    <th className="pb-3">Ruangan</th>
                                                    <th className="pb-3 pr-2">Tahun Ajaran</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-gray-100">
                                                {employee.schedules.map((sch: any) => (
                                                    <tr key={sch.id} className="hover:bg-gray-50/70">
                                                        <td className="py-3 pl-2 font-bold text-indigo-700">
                                                            {sch.day_of_week}
                                                        </td>
                                                        <td className="py-3 font-mono font-medium text-gray-800">
                                                            {sch.start_time?.substring(0, 5)} -{' '}
                                                            {sch.end_time?.substring(0, 5)}
                                                        </td>
                                                        <td className="py-3 font-semibold text-gray-900">
                                                            {sch.subject?.name || '-'}
                                                        </td>
                                                        <td className="py-3">
                                                            <span className="rounded-md bg-purple-50 px-2 py-0.5 text-xs font-semibold text-purple-700 border border-purple-200">
                                                                {sch.school_class?.name || '-'}
                                                            </span>
                                                        </td>
                                                        <td className="py-3 text-gray-600">
                                                            {sch.roomDetail?.name || sch.room || 'Ruang Standar'}
                                                        </td>
                                                        <td className="py-3 pr-2 text-gray-500 font-mono">
                                                            {sch.academic_year?.name || '-'}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                ) : (
                                    <div className="py-8 text-center text-gray-400 text-xs italic">
                                        Belum ada jadwal mengajar aktif yang terdaftar untuk guru ini.
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* TAB CONTENT 4: Siswa Bimbingan & Progress Materi (Layer 4) */}
                    {activeTab === 'students' && (
                        <div className="space-y-6">
                            {/* Summary Pills */}
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                                <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                                    <span className="text-xs font-medium text-gray-500 block">
                                        Total Siswa Dibimbing
                                    </span>
                                    <p className="mt-1 text-2xl font-bold text-indigo-600">
                                        {stats.total_mentored_students} Siswa
                                    </p>
                                    <span className="text-[11px] text-gray-400">
                                        Dari total target kapasitas {employee.max_student_capacity || '∞'}
                                    </span>
                                </div>
                                <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                                    <span className="text-xs font-medium text-gray-500 block">
                                        Materi Dituntaskan (Lulus)
                                    </span>
                                    <p className="mt-1 text-2xl font-bold text-emerald-600">
                                        {stats.total_passed_topics} Modul/Level
                                    </p>
                                    <span className="text-[11px] text-gray-400">
                                        Berhasil lulus uji kompetensi
                                    </span>
                                </div>
                                <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                                    <span className="text-xs font-medium text-gray-500 block">
                                        Sedang Berjalan (Active Learning)
                                    </span>
                                    <p className="mt-1 text-2xl font-bold text-blue-600">
                                        {stats.total_in_progress_topics} Modul/Level
                                    </p>
                                    <span className="text-[11px] text-gray-400">
                                        Dalam proses pendampingan aktif
                                    </span>
                                </div>
                            </div>

                            {/* Mentored Student Progress Table */}
                            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm space-y-4">
                                <div className="flex items-center justify-between border-b border-gray-100 pb-4">
                                    <div>
                                        <h3 className="text-base font-bold text-gray-900">
                                            📈 Riwayat Capaian Belajar Siswa Bimbingan (Layer 4)
                                        </h3>
                                        <p className="text-xs text-gray-500">
                                            Daftar siswa yang saat ini sedang atau telah dibimbing dalam penguasaan level
                                            materi spesifik oleh guru ini.
                                        </p>
                                    </div>
                                </div>

                                {mentoredProgress.length > 0 ? (
                                    <div className="overflow-x-auto">
                                        <table className="w-full text-left text-xs">
                                            <thead>
                                                <tr className="border-b border-gray-100 text-gray-500 font-semibold">
                                                    <th className="pb-3 pl-2">Siswa & Rombel</th>
                                                    <th className="pb-3">Mata Pelajaran & Topik</th>
                                                    <th className="pb-3">Level Materi</th>
                                                    <th className="pb-3">Status Penguasaan</th>
                                                    <th className="pb-3">Nilai / Skor</th>
                                                    <th className="pb-3">Tanggal Mulai / Lulus</th>
                                                    <th className="pb-3 pr-2">Catatan Evaluasi Guru</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-gray-100">
                                                {mentoredProgress.map((item) => (
                                                    <tr key={item.id} className="hover:bg-gray-50/70">
                                                        <td className="py-3 pl-2">
                                                            {item.student ? (
                                                                <Link
                                                                    href={route('students.show', item.student.id)}
                                                                    className="font-bold text-indigo-600 hover:underline block"
                                                                >
                                                                    {item.student.name}
                                                                </Link>
                                                            ) : (
                                                                <span className="font-bold text-gray-800">
                                                                    Siswa #{item.student_id}
                                                                </span>
                                                            )}
                                                            <span className="text-[11px] text-gray-400">
                                                                {item.student?.currentClass?.name || 'Reguler'} • NIS:{' '}
                                                                {item.student?.nis || '-'}
                                                            </span>
                                                        </td>
                                                        <td className="py-3">
                                                            <span className="font-semibold text-gray-900 block">
                                                                {item.subject?.name || '-'}
                                                            </span>
                                                            <span className="text-[11px] text-gray-500">
                                                                Topik: {item.topic?.name || '-'}
                                                            </span>
                                                        </td>
                                                        <td className="py-3">
                                                            <div className="flex items-center gap-1.5">
                                                                <span className="font-bold text-gray-800">
                                                                    {item.level?.name || '-'}
                                                                </span>
                                                                {item.level?.teaching_scope && (
                                                                    <span className="rounded px-2 py-0.5 text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                                                        {item.level.teaching_scope}
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </td>
                                                        <td className="py-3">
                                                            {getProgressStatusBadge(item.status)}
                                                        </td>
                                                        <td className="py-3 font-mono font-bold text-gray-900">
                                                            {item.mastery_score !== null && item.mastery_score !== undefined
                                                                ? `${item.mastery_score} / 100`
                                                                : '-'}
                                                        </td>
                                                        <td className="py-3 text-gray-600 font-mono text-[11px]">
                                                            <div>
                                                                Mulai:{' '}
                                                                {item.started_at
                                                                    ? item.started_at.substring(0, 10)
                                                                    : '-'}
                                                            </div>
                                                            {item.completed_at && (
                                                                <div className="text-emerald-700 font-semibold">
                                                                    Lulus: {item.completed_at.substring(0, 10)}
                                                                </div>
                                                            )}
                                                        </td>
                                                        <td className="py-3 pr-2 text-gray-600 italic max-w-xs">
                                                            {item.teacher_notes || '-'}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                ) : (
                                    <div className="py-10 text-center text-gray-400 text-xs italic">
                                        Belum ada riwayat siswa yang tercatat dibimbing oleh guru ini pada modul Progress Belajar.
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* TAB CONTENT 5: Presensi & Riwayat Kinerja */}
                    {activeTab === 'attendance' && (
                        <div className="space-y-6">
                            {/* Attendance KPI Cards */}
                            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                                <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                                    <span className="text-xs font-medium text-gray-500 block">Tingkat Kehadiran</span>
                                    <p className="mt-1 text-2xl font-bold text-emerald-600">
                                        {stats.attendance_rate}%
                                    </p>
                                    <span className="text-[11px] text-gray-400">30 Hari Terakhir</span>
                                </div>
                                <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                                    <span className="text-xs font-medium text-gray-500 block">Hadir Tepat Waktu</span>
                                    <p className="mt-1 text-2xl font-bold text-indigo-600">
                                        {stats.present_count} Hari
                                    </p>
                                    <span className="text-[11px] text-gray-400">Presensi Sukses</span>
                                </div>
                                <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                                    <span className="text-xs font-medium text-gray-500 block">Sakit / Izin</span>
                                    <p className="mt-1 text-2xl font-bold text-amber-600">
                                        {stats.sick_count + stats.permit_count} Hari
                                    </p>
                                    <span className="text-[11px] text-gray-400">
                                        Sakit: {stats.sick_count} • Izin: {stats.permit_count}
                                    </span>
                                </div>
                                <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                                    <span className="text-xs font-medium text-gray-500 block">Alpa / Tanpa Keterangan</span>
                                    <p className="mt-1 text-2xl font-bold text-rose-600">
                                        {stats.absent_count} Hari
                                    </p>
                                    <span className="text-[11px] text-gray-400">Perlu Verifikasi</span>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                                {/* Presensi Terkini */}
                                <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm space-y-4">
                                    <h3 className="text-sm font-bold text-gray-900 border-b border-gray-100 pb-3 flex items-center justify-between">
                                        <span>📅 Log Presensi Terakhir (Maks. 30 Hari)</span>
                                        <a
                                            href={route('employee-attendances.index')}
                                            className="text-xs font-semibold text-indigo-600 hover:underline"
                                        >
                                            Buka Modul Presensi →
                                        </a>
                                    </h3>
                                    {employee.attendances && employee.attendances.length > 0 ? (
                                        <div className="overflow-x-auto max-h-96">
                                            <table className="w-full text-left text-xs">
                                                <thead>
                                                    <tr className="border-b border-gray-100 text-gray-500 font-semibold">
                                                        <th className="pb-2">Tanggal</th>
                                                        <th className="pb-2">Status</th>
                                                        <th className="pb-2">Jam Masuk</th>
                                                        <th className="pb-2">Jam Pulang</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-gray-100">
                                                    {employee.attendances.map((att: any) => (
                                                        <tr key={att.id} className="hover:bg-gray-50/70">
                                                            <td className="py-2.5 font-mono text-gray-800">
                                                                {att.date ? att.date.substring(0, 10) : '-'}
                                                            </td>
                                                            <td className="py-2.5">
                                                                <span
                                                                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                                                        att.status === 'hadir'
                                                                            ? 'bg-emerald-100 text-emerald-800'
                                                                            : att.status === 'sakit'
                                                                            ? 'bg-amber-100 text-amber-800'
                                                                            : att.status === 'izin'
                                                                            ? 'bg-blue-100 text-blue-800'
                                                                            : 'bg-rose-100 text-rose-800'
                                                                    }`}
                                                                >
                                                                    {att.status}
                                                                </span>
                                                            </td>
                                                            <td className="py-2.5 font-mono text-gray-600">
                                                                {att.check_in ? att.check_in.substring(0, 5) : '-'}
                                                            </td>
                                                            <td className="py-2.5 font-mono text-gray-600">
                                                                {att.check_out ? att.check_out.substring(0, 5) : '-'}
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    ) : (
                                        <p className="text-xs text-gray-400 italic py-4 text-center">
                                            Belum ada log presensi yang tersimpan untuk pegawai ini.
                                        </p>
                                    )}
                                </div>

                                {/* Riwayat Permohonan Cuti */}
                                <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm space-y-4">
                                    <h3 className="text-sm font-bold text-gray-900 border-b border-gray-100 pb-3 flex items-center justify-between">
                                        <span>🏖️ Riwayat Permohonan Cuti & Izin</span>
                                        <a
                                            href={route('employee-leaves.index')}
                                            className="text-xs font-semibold text-indigo-600 hover:underline"
                                        >
                                            Kelola Cuti →
                                        </a>
                                    </h3>
                                    {employee.leaves && employee.leaves.length > 0 ? (
                                        <div className="space-y-3">
                                            {employee.leaves.map((leave: any) => (
                                                <div
                                                    key={leave.id}
                                                    className="rounded-xl border border-gray-200 bg-gray-50/70 p-3 text-xs space-y-1.5"
                                                >
                                                    <div className="flex items-center justify-between">
                                                        <span className="font-bold text-gray-900 capitalize">
                                                            {leave.leave_type || 'Cuti'}
                                                        </span>
                                                        <span
                                                            className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                                                                leave.status === 'approved'
                                                                    ? 'bg-emerald-100 text-emerald-800'
                                                                    : leave.status === 'rejected'
                                                                    ? 'bg-rose-100 text-rose-800'
                                                                    : 'bg-amber-100 text-amber-800'
                                                            }`}
                                                        >
                                                            {leave.status}
                                                        </span>
                                                    </div>
                                                    <p className="text-gray-500 font-mono text-[11px]">
                                                        {leave.start_date ? leave.start_date.substring(0, 10) : ''}{' '}
                                                        s/d {leave.end_date ? leave.end_date.substring(0, 10) : ''}
                                                    </p>
                                                    <p className="text-gray-700 italic">
                                                        "{leave.reason || 'Tidak ada alasan'}"
                                                    </p>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="text-xs text-gray-400 italic py-4 text-center">
                                            Belum ada pengajuan cuti yang tercatat.
                                        </p>
                                    )}
                                </div>
                            </div>

                            {/* Evaluasi Pengajaran oleh Siswa & Wali */}
                            {employee.teacher_evaluations && employee.teacher_evaluations.length > 0 && (
                                <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm space-y-4">
                                    <h3 className="text-sm font-bold text-gray-900 border-b border-gray-100 pb-3 flex items-center justify-between">
                                        <span>⭐ Riwayat Evaluasi Kinerja & Survei Siswa</span>
                                        <span className="text-xs text-amber-600 font-bold">
                                            Rata-rata: {stats.average_evaluation_score} / 5.0
                                        </span>
                                    </h3>
                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                        {employee.teacher_evaluations.map((ev: any) => (
                                            <div
                                                key={ev.id}
                                                className="rounded-xl border border-gray-200 bg-white p-4 shadow-2xs space-y-2"
                                            >
                                                <div className="flex items-center justify-between text-xs">
                                                    <span className="font-semibold text-gray-800">
                                                        {ev.academic_year?.name || 'Tahun Ajaran'} •{' '}
                                                        {ev.evaluator_type}
                                                    </span>
                                                    <span className="rounded-md bg-amber-50 px-2 py-0.5 text-xs font-bold text-amber-700 border border-amber-200">
                                                        ★ {ev.average_score}
                                                    </span>
                                                </div>
                                                <div className="grid grid-cols-2 gap-2 text-[11px] text-gray-600 pt-1 border-t border-gray-100">
                                                    <div>Kejelasan: {ev.teaching_clarity_rating}/5</div>
                                                    <div>Empati: {ev.pedagogical_empathy_rating}/5</div>
                                                    <div>Responsif: {ev.responsiveness_rating}/5</div>
                                                    <div>Manajemen: {ev.classroom_management_rating}/5</div>
                                                </div>
                                                {ev.feedback_text && (
                                                    <p className="text-xs text-gray-700 italic bg-gray-50 p-2 rounded-lg">
                                                        "{ev.feedback_text}"
                                                    </p>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>

            <Suspense fallback={null}>
                {/* Modal Edit Pegawai */}
                {showEditModal && (
                    <EmployeeEditModal
                        show={showEditModal}
                        onClose={() => setShowEditModal(false)}
                        employee={employee}
                    />
                )}

                {/* Modal Profil Keahlian (Layer 2) */}
                {showCompetencyModal && (
                    <TeacherCompetencyModal
                        show={showCompetencyModal}
                        onClose={() => setShowCompetencyModal(false)}
                        employee={employee}
                        allSubjects={allSubjectsWithTopics.length > 0 ? allSubjectsWithTopics : subjects}
                        allGradeLevels={gradeLevels}
                    />
                )}
            </Suspense>
        </AuthenticatedLayout>
    );
}
