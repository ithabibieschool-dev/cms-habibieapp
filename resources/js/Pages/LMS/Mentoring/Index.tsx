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
    MentoringSessionItem,
    MentoringSessionStatus,
    MentoringSessionType,
    MentoringStats,
    PageProps,
    PaginatedData,
    Student,
    User,
} from '@/types';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import React, { FormEventHandler, useState } from 'react';

interface Props {
    sessions: PaginatedData<MentoringSessionItem>;
    stats: MentoringStats;
    filters: {
        search?: string;
        student_id?: string;
        mentor_id?: string;
        status?: string;
        session_type?: string;
        date?: string;
    };
    students: Student[];
    mentors: User[];
    academicYears: AcademicYear[];
}

export default function MentoringIndex({
    sessions,
    stats,
    filters,
    students,
    mentors,
    academicYears,
}: Props) {
    const { flash, activeTemplate } = usePage<PageProps>().props;
    const isFm27 = activeTemplate?.slug === 'fm27' || activeTemplate?.layout_shell === 'dual-topbar-widescreen';
    const [dismissFlash, setDismissFlash] = useState(false);

    // Filters
    const [search, setSearch] = useState(filters.search || '');
    const [studentFilter, setStudentFilter] = useState(filters.student_id || '');
    const [mentorFilter, setMentorFilter] = useState(filters.mentor_id || '');
    const [statusFilter, setStatusFilter] = useState(filters.status || '');
    const [typeFilter, setTypeFilter] = useState(filters.session_type || '');
    const [dateFilter, setDateFilter] = useState(filters.date || '');

    // Modal Create / Edit
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [editingSession, setEditingSession] = useState<MentoringSessionItem | null>(null);

    // Modal Delete Confirmation
    const [deletingSession, setDeletingSession] = useState<MentoringSessionItem | null>(null);

    const form = useForm({
        student_id: '' as string | number,
        mentor_id: '' as string | number,
        academic_year_id: (academicYears.find((y) => y.is_active)?.id || '') as string | number,
        title: '',
        session_date: new Date().toISOString().substring(0, 10),
        start_time: '09:00',
        end_time: '10:00',
        session_type: 'daring' as MentoringSessionType,
        meeting_link: '',
        location: '',
        status: 'dijadwalkan' as MentoringSessionStatus,
        student_notes: '',
        mentor_notes: '',
        action_items: '',
    });

    const handleFilter = (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        router.get(
            route('mentoring.index'),
            {
                search: search || undefined,
                student_id: studentFilter || undefined,
                mentor_id: mentorFilter || undefined,
                status: statusFilter || undefined,
                session_type: typeFilter || undefined,
                date: dateFilter || undefined,
            },
            { preserveState: true }
        );
    };

    const handleResetFilter = () => {
        setSearch('');
        setStudentFilter('');
        setMentorFilter('');
        setStatusFilter('');
        setTypeFilter('');
        setDateFilter('');
        router.get(route('mentoring.index'));
    };

    const openCreateModal = () => {
        setEditingSession(null);
        form.clearErrors();
        form.setData({
            student_id: '',
            mentor_id: mentors[0]?.id || '',
            academic_year_id: academicYears.find((y) => y.is_active)?.id || '',
            title: '',
            session_date: new Date().toISOString().substring(0, 10),
            start_time: '09:00',
            end_time: '10:00',
            session_type: 'daring',
            meeting_link: '',
            location: '',
            status: 'dijadwalkan',
            student_notes: '',
            mentor_notes: '',
            action_items: '',
        });
        setIsCreateModalOpen(true);
    };

    const openEditModal = (item: MentoringSessionItem, e: React.MouseEvent) => {
        e.stopPropagation();
        setEditingSession(item);
        form.clearErrors();
        form.setData({
            student_id: item.student_id,
            mentor_id: item.mentor_id,
            academic_year_id: item.academic_year_id || '',
            title: item.title,
            session_date: item.session_date ? item.session_date.substring(0, 10) : '',
            start_time: item.start_time ? item.start_time.substring(0, 5) : '09:00',
            end_time: item.end_time ? item.end_time.substring(0, 5) : '10:00',
            session_type: item.session_type,
            meeting_link: item.meeting_link || '',
            location: item.location || '',
            status: item.status,
            student_notes: item.student_notes || '',
            mentor_notes: item.mentor_notes || '',
            action_items: item.action_items || '',
        });
        setIsCreateModalOpen(true);
    };

    const handleSubmit: FormEventHandler = (e) => {
        e.preventDefault();
        if (editingSession) {
            form.put(route('mentoring.update', editingSession.id), {
                onSuccess: () => {
                    setIsCreateModalOpen(false);
                    setEditingSession(null);
                    setDismissFlash(false);
                },
            });
        } else {
            form.post(route('mentoring.store'), {
                onSuccess: () => {
                    setIsCreateModalOpen(false);
                    setDismissFlash(false);
                },
            });
        }
    };

    const handleDelete = () => {
        if (!deletingSession) return;
        router.delete(route('mentoring.destroy', deletingSession.id), {
            onSuccess: () => {
                setDeletingSession(null);
                setDismissFlash(false);
            },
        });
    };

    const getStatusBadge = (status: MentoringSessionStatus) => {
        switch (status) {
            case 'dijadwalkan':
                return { label: 'Dijadwalkan', color: 'bg-blue-100 text-blue-800 border-blue-200' };
            case 'berlangsung':
                return { label: 'Sedang Berlangsung', color: 'bg-amber-100 text-amber-800 border-amber-200 animate-pulse' };
            case 'selesai':
                return { label: 'Selesai Tuntas', color: 'bg-emerald-100 text-emerald-800 border-emerald-200' };
            case 'dibatalkan':
                return { label: 'Dibatalkan', color: 'bg-slate-100 text-slate-600 border-slate-200' };
            default:
                return { label: status, color: 'bg-slate-100 text-slate-800 border-slate-200' };
        }
    };

    return (
        <AuthenticatedLayout
            header={
                isFm27 ? undefined : (
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sky-600 mb-1">
                            <span>Pendampingan & Evaluasi Personal</span>
                        </div>
                        <h2 className="text-xl font-bold leading-tight text-gray-900">
                            Jadwal Konsultasi & Mentoring 1-on-1
                        </h2>
                        <p className="mt-1 text-xs text-gray-500">
                            Atur sesi bimbingan tatap muka atau video call meeting antara guru pembimbing, siswa homeschooling, dan orang tua.
                        </p>
                    </div>

                    <PrimaryButton
                        onClick={openCreateModal}
                        className="bg-sky-600 hover:bg-sky-700 focus:bg-sky-700 active:bg-sky-800 inline-flex items-center gap-2 self-start md:self-auto text-xs"
                    >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                        </svg>
                        Jadwalkan Sesi Mentoring
                    </PrimaryButton>
                </div>
                )
            }
        >
            <Head title="Jadwal Konsultasi & Mentoring 1-on-1" />

            <div className={isFm27 ? 'flex-1 flex flex-col gap-2 min-h-0 h-full overflow-y-auto pr-0.5 select-none' : 'py-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6'}>
                {isFm27 && (
                    <div className="fm-panel p-2 shrink-0 flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] font-extrabold text-sky-700 uppercase">
                            🤝 JADWAL KONSULTASI &amp; MENTORING 1-ON-1
                        </span>
                        <button
                            type="button"
                            onClick={openCreateModal}
                            className="px-2.5 py-1 rounded-sm bg-sky-600 text-white text-[11px] font-bold hover:bg-sky-700 transition"
                        >
                            + Jadwalkan Mentoring
                        </button>
                    </div>
                )}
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

                {/* Stats Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-1">
                        <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                            Total Sesi Konsultasi
                        </span>
                        <div className="text-2xl font-bold text-slate-900">
                            {stats.total}
                        </div>
                        <p className="text-[11px] text-slate-400">
                            Riwayat seluruh sesi
                        </p>
                    </div>

                    <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-1">
                        <span className="text-xs font-medium text-blue-600 uppercase tracking-wider">
                            Sesi Mendatang
                        </span>
                        <div className="text-2xl font-bold text-blue-700">
                            {stats.upcoming}
                        </div>
                        <p className="text-[11px] text-blue-600">
                            Telah terkonfirmasi
                        </p>
                    </div>

                    <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-1">
                        <span className="text-xs font-medium text-emerald-600 uppercase tracking-wider">
                            Selesai & Ada Notula
                        </span>
                        <div className="text-2xl font-bold text-emerald-700">
                            {stats.completed}
                        </div>
                        <p className="text-[11px] text-emerald-600">
                            Tuntas dengan tindak lanjut
                        </p>
                    </div>

                    <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-1">
                        <span className="text-xs font-medium text-sky-600 uppercase tracking-wider">
                            Sesi Daring (Online)
                        </span>
                        <div className="text-2xl font-bold text-sky-700">
                            {stats.online_count}
                        </div>
                        <p className="text-[11px] text-sky-600">
                            Tersedia meeting link
                        </p>
                    </div>
                </div>

                {/* Filter Bar */}
                <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
                    <form onSubmit={handleFilter} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-center">
                        <div className="lg:col-span-4">
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Cari topik atau nama siswa/mentor..."
                                className="w-full text-sm rounded-xl border-slate-200 focus:border-sky-500 focus:ring-sky-500"
                            />
                        </div>

                        <div className="lg:col-span-2">
                            <select
                                value={studentFilter}
                                onChange={(e) => setStudentFilter(e.target.value)}
                                className="w-full text-sm rounded-xl border-slate-200 focus:border-sky-500 focus:ring-sky-500"
                            >
                                <option value="">Semua Siswa</option>
                                {students.map((st) => (
                                    <option key={st.id} value={st.id}>
                                        {st.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="lg:col-span-2">
                            <select
                                value={mentorFilter}
                                onChange={(e) => setMentorFilter(e.target.value)}
                                className="w-full text-sm rounded-xl border-slate-200 focus:border-sky-500 focus:ring-sky-500"
                            >
                                <option value="">Semua Mentor</option>
                                {mentors.map((m) => (
                                    <option key={m.id} value={m.id}>
                                        {m.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="lg:col-span-2">
                            <select
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                                className="w-full text-sm rounded-xl border-slate-200 focus:border-sky-500 focus:ring-sky-500"
                            >
                                <option value="">Semua Status</option>
                                <option value="dijadwalkan">Dijadwalkan</option>
                                <option value="berlangsung">Sedang Berlangsung</option>
                                <option value="selesai">Selesai</option>
                                <option value="dibatalkan">Dibatalkan</option>
                            </select>
                        </div>

                        <div className="lg:col-span-1">
                            <input
                                type="date"
                                value={dateFilter}
                                onChange={(e) => setDateFilter(e.target.value)}
                                className="w-full text-sm rounded-xl border-slate-200 focus:border-sky-500 focus:ring-sky-500 p-2"
                            />
                        </div>

                        <div className="lg:col-span-1 flex items-center gap-1.5">
                            <PrimaryButton type="submit" className="w-full justify-center bg-sky-600 hover:bg-sky-700">
                                Cari
                            </PrimaryButton>
                            {(search || studentFilter || mentorFilter || statusFilter || typeFilter || dateFilter) && (
                                <SecondaryButton onClick={handleResetFilter} className="px-2" title="Reset">
                                    ✕
                                </SecondaryButton>
                            )}
                        </div>
                    </form>
                </div>

                {/* Table Sessions List */}
                <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-sm">
                            <thead>
                                <tr className="bg-slate-50/70 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                                    <th className="py-3.5 px-4">Waktu & Tanggal</th>
                                    <th className="py-3.5 px-4">Siswa Homeschooling</th>
                                    <th className="py-3.5 px-4">Guru Pembimbing (Mentor)</th>
                                    <th className="py-3.5 px-4">Topik Konsultasi</th>
                                    <th className="py-3.5 px-4">Metode & Tautan</th>
                                    <th className="py-3.5 px-4">Status</th>
                                    <th className="py-3.5 px-4 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {sessions.data.length === 0 ? (
                                    <tr>
                                        <td colSpan={7} className="py-12 text-center text-slate-400">
                                            <svg className="w-10 h-10 mx-auto text-slate-300 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                            </svg>
                                            <p className="text-sm font-medium">Belum ada sesi mentoring yang sesuai kriteria.</p>
                                            <button
                                                type="button"
                                                onClick={openCreateModal}
                                                className="mt-2 text-xs text-sky-600 font-semibold hover:underline"
                                            >
                                                + Jadwalkan Sesi Pertama
                                            </button>
                                        </td>
                                    </tr>
                                ) : (
                                    sessions.data.map((item) => {
                                        const statBadge = getStatusBadge(item.status);
                                        return (
                                            <tr key={item.id} className="hover:bg-slate-50/60 transition">
                                                <td className="py-3.5 px-4 whitespace-nowrap">
                                                    <div className="font-semibold text-slate-900">
                                                        {item.session_date ? item.session_date.substring(0, 10) : '-'}
                                                    </div>
                                                    <div className="text-xs text-slate-400">
                                                        {item.start_time ? item.start_time.substring(0, 5) : ''} - {item.end_time ? item.end_time.substring(0, 5) : ''} WIB
                                                    </div>
                                                </td>

                                                <td className="py-3.5 px-4">
                                                    <div className="font-semibold text-slate-900">
                                                        {item.student?.name}
                                                    </div>
                                                    <div className="text-xs text-slate-400">
                                                        NISN: {item.student?.nisn || '-'} • {item.student?.learning_type === 'homeschooling' ? 'Homeschooling' : 'Reguler'}
                                                    </div>
                                                </td>

                                                <td className="py-3.5 px-4">
                                                    <div className="text-xs font-semibold text-slate-800">
                                                        {item.mentor?.name}
                                                    </div>
                                                    <div className="text-[11px] text-slate-400">
                                                        {item.mentor?.email}
                                                    </div>
                                                </td>

                                                <td className="py-3.5 px-4">
                                                    <div className="font-medium text-slate-900 text-xs max-w-xs truncate">
                                                        {item.title}
                                                    </div>
                                                    {item.action_items && (
                                                        <div className="text-[11px] text-teal-600 truncate flex items-center gap-1 mt-0.5">
                                                            <span>✓ Ada tindak lanjut</span>
                                                        </div>
                                                    )}
                                                </td>

                                                <td className="py-3.5 px-4">
                                                    {item.session_type === 'daring' ? (
                                                        <div className="space-y-1">
                                                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-sky-100 text-sky-800 border border-sky-200">
                                                                🌐 Daring (Online)
                                                            </span>
                                                            {item.meeting_link && (
                                                                <div>
                                                                    <a
                                                                        href={item.meeting_link}
                                                                        target="_blank"
                                                                        rel="noopener noreferrer"
                                                                        className="text-xs text-sky-600 hover:underline font-semibold inline-flex items-center gap-1"
                                                                    >
                                                                        Buka Meet ↗
                                                                    </a>
                                                                </div>
                                                            )}
                                                        </div>
                                                    ) : (
                                                        <div>
                                                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                                                                🏫 Tatap Muka
                                                            </span>
                                                            <div className="text-xs text-slate-500 mt-0.5">
                                                                {item.location || 'Ruang Konseling Sekolah'}
                                                            </div>
                                                        </div>
                                                    )}
                                                </td>

                                                <td className="py-3.5 px-4">
                                                    <span className={`inline-block px-2.5 py-0.5 text-xs font-bold rounded-full border ${statBadge.color}`}>
                                                        {statBadge.label}
                                                    </span>
                                                </td>

                                                <td className="py-3.5 px-4 text-right whitespace-nowrap">
                                                    <div className="inline-flex items-center gap-1.5">
                                                        <Link
                                                            href={route('mentoring.show', item.id)}
                                                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-sky-50 text-sky-700 hover:bg-sky-100 font-semibold text-xs transition"
                                                        >
                                                            Notula Sesi
                                                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                                                            </svg>
                                                        </Link>
                                                        <button
                                                            type="button"
                                                            onClick={(e) => openEditModal(item, e)}
                                                            className="p-1.5 text-slate-400 hover:text-sky-600 hover:bg-slate-100 rounded-lg transition"
                                                            title="Edit Sesi"
                                                        >
                                                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                                                            </svg>
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                setDeletingSession(item);
                                                            }}
                                                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-slate-100 rounded-lg transition"
                                                            title="Hapus Sesi"
                                                        >
                                                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                            </svg>
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    {sessions.links && sessions.links.length > 3 && (
                        <div className="p-4 border-t border-slate-100 flex items-center justify-between">
                            <div className="text-xs text-slate-500">
                                Menampilkan {sessions.from || 0} - {sessions.to || 0} dari {sessions.total} sesi
                            </div>
                            <div className="flex items-center gap-1">
                                {sessions.links.map((lnk, idx) => (
                                    <Link
                                        key={idx}
                                        href={lnk.url || '#'}
                                        preserveScroll
                                        dangerouslySetInnerHTML={{ __html: lnk.label }}
                                        className={`px-3 py-1.5 text-xs rounded-lg transition ${
                                            lnk.active
                                                ? 'bg-sky-600 text-white font-bold'
                                                : lnk.url
                                                ? 'text-slate-600 hover:bg-slate-100'
                                                : 'text-slate-300 pointer-events-none'
                                        }`}
                                    />
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Modal Tambah / Edit Sesi Mentoring */}
            <Modal show={isCreateModalOpen} onClose={() => setIsCreateModalOpen(false)} maxWidth="2xl">
                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                        <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                            <svg className="w-5 h-5 text-sky-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                            {editingSession ? 'Edit Jadwal Sesi Mentoring 1-on-1' : 'Jadwalkan Sesi Konsultasi Mentoring Baru'}
                        </h3>
                        <button
                            type="button"
                            onClick={() => setIsCreateModalOpen(false)}
                            className="text-slate-400 hover:text-slate-600 text-lg font-semibold"
                        >
                            ✕
                        </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <InputLabel htmlFor="m_student_id" value="Pilih Siswa *" />
                            <select
                                id="m_student_id"
                                required
                                disabled={!!editingSession}
                                value={form.data.student_id}
                                onChange={(e) => form.setData('student_id', e.target.value)}
                                className="mt-1 block w-full border-gray-300 focus:border-sky-500 focus:ring-sky-500 rounded-md shadow-sm text-sm disabled:bg-slate-100"
                            >
                                <option value="">-- Pilih Siswa --</option>
                                {students.map((st) => (
                                    <option key={st.id} value={st.id}>
                                        {st.name} ({st.learning_type === 'homeschooling' ? 'Homeschooling' : 'Reguler'})
                                    </option>
                                ))}
                            </select>
                            <InputError message={form.errors.student_id} className="mt-1" />
                        </div>

                        <div>
                            <InputLabel htmlFor="m_mentor_id" value="Guru Pembimbing (Mentor) *" />
                            <select
                                id="m_mentor_id"
                                required
                                value={form.data.mentor_id}
                                onChange={(e) => form.setData('mentor_id', e.target.value)}
                                className="mt-1 block w-full border-gray-300 focus:border-sky-500 focus:ring-sky-500 rounded-md shadow-sm text-sm"
                            >
                                <option value="">-- Pilih Guru Mentor --</option>
                                {mentors.map((m) => (
                                    <option key={m.id} value={m.id}>
                                        {m.name} ({m.email})
                                    </option>
                                ))}
                            </select>
                            <InputError message={form.errors.mentor_id} className="mt-1" />
                        </div>
                    </div>

                    <div>
                        <InputLabel htmlFor="m_title" value="Topik / Agenda Konsultasi *" />
                        <TextInput
                            id="m_title"
                            type="text"
                            required
                            value={form.data.title}
                            onChange={(e) => form.setData('title', e.target.value)}
                            placeholder="Contoh: Evaluasi Progres IEP Bab Sains & Bimbingan Proyek Hidroponik Pekan Ini"
                            className="mt-1 block w-full"
                        />
                        <InputError message={form.errors.title} className="mt-1" />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                            <InputLabel htmlFor="m_session_date" value="Tanggal Sesi *" />
                            <TextInput
                                id="m_session_date"
                                type="date"
                                required
                                value={form.data.session_date}
                                onChange={(e) => form.setData('session_date', e.target.value)}
                                className="mt-1 block w-full"
                            />
                        </div>

                        <div>
                            <InputLabel htmlFor="m_start_time" value="Jam Mulai *" />
                            <TextInput
                                id="m_start_time"
                                type="time"
                                required
                                value={form.data.start_time}
                                onChange={(e) => form.setData('start_time', e.target.value)}
                                className="mt-1 block w-full"
                            />
                        </div>

                        <div>
                            <InputLabel htmlFor="m_end_time" value="Jam Selesai *" />
                            <TextInput
                                id="m_end_time"
                                type="time"
                                required
                                value={form.data.end_time}
                                onChange={(e) => form.setData('end_time', e.target.value)}
                                className="mt-1 block w-full"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <InputLabel htmlFor="m_session_type" value="Metode Pertemuan *" />
                            <select
                                id="m_session_type"
                                value={form.data.session_type}
                                onChange={(e) =>
                                    form.setData('session_type', e.target.value as MentoringSessionType)
                                }
                                className="mt-1 block w-full border-gray-300 focus:border-sky-500 focus:ring-sky-500 rounded-md shadow-sm text-sm"
                            >
                                <option value="daring">Daring (Online Meeting Video Call)</option>
                                <option value="luring">Luring (Tatap Muka di Sekolah/Sentra)</option>
                            </select>
                        </div>

                        <div>
                            <InputLabel htmlFor="m_status" value="Status Sesi *" />
                            <select
                                id="m_status"
                                value={form.data.status}
                                onChange={(e) =>
                                    form.setData('status', e.target.value as MentoringSessionStatus)
                                }
                                className="mt-1 block w-full border-gray-300 focus:border-sky-500 focus:ring-sky-500 rounded-md shadow-sm text-sm"
                            >
                                <option value="dijadwalkan">Dijadwalkan</option>
                                <option value="berlangsung">Sedang Berlangsung</option>
                                <option value="selesai">Selesai</option>
                                <option value="dibatalkan">Dibatalkan</option>
                            </select>
                        </div>
                    </div>

                    {form.data.session_type === 'daring' ? (
                        <div>
                            <InputLabel htmlFor="m_meeting_link" value="Tautan Video Call (Google Meet / Zoom)" />
                            <TextInput
                                id="m_meeting_link"
                                type="url"
                                value={form.data.meeting_link}
                                onChange={(e) => form.setData('meeting_link', e.target.value)}
                                placeholder="https://meet.google.com/... atau https://zoom.us/j/..."
                                className="mt-1 block w-full"
                            />
                        </div>
                    ) : (
                        <div>
                            <InputLabel htmlFor="m_location" value="Lokasi Ruang Pertemuan" />
                            <TextInput
                                id="m_location"
                                type="text"
                                value={form.data.location}
                                onChange={(e) => form.setData('location', e.target.value)}
                                placeholder="Contoh: Ruang Konseling Gedung B Lt. 2 atau Sentra Belajar Homeschooling"
                                className="mt-1 block w-full"
                            />
                        </div>
                    )}

                    <div>
                        <InputLabel htmlFor="m_student_notes" value="Persiapan / Catatan Pertanyaan Siswa atau Wali Murid" />
                        <textarea
                            id="m_student_notes"
                            rows={3}
                            value={form.data.student_notes}
                            onChange={(e) => form.setData('student_notes', e.target.value)}
                            placeholder="Tuliskan daftar pertanyaan atau materi yang ingin didiskusikan dengan mentor..."
                            className="mt-1 block w-full border-gray-300 focus:border-sky-500 focus:ring-sky-500 rounded-md shadow-sm text-sm"
                        />
                    </div>

                    <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                        <SecondaryButton onClick={() => setIsCreateModalOpen(false)}>
                            Batal
                        </SecondaryButton>
                        <PrimaryButton
                            disabled={form.processing}
                            className="bg-sky-600 hover:bg-sky-700"
                        >
                            {form.processing ? 'Menyimpan...' : editingSession ? 'Perbarui Jadwal' : 'Simpan Jadwal Sesi'}
                        </PrimaryButton>
                    </div>
                </form>
            </Modal>

            {/* Modal Delete Confirmation */}
            <Modal show={!!deletingSession} onClose={() => setDeletingSession(null)} maxWidth="md">
                <div className="p-6 space-y-4">
                    <div className="flex items-center gap-3 text-rose-600">
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                        </svg>
                        <h3 className="text-lg font-bold text-slate-900">
                            Konfirmasi Hapus Sesi Mentoring
                        </h3>
                    </div>
                    <p className="text-sm text-slate-600">
                        Apakah Anda yakin ingin membatalkan dan menghapus sesi konsultasi{' '}
                        <strong className="text-slate-900 font-semibold">
                            "{deletingSession?.title}"
                        </strong>
                        ? Data notula dan riwayat kehadiran sesi ini akan terhapus.
                    </p>
                    <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                        <SecondaryButton onClick={() => setDeletingSession(null)}>
                            Batal
                        </SecondaryButton>
                        <DangerButton onClick={handleDelete}>
                            Ya, Hapus Sesi
                        </DangerButton>
                    </div>
                </div>
            </Modal>
        </AuthenticatedLayout>
    );
}
