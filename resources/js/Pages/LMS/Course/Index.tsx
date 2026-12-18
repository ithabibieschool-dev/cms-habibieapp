import DangerButton from '@/Components/DangerButton';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import {
    CourseStats,
    CourseTargetAudience,
    GradeLevel,
    LearningCourseItem,
    PageProps,
    PaginatedData,
    Subject,
} from '@/types';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { FormEventHandler, useState } from 'react';

interface Props {
    courses: PaginatedData<LearningCourseItem>;
    stats: CourseStats;
    subjects: Subject[];
    gradeLevels: GradeLevel[];
    filters: {
        search?: string;
        subject_id?: string;
        target_audience?: string;
    };
}

export default function CourseIndex({
    courses,
    stats,
    subjects,
    gradeLevels,
    filters,
}: Props) {
    const { flash, activeTemplate } = usePage<PageProps>().props;
    const isFm27 = activeTemplate?.slug === 'fm27' || activeTemplate?.layout_shell === 'dual-topbar-widescreen';
    const [dismissFlash, setDismissFlash] = useState(false);

    // Filters
    const [search, setSearch] = useState(filters.search || '');
    const [selectedSubject, setSelectedSubject] = useState(filters.subject_id || '');
    const [selectedAudience, setSelectedAudience] = useState(filters.target_audience || '');

    // Modals
    const [showModal, setShowModal] = useState(false);
    const [editingItem, setEditingItem] = useState<LearningCourseItem | null>(null);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [itemToDelete, setItemToDelete] = useState<LearningCourseItem | null>(null);

    // Form
    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm({
        subject_id: subjects[0]?.id || 0,
        grade_level_id: '' as string | number,
        title: '',
        description: '',
        target_audience: 'semua' as CourseTargetAudience,
        is_published: true,
    });

    const handleSearchSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        applyFilters(search, selectedSubject, selectedAudience);
    };

    const applyFilters = (searchVal: string, subjectVal: string, audienceVal: string) => {
        router.get(
            route('courses.index'),
            {
                search: searchVal || undefined,
                subject_id: subjectVal || undefined,
                target_audience: audienceVal || undefined,
            },
            {
                preserveState: true,
                preserveScroll: true,
            }
        );
    };

    const openCreateModal = () => {
        setEditingItem(null);
        clearErrors();
        setData({
            subject_id: subjects[0]?.id || 0,
            grade_level_id: '',
            title: '',
            description: '',
            target_audience: 'semua',
            is_published: true,
        });
        setShowModal(true);
    };

    const openEditModal = (item: LearningCourseItem) => {
        setEditingItem(item);
        clearErrors();
        setData({
            subject_id: item.subject_id,
            grade_level_id: item.grade_level_id || '',
            title: item.title,
            description: item.description || '',
            target_audience: item.target_audience,
            is_published: item.is_published,
        });
        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        setEditingItem(null);
        reset();
    };

    const handleSave: FormEventHandler = (e) => {
        e.preventDefault();
        if (editingItem) {
            put(route('courses.update', editingItem.id), {
                onSuccess: () => {
                    closeModal();
                    setDismissFlash(false);
                },
            });
        } else {
            post(route('courses.store'), {
                onSuccess: () => {
                    closeModal();
                    setDismissFlash(false);
                },
            });
        }
    };

    const openDeleteModal = (item: LearningCourseItem) => {
        setItemToDelete(item);
        setShowDeleteModal(true);
    };

    const handleDelete = () => {
        if (!itemToDelete) return;
        router.delete(route('courses.destroy', itemToDelete.id), {
            onSuccess: () => {
                setShowDeleteModal(false);
                setItemToDelete(null);
                setDismissFlash(false);
            },
        });
    };

    return (
        <AuthenticatedLayout
            header={
                isFm27 ? undefined : (
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h2 className="text-2xl font-bold leading-tight text-gray-900">
                            Jalur Belajar Mandiri (Self-Paced Courses)
                        </h2>
                        <p className="mt-1 text-sm text-gray-500">
                            Modul kurikulum bertahap dengan mekanisme gembok prasyarat bab untuk siswa homeschooling dan pembelajaran fleksibel.
                        </p>
                    </div>
                    <PrimaryButton onClick={openCreateModal} className="shadow-sm">
                        + Buat Jalur Kursus Baru
                    </PrimaryButton>
                </div>
                )
            }
        >
            <Head title="Jalur Belajar Mandiri (LMS)" />

            <div className={isFm27 ? 'flex-1 flex flex-col gap-2 min-h-0 h-full overflow-y-auto pr-0.5 select-none' : 'py-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6'}>
                {isFm27 && (
                    <div className="fm-panel p-2 shrink-0 flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] font-extrabold text-blue-700 uppercase">
                            🎓 JALUR BELAJAR MANDIRI (SELF-PACED COURSES)
                        </span>
                        <button
                            type="button"
                            onClick={openCreateModal}
                            className="px-2.5 py-1 rounded-sm bg-blue-600 text-white text-[11px] font-bold hover:bg-blue-700 transition"
                        >
                            + Buat Jalur Kursus
                        </button>
                    </div>
                )}
                {/* Flash Alert */}
                {flash?.success && !dismissFlash && (
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 shadow-sm flex items-start justify-between">
                        <div className="flex items-center gap-3">
                            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                                ✓
                            </span>
                            <p className="text-sm font-medium text-emerald-800">{flash.success}</p>
                        </div>
                        <button
                            onClick={() => setDismissFlash(true)}
                            className="text-emerald-500 hover:text-emerald-700 text-sm font-semibold"
                        >
                            ✕
                        </button>
                    </div>
                )}

                {/* Statistik Ringkas */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                        <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">Total Jalur Kursus</p>
                        <p className="mt-2 text-2xl font-black text-gray-900">{stats.total_courses}</p>
                        <span className="text-xs text-gray-400">Jalur belajar bertahap</span>
                    </div>
                    <div className="rounded-2xl border border-indigo-100 bg-indigo-50/50 p-5 shadow-sm">
                        <p className="text-xs font-semibold uppercase tracking-wider text-indigo-700">Total Bab Materi</p>
                        <p className="mt-2 text-2xl font-black text-indigo-900">{stats.total_topics}</p>
                        <span className="text-xs text-indigo-600">Bab dengan prasyarat</span>
                    </div>
                    <div className="rounded-2xl border border-purple-100 bg-purple-50/50 p-5 shadow-sm">
                        <p className="text-xs font-semibold uppercase tracking-wider text-purple-700">Khusus Homeschooling</p>
                        <p className="mt-2 text-2xl font-black text-purple-900">{stats.homeschooling_courses}</p>
                        <span className="text-xs text-purple-600">Pembelajaran mandiri</span>
                    </div>
                    <div className="rounded-2xl border border-emerald-100 bg-emerald-50/50 p-5 shadow-sm">
                        <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">Penyelesaian Bab</p>
                        <p className="mt-2 text-2xl font-black text-emerald-900">{stats.completed_progress_count}</p>
                        <span className="text-xs text-emerald-600">Bab telah dituntaskan</span>
                    </div>
                </div>

                {/* Filter and Search Bar */}
                <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600 mb-1.5">
                                Mata Pelajaran
                            </label>
                            <select
                                value={selectedSubject}
                                onChange={(e) => {
                                    setSelectedSubject(e.target.value);
                                    applyFilters(search, e.target.value, selectedAudience);
                                }}
                                className="w-full rounded-xl border-gray-300 text-xs focus:border-indigo-500 focus:ring-indigo-500 shadow-sm"
                            >
                                <option value="">Semua Mata Pelajaran</option>
                                {subjects.map((sub) => (
                                    <option key={sub.id} value={sub.id}>
                                        {sub.name} ({sub.code})
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600 mb-1.5">
                                Jalur Sasaran Siswa
                            </label>
                            <select
                                value={selectedAudience}
                                onChange={(e) => {
                                    setSelectedAudience(e.target.value);
                                    applyFilters(search, selectedSubject, e.target.value);
                                }}
                                className="w-full rounded-xl border-gray-300 text-xs focus:border-indigo-500 focus:ring-indigo-500 shadow-sm"
                            >
                                <option value="">Semua Sasaran</option>
                                <option value="homeschooling">Khusus Homeschooling</option>
                                <option value="reguler">Khusus Reguler</option>
                                <option value="semua">Terbuka Untuk Semua</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600 mb-1.5">
                                Cari Judul / Deskripsi
                            </label>
                            <form onSubmit={handleSearchSubmit} className="flex gap-2">
                                <TextInput
                                    type="text"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Cari kursus mandiri..."
                                    className="text-xs py-2 w-full"
                                />
                                <SecondaryButton type="submit" className="text-xs px-3">
                                    Cari
                                </SecondaryButton>
                            </form>
                        </div>
                    </div>
                </div>

                {/* Courses Grid Cards */}
                {courses.data.length === 0 ? (
                    <div className="rounded-2xl border border-gray-100 bg-white p-16 text-center shadow-sm">
                        <svg className="mx-auto h-12 w-12 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                        </svg>
                        <p className="mt-3 text-sm font-medium text-gray-500">Belum ada jalur belajar mandiri yang sesuai dengan filter.</p>
                        <p className="mt-1 text-xs text-gray-400">Klik "Buat Jalur Kursus Baru" untuk menambahkan modul pertama.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {courses.data.map((item) => (
                            <div
                                key={item.id}
                                className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between"
                            >
                                <div>
                                    {/* Header Badge */}
                                    <div className="flex items-center justify-between gap-2 mb-3">
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                                            item.target_audience === 'homeschooling'
                                                ? 'bg-purple-100 text-purple-700'
                                                : item.target_audience === 'reguler'
                                                ? 'bg-blue-100 text-blue-700'
                                                : 'bg-emerald-100 text-emerald-700'
                                        }`}>
                                            {item.target_audience === 'homeschooling' && '★ Homeschooling'}
                                            {item.target_audience === 'reguler' && 'Reguler'}
                                            {item.target_audience === 'semua' && 'Semua Jalur'}
                                        </span>

                                        <div className="flex items-center gap-1">
                                            <button
                                                onClick={() => openEditModal(item)}
                                                className="p-1.5 text-gray-400 hover:text-indigo-600 rounded-lg hover:bg-gray-100 transition-colors"
                                                title="Edit Kursus"
                                            >
                                                ✎
                                            </button>
                                            <button
                                                onClick={() => openDeleteModal(item)}
                                                className="p-1.5 text-gray-400 hover:text-rose-600 rounded-lg hover:bg-gray-100 transition-colors"
                                                title="Hapus Kursus"
                                            >
                                                ✕
                                            </button>
                                        </div>
                                    </div>

                                    {/* Subject & Grade */}
                                    <div className="text-xs font-semibold text-indigo-600 mb-1">
                                        {item.subject?.name} {item.grade_level ? `• Tingkat ${item.grade_level.name}` : ''}
                                    </div>

                                    {/* Title & Description */}
                                    <h3 className="text-base font-bold text-gray-900 line-clamp-2">
                                        {item.title}
                                    </h3>
                                    <p className="mt-1.5 text-xs text-gray-500 line-clamp-3 leading-relaxed">
                                        {item.description || 'Jalur pembelajaran terstruktur dengan bab berjenjang.'}
                                    </p>
                                </div>

                                {/* Footer & Action */}
                                <div className="mt-6 pt-4 border-t border-gray-100 flex items-center justify-between">
                                    <div className="text-xs font-semibold text-gray-700">
                                        📚 {item.topics_count || 0} Bab Materi
                                    </div>

                                    <Link
                                        href={route('courses.show', item.id)}
                                        className="inline-flex items-center gap-1 px-3.5 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition-colors shadow-sm"
                                    >
                                        Buka Jalur Kursus →
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Pagination */}
                {courses.links && courses.links.length > 3 && (
                    <div className="p-4 border-t border-gray-100 flex items-center justify-between">
                        <span className="text-xs text-gray-500">
                            Menampilkan {courses.from || 0} - {courses.to || 0} dari total {courses.total} jalur kursus
                        </span>
                        <div className="flex gap-1">
                            {courses.links.map((link, i) => (
                                <button
                                    key={i}
                                    disabled={!link.url}
                                    onClick={() => link.url && router.get(link.url, {}, { preserveState: true })}
                                    className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                                        link.active
                                            ? 'bg-indigo-600 text-white'
                                            : link.url
                                            ? 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                            : 'text-gray-300 cursor-not-allowed'
                                    }`}
                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                />
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* Modal Form Buat / Edit Kursus */}
            <Modal show={showModal} onClose={closeModal} maxWidth="xl">
                <form onSubmit={handleSave} className="p-6">
                    <div className="flex items-center justify-between border-b border-gray-100 pb-4">
                        <h3 className="text-lg font-bold text-gray-900">
                            {editingItem ? 'Edit Jalur Kursus Mandiri' : 'Buat Jalur Kursus Mandiri Baru'}
                        </h3>
                        <button
                            type="button"
                            onClick={closeModal}
                            className="text-gray-400 hover:text-gray-500 font-bold text-sm"
                        >
                            ✕
                        </button>
                    </div>

                    <div className="mt-6 space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <InputLabel htmlFor="subject_id" value="Mata Pelajaran *" />
                                <select
                                    id="subject_id"
                                    value={data.subject_id}
                                    onChange={(e) => setData('subject_id', Number(e.target.value))}
                                    className="mt-1 block w-full rounded-xl border-gray-300 text-xs focus:border-indigo-500 focus:ring-indigo-500 shadow-sm"
                                    required
                                >
                                    {subjects.map((s) => (
                                        <option key={s.id} value={s.id}>
                                            {s.name} ({s.code})
                                        </option>
                                    ))}
                                </select>
                                <InputError message={errors.subject_id} className="mt-1" />
                            </div>

                            <div>
                                <InputLabel htmlFor="grade_level_id" value="Tingkat Kelas (Opsional)" />
                                <select
                                    id="grade_level_id"
                                    value={data.grade_level_id}
                                    onChange={(e) => setData('grade_level_id', e.target.value)}
                                    className="mt-1 block w-full rounded-xl border-gray-300 text-xs focus:border-indigo-500 focus:ring-indigo-500 shadow-sm"
                                >
                                    <option value="">Semua Tingkat</option>
                                    {gradeLevels.map((g) => (
                                        <option key={g.id} value={g.id}>
                                            {g.name}
                                        </option>
                                    ))}
                                </select>
                                <InputError message={errors.grade_level_id} className="mt-1" />
                            </div>
                        </div>

                        <div>
                            <InputLabel htmlFor="title" value="Judul Jalur Kursus Mandiri *" />
                            <TextInput
                                id="title"
                                type="text"
                                value={data.title}
                                onChange={(e) => setData('title', e.target.value)}
                                placeholder="Contoh: Seri Belajar Mandiri: Pemrograman Web & Logika Komputasi"
                                className="mt-1 block w-full text-xs"
                                required
                            />
                            <InputError message={errors.title} className="mt-1" />
                        </div>

                        <div>
                            <InputLabel htmlFor="description" value="Deskripsi Kursus" />
                            <textarea
                                id="description"
                                rows={3}
                                value={data.description}
                                onChange={(e) => setData('description', e.target.value)}
                                placeholder="Jelaskan alur belajar, kompetensi akhir yang akan dikuasai siswa, dan metode belajarnya..."
                                className="mt-1 block w-full rounded-xl border-gray-300 text-xs focus:border-indigo-500 focus:ring-indigo-500 shadow-sm"
                            />
                            <InputError message={errors.description} className="mt-1" />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center pt-2">
                            <div>
                                <InputLabel htmlFor="target_audience" value="Sasaran Peserta Belajar *" />
                                <select
                                    id="target_audience"
                                    value={data.target_audience}
                                    onChange={(e) => setData('target_audience', e.target.value as CourseTargetAudience)}
                                    className="mt-1 block w-full rounded-xl border-gray-300 text-xs focus:border-indigo-500 focus:ring-indigo-500 shadow-sm"
                                >
                                    <option value="semua">Terbuka Untuk Semua Peserta Didik</option>
                                    <option value="homeschooling">Khusus Jalur Homeschooling</option>
                                    <option value="reguler">Khusus Siswa Reguler</option>
                                </select>
                                <InputError message={errors.target_audience} className="mt-1" />
                            </div>

                            <div className="pt-5 flex items-center gap-2">
                                <input
                                    type="checkbox"
                                    id="is_published"
                                    checked={data.is_published}
                                    onChange={(e) => setData('is_published', e.target.checked)}
                                    className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 h-4 w-4"
                                />
                                <label htmlFor="is_published" className="text-xs font-medium text-gray-700 cursor-pointer">
                                    Publikasikan Jalur Kursus
                                </label>
                            </div>
                        </div>
                    </div>

                    <div className="mt-8 flex justify-end gap-3 border-t border-gray-100 pt-4">
                        <SecondaryButton type="button" onClick={closeModal}>
                            Batal
                        </SecondaryButton>
                        <PrimaryButton disabled={processing}>
                            {processing ? 'Menyimpan...' : editingItem ? 'Simpan Perubahan' : 'Buat Jalur Kursus'}
                        </PrimaryButton>
                    </div>
                </form>
            </Modal>

            {/* Modal Konfirmasi Hapus */}
            <Modal show={showDeleteModal} onClose={() => setShowDeleteModal(false)} maxWidth="sm">
                <div className="p-6">
                    <h3 className="text-lg font-bold text-gray-900">Konfirmasi Hapus</h3>
                    <p className="mt-2 text-sm text-gray-600">
                        Apakah Anda yakin ingin menghapus jalur kursus <strong>"{itemToDelete?.title}"</strong> beserta seluruh bab materi di dalamnya?
                    </p>
                    <div className="mt-6 flex justify-end gap-3">
                        <SecondaryButton onClick={() => setShowDeleteModal(false)}>
                            Batal
                        </SecondaryButton>
                        <DangerButton onClick={handleDelete}>
                            Ya, Hapus
                        </DangerButton>
                    </div>
                </div>
            </Modal>
        </AuthenticatedLayout>
    );
}
