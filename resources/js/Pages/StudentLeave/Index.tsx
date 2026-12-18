import DangerButton from '@/Components/DangerButton';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { PageProps } from '@/types';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import React, { FormEventHandler, useState } from 'react';

interface StudentItem {
    id: number;
    name: string;
    nisn: string | null;
    current_class_id: number | null;
}

interface SchoolClassItem {
    id: number;
    name: string;
    grade_level?: { id: number; name: string };
}

interface StudentLeaveItem {
    id: number;
    student_id: number;
    school_class_id: number | null;
    academic_year_id: number | null;
    permission_type: string;
    permission_type_label: string;
    start_date: string;
    end_date: string;
    total_days: number;
    reason: string;
    attachment_path: string | null;
    submitted_by_user_id: number | null;
    applicant_name: string;
    applicant_phone: string | null;
    status: 'menunggu_persetujuan' | 'disetujui' | 'ditolak' | 'dibatalkan';
    status_label: string;
    approved_by_id: number | null;
    approved_at: string | null;
    rejection_reason: string | null;
    notes: string | null;
    created_at: string;
    student?: { id: number; name: string; nisn: string | null; nis: string | null };
    school_class?: SchoolClassItem | null;
    approver?: { id: number; name: string } | null;
    submitted_by?: { id: number; name: string } | null;
}

interface Stats {
    pending_count: number;
    approved_month_count: number;
    on_leave_today_count: number;
    total_year: number;
}

interface Props {
    leaves: {
        data: StudentLeaveItem[];
        current_page: number;
        last_page: number;
        total: number;
        links: Array<{ url: string | null; label: string; active: boolean }>;
    };
    stats: Stats;
    filters: {
        status: string;
        permission_type: string;
        school_class_id: string;
        year: number | string;
        search: string;
    };
    classes: SchoolClassItem[];
    students: StudentItem[];
    canManageAll: boolean;
    homeroomClass: { id: number; name: string } | null;
    permissionTypes: Record<string, string>;
    statuses: Record<string, string>;
}

