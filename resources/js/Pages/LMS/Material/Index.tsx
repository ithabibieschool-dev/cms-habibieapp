import DangerButton from '@/Components/DangerButton';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import {
    GradeLevel,
    LearningMaterialItem,
    LearningMaterialStats,
    MaterialType,
    PageProps,
    PaginatedData,
    SchoolClass,
    Subject,
} from '@/types';
import { can } from '@/Utils/authorization';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { FormEventHandler, useEffect, useState } from 'react';
import LkpdTab, {
    LearningLkpdItem,
    LkpdScheduleOption,
    LkpdSubjectOption,
} from './Partials/LkpdTab';

interface Props {
    materials: PaginatedData<LearningMaterialItem>;
    stats: LearningMaterialStats;
    subjects: Subject[];
    gradeLevels: GradeLevel[];
    classes: Array<SchoolClass & { grade_level?: GradeLevel }>;
    filters: {
        search?: string;
        subject_id?: string;
        type?: string;
        grade_level_id?: string;
        school_class_id?: string;
    };
    activeTab?: string;
    lkpds?: PaginatedData<LearningLkpdItem>;
    lkpdSubjects?: LkpdSubjectOption[];
    teacherSchedules?: LkpdScheduleOption[];
    lkpdFilters?: {
        lkpd_search?: string;
        lkpd_subject_id?: string;
        lkpd_schedule_id?: string;
        lkpd_date?: string;
    };
}

