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
    IepGoalItem,
    PageProps,
    PaginatedData,
    PortfolioCategory,
    PortfolioMediaType,
    PortfolioStats,
    PortfolioStatus,
    Student,
    StudentPortfolioItem,
    Subject,
} from '@/types';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import React, { FormEventHandler, useState } from 'react';

interface Props {
    portfolios: PaginatedData<StudentPortfolioItem>;
    stats: PortfolioStats;
    filters: {
        search?: string;
        student_id?: string;
        category?: string;
        status?: string;
        is_featured?: string;
    };
    students: Student[];
    academicYears: AcademicYear[];
    subjects: Subject[];
    iepGoals: IepGoalItem[];
}

export default function PortfolioIndex({
    portfolios,
    stats,
    filters,
    students,
    academicYears,
    subjects,
    iepGoals,
}: Props) {
    const { flash, activeTemplate } = usePage<PageProps>().props;
    const isFm27 = activeTemplate?.slug === 'fm27' || activeTemplate?.layout_shell === 'dual-topbar-widescreen';
    const [dismissFlash, setDismissFlash] = useState(false);

    // Filters
    const [search, setSearch] = useState(filters.search || '');
    const [studentFilter, setStudentFilter] = useState(filters.student_id || '');
    const [categoryFilter, setCategoryFilter] = useState(filters.category || '');
    const [statusFilter, setStatusFilter] = useState(filters.status || '');

    // Modal Create / Edit
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState<StudentPortfolioItem | null>(null);

    // Modal Delete Confirmation
    const [deletingItem, setDeletingItem] = useState<StudentPortfolioItem | null>(null);

    const form = useForm({
        student_id: '' as string | number,
        academic_year_id: (academicYears.find((y) => y.is_active)?.id || '') as string | number,
        subject_id: '' as string | number,
        iep_goal_id: '' as string | number,
        title: '',
        category: 'proyek_sains' as PortfolioCategory,
        activity_date: new Date().toISOString().substring(0, 10),
        description: '',
        reflection: '',
        media_type: 'gambar' as PortfolioMediaType,
        media_url: '',
        file: null as File | null,
        status: 'diserahkan' as PortfolioStatus,
        is_featured: false,
    });

    const handleFilter = (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        router.get(
            route('portfolios.index'),
            {
                search: search || undefined,
                student_id: studentFilter || undefined,
                category: categoryFilter || undefined,
                status: statusFilter || undefined,
            },
            { preserveState: true }
        );
    };

    const handleResetFilter = () => {
        setSearch('');
        setStudentFilter('');
        setCategoryFilter('');
        setStatusFilter('');
        router.get(route('portfolios.index'));
    };

    const openCreateModal = () => {
        setEditingItem(null);
        form.clearErrors();
        form.setData({
            student_id: '',
            academic_year_id: academicYears.find((y) => y.is_active)?.id || '',
            subject_id: '',
            iep_goal_id: '',
            title: '',
            category: 'proyek_sains',
            activity_date: new Date().toISOString().substring(0, 10),
            description: '',
            reflection: '',
            media_type: 'gambar',
            media_url: '',
            file: null,
            status: 'diserahkan',
            is_featured: false,
        });
        setIsCreateModalOpen(true);
    };

    const openEditModal = (item: StudentPortfolioItem, e: React.MouseEvent) => {
        e.stopPropagation();
        setEditingItem(item);
        form.clearErrors();
        form.setData({
            student_id: item.student_id,
            academic_year_id: item.academic_year_id || '',
            subject_id: item.subject_id || '',
            iep_goal_id: item.iep_goal_id || '',
            title: item.title,
            category: item.category,
            activity_date: item.activity_date ? item.activity_date.substring(0, 10) : '',
            description: item.description || '',
            reflection: item.reflection || '',
            media_type: item.media_type,
            media_url: item.media_url || '',
            file: null,
            status: item.status,
            is_featured: item.is_featured,
        });
        setIsCreateModalOpen(true);
    };

    const handleSubmit: FormEventHandler = (e) => {
        e.preventDefault();
        if (editingItem) {
            form.put(route('portfolios.update', editingItem.id), {
                onSuccess: () => {
                    setIsCreateModalOpen(false);
                    setEditingItem(null);
                    setDismissFlash(false);
                },
            });
        } else {
            form.post(route('portfolios.store'), {
                onSuccess: () => {
                    setIsCreateModalOpen(false);
                    setDismissFlash(false);
                },
            });
        }
    };

    const handleDelete = () => {
        if (!deletingItem) return;
        router.delete(route('portfolios.destroy', deletingItem.id), {
            onSuccess: () => {
                setDeletingItem(null);
                setDismissFlash(false);
            },
        });
    };

    const getCategoryBadge = (cat: PortfolioCategory) => {
        switch (cat) {
            case 'proyek_sains':
                return { label: 'Proyek Sains & Eksperimen', color: 'bg-emerald-100 text-emerald-800' };
            case 'karya_seni':
                return { label: 'Seni & Kreativitas', color: 'bg-pink-100 text-pink-800' };
            case 'literasi_menulis':
                return { label: 'Literasi & Menulis', color: 'bg-indigo-100 text-indigo-800' };
            case 'kegiatan_sosial':
                return { label: 'Sosial & Komunitas', color: 'bg-amber-100 text-amber-800' };
            case 'teknologi_coding':
                return { label: 'Teknologi & Coding', color: 'bg-blue-100 text-blue-800' };
            case 'keterampilan_hidup':
                return { label: 'Life Skills & Mandiri', color: 'bg-teal-100 text-teal-800' };
            case 'olahraga_kesehatan':
                return { label: 'Olahraga & Jasmani', color: 'bg-rose-100 text-rose-800' };
            default:
                return { label: cat, color: 'bg-slate-100 text-slate-800' };
        }
    };

    const getStatusBadge = (status: PortfolioStatus) => {
        switch (status) {
            case 'tervalidasi':
                return { label: 'Tervalidasi Mentor', color: 'bg-emerald-100 text-emerald-800 border-emerald-200' };
            case 'diserahkan':
                return { label: 'Menunggu Review', color: 'bg-blue-100 text-blue-800 border-blue-200' };
            case 'perlu_revisi':
                return { label: 'Perlu Revisi', color: 'bg-amber-100 text-amber-800 border-amber-200' };
            default:
                return { label: 'Draft', color: 'bg-slate-100 text-slate-700 border-slate-200' };
        }
    };

    return (
        <AuthenticatedLayout
            header={
                isFm27 ? undefined : (
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-rose-600 mb-1">
                            <span>E-Learning & Homeschooling</span>
                        </div>
                        <h2 className="text-xl font-bold leading-tight text-gray-900">
                            Log Portofolio Karya & Kegiatan Mandiri
                        </h2>
                        <p className="mt-1 text-xs text-gray-500">
                            Galeri showcase proyek otentik, catatan eksperimen sains, karya kreatif, dan validasi apresiasi pembimbing.
                        </p>
                    </div>

                    <PrimaryButton
                        onClick={openCreateModal}
                        className="bg-rose-600 hover:bg-rose-700 focus:bg-rose-700 active:bg-rose-800 inline-flex items-center gap-2 self-start md:self-auto text-xs"
                    >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                        </svg>
                        Unggah Karya Portofolio
                    </PrimaryButton>
                </div>
                )
            }
        >
            <Head title="Log Portofolio Karya Mandiri Siswa" />

            <div className={isFm27 ? 'flex-1 flex flex-col gap-2 min-h-0 h-full overflow-y-auto pr-0.5 select-none' : 'py-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6'}>
                {isFm27 && (
                    <div className="fm-panel p-2 shrink-0 flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] font-extrabold text-rose-700 uppercase">
                            🎨 LOG PORTOFOLIO KARYA &amp; KEGIATAN MANDIRI
                        </span>
                        <button
                            type="button"
                            onClick={openCreateModal}
                            className="px-2.5 py-1 rounded-sm bg-rose-600 text-white text-[11px] font-bold hover:bg-rose-700 transition"
                        >
                            + Unggah Karya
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
                            Total Karya Portofolio
                        </span>
                        <div className="text-2xl font-bold text-slate-900">
                            {stats.total}
                        </div>
                        <p className="text-[11px] text-slate-400">
                            Dokumentasi belajar mandiri
                        </p>
                    </div>

                    <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-1">
                        <span className="text-xs font-medium text-emerald-600 uppercase tracking-wider">
                            Tervalidasi Mentor
                        </span>
                        <div className="text-2xl font-bold text-emerald-700">
                            {stats.validated}
                        </div>
                        <p className="text-[11px] text-emerald-600">
                            Memenuhi indikator capaian
                        </p>
                    </div>

                    <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-1">
                        <span className="text-xs font-medium text-blue-600 uppercase tracking-wider">
                            Menunggu Review
                        </span>
                        <div className="text-2xl font-bold text-blue-700">
                            {stats.pending}
                        </div>
                        <p className="text-[11px] text-blue-600">
                            Perlu verifikasi guru
                        </p>
                    </div>

                    <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-1">
                        <span className="text-xs font-medium text-amber-600 uppercase tracking-wider">
                            Karya Pilihan (Featured)
                        </span>
                        <div className="text-2xl font-bold text-amber-600">
                            {stats.featured}
                        </div>
                        <p className="text-[11px] text-amber-600">
                            Disorot di showcase terbaik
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
                                placeholder="Cari karya atau nama siswa..."
                                className="w-full text-sm rounded-xl border-slate-200 focus:border-rose-500 focus:ring-rose-500"
                            />
                        </div>

                        <div className="lg:col-span-3">
                            <select
                                value={studentFilter}
                                onChange={(e) => setStudentFilter(e.target.value)}
                                className="w-full text-sm rounded-xl border-slate-200 focus:border-rose-500 focus:ring-rose-500"
                            >
                                <option value="">Semua Siswa</option>
                                {students.map((st) => (
                                    <option key={st.id} value={st.id}>
                                        {st.name} ({st.learning_type === 'homeschooling' ? 'Homeschooling' : 'Reguler'})
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="lg:col-span-2">
                            <select
                                value={categoryFilter}
                                onChange={(e) => setCategoryFilter(e.target.value)}
                                className="w-full text-sm rounded-xl border-slate-200 focus:border-rose-500 focus:ring-rose-500"
                            >
                                <option value="">Semua Kategori</option>
                                <option value="proyek_sains">Proyek Sains</option>
                                <option value="karya_seni">Karya Seni</option>
                                <option value="literasi_menulis">Literasi Menulis</option>
                                <option value="kegiatan_sosial">Kegiatan Sosial</option>
                                <option value="teknologi_coding">Teknologi & Coding</option>
                                <option value="keterampilan_hidup">Life Skills</option>
                                <option value="olahraga_kesehatan">Olahraga</option>
                            </select>
                        </div>

                        <div className="lg:col-span-2">
                            <select
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                                className="w-full text-sm rounded-xl border-slate-200 focus:border-rose-500 focus:ring-rose-500"
                            >
                                <option value="">Semua Status</option>
                                <option value="tervalidasi">Tervalidasi</option>
                                <option value="diserahkan">Menunggu Review</option>
                                <option value="perlu_revisi">Perlu Revisi</option>
                                <option value="draft">Draft</option>
                            </select>
                        </div>

                        <div className="lg:col-span-1 flex items-center gap-1.5">
                            <PrimaryButton type="submit" className="w-full justify-center bg-rose-600 hover:bg-rose-700">
                                Cari
                            </PrimaryButton>
                            {(search || studentFilter || categoryFilter || statusFilter) && (
                                <SecondaryButton onClick={handleResetFilter} className="px-2.5" title="Reset">
                                    ✕
                                </SecondaryButton>
                            )}
                        </div>
                    </form>
                </div>

                {/* Portfolio Showcase Grid (3 Kolom) */}
                {portfolios.data.length === 0 ? (
                    <div className="bg-white rounded-2xl p-12 text-center text-slate-400 border border-slate-200">
                        <svg className="w-12 h-12 mx-auto text-slate-300 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        <p className="text-sm font-medium">Belum ada karya portofolio yang sesuai dengan filter.</p>
                        <button
                            type="button"
                            onClick={openCreateModal}
                            className="mt-2 text-xs text-rose-600 font-semibold hover:underline"
                        >
                            + Unggah Karya Portofolio Pertama
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {portfolios.data.map((item) => {
                            const catBadge = getCategoryBadge(item.category);
                            const statBadge = getStatusBadge(item.status);
                            return (
                                <div
                                    key={item.id}
                                    className="bg-white rounded-2xl border border-slate-200/80 hover:border-rose-300 shadow-sm overflow-hidden flex flex-col transition group hover:shadow-md"
                                >
                                    {/* Thumbnail Preview Area */}
                                    <div className="h-44 bg-slate-900 relative overflow-hidden flex items-center justify-center">
                                        {item.media_path ? (
                                            <img
                                                src={`/storage/${item.media_path}`}
                                                alt={item.title}
                                                className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                                            />
                                        ) : item.media_url ? (
                                            <div className="text-center p-4 text-white space-y-1">
                                                <svg className="w-10 h-10 mx-auto text-rose-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                </svg>
                                                <span className="text-xs text-slate-300 block truncate max-w-[220px]">
                                                    {item.media_url}
                                                </span>
                                            </div>
                                        ) : (
                                            <div className="text-center text-slate-400 p-4">
                                                <svg className="w-10 h-10 mx-auto text-slate-600 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                                </svg>
                                                <span className="text-xs">Dokumentasi Teks/Jurnal</span>
                                            </div>
                                        )}

                                        {/* Featured Tag */}
                                        {item.is_featured && (
                                            <span className="absolute top-3 left-3 bg-amber-400 text-amber-950 px-2 py-0.5 rounded-md text-[10px] font-bold shadow-sm flex items-center gap-1">
                                                ★ Pilihan Unggulan
                                            </span>
                                        )}

                                        {/* Status Badge Tag */}
                                        <span className={`absolute top-3 right-3 px-2 py-0.5 rounded-md text-[10px] font-bold shadow-sm ${statBadge.color}`}>
                                            {statBadge.label}
                                        </span>
                                    </div>

                                    {/* Body Content */}
                                    <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                                        <div className="space-y-1.5">
                                            <div className="flex items-center justify-between text-xs text-slate-400">
                                                <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${catBadge.color}`}>
                                                    {catBadge.label}
                                                </span>
                                                <span>{item.activity_date ? item.activity_date.substring(0, 10) : ''}</span>
                                            </div>

                                            <Link
                                                href={route('portfolios.show', item.id)}
                                                className="text-base font-bold text-slate-900 group-hover:text-rose-600 transition line-clamp-1"
                                            >
                                                {item.title}
                                            </Link>

                                            <div className="text-xs text-slate-500 font-medium">
                                                Siswa: <strong className="text-slate-700">{item.student?.name}</strong>
                                                {item.subject && <span> • Mapel: {item.subject.name}</span>}
                                            </div>

                                            {item.description && (
                                                <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                                                    {item.description}
                                                </p>
                                            )}
                                        </div>

                                        {/* Teacher Feedback Peek */}
                                        {item.teacher_feedback && (
                                            <div className="p-2.5 bg-emerald-50/70 border border-emerald-100 rounded-xl text-[11px] text-emerald-900 line-clamp-2 italic">
                                                💬 Mentor: "{item.teacher_feedback}"
                                            </div>
                                        )}

                                        {/* Footer Actions */}
                                        <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                                            <Link
                                                href={route('portfolios.show', item.id)}
                                                className="text-xs font-semibold text-rose-600 hover:text-rose-700 inline-flex items-center gap-1"
                                            >
                                                Lihat Detail & Validasi
                                                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                                                </svg>
                                            </Link>

                                            <div className="flex items-center gap-1">
                                                <button
                                                    type="button"
                                                    onClick={(e) => openEditModal(item, e)}
                                                    className="p-1 rounded text-slate-400 hover:text-teal-600 hover:bg-slate-100"
                                                    title="Edit Karya"
                                                >
                                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                                                    </svg>
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        setDeletingItem(item);
                                                    }}
                                                    className="p-1 rounded text-slate-400 hover:text-rose-600 hover:bg-slate-100"
                                                    title="Hapus Karya"
                                                >
                                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                    </svg>
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}

                {/* Pagination */}
                {portfolios.links && portfolios.links.length > 3 && (
                    <div className="p-4 bg-white rounded-2xl border border-slate-100 flex items-center justify-between shadow-sm">
                        <div className="text-xs text-slate-500">
                            Menampilkan {portfolios.from || 0} - {portfolios.to || 0} dari {portfolios.total} karya
                        </div>
                        <div className="flex items-center gap-1">
                            {portfolios.links.map((lnk, idx) => (
                                <Link
                                    key={idx}
                                    href={lnk.url || '#'}
                                    preserveScroll
                                    dangerouslySetInnerHTML={{ __html: lnk.label }}
                                    className={`px-3 py-1.5 text-xs rounded-lg transition ${
                                        lnk.active
                                            ? 'bg-rose-600 text-white font-bold'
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

            {/* Modal Tambah / Edit Karya Portofolio */}
            <Modal show={isCreateModalOpen} onClose={() => setIsCreateModalOpen(false)} maxWidth="2xl">
                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                        <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                            <svg className="w-5 h-5 text-rose-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                            {editingItem ? 'Edit Karya Portofolio Mandiri' : 'Unggah Karya & Dokumentasi Mandiri Baru'}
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
                            <InputLabel htmlFor="p_student_id" value="Pilih Siswa *" />
                            <select
                                id="p_student_id"
                                required
                                disabled={!!editingItem}
                                value={form.data.student_id}
                                onChange={(e) => form.setData('student_id', e.target.value)}
                                className="mt-1 block w-full border-gray-300 focus:border-rose-500 focus:ring-rose-500 rounded-md shadow-sm text-sm disabled:bg-slate-100"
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
                            <InputLabel htmlFor="p_activity_date" value="Tanggal Aktivitas/Karya *" />
                            <TextInput
                                id="p_activity_date"
                                type="date"
                                required
                                value={form.data.activity_date}
                                onChange={(e) => form.setData('activity_date', e.target.value)}
                                className="mt-1 block w-full"
                            />
                        </div>
                    </div>

                    <div>
                        <InputLabel htmlFor="p_title" value="Judul Karya / Nama Kegiatan Mandiri *" />
                        <TextInput
                            id="p_title"
                            type="text"
                            required
                            value={form.data.title}
                            onChange={(e) => form.setData('title', e.target.value)}
                            placeholder="Contoh: Eksperimen Membuat Rangkaian Listrik Seri-Paralel dari Bahan Dapur"
                            className="mt-1 block w-full"
                        />
                        <InputError message={form.errors.title} className="mt-1" />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                            <InputLabel htmlFor="p_category" value="Kategori Proyek *" />
                            <select
                                id="p_category"
                                value={form.data.category}
                                onChange={(e) => form.setData('category', e.target.value as PortfolioCategory)}
                                className="mt-1 block w-full border-gray-300 focus:border-rose-500 focus:ring-rose-500 rounded-md shadow-sm text-sm"
                            >
                                <option value="proyek_sains">Proyek Sains</option>
                                <option value="karya_seni">Karya Seni</option>
                                <option value="literasi_menulis">Literasi Menulis</option>
                                <option value="kegiatan_sosial">Kegiatan Sosial</option>
                                <option value="teknologi_coding">Teknologi & Coding</option>
                                <option value="keterampilan_hidup">Life Skills</option>
                                <option value="olahraga_kesehatan">Olahraga</option>
                            </select>
                        </div>

                        <div>
                            <InputLabel htmlFor="p_subject_id" value="Mata Pelajaran Terkait" />
                            <select
                                id="p_subject_id"
                                value={form.data.subject_id}
                                onChange={(e) => form.setData('subject_id', e.target.value)}
                                className="mt-1 block w-full border-gray-300 focus:border-rose-500 focus:ring-rose-500 rounded-md shadow-sm text-sm"
                            >
                                <option value="">-- Umum / Lintas Mapel --</option>
                                {subjects.map((sub) => (
                                    <option key={sub.id} value={sub.id}>
                                        {sub.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <InputLabel htmlFor="p_media_type" value="Bentuk Dokumentasi *" />
                            <select
                                id="p_media_type"
                                value={form.data.media_type}
                                onChange={(e) => form.setData('media_type', e.target.value as PortfolioMediaType)}
                                className="mt-1 block w-full border-gray-300 focus:border-rose-500 focus:ring-rose-500 rounded-md shadow-sm text-sm"
                            >
                                <option value="gambar">Foto / Gambar Karya</option>
                                <option value="video">Video (YouTube / Cloud Link)</option>
                                <option value="dokumen">Dokumen Laporan (PDF)</option>
                                <option value="tautan_eksternal">Tautan Eksternal Web</option>
                            </select>
                        </div>
                    </div>

                    {/* Media File Upload or URL */}
                    {['gambar', 'dokumen'].includes(form.data.media_type) ? (
                        <div>
                            <InputLabel htmlFor="p_file" value="Unggah Berkas Foto / Dokumen Karya (Maks 20MB)" />
                            <input
                                id="p_file"
                                type="file"
                                accept={form.data.media_type === 'gambar' ? 'image/*' : '.pdf,.doc,.docx'}
                                onChange={(e) => form.setData('file', e.target.files ? e.target.files[0] : null)}
                                className="mt-1 block w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-rose-50 file:text-rose-700 hover:file:bg-rose-100 cursor-pointer"
                            />
                        </div>
                    ) : (
                        <div>
                            <InputLabel htmlFor="p_media_url" value="URL Video YouTube / Tautan Media Cloud *" />
                            <TextInput
                                id="p_media_url"
                                type="url"
                                value={form.data.media_url}
                                onChange={(e) => form.setData('media_url', e.target.value)}
                                placeholder="https://www.youtube.com/watch?v=... atau https://drive.google.com/..."
                                className="mt-1 block w-full"
                            />
                        </div>
                    )}

                    {/* Hubungkan Sasaran IEP */}
                    {iepGoals.length > 0 && (
                        <div>
                            <InputLabel htmlFor="p_iep_goal_id" value="Hubungkan dengan Target Capaian IEP Siswa (Opsional)" />
                            <select
                                id="p_iep_goal_id"
                                value={form.data.iep_goal_id}
                                onChange={(e) => form.setData('iep_goal_id', e.target.value)}
                                className="mt-1 block w-full border-gray-300 focus:border-rose-500 focus:ring-rose-500 rounded-md shadow-sm text-sm"
                            >
                                <option value="">-- Tidak Terikat Sasaran IEP Tertentu --</option>
                                {iepGoals.map((g) => (
                                    <option key={g.id} value={g.id}>
                                        [{g.category}] {g.title}
                                    </option>
                                ))}
                            </select>
                            <p className="text-[11px] text-slate-400 mt-1">
                                Jika tervalidasi, portofolio ini akan otomatis tercatat sebagai bukti pencapaian target IEP siswa.
                            </p>
                        </div>
                    )}

                    <div>
                        <InputLabel htmlFor="p_description" value="Deskripsi Kegiatan & Langkah Pembuatan" />
                        <textarea
                            id="p_description"
                            rows={3}
                            value={form.data.description}
                            onChange={(e) => form.setData('description', e.target.value)}
                            placeholder="Ceritakan proses pembuatan karya, alat & bahan, atau alur kegiatan..."
                            className="mt-1 block w-full border-gray-300 focus:border-rose-500 focus:ring-rose-500 rounded-md shadow-sm text-sm"
                        />
                    </div>

                    <div>
                        <InputLabel htmlFor="p_reflection" value="Refleksi Mandiri Siswa (Apa yang dipelajari)" />
                        <textarea
                            id="p_reflection"
                            rows={2}
                            value={form.data.reflection}
                            onChange={(e) => form.setData('reflection', e.target.value)}
                            placeholder="Contoh: Saya belajar bahwa tegangan baterai mempengaruhi kecerahan lampu. Tantangannya adalah..."
                            className="mt-1 block w-full border-gray-300 focus:border-rose-500 focus:ring-rose-500 rounded-md shadow-sm text-sm"
                        />
                    </div>

                    <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                        <label className="flex items-center gap-2 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={form.data.is_featured}
                                onChange={(e) => form.setData('is_featured', e.target.checked)}
                                className="rounded border-gray-300 text-rose-600 focus:ring-rose-500"
                            />
                            <span className="text-xs font-semibold text-slate-700">
                                Tandai sebagai Karya Unggulan (Showcase)
                            </span>
                        </label>

                        <div className="flex items-center gap-3">
                            <SecondaryButton onClick={() => setIsCreateModalOpen(false)}>
                                Batal
                            </SecondaryButton>
                            <PrimaryButton
                                disabled={form.processing}
                                className="bg-rose-600 hover:bg-rose-700"
                            >
                                {form.processing ? 'Menyimpan...' : editingItem ? 'Perbarui Karya' : 'Simpan Karya Portofolio'}
                            </PrimaryButton>
                        </div>
                    </div>
                </form>
            </Modal>

            {/* Modal Delete Confirmation */}
            <Modal show={!!deletingItem} onClose={() => setDeletingItem(null)} maxWidth="md">
                <div className="p-6 space-y-4">
                    <div className="flex items-center gap-3 text-rose-600">
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                        </svg>
                        <h3 className="text-lg font-bold text-slate-900">
                            Konfirmasi Hapus Portofolio
                        </h3>
                    </div>
                    <p className="text-sm text-slate-600">
                        Apakah Anda yakin ingin menghapus karya{' '}
                        <strong className="text-slate-900 font-semibold">
                            "{deletingItem?.title}"
                        </strong>
                        ? Berkas dokumentasi fisik yang terlampir juga akan dihapus permanen.
                    </p>
                    <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                        <SecondaryButton onClick={() => setDeletingItem(null)}>
                            Batal
                        </SecondaryButton>
                        <DangerButton onClick={handleDelete}>
                            Ya, Hapus Karya
                        </DangerButton>
                    </div>
                </div>
            </Modal>
        </AuthenticatedLayout>
    );
}
