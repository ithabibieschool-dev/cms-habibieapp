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
    IepItem,
    IepStats,
    IepStatus,
    LearningStyle,
    PageProps,
    PaginatedData,
    Semester,
    Student,
    Subject,
    User,
} from '@/types';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { FormEventHandler, useState } from 'react';

interface Props {
    ieps: PaginatedData<IepItem>;
    stats: IepStats;
    filters: {
        search?: string;
        status?: string;
        learning_style?: string;
    };
    students: Student[];
    academicYears: AcademicYear[];
    semesters: Semester[];
    mentors: User[];
    subjects: Subject[];
}

export default function IepIndex({
    ieps,
    stats,
    filters,
    students,
    academicYears,
    semesters,
    mentors,
}: Props) {
    const { flash, activeTemplate } = usePage<PageProps>().props;
    const isFm27 = activeTemplate?.slug === 'fm27' || activeTemplate?.layout_shell === 'dual-topbar-widescreen';
    const [dismissFlash, setDismissFlash] = useState(false);

    // Filters
    const [search, setSearch] = useState(filters.search || '');
    const [statusFilter, setStatusFilter] = useState(filters.status || '');
    const [styleFilter, setStyleFilter] = useState(filters.learning_style || '');

    // Modal Create / Edit IEP
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [editingIep, setEditingIep] = useState<IepItem | null>(null);

    // Modal Delete Confirmation
    const [deletingIep, setDeletingIep] = useState<IepItem | null>(null);

    const form = useForm({
        student_id: '' as string | number,
        academic_year_id: (academicYears.find((y) => y.is_active)?.id || '') as string | number,
        semester_id: (semesters.find((s) => s.is_active)?.id || '') as string | number,
        mentor_id: '' as string | number,
        learning_style: 'campuran' as LearningStyle,
        curriculum_focus: '',
        strengths: '',
        challenges: '',
        accommodations: '',
        parent_notes: '',
        review_date: '',
        status: 'aktif' as IepStatus,
    });

    const handleFilter = (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        router.get(
            route('ieps.index'),
            {
                search: search || undefined,
                status: statusFilter || undefined,
                learning_style: styleFilter || undefined,
            },
            { preserveState: true }
        );
    };

    const handleResetFilter = () => {
        setSearch('');
        setStatusFilter('');
        setStyleFilter('');
        router.get(route('ieps.index'));
    };

    const openCreateModal = () => {
        setEditingIep(null);
        form.clearErrors();
        form.setData({
            student_id: '',
            academic_year_id: academicYears.find((y) => y.is_active)?.id || '',
            semester_id: semesters.find((s) => s.is_active)?.id || '',
            mentor_id: '',
            learning_style: 'campuran',
            curriculum_focus: '',
            strengths: '',
            challenges: '',
            accommodations: '',
            parent_notes: '',
            review_date: '',
            status: 'aktif',
        });
        setIsCreateModalOpen(true);
    };

    const openEditModal = (item: IepItem) => {
        setEditingIep(item);
        form.clearErrors();
        form.setData({
            student_id: item.student_id,
            academic_year_id: item.academic_year_id || '',
            semester_id: item.semester_id || '',
            mentor_id: item.mentor_id || '',
            learning_style: item.learning_style,
            curriculum_focus: item.curriculum_focus || '',
            strengths: item.strengths || '',
            challenges: item.challenges || '',
            accommodations: item.accommodations || '',
            parent_notes: item.parent_notes || '',
            review_date: item.review_date ? item.review_date.substring(0, 10) : '',
            status: item.status,
        });
        setIsCreateModalOpen(true);
    };

    const handleSubmit: FormEventHandler = (e) => {
        e.preventDefault();
        if (editingIep) {
            form.put(route('ieps.update', editingIep.id), {
                onSuccess: () => {
                    setIsCreateModalOpen(false);
                    setEditingIep(null);
                    setDismissFlash(false);
                },
            });
        } else {
            form.post(route('ieps.store'), {
                onSuccess: () => {
                    setIsCreateModalOpen(false);
                    setDismissFlash(false);
                },
            });
        }
    };

    const handleDelete = () => {
        if (!deletingIep) return;
        router.delete(route('ieps.destroy', deletingIep.id), {
            onSuccess: () => {
                setDeletingIep(null);
                setDismissFlash(false);
            },
        });
    };

    const getLearningStyleBadge = (style: LearningStyle) => {
        switch (style) {
            case 'visual':
                return { label: 'Visual (Spasial/Gambar)', color: 'bg-purple-100 text-purple-800 border-purple-200' };
            case 'auditori':
                return { label: 'Auditori (Mendengar/Diskusi)', color: 'bg-blue-100 text-blue-800 border-blue-200' };
            case 'kinestetik':
                return { label: 'Kinestetik (Praktik/Gerak)', color: 'bg-amber-100 text-amber-800 border-amber-200' };
            case 'baca_tulis':
                return { label: 'Baca & Tulis (Verbal)', color: 'bg-emerald-100 text-emerald-800 border-emerald-200' };
            default:
                return { label: 'Campuran (Multimodal)', color: 'bg-slate-100 text-slate-800 border-slate-200' };
        }
    };

    const getStatusBadge = (status: IepStatus) => {
        switch (status) {
            case 'aktif':
                return 'bg-emerald-100 text-emerald-800 border-emerald-200';
            case 'ditinjau':
                return 'bg-amber-100 text-amber-800 border-amber-200';
            case 'selesai':
                return 'bg-blue-100 text-blue-800 border-blue-200';
            default:
                return 'bg-slate-100 text-slate-700 border-slate-200';
        }
    };

    return (
        <AuthenticatedLayout
            header={
                isFm27 ? undefined : (
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-teal-600 mb-1">
                            <span>Homeschooling & Pendidikan Inklusif</span>
                        </div>
                        <h2 className="text-xl font-bold leading-tight text-gray-900">
                            Rencana Pendidikan Individual (IEP)
                        </h2>
                        <p className="mt-1 text-xs text-gray-500">
                            Kelola pemetaan gaya belajar, fokus kurikulum adaptif, dan target capaian personal setiap siswa mandiri.
                        </p>
                    </div>

                    <PrimaryButton
                        onClick={openCreateModal}
                        className="bg-teal-600 hover:bg-teal-700 focus:bg-teal-700 active:bg-teal-800 inline-flex items-center gap-2 self-start md:self-auto text-xs"
                    >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                        </svg>
                        Susun Dokumen IEP Baru
                    </PrimaryButton>
                </div>
                )
            }
        >
            <Head title="Rencana Pendidikan Individual (IEP)" />

            <div className={isFm27 ? 'flex-1 flex flex-col gap-2 min-h-0 h-full overflow-y-auto pr-0.5 select-none' : 'py-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6'}>
                {isFm27 && (
                    <div className="fm-panel p-2 shrink-0 flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] font-extrabold text-teal-700 uppercase">
                            🧩 RENCANA PENDIDIKAN INDIVIDUAL (IEP)
                        </span>
                        <button
                            type="button"
                            onClick={openCreateModal}
                            className="px-2.5 py-1 rounded-sm bg-teal-600 text-white text-[11px] font-bold hover:bg-teal-700 transition"
                        >
                            + Susun Dokumen IEP
                        </button>
                    </div>
                )}
                {/* Flash Notice */}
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
                            Total Dokumen IEP
                        </span>
                        <div className="text-2xl font-bold text-slate-900">
                            {stats.total_ieps}
                        </div>
                        <p className="text-[11px] text-slate-400">
                            {stats.students_with_iep} Siswa terpetakan
                        </p>
                    </div>

                    <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-1">
                        <span className="text-xs font-medium text-emerald-600 uppercase tracking-wider">
                            IEP Aktif Berjalan
                        </span>
                        <div className="text-2xl font-bold text-emerald-700">
                            {stats.active_ieps}
                        </div>
                        <p className="text-[11px] text-emerald-600">
                            Sedang dipandu mentor
                        </p>
                    </div>

                    <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-1">
                        <span className="text-xs font-medium text-amber-600 uppercase tracking-wider">
                            Perlu Evaluasi / Review
                        </span>
                        <div className="text-2xl font-bold text-amber-600">
                            {stats.review_ieps}
                        </div>
                        <p className="text-[11px] text-amber-600">
                            Jadwal review berkala
                        </p>
                    </div>

                    <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-1">
                        <span className="text-xs font-medium text-teal-600 uppercase tracking-wider">
                            Ketercapaian Sasaran
                        </span>
                        <div className="text-2xl font-bold text-teal-700">
                            {stats.goal_achievement_rate}%
                        </div>
                        <p className="text-[11px] text-teal-600">
                            {stats.achieved_goals} Target tuntas
                        </p>
                    </div>
                </div>

                {/* Filter Bar */}
                <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
                    <form onSubmit={handleFilter} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
                        <div className="md:col-span-5">
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Cari nama siswa atau NISN..."
                                className="w-full text-sm rounded-xl border-slate-200 focus:border-teal-500 focus:ring-teal-500"
                            />
                        </div>

                        <div className="md:col-span-3">
                            <select
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                                className="w-full text-sm rounded-xl border-slate-200 focus:border-teal-500 focus:ring-teal-500"
                            >
                                <option value="">Semua Status IEP</option>
                                <option value="draft">Draft</option>
                                <option value="aktif">Aktif Berjalan</option>
                                <option value="ditinjau">Sedang Ditinjau</option>
                                <option value="selesai">Selesai</option>
                            </select>
                        </div>

                        <div className="md:col-span-2">
                            <select
                                value={styleFilter}
                                onChange={(e) => setStyleFilter(e.target.value)}
                                className="w-full text-sm rounded-xl border-slate-200 focus:border-teal-500 focus:ring-teal-500"
                            >
                                <option value="">Semua Gaya Belajar</option>
                                <option value="visual">Visual</option>
                                <option value="auditori">Auditori</option>
                                <option value="kinestetik">Kinestetik</option>
                                <option value="baca_tulis">Baca / Tulis</option>
                                <option value="campuran">Campuran</option>
                            </select>
                        </div>

                        <div className="md:col-span-2 flex items-center gap-2">
                            <PrimaryButton type="submit" className="w-full justify-center bg-teal-600 hover:bg-teal-700">
                                Filter
                            </PrimaryButton>
                            {(search || statusFilter || styleFilter) && (
                                <SecondaryButton onClick={handleResetFilter} className="px-3" title="Reset Filter">
                                    ✕
                                </SecondaryButton>
                            )}
                        </div>
                    </form>
                </div>

                {/* Table of IEPs */}
                <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-sm">
                            <thead>
                                <tr className="bg-slate-50/70 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                                    <th className="py-3.5 px-4">Siswa Homeschooling</th>
                                    <th className="py-3.5 px-4">Gaya Belajar</th>
                                    <th className="py-3.5 px-4">Fokus Kurikulum</th>
                                    <th className="py-3.5 px-4">Mentor / Pembimbing</th>
                                    <th className="py-3.5 px-4 text-center">Sasaran Target</th>
                                    <th className="py-3.5 px-4">Status</th>
                                    <th className="py-3.5 px-4 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {ieps.data.length === 0 ? (
                                    <tr>
                                        <td colSpan={7} className="py-12 text-center text-slate-400">
                                            <svg className="w-10 h-10 mx-auto text-slate-300 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                            </svg>
                                            <p className="text-sm font-medium">Belum ada dokumen IEP yang sesuai dengan kriteria.</p>
                                            <button
                                                type="button"
                                                onClick={openCreateModal}
                                                className="mt-2 text-xs text-teal-600 font-semibold hover:underline"
                                            >
                                                + Susun Dokumen IEP Pertama
                                            </button>
                                        </td>
                                    </tr>
                                ) : (
                                    ieps.data.map((item) => {
                                        const styleBadge = getLearningStyleBadge(item.learning_style);
                                        const statusBadge = getStatusBadge(item.status);
                                        return (
                                            <tr key={item.id} className="hover:bg-slate-50/60 transition">
                                                <td className="py-3.5 px-4">
                                                    <div className="font-semibold text-slate-900">
                                                        {item.student?.name}
                                                    </div>
                                                    <div className="text-xs text-slate-400">
                                                        NISN: {item.student?.nisn || '-'} • {item.student?.learning_type === 'homeschooling' ? 'Homeschooling' : 'Reguler'}
                                                    </div>
                                                </td>

                                                <td className="py-3.5 px-4">
                                                    <span className={`inline-block px-2.5 py-1 text-xs font-semibold rounded-lg border ${styleBadge.color}`}>
                                                        {styleBadge.label}
                                                    </span>
                                                </td>

                                                <td className="py-3.5 px-4">
                                                    <div className="text-slate-800 text-xs font-medium max-w-xs truncate">
                                                        {item.curriculum_focus || 'Kurikulum Fleksibel / Terpadu'}
                                                    </div>
                                                    <div className="text-[11px] text-slate-400">
                                                        {item.academic_year?.name} {item.semester?.name ? `(${item.semester.name})` : ''}
                                                    </div>
                                                </td>

                                                <td className="py-3.5 px-4">
                                                    <div className="text-xs font-medium text-slate-800">
                                                        {item.mentor?.name || 'Belum Ditugaskan'}
                                                    </div>
                                                </td>

                                                <td className="py-3.5 px-4 text-center">
                                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-teal-50 text-teal-700 border border-teal-200">
                                                        {item.goals_count || 0} Target
                                                    </span>
                                                </td>

                                                <td className="py-3.5 px-4">
                                                    <span className={`inline-block px-2.5 py-0.5 text-xs font-bold rounded-full border uppercase tracking-wider ${statusBadge}`}>
                                                        {item.status}
                                                    </span>
                                                </td>

                                                <td className="py-3.5 px-4 text-right">
                                                    <div className="inline-flex items-center gap-1.5">
                                                        <Link
                                                            href={route('ieps.show', item.id)}
                                                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-teal-50 text-teal-700 hover:bg-teal-100 font-semibold text-xs transition"
                                                        >
                                                            Buka IEP
                                                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                                                            </svg>
                                                        </Link>
                                                        <button
                                                            type="button"
                                                            onClick={() => openEditModal(item)}
                                                            className="p-1.5 text-slate-400 hover:text-teal-600 hover:bg-slate-100 rounded-lg transition"
                                                            title="Edit Dokumen"
                                                        >
                                                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                                                            </svg>
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => setDeletingIep(item)}
                                                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-slate-100 rounded-lg transition"
                                                            title="Hapus Dokumen"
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
                    {ieps.links && ieps.links.length > 3 && (
                        <div className="p-4 border-t border-slate-100 flex items-center justify-between">
                            <div className="text-xs text-slate-500">
                                Menampilkan {ieps.from || 0} - {ieps.to || 0} dari {ieps.total} dokumen
                            </div>
                            <div className="flex items-center gap-1">
                                {ieps.links.map((lnk, idx) => (
                                    <Link
                                        key={idx}
                                        href={lnk.url || '#'}
                                        preserveScroll
                                        dangerouslySetInnerHTML={{ __html: lnk.label }}
                                        className={`px-3 py-1.5 text-xs rounded-lg transition ${
                                            lnk.active
                                                ? 'bg-teal-600 text-white font-bold'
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

            {/* Modal Tambah / Edit IEP */}
            <Modal show={isCreateModalOpen} onClose={() => setIsCreateModalOpen(false)} maxWidth="2xl">
                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                        <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                            <svg className="w-5 h-5 text-teal-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                            {editingIep ? 'Edit Profil Rencana Belajar (IEP)' : 'Susun Rencana Pendidikan Individual (IEP)'}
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
                            <InputLabel htmlFor="student_id" value="Pilih Siswa *" />
                            <select
                                id="student_id"
                                required
                                disabled={!!editingIep}
                                value={form.data.student_id}
                                onChange={(e) => form.setData('student_id', e.target.value)}
                                className="mt-1 block w-full border-gray-300 focus:border-teal-500 focus:ring-teal-500 rounded-md shadow-sm text-sm disabled:bg-slate-100"
                            >
                                <option value="">-- Pilih Siswa Homeschooling --</option>
                                {students.map((st) => (
                                    <option key={st.id} value={st.id}>
                                        {st.name} ({st.learning_type === 'homeschooling' ? 'Homeschooling' : 'Reguler'})
                                    </option>
                                ))}
                            </select>
                            <InputError message={form.errors.student_id} className="mt-1" />
                        </div>

                        <div>
                            <InputLabel htmlFor="mentor_id" value="Mentor / Guru Pembimbing" />
                            <select
                                id="mentor_id"
                                value={form.data.mentor_id}
                                onChange={(e) => form.setData('mentor_id', e.target.value)}
                                className="mt-1 block w-full border-gray-300 focus:border-teal-500 focus:ring-teal-500 rounded-md shadow-sm text-sm"
                            >
                                <option value="">-- Pilih Guru Mentor --</option>
                                {mentors.map((m) => (
                                    <option key={m.id} value={m.id}>
                                        {m.name} ({m.email})
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                            <InputLabel htmlFor="academic_year_id" value="Tahun Ajaran" />
                            <select
                                id="academic_year_id"
                                value={form.data.academic_year_id}
                                onChange={(e) => form.setData('academic_year_id', e.target.value)}
                                className="mt-1 block w-full border-gray-300 focus:border-teal-500 focus:ring-teal-500 rounded-md shadow-sm text-sm"
                            >
                                <option value="">-- Pilih Tahun --</option>
                                {academicYears.map((ay) => (
                                    <option key={ay.id} value={ay.id}>
                                        {ay.name} {ay.is_active ? '(Aktif)' : ''}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <InputLabel htmlFor="semester_id" value="Semester" />
                            <select
                                id="semester_id"
                                value={form.data.semester_id}
                                onChange={(e) => form.setData('semester_id', e.target.value)}
                                className="mt-1 block w-full border-gray-300 focus:border-teal-500 focus:ring-teal-500 rounded-md shadow-sm text-sm"
                            >
                                <option value="">-- Pilih Semester --</option>
                                {semesters.map((s) => (
                                    <option key={s.id} value={s.id}>
                                        {s.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <InputLabel htmlFor="status" value="Status Dokumen *" />
                            <select
                                id="status"
                                value={form.data.status}
                                onChange={(e) => form.setData('status', e.target.value as IepStatus)}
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
                            <InputLabel htmlFor="learning_style" value="Gaya Belajar Utama *" />
                            <select
                                id="learning_style"
                                value={form.data.learning_style}
                                onChange={(e) => form.setData('learning_style', e.target.value as LearningStyle)}
                                className="mt-1 block w-full border-gray-300 focus:border-teal-500 focus:ring-teal-500 rounded-md shadow-sm text-sm"
                            >
                                <option value="campuran">Campuran (Multimodal)</option>
                                <option value="visual">Visual (Grafis, Diagram, Video)</option>
                                <option value="auditori">Auditori (Mendengarkan, Diskusi, Cerita)</option>
                                <option value="kinestetik">Kinestetik (Eksperimen, Praktik, Gerak)</option>
                                <option value="baca_tulis">Baca & Tulis (Teks, Catatan Mandiri)</option>
                            </select>
                        </div>

                        <div>
                            <InputLabel htmlFor="curriculum_focus" value="Fokus / Pendekatan Kurikulum" />
                            <TextInput
                                id="curriculum_focus"
                                type="text"
                                value={form.data.curriculum_focus}
                                onChange={(e) => form.setData('curriculum_focus', e.target.value)}
                                placeholder="Contoh: Kurikulum Merdeka + Project Based Learning"
                                className="mt-1 block w-full"
                            />
                        </div>
                    </div>

                    <div>
                        <InputLabel htmlFor="strengths" value="Kekuatan, Minat Unggul & Potensi Siswa" />
                        <textarea
                            id="strengths"
                            rows={2}
                            value={form.data.strengths}
                            onChange={(e) => form.setData('strengths', e.target.value)}
                            placeholder="Contoh: Memiliki minat tinggi pada sains alam, sangat imajinatif dalam menggambar..."
                            className="mt-1 block w-full border-gray-300 focus:border-teal-500 focus:ring-teal-500 rounded-md shadow-sm text-sm"
                        />
                    </div>

                    <div>
                        <InputLabel htmlFor="challenges" value="Tantangan / Area Pengembangan / Kebutuhan Khusus" />
                        <textarea
                            id="challenges"
                            rows={2}
                            value={form.data.challenges}
                            onChange={(e) => form.setData('challenges', e.target.value)}
                            placeholder="Contoh: Mudah bosan pada teks panjang berderet, butuh jeda fokus tiap 25 menit..."
                            className="mt-1 block w-full border-gray-300 focus:border-teal-500 focus:ring-teal-500 rounded-md shadow-sm text-sm"
                        />
                    </div>

                    <div>
                        <InputLabel htmlFor="accommodations" value="Akomodasi & Penyesuaian Belajar" />
                        <textarea
                            id="accommodations"
                            rows={2}
                            value={form.data.accommodations}
                            onChange={(e) => form.setData('accommodations', e.target.value)}
                            placeholder="Contoh: Penugasan fleksibel berupa proyek presentasi video atau mindmap grafis..."
                            className="mt-1 block w-full border-gray-300 focus:border-teal-500 focus:ring-teal-500 rounded-md shadow-sm text-sm"
                        />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <InputLabel htmlFor="review_date" value="Tanggal Evaluasi / Review Berkala" />
                            <TextInput
                                id="review_date"
                                type="date"
                                value={form.data.review_date}
                                onChange={(e) => form.setData('review_date', e.target.value)}
                                className="mt-1 block w-full"
                            />
                        </div>

                        <div>
                            <InputLabel htmlFor="parent_notes" value="Catatan Orang Tua / Wali" />
                            <TextInput
                                id="parent_notes"
                                type="text"
                                value={form.data.parent_notes}
                                onChange={(e) => form.setData('parent_notes', e.target.value)}
                                placeholder="Harapan atau kesepakatan bersama orang tua"
                                className="mt-1 block w-full"
                            />
                        </div>
                    </div>

                    <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                        <SecondaryButton onClick={() => setIsCreateModalOpen(false)}>
                            Batal
                        </SecondaryButton>
                        <PrimaryButton
                            disabled={form.processing}
                            className="bg-teal-600 hover:bg-teal-700"
                        >
                            {form.processing ? 'Menyimpan...' : editingIep ? 'Perbarui IEP' : 'Simpan Dokumen IEP'}
                        </PrimaryButton>
                    </div>
                </form>
            </Modal>

            {/* Modal Delete Confirmation */}
            <Modal show={!!deletingIep} onClose={() => setDeletingIep(null)} maxWidth="md">
                <div className="p-6 space-y-4">
                    <div className="flex items-center gap-3 text-rose-600">
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                        </svg>
                        <h3 className="text-lg font-bold text-slate-900">
                            Konfirmasi Hapus IEP
                        </h3>
                    </div>
                    <p className="text-sm text-slate-600">
                        Apakah Anda yakin ingin menghapus dokumen IEP siswa{' '}
                        <strong className="text-slate-900 font-semibold">
                            {deletingIep?.student?.name}
                        </strong>
                        ? Seluruh target sasaran dan riwayat bukti capaian di dalamnya akan terhapus.
                    </p>
                    <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                        <SecondaryButton onClick={() => setDeletingIep(null)}>
                            Batal
                        </SecondaryButton>
                        <DangerButton onClick={handleDelete}>
                            Ya, Hapus Dokumen IEP
                        </DangerButton>
                    </div>
                </div>
            </Modal>
        </AuthenticatedLayout>
    );
}