export default function StudentLeaveIndex({
    leaves,
    stats,
    filters,
    classes,
    students,
    canManageAll,
    homeroomClass,
    permissionTypes,
    statuses,
}: Props) {
    const { flash, activeTemplate } = usePage<PageProps>().props;
    const isFm27 = activeTemplate?.slug === 'fm27' || activeTemplate?.layout_shell === 'dual-topbar-widescreen';
    const [dismissFlash, setDismissFlash] = useState(false);

    // Filter states
    const [statusFilter, setStatusFilter] = useState(filters.status || 'all');
    const [typeFilter, setTypeFilter] = useState(filters.permission_type || 'all');
    const [classFilter, setClassFilter] = useState(filters.school_class_id || 'all');
    const [searchQuery, setSearchQuery] = useState(filters.search || '');

    // Modals
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showDetailModal, setShowDetailModal] = useState(false);
    const [showRejectModal, setShowRejectModal] = useState(false);
    const [selectedLeave, setSelectedLeave] = useState<StudentLeaveItem | null>(null);

    // Form Pengajuan Manual
    const createForm = useForm<{
        student_id: number | string;
        permission_type: string;
        start_date: string;
        end_date: string;
        reason: string;
        attachment: File | null;
        applicant_name: string;
        applicant_phone: string;
    }>({
        student_id: '',
        permission_type: 'sakit',
        start_date: '',
        end_date: '',
        reason: '',
        attachment: null,
        applicant_name: '',
        applicant_phone: '',
    });

    // Form Reject
    const rejectForm = useForm<{
        rejection_reason: string;
    }>({
        rejection_reason: '',
    });

    // Handle filter submit
    const applyFilters = (
        newStatus = statusFilter,
        newType = typeFilter,
        newClass = classFilter,
        newSearch = searchQuery
    ) => {
        router.get(
            route('student-leaves.index'),
            {
                status: newStatus,
                permission_type: newType,
                school_class_id: newClass,
                search: newSearch,
                year: filters.year,
            },
            { preserveState: true, preserveScroll: true }
        );
    };

    // Calculate working days
    const calculateEstimatedDays = () => {
        if (!createForm.data.start_date || !createForm.data.end_date) return 0;
        const start = new Date(createForm.data.start_date);
        const end = new Date(createForm.data.end_date);
        if (end < start) return 0;

        let count = 0;
        const cur = new Date(start);
        while (cur <= end) {
            if (cur.getDay() !== 0) {
                count++;
            }
            cur.setDate(cur.getDate() + 1);
        }
        return Math.max(1, count);
    };

    // Submit Create
    const handleCreateSubmit: FormEventHandler = (e) => {
        e.preventDefault();
        createForm.post(route('student-leaves.store'), {
            onSuccess: () => {
                setShowCreateModal(false);
                createForm.reset();
            },
        });
    };

    // Submit Approve
    const handleApprove = (leaveId: number) => {
        if (
            confirm(
                'Setujui permohonan izin ini? Sistem otomatis mencatat presensi izin/sakit pada presensi harian kelas.'
            )
        ) {
            router.patch(
                route('student-leaves.approve', leaveId),
                {},
                {
                    preserveScroll: true,
                    onSuccess: () => {
                        setShowDetailModal(false);
                        setSelectedLeave(null);
                    },
                }
            );
        }
    };

    // Submit Reject
    const handleRejectSubmit: FormEventHandler = (e) => {
        e.preventDefault();
        if (!selectedLeave) return;

        rejectForm.patch(route('student-leaves.reject', selectedLeave.id), {
            preserveScroll: true,
            onSuccess: () => {
                setShowRejectModal(false);
                setShowDetailModal(false);
                setSelectedLeave(null);
                rejectForm.reset();
            },
        });
    };

    // Badge styling helpers
    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'disetujui':
                return 'bg-emerald-50 text-emerald-700 border-emerald-200';
            case 'menunggu_persetujuan':
                return 'bg-amber-50 text-amber-700 border-amber-200';
            case 'ditolak':
                return 'bg-rose-50 text-rose-700 border-rose-200';
            case 'dibatalkan':
                return 'bg-slate-100 text-slate-600 border-slate-200';
            default:
                return 'bg-slate-50 text-slate-700 border-slate-200';
        }
    };

    const getTypeBadge = (type: string) => {
        switch (type) {
            case 'sakit':
                return 'bg-amber-50 text-amber-800 border-amber-200';
            case 'izin':
                return 'bg-indigo-50 text-indigo-700 border-indigo-200';
            case 'keperluan_keluarga':
                return 'bg-blue-50 text-blue-700 border-blue-200';
            case 'dispensasi':
                return 'bg-purple-50 text-purple-700 border-purple-200';
            default:
                return 'bg-slate-50 text-slate-700 border-slate-200';
        }
    };

    return (
        <AuthenticatedLayout>
            <Head title="Perizinan & Sakit Siswa" />

            <div className={isFm27 ? 'flex-1 flex flex-col gap-2 min-h-0 h-full overflow-y-auto pr-0.5 select-none' : 'py-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6'}>
                {/* Flash Alert */}
                {flash?.success && !dismissFlash && (
                    <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between text-emerald-800 animate-fadeIn">
                        <div className="flex items-center gap-3">
                            <svg className="w-5 h-5 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                            </svg>
                            <span className="text-sm font-medium">{flash.success}</span>
                        </div>
                        <button
                            type="button"
                            onClick={() => setDismissFlash(true)}
                            className="text-emerald-500 hover:text-emerald-700"
                        >
                            &times;
                        </button>
                    </div>
                )}

                {flash?.error && !dismissFlash && (
                    <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-between text-rose-800 animate-fadeIn">
                        <div className="flex items-center gap-3">
                            <svg className="w-5 h-5 text-rose-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                            </svg>
                            <span className="text-sm font-medium">{flash.error}</span>
                        </div>
                        <button
                            type="button"
                            onClick={() => setDismissFlash(true)}
                            className="text-rose-500 hover:text-rose-700"
                        >
                            &times;
                        </button>
                    </div>
                )}

                {/* Header Title & Action Button */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                    <div>
                        <div className="flex items-center gap-2 text-indigo-600 font-semibold text-xs tracking-wider uppercase">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                            <span>Kesiswaan & Presensi Terpadu</span>
                        </div>
                        <h1 className="text-2xl font-bold text-slate-900 mt-1">
                            Perizinan & Sakit Siswa
                        </h1>
                        <p className="text-sm text-slate-500 mt-1">
                            {homeroomClass && !canManageAll
                                ? `Kelas Binaan: ${homeroomClass.name} — Review izin dan surat keterangan dokter siswa.`
                                : 'Verifikasi surat dokter, permohonan izin dari orang tua, dan sinkronisasi otomatis ke presensi kelas.'}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => {
                            createForm.reset();
                            setShowCreateModal(true);
                        }}
                        className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm shadow-md shadow-indigo-100 transition"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                        </svg>
                        <span>Input Izin Manual</span>
                    </button>
                </div>

                {/* Statistics Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {/* Card 1: Menunggu Persetujuan */}
                    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
                        <div>
                            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                                Menunggu Verifikasi
                            </p>
                            <h3 className="text-2xl font-extrabold text-amber-600 mt-1">
                                {stats.pending_count}
                            </h3>
                            <p className="text-xs text-slate-500 mt-0.5">Surat perlu dicek</p>
                        </div>
                        <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                    </div>

                    {/* Card 2: Disetujui Bulan Ini */}
                    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
                        <div>
                            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                                Disetujui Bulan Ini
                            </p>
                            <h3 className="text-2xl font-extrabold text-emerald-600 mt-1">
                                {stats.approved_month_count}
                            </h3>
                            <p className="text-xs text-slate-500 mt-0.5">Tercatat di presensi</p>
                        </div>
                        <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                    </div>

                    {/* Card 3: Siswa Sedang Izin Hari Ini */}
                    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
                        <div>
                            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                                Sedang Izin Hari Ini
                            </p>
                            <h3 className="text-2xl font-extrabold text-indigo-600 mt-1">
                                {stats.on_leave_today_count}
                            </h3>
                            <p className="text-xs text-slate-500 mt-0.5">Siswa tidak hadir berizin</p>
                        </div>
                        <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                            </svg>
                        </div>
                    </div>

                    {/* Card 4: Total Permohonan Tahun Ini */}
                    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
                        <div>
                            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                                Total Tahun {filters.year}
                            </p>
                            <h3 className="text-2xl font-extrabold text-slate-800 mt-1">
                                {stats.total_year}
                            </h3>
                            <p className="text-xs text-slate-500 mt-0.5">Akumulasi izin/sakit</p>
                        </div>
                        <div className="p-3 bg-slate-100 text-slate-600 rounded-xl">
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                            </svg>
                        </div>
                    </div>
                </div>

                {/* Filter & Search Bar */}
                <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                        {/* Filter Status */}
                        <select
                            value={statusFilter}
                            onChange={(e) => {
                                setStatusFilter(e.target.value);
                                applyFilters(e.target.value, typeFilter, classFilter, searchQuery);
                            }}
                            className="text-xs sm:text-sm font-medium border-slate-200 rounded-xl text-slate-700 bg-slate-50 focus:bg-white focus:border-indigo-500 focus:ring-indigo-500"
                        >
                            <option value="all">Semua Status</option>
                            {Object.entries(statuses).map(([key, label]) => (
                                <option key={key} value={key}>
                                    {label}
                                </option>
                            ))}
                        </select>

                        {/* Filter Jenis Izin */}
                        <select
                            value={typeFilter}
                            onChange={(e) => {
                                setTypeFilter(e.target.value);
                                applyFilters(statusFilter, e.target.value, classFilter, searchQuery);
                            }}
                            className="text-xs sm:text-sm font-medium border-slate-200 rounded-xl text-slate-700 bg-slate-50 focus:bg-white focus:border-indigo-500 focus:ring-indigo-500"
                        >
                            <option value="all">Semua Jenis</option>
                            {Object.entries(permissionTypes).map(([key, label]) => (
                                <option key={key} value={key}>
                                    {label}
                                </option>
                            ))}
                        </select>

                        {/* Filter Kelas */}
                        {classes.length > 1 && (
                            <select
                                value={classFilter}
                                onChange={(e) => {
                                    setClassFilter(e.target.value);
                                    applyFilters(statusFilter, typeFilter, e.target.value, searchQuery);
                                }}
                                className="text-xs sm:text-sm font-medium border-slate-200 rounded-xl text-slate-700 bg-slate-50 focus:bg-white focus:border-indigo-500 focus:ring-indigo-500"
                            >
                                <option value="all">Semua Kelas</option>
                                {classes.map((cls) => (
                                    <option key={cls.id} value={cls.id}>
                                        {cls.name}
                                    </option>
                                ))}
                            </select>
                        )}
                    </div>

                    {/* Search Input */}
                    <div className="flex items-center gap-2">
                        <div className="relative w-full md:w-64">
                            <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                </svg>
                            </span>
                            <input
                                type="text"
                                placeholder="Cari nama / NISN..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        applyFilters(statusFilter, typeFilter, classFilter, searchQuery);
                                    }
                                }}
                                className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-indigo-500 focus:ring-indigo-500 text-slate-700"
                            />
                        </div>
                        <button
                            type="button"
                            onClick={() => applyFilters(statusFilter, typeFilter, classFilter, searchQuery)}
                            className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs sm:text-sm font-medium rounded-xl transition"
                        >
                            Cari
                        </button>
                    </div>
                </div>

                {/* Table Data Perizinan Siswa */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs sm:text-sm text-slate-600">
                            <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-500 uppercase tracking-wider text-[11px] font-semibold">
                                <tr>
                                    <th className="px-5 py-4">Siswa & Kelas</th>
                                    <th className="px-5 py-4">Jenis & Durasi</th>
                                    <th className="px-5 py-4">Pemohon & Alasan</th>
                                    <th className="px-5 py-4">Bukti / Surat Dokter</th>
                                    <th className="px-5 py-4">Status & Verifikator</th>
                                    <th className="px-5 py-4 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {leaves.data.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className="px-5 py-12 text-center text-slate-400">
                                            <div className="flex flex-col items-center justify-center gap-2">
                                                <svg className="w-10 h-10 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                                </svg>
                                                <span className="font-medium">Belum ada data permohonan izin/sakit siswa</span>
                                                <span className="text-xs text-slate-400">
                                                    Orang tua dapat mengajukan via Portal Orang Tua atau gunakan tombol "Input Izin Manual".
                                                </span>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    leaves.data.map((item) => (
                                        <tr key={item.id} className="hover:bg-slate-50/60 transition">
                                            {/* Siswa & Kelas */}
                                            <td className="px-5 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-9 h-9 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-700 font-bold flex items-center justify-center text-xs shrink-0">
                                                        {item.student?.name ? item.student.name.charAt(0).toUpperCase() : 'S'}
                                                    </div>
                                                    <div>
                                                        <div className="font-semibold text-slate-900">
                                                            {item.student?.name || '-'}
                                                        </div>
                                                        <div className="text-xs text-slate-400 flex items-center gap-1.5">
                                                            <span>NISN: {item.student?.nisn || '-'}</span>
                                                            <span>&bull;</span>
                                                            <span className="font-medium text-indigo-600">
                                                                {item.school_class?.name || 'Kelas Belum Ditentukan'}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Jenis & Durasi */}
                                            <td className="px-5 py-4">
                                                <div className="space-y-1">
                                                    <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getTypeBadge(item.permission_type)}`}>
                                                        {item.permission_type_label}
                                                    </span>
                                                    <div className="text-xs font-medium text-slate-700">
                                                        {item.start_date} s/d {item.end_date}
                                                    </div>
                                                    <div className="text-[11px] text-slate-400 font-medium">
                                                        {item.total_days} Hari
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Pemohon & Alasan */}
                                            <td className="px-5 py-4 max-w-xs">
                                                <div className="font-semibold text-slate-800 text-xs">
                                                    {item.applicant_name}
                                                    {item.applicant_phone && (
                                                        <span className="font-normal text-slate-400 ml-1">
                                                            ({item.applicant_phone})
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="line-clamp-2 text-xs text-slate-500 mt-0.5" title={item.reason}>
                                                    {item.reason}
                                                </p>
                                            </td>

                                            {/* Bukti / Surat Dokter */}
                                            <td className="px-5 py-4">
                                                {item.attachment_path ? (
                                                    <a
                                                        href={`/storage/${item.attachment_path}`}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-50 border border-indigo-100 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-100 transition"
                                                    >
                                                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                                                        </svg>
                                                        <span>Lihat Berkas</span>
                                                    </a>
                                                ) : (
                                                    <span className="text-xs text-slate-400 italic">Tanpa Lampiran</span>
                                                )}
                                            </td>

                                            {/* Status & Verifikator */}
                                            <td className="px-5 py-4">
                                                <div className="space-y-1">
                                                    <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getStatusBadge(item.status)}`}>
                                                        {item.status_label}
                                                    </span>
                                                    {item.status === 'disetujui' && item.approver && (
                                                        <div className="text-[11px] text-slate-400">
                                                            Oleh: <span className="font-medium text-slate-600">{item.approver.name}</span>
                                                        </div>
                                                    )}
                                                    {item.status === 'ditolak' && item.rejection_reason && (
                                                        <div className="text-[11px] text-rose-500 line-clamp-1" title={item.rejection_reason}>
                                                            Alasan: {item.rejection_reason}
                                                        </div>
                                                    )}
                                                </div>
                                            </td>

                                            {/* Aksi */}
                                            <td className="px-5 py-4 text-right">
                                                <div className="flex items-center justify-end gap-1.5">
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setSelectedLeave(item);
                                                            setShowDetailModal(true);
                                                        }}
                                                        className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium rounded-lg transition"
                                                    >
                                                        Review
                                                    </button>

                                                    {item.status === 'menunggu_persetujuan' && (
                                                        <>
                                                            <button
                                                                type="button"
                                                                onClick={() => handleApprove(item.id)}
                                                                className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium rounded-lg transition shadow-sm"
                                                            >
                                                                Setujui
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() => {
                                                                    setSelectedLeave(item);
                                                                    setShowRejectModal(true);
                                                                }}
                                                                className="px-2.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-medium rounded-lg transition shadow-sm"
                                                            >
                                                                Tolak
                                                            </button>
                                                        </>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    {leaves.last_page > 1 && (
                        <div className="p-4 border-t border-slate-100 flex items-center justify-between">
                            <span className="text-xs text-slate-500">
                                Menampilkan {leaves.data.length} dari {leaves.total} data
                            </span>
                            <div className="flex items-center gap-1">
                                {leaves.links.map((link, idx) => (
                                    <Link
                                        key={idx}
                                        href={link.url || '#'}
                                        preserveScroll
                                        preserveState
                                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                                            link.active
                                                ? 'bg-indigo-600 text-white'
                                                : link.url
                                                ? 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                                : 'text-slate-300 cursor-not-allowed'
                                        }`}
                                        dangerouslySetInnerHTML={{ __html: link.label }}
                                    />
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* MODAL 1: Input Izin Manual */}
            <Modal show={showCreateModal} onClose={() => setShowCreateModal(false)} maxWidth="2xl">
                <form onSubmit={handleCreateSubmit} className="p-6">
                    <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                        <div className="flex items-center gap-2">
                            <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-slate-900">
                                    Input Izin / Sakit Siswa
                                </h3>
                                <p className="text-xs text-slate-500">
                                    Catat permohonan izin dari pemberitahuan orang tua dan sinkronkan ke presensi kelas.
                                </p>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={() => setShowCreateModal(false)}
                            className="text-slate-400 hover:text-slate-600 text-xl font-bold"
                        >
                            &times;
                        </button>
                    </div>

                    <div className="py-4 space-y-4">
                        {/* Pilih Siswa */}
                        <div>
                            <InputLabel htmlFor="create_student_id" value="Pilih Siswa *" />
                            <select
                                id="create_student_id"
                                value={createForm.data.student_id}
                                onChange={(e) => createForm.setData('student_id', e.target.value)}
                                className="mt-1 block w-full text-sm border-slate-200 rounded-xl bg-white focus:border-indigo-500 focus:ring-indigo-500"
                                required
                            >
                                <option value="">-- Cari / Pilih Siswa --</option>
                                {students.map((s) => (
                                    <option key={s.id} value={s.id}>
                                        {s.name} {s.nisn ? `(NISN: ${s.nisn})` : ''}
                                    </option>
                                ))}
                            </select>
                            <InputError message={createForm.errors.student_id} className="mt-1" />
                        </div>

                        {/* Jenis Izin & Estimasi */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <InputLabel htmlFor="create_perm_type" value="Jenis Izin / Sakit *" />
                                <select
                                    id="create_perm_type"
                                    value={createForm.data.permission_type}
                                    onChange={(e) => createForm.setData('permission_type', e.target.value)}
                                    className="mt-1 block w-full text-sm border-slate-200 rounded-xl bg-white focus:border-indigo-500 focus:ring-indigo-500"
                                    required
                                >
                                    {Object.entries(permissionTypes).map(([key, label]) => (
                                        <option key={key} value={key}>
                                            {label}
                                        </option>
                                    ))}
                                </select>
                                <InputError message={createForm.errors.permission_type} className="mt-1" />
                            </div>

                            <div>
                                <InputLabel value="Estimasi Hari Izin" />
                                <div className="mt-1 px-3 py-2 bg-indigo-50/50 border border-indigo-100 rounded-xl flex items-center justify-between text-sm">
                                    <span className="text-slate-600">Durasi:</span>
                                    <span className="font-extrabold text-indigo-600">
                                        {calculateEstimatedDays()} Hari (Senin-Sabtu)
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Rentang Tanggal Mulai & Selesai */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <InputLabel htmlFor="create_start_date" value="Tanggal Mulai *" />
                                <TextInput
                                    id="create_start_date"
                                    type="date"
                                    value={createForm.data.start_date}
                                    onChange={(e) => createForm.setData('start_date', e.target.value)}
                                    className="mt-1 block w-full text-sm"
                                    required
                                />
                                <InputError message={createForm.errors.start_date} className="mt-1" />
                            </div>

                            <div>
                                <InputLabel htmlFor="create_end_date" value="Tanggal Selesai *" />
                                <TextInput
                                    id="create_end_date"
                                    type="date"
                                    value={createForm.data.end_date}
                                    onChange={(e) => createForm.setData('end_date', e.target.value)}
                                    className="mt-1 block w-full text-sm"
                                    required
                                />
                                <InputError message={createForm.errors.end_date} className="mt-1" />
                            </div>
                        </div>

                        {/* Info Pemohon (Orang Tua / Wali) */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <InputLabel htmlFor="create_applicant_name" value="Nama Orang Tua / Pemohon *" />
                                <TextInput
                                    id="create_applicant_name"
                                    type="text"
                                    placeholder="Contoh: Ibu Rahayu (Ibu Kandung)"
                                    value={createForm.data.applicant_name}
                                    onChange={(e) => createForm.setData('applicant_name', e.target.value)}
                                    className="mt-1 block w-full text-sm"
                                    required
                                />
                                <InputError message={createForm.errors.applicant_name} className="mt-1" />
                            </div>

                            <div>
                                <InputLabel htmlFor="create_applicant_phone" value="No. WhatsApp / HP Pemohon" />
                                <TextInput
                                    id="create_applicant_phone"
                                    type="text"
                                    placeholder="0812xxxxxxxx"
                                    value={createForm.data.applicant_phone}
                                    onChange={(e) => createForm.setData('applicant_phone', e.target.value)}
                                    className="mt-1 block w-full text-sm"
                                />
                                <InputError message={createForm.errors.applicant_phone} className="mt-1" />
                            </div>
                        </div>

                        {/* Alasan */}
                        <div>
                            <InputLabel htmlFor="create_reason" value="Alasan Izin / Sakit *" />
                            <textarea
                                id="create_reason"
                                rows={3}
                                value={createForm.data.reason}
                                onChange={(e) => createForm.setData('reason', e.target.value)}
                                placeholder="Jelaskan kondisi sakit atau keperluan keluarga secara jelas..."
                                className="mt-1 block w-full text-sm border-slate-200 rounded-xl bg-white focus:border-indigo-500 focus:ring-indigo-500"
                                required
                            />
                            <InputError message={createForm.errors.reason} className="mt-1" />
                        </div>

                        {/* Lampiran Bukti */}
                        <div>
                            <InputLabel htmlFor="create_attachment" value="Foto Surat Dokter / Bukti Pendukung (Opsional)" />
                            <input
                                id="create_attachment"
                                type="file"
                                accept=".pdf,.jpg,.jpeg,.png"
                                onChange={(e) => {
                                    if (e.target.files && e.target.files[0]) {
                                        createForm.setData('attachment', e.target.files[0]);
                                    }
                                }}
                                className="mt-1 block w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                            />
                            <p className="text-[11px] text-slate-400 mt-1">Format: JPG, PNG, PDF (Maksimal 5MB)</p>
                            <InputError message={createForm.errors.attachment} className="mt-1" />
                        </div>
                    </div>

                    <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2">
                        <SecondaryButton type="button" onClick={() => setShowCreateModal(false)}>
                            Batal
                        </SecondaryButton>
                        <PrimaryButton disabled={createForm.processing}>
                            {createForm.processing ? 'Menyimpan...' : 'Simpan Permohonan Izin'}
                        </PrimaryButton>
                    </div>
                </form>
            </Modal>

            {/* MODAL 2: Review Detail Izin Siswa */}
            <Modal show={showDetailModal} onClose={() => setShowDetailModal(false)} maxWidth="xl">
                {selectedLeave && (
                    <div className="p-6 space-y-5">
                        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                            <div>
                                <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getStatusBadge(selectedLeave.status)}`}>
                                    {selectedLeave.status_label}
                                </span>
                                <h3 className="text-lg font-bold text-slate-900 mt-1">
                                    Detail Permohonan Izin Siswa
                                </h3>
                            </div>
                            <button
                                type="button"
                                onClick={() => setShowDetailModal(false)}
                                className="text-slate-400 hover:text-slate-600 text-xl font-bold"
                            >
                                &times;
                            </button>
                        </div>

                        {/* Info Siswa & Kelas */}
                        <div className="p-4 bg-slate-50 rounded-xl space-y-2">
                            <div className="flex justify-between items-center text-xs">
                                <span className="text-slate-400">Nama Siswa:</span>
                                <span className="font-bold text-slate-800">{selectedLeave.student?.name}</span>
                            </div>
                            <div className="flex justify-between items-center text-xs">
                                <span className="text-slate-400">Kelas:</span>
                                <span className="font-semibold text-indigo-700">{selectedLeave.school_class?.name || '-'}</span>
                            </div>
                            <div className="flex justify-between items-center text-xs">
                                <span className="text-slate-400">Jenis Izin:</span>
                                <span className="font-semibold text-slate-800">{selectedLeave.permission_type_label}</span>
                            </div>
                            <div className="flex justify-between items-center text-xs">
                                <span className="text-slate-400">Rentang Tanggal:</span>
                                <span className="font-bold text-slate-800">
                                    {selectedLeave.start_date} s/d {selectedLeave.end_date} ({selectedLeave.total_days} Hari)
                                </span>
                            </div>
                            <div className="flex justify-between items-center text-xs">
                                <span className="text-slate-400">Pemohon (Orang Tua):</span>
                                <span className="text-slate-700 font-medium">
                                    {selectedLeave.applicant_name} {selectedLeave.applicant_phone ? `(${selectedLeave.applicant_phone})` : ''}
                                </span>
                            </div>
                        </div>

                        {/* Alasan */}
                        <div>
                            <span className="text-xs font-semibold text-slate-400 uppercase">Alasan Permohonan</span>
                            <p className="text-sm text-slate-800 bg-white p-3 rounded-xl border border-slate-200 mt-1 whitespace-pre-wrap">
                                {selectedLeave.reason}
                            </p>
                        </div>

                        {/* Lampiran Dokumen */}
                        {selectedLeave.attachment_path && (
                            <div>
                                <span className="text-xs font-semibold text-slate-400 uppercase">Foto Surat Dokter / Bukti</span>
                                <div className="mt-2 p-2 bg-slate-50 rounded-xl border border-slate-200">
                                    {selectedLeave.attachment_path.toLowerCase().endsWith('.pdf') ? (
                                        <a
                                            href={`/storage/${selectedLeave.attachment_path}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-indigo-50 border border-indigo-100 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 transition"
                                        >
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                                            </svg>
                                            <span>Buka Dokumen PDF Surat Dokter</span>
                                        </a>
                                    ) : (
                                        <a
                                            href={`/storage/${selectedLeave.attachment_path}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="block"
                                        >
                                            <img
                                                src={`/storage/${selectedLeave.attachment_path}`}
                                                alt="Surat Dokter"
                                                className="max-h-60 rounded-lg object-contain mx-auto hover:opacity-90 transition"
                                            />
                                            <p className="text-center text-[11px] text-indigo-600 mt-1 font-medium">
                                                Klik untuk membuka gambar ukuran penuh
                                            </p>
                                        </a>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Catatan Approval jika ada */}
                        {selectedLeave.approved_by_id && (
                            <div className="p-3 bg-slate-50 rounded-xl text-xs space-y-1">
                                <span className="font-semibold text-slate-600">Catatan Persetujuan:</span>
                                <p className="text-slate-500">
                                    Diproses oleh {selectedLeave.approver?.name || 'Wali Kelas'} pada {selectedLeave.approved_at || '-'}
                                </p>
                                {selectedLeave.status === 'ditolak' && selectedLeave.rejection_reason && (
                                    <p className="text-rose-600 font-medium">
                                        Alasan Penolakan: {selectedLeave.rejection_reason}
                                    </p>
                                )}
                            </div>
                        )}

                        {/* Tombol Aksi */}
                        <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                            <SecondaryButton onClick={() => setShowDetailModal(false)}>
                                Tutup
                            </SecondaryButton>

                            {selectedLeave.status === 'menunggu_persetujuan' && (
                                <div className="flex items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={() => setShowRejectModal(true)}
                                        className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-medium rounded-xl transition"
                                    >
                                        Tolak Izin
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => handleApprove(selectedLeave.id)}
                                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium rounded-xl transition shadow-sm"
                                    >
                                        Setujui & Sync Presensi
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </Modal>

            {/* MODAL 3: Tolak Izin Siswa */}
            <Modal show={showRejectModal} onClose={() => setShowRejectModal(false)} maxWidth="md">
                <form onSubmit={handleRejectSubmit} className="p-6 space-y-4">
                    <div className="flex items-center gap-3 text-rose-600">
                        <div className="p-2 bg-rose-50 rounded-xl">
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                            </svg>
                        </div>
                        <div>
                            <h3 className="text-base font-bold text-slate-900">
                                Tolak Permohonan Izin Siswa
                            </h3>
                            <p className="text-xs text-slate-500">
                                Berikan alasan penolakan agar orang tua dapat memahaminya.
                            </p>
                        </div>
                    </div>

                    <div>
                        <InputLabel htmlFor="rejection_reason" value="Alasan Penolakan *" />
                        <textarea
                            id="rejection_reason"
                            rows={3}
                            value={rejectForm.data.rejection_reason}
                            onChange={(e) => rejectForm.setData('rejection_reason', e.target.value)}
                            placeholder="Contoh: Bertepatan dengan jadwal ujian sumatif akhir semester, dsb."
                            className="mt-1 block w-full text-sm border-slate-200 rounded-xl bg-white focus:border-rose-500 focus:ring-rose-500"
                            required
                        />
                        <InputError message={rejectForm.errors.rejection_reason} className="mt-1" />
                    </div>

                    <div className="pt-2 flex items-center justify-end gap-2">
                        <SecondaryButton type="button" onClick={() => setShowRejectModal(false)}>
                            Batal
                        </SecondaryButton>
                        <DangerButton disabled={rejectForm.processing}>
                            {rejectForm.processing ? 'Menolak...' : 'Konfirmasi Tolak'}
                        </DangerButton>
                    </div>
                </form>
            </Modal>
        </AuthenticatedLayout>
    );
}