export default function LearningMaterialIndex({
    materials,
    stats,
    subjects = [],
    gradeLevels = [],
    classes = [],
    filters = {},
    activeTab = 'materials',
    lkpds,
    lkpdSubjects = [],
    teacherSchedules = [],
    lkpdFilters = {},
}: Props) {
    const { flash, auth, activeTemplate } = usePage<PageProps>().props;
    const isFm27 = activeTemplate?.slug === 'fm27' || activeTemplate?.layout_shell === 'dual-topbar-widescreen';
    const user = auth?.user;
    const canManage = can(user, 'lms.materials.manage');
    const [dismissFlash, setDismissFlash] = useState(false);
    const [currentTab, setCurrentTab] = useState<'materials' | 'lkpd'>(
        activeTab === 'lkpd' ? 'lkpd' : 'materials'
    );

    useEffect(() => {
        setCurrentTab(activeTab === 'lkpd' ? 'lkpd' : 'materials');
    }, [activeTab]);

    // Filter states
    const [search, setSearch] = useState(filters?.search || '');
    const [selectedSubject, setSelectedSubject] = useState(filters?.subject_id || '');
    const [selectedType, setSelectedType] = useState(filters?.type || '');
    const [selectedGrade, setSelectedGrade] = useState(filters?.grade_level_id || '');

    // Modals
    const [showModal, setShowModal] = useState(false);
    const [editingItem, setEditingItem] = useState<LearningMaterialItem | null>(null);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [itemToDelete, setItemToDelete] = useState<LearningMaterialItem | null>(null);

    // Form
    const { data, setData, post, processing, errors, reset, clearErrors } = useForm({
        _method: 'POST',
        subject_id: subjects[0]?.id || 0,
        school_class_id: '' as string | number,
        grade_level_id: '' as string | number,
        title: '',
        description: '',
        type: 'dokumen' as MaterialType,
        file: null as File | null,
        external_url: '',
        content: '',
        order: 0,
        is_published: true,
    });

    const handleSearchSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        applyFilters(search, selectedSubject, selectedType, selectedGrade);
    };

    const applyFilters = (
        searchVal: string,
        subjectVal: string,
        typeVal: string,
        gradeVal: string
    ) => {
        router.get(
            route('learning-materials.index'),
            {
                search: searchVal || undefined,
                subject_id: subjectVal || undefined,
                type: typeVal || undefined,
                grade_level_id: gradeVal || undefined,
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
            _method: 'POST',
            subject_id: subjects[0]?.id || 0,
            school_class_id: '',
            grade_level_id: '',
            title: '',
            description: '',
            type: 'dokumen',
            file: null,
            external_url: '',
            content: '',
            order: 0,
            is_published: true,
        });
        setShowModal(true);
    };

    const openEditModal = (item: LearningMaterialItem) => {
        setEditingItem(item);
        clearErrors();
        setData({
            _method: 'PUT',
            subject_id: item.subject_id,
            school_class_id: item.school_class_id || '',
            grade_level_id: item.grade_level_id || '',
            title: item.title,
            description: item.description || '',
            type: item.type,
            file: null,
            external_url: item.external_url || '',
            content: item.content || '',
            order: item.order,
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
            post(route('learning-materials.update', editingItem.id), {
                forceFormData: true,
                onSuccess: () => {
                    closeModal();
                    setDismissFlash(false);
                },
            });
        } else {
            post(route('learning-materials.store'), {
                forceFormData: true,
                onSuccess: () => {
                    closeModal();
                    setDismissFlash(false);
                },
            });
        }
    };

    const openDeleteModal = (item: LearningMaterialItem) => {
        setItemToDelete(item);
        setShowDeleteModal(true);
    };

    const handleDelete = () => {
        if (!itemToDelete) return;
        router.delete(route('learning-materials.destroy', itemToDelete.id), {
            onSuccess: () => {
                setShowDeleteModal(false);
                setItemToDelete(null);
                setDismissFlash(false);
            },
        });
    };

    const filteredModalClasses = data.grade_level_id
        ? classes.filter((c) => String(c.grade_level_id) === String(data.grade_level_id))
        : classes;

    const handleGradeLevelChange = (selectedGradeId: string) => {
        const matchingClasses = selectedGradeId
            ? classes.filter((c) => String(c.grade_level_id) === String(selectedGradeId))
            : classes;

        const isCurrentClassValid = matchingClasses.some(
            (c) => String(c.id) === String(data.school_class_id)
        );

        setData((prev) => ({
            ...prev,
            grade_level_id: selectedGradeId,
            school_class_id: isCurrentClassValid ? prev.school_class_id : '',
        }));
    };

    const handleSchoolClassChange = (selectedClassId: string) => {
        const selectedClass = classes.find((c) => String(c.id) === String(selectedClassId));
        setData((prev) => ({
            ...prev,
            school_class_id: selectedClassId,
            grade_level_id: selectedClass?.grade_level_id
                ? String(selectedClass.grade_level_id)
                : prev.grade_level_id,
        }));
    };

    return (
        <AuthenticatedLayout
            header={
                isFm27 ? undefined : (
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h2 className="text-2xl font-bold leading-tight text-gray-900">
                            Repositori Materi Ajar & E-Learning (LMS)
                        </h2>
                        <p className="mt-1 text-sm text-gray-500">
                            Bank materi pelajaran digital, dokumen panduan belajar, video materi interaktif, dan modul ajar mandiri.
                        </p>
                    </div>
                    {canManage && (
                        <PrimaryButton onClick={openCreateModal} className="shadow-sm">
                            + Unggah Materi Baru
                        </PrimaryButton>
                    )}
                </div>
                )
            }
        >
            <Head title="Repositori Materi Ajar (LMS)" />

            <div className={isFm27 ? 'flex-1 flex flex-col gap-2 min-h-0 h-full overflow-y-auto pr-0.5 select-none' : 'py-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6'}>
                {isFm27 && (
                    <div className="fm-panel p-2 shrink-0 flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] font-extrabold text-blue-700 uppercase">
                            📖 REPOSITORI MATERI AJAR &amp; E-LEARNING (LMS)
                        </span>
                        {canManage && (
                            <button
                                type="button"
                                onClick={openCreateModal}
                                className="px-2.5 py-1 rounded-sm bg-blue-600 text-white text-[11px] font-bold hover:bg-blue-700 transition"
                            >
                                + Unggah Materi Baru
                            </button>
                        )}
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

                {/* Tab Switcher: Materi Ajar vs LKPD Guru */}
                <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
                    <button
                        type="button"
                        onClick={() => setCurrentTab('materials')}
                        className={`px-4 py-2 rounded-xl text-xs font-semibold transition inline-flex items-center gap-2 ${
                            currentTab === 'materials'
                                ? 'bg-indigo-600 text-white shadow-xs'
                                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                        }`}
                    >
                        <span>📚</span>
                        <span>Materi Pembelajaran</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => setCurrentTab('lkpd')}
                        className={`px-4 py-2 rounded-xl text-xs font-semibold transition inline-flex items-center gap-2 ${
                            currentTab === 'lkpd'
                                ? 'bg-indigo-600 text-white shadow-xs'
                                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                        }`}
                    >
                        <span>📝</span>
                        <span>LKPD Guru (Upload &amp; Cetak)</span>
                        {lkpds && (
                            <span
                                className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                                    currentTab === 'lkpd'
                                        ? 'bg-white/20 text-white'
                                        : 'bg-indigo-50 text-indigo-700'
                                }`}
                            >
                                {lkpds.total}
                            </span>
                        )}
                    </button>
                </div>

                {currentTab === 'lkpd' && lkpds ? (
                    <LkpdTab
                        lkpds={lkpds}
                        lkpdSubjects={lkpdSubjects}
                        teacherSchedules={teacherSchedules}
                        lkpdFilters={lkpdFilters}
                        canManage={canManage}
                    />
                ) : (
                <>
                {/* Statistik Ringkas */}
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
                    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                        <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">Total Materi</p>
                        <p className="mt-2 text-2xl font-black text-gray-900">{stats?.total ?? 0}</p>
                        <span className="text-xs text-gray-400">Tersedia di sistem</span>
                    </div>
                    <div className="rounded-2xl border border-blue-100 bg-blue-50/50 p-5 shadow-sm">
                        <p className="text-xs font-semibold uppercase tracking-wider text-blue-700">Dokumen / PDF</p>
                        <p className="mt-2 text-2xl font-black text-blue-900">{stats?.dokumen ?? 0}</p>
                        <span className="text-xs text-blue-600">Modul & slide materi</span>
                    </div>
                    <div className="rounded-2xl border border-rose-100 bg-rose-50/50 p-5 shadow-sm">
                        <p className="text-xs font-semibold uppercase tracking-wider text-rose-700">Video Pembelajaran</p>
                        <p className="mt-2 text-2xl font-black text-rose-900">{stats?.video ?? 0}</p>
                        <span className="text-xs text-rose-600">Video & tutorial visual</span>
                    </div>
                    <div className="rounded-2xl border border-emerald-100 bg-emerald-50/50 p-5 shadow-sm">
                        <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">Artikel & Bacaan</p>
                        <p className="mt-2 text-2xl font-black text-emerald-900">{stats?.artikel ?? 0}</p>
                        <span className="text-xs text-emerald-600">Teks modul mandiri</span>
                    </div>
                    <div className="rounded-2xl border border-amber-100 bg-amber-50/50 p-5 shadow-sm">
                        <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">Tautan Eksternal</p>
                        <p className="mt-2 text-2xl font-black text-amber-900">{stats?.tautan ?? 0}</p>
                        <span className="text-xs text-amber-600">Sumber referensi web</span>
                    </div>
                </div>

                {/* Filter and Search Bar */}
                <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div>
                            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600 mb-1.5">
                                Mata Pelajaran
                            </label>
                            <select
                                value={selectedSubject}
                                onChange={(e) => {
                                    setSelectedSubject(e.target.value);
                                    applyFilters(search, e.target.value, selectedType, selectedGrade);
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
                                Format Materi
                            </label>
                            <select
                                value={selectedType}
                                onChange={(e) => {
                                    setSelectedType(e.target.value);
                                    applyFilters(search, selectedSubject, e.target.value, selectedGrade);
                                }}
                                className="w-full rounded-xl border-gray-300 text-xs focus:border-indigo-500 focus:ring-indigo-500 shadow-sm"
                            >
                                <option value="">Semua Format</option>
                                <option value="dokumen">📄 Dokumen / PDF / Slide</option>
                                <option value="video">🎥 Video Pembelajaran</option>
                                <option value="artikel">📝 Artikel / Teks Modul</option>
                                <option value="tautan">🔗 Tautan / Sumber Web</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600 mb-1.5">
                                Tingkat Kelas
                            </label>
                            <select
                                value={selectedGrade}
                                onChange={(e) => {
                                    setSelectedGrade(e.target.value);
                                    applyFilters(search, selectedSubject, selectedType, e.target.value);
                                }}
                                className="w-full rounded-xl border-gray-300 text-xs focus:border-indigo-500 focus:ring-indigo-500 shadow-sm"
                            >
                                <option value="">Semua Tingkat</option>
                                {gradeLevels.map((gr) => (
                                    <option key={gr.id} value={gr.id}>
                                        {gr.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600 mb-1.5">
                                Cari Judul / Kata Kunci
                            </label>
                            <form onSubmit={handleSearchSubmit} className="flex gap-2">
                                <TextInput
                                    type="text"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Cari materi ajar..."
                                    className="text-xs py-2 w-full"
                                />
                                <SecondaryButton type="submit" className="text-xs px-3">
                                    Cari
                                </SecondaryButton>
                            </form>
                        </div>
                    </div>
                </div>

                {/* Materials Grid Cards */}
                {(!materials?.data || materials.data.length === 0) ? (
                    <div className="rounded-2xl border border-gray-100 bg-white p-16 text-center shadow-sm">
                        <svg className="mx-auto h-12 w-12 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                        </svg>
                        <p className="mt-3 text-sm font-medium text-gray-500">Belum ada materi ajar yang sesuai dengan filter.</p>
                        <p className="mt-1 text-xs text-gray-400">Silakan klik "Unggah Materi Baru" untuk menambahkan modul pertama.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {materials.data.map((item) => (
                            <div
                                key={item.id}
                                className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between"
                            >
                                <div>
                                    {/* Card Header: Type Badge & Action Menu */}
                                    <div className="flex items-start justify-between gap-2 mb-3">
                                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold ${
                                            item.type === 'dokumen'
                                                ? 'bg-blue-100 text-blue-700'
                                                : item.type === 'video'
                                                ? 'bg-rose-100 text-rose-700'
                                                : item.type === 'artikel'
                                                ? 'bg-emerald-100 text-emerald-700'
                                                : 'bg-amber-100 text-amber-700'
                                        }`}>
                                            {item.type === 'dokumen' && '📄 Dokumen'}
                                            {item.type === 'video' && '🎥 Video'}
                                            {item.type === 'artikel' && '📝 Artikel Modul'}
                                            {item.type === 'tautan' && '🔗 Tautan'}
                                        </span>

                                        {canManage && (
                                            <div className="flex items-center gap-1">
                                                <button
                                                    onClick={() => openEditModal(item)}
                                                    className="p-1.5 text-gray-400 hover:text-indigo-600 rounded-lg hover:bg-gray-100 transition-colors"
                                                    title="Edit Materi"
                                                >
                                                    ✎
                                                </button>
                                                <button
                                                    onClick={() => openDeleteModal(item)}
                                                    className="p-1.5 text-gray-400 hover:text-rose-600 rounded-lg hover:bg-gray-100 transition-colors"
                                                    title="Hapus Materi"
                                                >
                                                    ✕
                                                </button>
                                            </div>
                                        )}
                                    </div>

                                    {/* Subject & Grade Level */}
                                    <div className="flex items-center gap-2 text-xs font-semibold text-indigo-600 mb-1">
                                        <span>{item.subject?.name}</span>
                                        {item.grade_level && (
                                            <>
                                                <span>•</span>
                                                <span className="text-gray-500">{item.grade_level.name}</span>
                                            </>
                                        )}
                                        {item.school_class && (
                                            <>
                                                <span>•</span>
                                                <span className="text-gray-500">{item.school_class.name}</span>
                                            </>
                                        )}
                                    </div>

                                    {/* Title & Description */}
                                    <h3 className="text-base font-bold text-gray-900 line-clamp-2">
                                        {item.title}
                                    </h3>
                                    <p className="mt-1.5 text-xs text-gray-500 line-clamp-3 leading-relaxed">
                                        {item.description || 'Tidak ada deskripsi singkat untuk materi ini.'}
                                    </p>
                                </div>

                                {/* Card Footer */}
                                <div className="mt-5 pt-4 border-t border-gray-100 flex items-center justify-between">
                                    <div className="text-[11px] text-gray-400">
                                        <span>Oleh: {item.uploader?.name || 'Guru'}</span>
                                        {item.file_size && (
                                            <span className="block mt-0.5">
                                                Ukuran: {(item.file_size / (1024 * 1024)).toFixed(1)} MB
                                            </span>
                                        )}
                                    </div>

                                    <Link
                                        href={route('learning-materials.show', item.id)}
                                        className="inline-flex items-center gap-1 px-3.5 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition-colors shadow-sm"
                                    >
                                        Buka Materi →
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Pagination */}
                {materials.links && materials.links.length > 3 && (
                    <div className="p-4 border-t border-gray-100 flex items-center justify-between">
                        <span className="text-xs text-gray-500">
                            Menampilkan {materials.from || 0} - {materials.to || 0} dari total {materials.total} materi
                        </span>
                        <div className="flex gap-1">
                            {materials.links.map((link, i) => (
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
                </>
                )}
            </div>

            {/* Modal Unggah / Edit Materi */}
            <Modal show={showModal} onClose={closeModal} maxWidth="2xl">
                <form onSubmit={handleSave} className="p-6">
                    <div className="flex items-center justify-between border-b border-gray-100 pb-4">
                        <h3 className="text-lg font-bold text-gray-900">
                            {editingItem ? 'Edit Materi Ajar' : 'Unggah Materi Ajar Baru'}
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
                        {/* Mapel & Tingkat Kelas */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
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
                                    onChange={(e) => handleGradeLevelChange(e.target.value)}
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

                            <div>
                                <InputLabel htmlFor="school_class_id" value="Khusus Kelas (Opsional)" />
                                <select
                                    id="school_class_id"
                                    value={data.school_class_id}
                                    onChange={(e) => handleSchoolClassChange(e.target.value)}
                                    className="mt-1 block w-full rounded-xl border-gray-300 text-xs focus:border-indigo-500 focus:ring-indigo-500 shadow-sm"
                                >
                                    <option value="">
                                        {data.grade_level_id ? 'Semua Rombel di Tingkat Ini' : 'Semua Kelas / Rombel'}
                                    </option>
                                    {filteredModalClasses.map((c) => (
                                        <option key={c.id} value={c.id}>
                                            {c.name}
                                        </option>
                                    ))}
                                </select>
                                {data.grade_level_id && (
                                    <p className="mt-1 text-[11px] text-indigo-600">
                                        {filteredModalClasses.length > 0
                                            ? `Menampilkan ${filteredModalClasses.length} rombel di tingkat terpilih`
                                            : 'Belum ada rombel pada tingkat ini'}
                                    </p>
                                )}
                                <InputError message={errors.school_class_id} className="mt-1" />
                            </div>
                        </div>

                        {/* Judul & Tipe Format */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <div className="sm:col-span-2">
                                <InputLabel htmlFor="title" value="Judul Materi Pembelajaran *" />
                                <TextInput
                                    id="title"
                                    type="text"
                                    value={data.title}
                                    onChange={(e) => setData('title', e.target.value)}
                                    placeholder="Contoh: Modul 1: Konsep Aljabar Linier & Matriks"
                                    className="mt-1 block w-full text-xs"
                                    required
                                />
                                <InputError message={errors.title} className="mt-1" />
                            </div>

                            <div>
                                <InputLabel htmlFor="type" value="Format Konten *" />
                                <select
                                    id="type"
                                    value={data.type}
                                    onChange={(e) => setData('type', e.target.value as MaterialType)}
                                    className="mt-1 block w-full rounded-xl border-gray-300 text-xs focus:border-indigo-500 focus:ring-indigo-500 shadow-sm"
                                >
                                    <option value="dokumen">Dokumen / PDF / PPT</option>
                                    <option value="video">Video YouTube / Embed</option>
                                    <option value="artikel">Artikel / Modul Teks</option>
                                    <option value="tautan">Tautan Luar / Website</option>
                                </select>
                                <InputError message={errors.type} className="mt-1" />
                            </div>
                        </div>

                        {/* Deskripsi Singkat */}
                        <div>
                            <InputLabel htmlFor="description" value="Deskripsi Singkat Materi" />
                            <textarea
                                id="description"
                                rows={2}
                                value={data.description}
                                onChange={(e) => setData('description', e.target.value)}
                                placeholder="Jelaskan ringkasan materi atau tujuan pembelajaran yang akan dicapai..."
                                className="mt-1 block w-full rounded-xl border-gray-300 text-xs focus:border-indigo-500 focus:ring-indigo-500 shadow-sm"
                            />
                            <InputError message={errors.description} className="mt-1" />
                        </div>

                        {/* Input Berdasarkan Format Tipe */}
                        {data.type === 'dokumen' && (
                            <div className="rounded-xl border border-dashed border-gray-300 p-4 bg-gray-50/60">
                                <InputLabel htmlFor="file" value="Unggah File Dokumen (PDF, DOCX, PPT, ZIP - Maks 25MB)" />
                                <input
                                    type="file"
                                    id="file"
                                    onChange={(e) => setData('file', e.target.files ? e.target.files[0] : null)}
                                    className="mt-2 block w-full text-xs text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                                />
                                {editingItem?.file_name && !data.file && (
                                    <p className="mt-2 text-xs text-indigo-600">
                                        File saat ini: {editingItem.file_name} (Unggah file baru jika ingin mengganti)
                                    </p>
                                )}
                                <InputError message={errors.file} className="mt-1" />
                            </div>
                        )}

                        {(data.type === 'video' || data.type === 'tautan') && (
                            <div>
                                <InputLabel htmlFor="external_url" value={data.type === 'video' ? 'URL Video YouTube / Vimeo *' : 'URL Sumber Web Referensi *'} />
                                <TextInput
                                    id="external_url"
                                    type="url"
                                    value={data.external_url}
                                    onChange={(e) => setData('external_url', e.target.value)}
                                    placeholder={data.type === 'video' ? 'https://www.youtube.com/watch?v=...' : 'https://sumber-belajar.kemdikbud.go.id/...'}
                                    className="mt-1 block w-full text-xs font-mono"
                                    required={data.type === 'video' || data.type === 'tautan'}
                                />
                                <InputError message={errors.external_url} className="mt-1" />
                            </div>
                        )}

                        {data.type === 'artikel' && (
                            <div>
                                <InputLabel htmlFor="content" value="Konten Modul Panduan Belajar (Teks Lengkap)" />
                                <textarea
                                    id="content"
                                    rows={6}
                                    value={data.content}
                                    onChange={(e) => setData('content', e.target.value)}
                                    placeholder="Tuliskan materi pelajaran, contoh soal, atau panduan tugas mandiri di sini..."
                                    className="mt-1 block w-full rounded-xl border-gray-300 text-xs focus:border-indigo-500 focus:ring-indigo-500 shadow-sm font-sans leading-relaxed"
                                />
                                <InputError message={errors.content} className="mt-1" />
                            </div>
                        )}

                        {/* Publikasi & Urutan */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center pt-2">
                            <div>
                                <InputLabel htmlFor="order" value="Nomor Urut Bab / Materi" />
                                <input
                                    type="number"
                                    id="order"
                                    min="0"
                                    value={data.order}
                                    onChange={(e) => setData('order', Number(e.target.value))}
                                    className="mt-1 block w-full rounded-xl border-gray-300 text-xs focus:border-indigo-500 focus:ring-indigo-500 shadow-sm"
                                />
                                <InputError message={errors.order} className="mt-1" />
                            </div>

                            <div className="pt-5">
                                <div className="flex items-center gap-2">
                                    <input
                                        type="checkbox"
                                        id="is_published"
                                        checked={data.is_published}
                                        onChange={(e) => setData('is_published', e.target.checked)}
                                        className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 h-4 w-4"
                                    />
                                    <label htmlFor="is_published" className="text-xs font-medium text-gray-700 cursor-pointer">
                                        Publikasikan ke Siswa & Orang Tua
                                    </label>
                                </div>
                                <InputError message={errors.is_published} className="mt-1" />
                            </div>
                        </div>
                    </div>

                    <div className="mt-8 flex justify-end gap-3 border-t border-gray-100 pt-4">
                        <SecondaryButton type="button" onClick={closeModal}>
                            Batal
                        </SecondaryButton>
                        <PrimaryButton disabled={processing}>
                            {processing ? 'Menyimpan...' : editingItem ? 'Simpan Perubahan' : 'Unggah Materi'}
                        </PrimaryButton>
                    </div>
                </form>
            </Modal>

            {/* Modal Konfirmasi Hapus */}
            <Modal show={showDeleteModal} onClose={() => setShowDeleteModal(false)} maxWidth="sm">
                <div className="p-6">
                    <h3 className="text-lg font-bold text-gray-900">Konfirmasi Hapus</h3>
                    <p className="mt-2 text-sm text-gray-600">
                        Apakah Anda yakin ingin menghapus materi <strong>"{itemToDelete?.title}"</strong>? File yang terlampir akan dihapus dari server secara permanen.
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
