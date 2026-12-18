import DangerButton from '@/Components/DangerButton';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import {
    AssignmentItem,
    AssignmentStats,
    AssignmentStatus,
    GradeLevel,
    PageProps,
    PaginatedData,
    SchoolClass,
    Subject,
    SubmissionType,
} from '@/types';
import { can, hasRole } from '@/Utils/authorization';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { FormEventHandler, useState } from 'react';

interface Props {
    assignments: PaginatedData<AssignmentItem>;
    stats: AssignmentStats;
    subjects: Subject[];
    gradeLevels: GradeLevel[];
    classes: Array<SchoolClass & { grade_level?: GradeLevel }>;
    filters: {
        search?: string;
        subject_id?: string;
        school_class_id?: string;
        status?: string;
    };
}

export default function AssignmentIndex({
    assignments,
    stats,
    subjects,
    gradeLevels,
    classes,
    filters,
}: Props) {
    const { flash, auth, activeTemplate } = usePage<PageProps>().props;
    const isFm27 = activeTemplate?.slug === 'fm27' || activeTemplate?.layout_shell === 'dual-topbar-widescreen';
    const user = auth.user;
    const canManage = can(user, 'lms.assignments.manage');
    const canGrade = can(user, 'lms.assignments.grade');
    const isStudent = hasRole(user, 'Siswa');
    const [dismissFlash, setDismissFlash] = useState(false);

    // Filters
    const [search, setSearch] = useState(filters.search || '');
    const [selectedSubject, setSelectedSubject] = useState(filters.subject_id || '');
    const [selectedClass, setSelectedClass] = useState(filters.school_class_id || '');
    const [selectedStatus, setSelectedStatus] = useState(filters.status || '');

    // Modals
    const [showModal, setShowModal] = useState(false);
    const [editingItem, setEditingItem] = useState<AssignmentItem | null>(null);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [itemToDelete, setItemToDelete] = useState<AssignmentItem | null>(null);

    // Form
    const { data, setData, post, processing, errors, reset, clearErrors } = useForm({
        _method: 'POST',
        subject_id: subjects[0]?.id || 0,
        school_class_id: '' as string | number,
        grade_level_id: '' as string | number,
        title: '',
        instructions: '',
        submission_type: 'both' as SubmissionType,
        due_date: '',
        max_score: 100,
        attachment: null as File | null,
        status: 'published' as AssignmentStatus,
    });

    const handleSearchSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        applyFilters(search, selectedSubject, selectedClass, selectedStatus);
    };

    const applyFilters = (
        searchVal: string,
        subjectVal: string,
        classVal: string,
        statusVal: string
    ) => {
        router.get(
            route('assignments.index'),
            {
                search: searchVal || undefined,
                subject_id: subjectVal || undefined,
                school_class_id: classVal || undefined,
                status: statusVal || undefined,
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
        // default due date: 7 hari ke depan pukul 23:59
        const nextWeek = new Date();
        nextWeek.setDate(nextWeek.getDate() + 7);
        nextWeek.setHours(23, 59, 0, 0);
        const isoString = new Date(nextWeek.getTime() - nextWeek.getTimezoneOffset() * 60000)
            .toISOString()
            .slice(0, 16);

        setData({
            _method: 'POST',
            subject_id: subjects[0]?.id || 0,
            school_class_id: '',
            grade_level_id: '',
            title: '',
            instructions: '',
            submission_type: 'both',
            due_date: isoString,
            max_score: 100,
            attachment: null,
            status: 'published',
        });
        setShowModal(true);
    };

    const openEditModal = (item: AssignmentItem) => {
        setEditingItem(item);
        clearErrors();
        const dueDateFormatted = item.due_date ? item.due_date.replace(' ', 'T').slice(0, 16) : '';
        setData({
            _method: 'PUT',
            subject_id: item.subject_id,
            school_class_id: item.school_class_id || '',
            grade_level_id: item.grade_level_id || '',
            title: item.title,
            instructions: item.instructions || '',
            submission_type: item.submission_type,
            due_date: dueDateFormatted,
            max_score: item.max_score,
            attachment: null,
            status: item.status,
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
            post(route('assignments.update', editingItem.id), {
                forceFormData: true,
                onSuccess: () => {
                    closeModal();
                    setDismissFlash(false);
                },
            });
        } else {
            post(route('assignments.store'), {
                forceFormData: true,
                onSuccess: () => {
                    closeModal();
                    setDismissFlash(false);
                },
            });
        }
    };

    const openDeleteModal = (item: AssignmentItem) => {
        setItemToDelete(item);
        setShowDeleteModal(true);
    };

    const handleDelete = () => {
        if (!itemToDelete) return;
        router.delete(route('assignments.destroy', itemToDelete.id), {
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
                            Manajemen Tugas & Asesmen Mandiri (LMS)
                        </h2>
                        <p className="mt-1 text-sm text-gray-500">
                            Pemberian tugas dengan tenggat waktu, pengumpulan berkas digital siswa, dan koreksi feedback guru.
                        </p>
                    </div>
                    {canManage && (
                        <PrimaryButton onClick={openCreateModal} className="shadow-sm">
                            + Buat Tugas Baru
                        </PrimaryButton>
                    )}
                </div>
                )
            }
        >
            <Head title="Manajemen Tugas (LMS)" />

            <div className={isFm27 ? 'flex-1 flex flex-col gap-2 min-h-0 h-full overflow-y-auto pr-0.5 select-none' : 'py-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6'}>
                {isFm27 && (
                    <div className="fm-panel p-2 shrink-0 flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] font-extrabold text-blue-700 uppercase">
                            📝 MANAJEMEN TUGAS &amp; ASESMEN MANDIRI (LMS)
                        </span>
                        {canManage && (
                            <button
                                type="button"
                                onClick={openCreateModal}
                                className="px-2.5 py-1 rounded-sm bg-blue-600 text-white text-[11px] font-bold hover:bg-blue-700 transition"
                            >
                                + Buat Tugas Baru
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

                {/* Statistik Ringkas */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                        <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">Total Tugas</p>
                        <p className="mt-2 text-2xl font-black text-gray-900">{stats.total}</p>
                        <span className="text-xs text-gray-400">Semua mata pelajaran</span>
                    </div>
                    <div className="rounded-2xl border border-emerald-100 bg-emerald-50/50 p-5 shadow-sm">
                        <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">Tugas Aktif (Terbit)</p>
                        <p className="mt-2 text-2xl font-black text-emerald-900">{stats.published}</p>
                        <span className="text-xs text-emerald-600">Bisa dikerjakan siswa</span>
                    </div>
                    <div className="rounded-2xl border border-amber-100 bg-amber-50/50 p-5 shadow-sm">
                        <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">Menunggu Koreksi</p>
                        <p className="mt-2 text-2xl font-black text-amber-900">{stats.ungraded_submissions}</p>
                        <span className="text-xs text-amber-600">Perlu dinilai guru</span>
                    </div>
                    <div className="rounded-2xl border border-slate-100 bg-slate-50 p-5 shadow-sm">
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-600">Tugas Ditutup</p>
                        <p className="mt-2 text-2xl font-black text-slate-800">{stats.closed}</p>
                        <span className="text-xs text-slate-500">Tenggat berakhir</span>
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
                                    applyFilters(search, e.target.value, selectedClass, selectedStatus);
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
                                Kelas Sasaran
                            </label>
                            <select
                                value={selectedClass}
                                onChange={(e) => {
                                    setSelectedClass(e.target.value);
                                    applyFilters(search, selectedSubject, e.target.value, selectedStatus);
                                }}
                                className="w-full rounded-xl border-gray-300 text-xs focus:border-indigo-500 focus:ring-indigo-500 shadow-sm"
                            >
                                <option value="">Semua Kelas</option>
                                {classes.map((cls) => (
                                    <option key={cls.id} value={cls.id}>
                                        {cls.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600 mb-1.5">
                                Status Tugas
                            </label>
                            <select
                                value={selectedStatus}
                                onChange={(e) => {
                                    setSelectedStatus(e.target.value);
                                    applyFilters(search, selectedSubject, selectedClass, e.target.value);
                                }}
                                className="w-full rounded-xl border-gray-300 text-xs focus:border-indigo-500 focus:ring-indigo-500 shadow-sm"
                            >
                                <option value="">Semua Status</option>
                                <option value="published">Aktif (Diterbitkan)</option>
                                <option value="draft">Draft (Tersimpan)</option>
                                <option value="closed">Ditutup</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600 mb-1.5">
                                Cari Judul / Instruksi
                            </label>
                            <form onSubmit={handleSearchSubmit} className="flex gap-2">
                                <TextInput
                                    type="text"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Cari tugas..."
                                    className="text-xs py-2 w-full"
                                />
                                <SecondaryButton type="submit" className="text-xs px-3">
                                    Cari
                                </SecondaryButton>
                            </form>
                        </div>
                    </div>
                </div>

                {/* Table of Assignments */}
                <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
                    {assignments.data.length === 0 ? (
                        <div className="py-16 text-center">
                            <svg className="mx-auto h-12 w-12 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                            </svg>
                            <p className="mt-3 text-sm font-medium text-gray-500">Belum ada tugas yang sesuai filter.</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm text-gray-600">
                                <thead className="bg-gray-50/80 text-xs uppercase tracking-wider text-gray-600 border-b border-gray-100">
                                    <tr>
                                        <th className="py-3.5 px-4 font-semibold">Mata Pelajaran & Judul Tugas</th>
                                        <th className="py-3.5 px-4 font-semibold">Sasaran Belajar</th>
                                        <th className="py-3.5 px-4 font-semibold">Batas Waktu (Due Date)</th>
                                        <th className="py-3.5 px-4 font-semibold text-center">Pengumpulan Siswa</th>
                                        <th className="py-3.5 px-4 font-semibold text-center">Status</th>
                                        <th className="py-3.5 px-4 font-semibold text-center w-36">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {assignments.data.map((item) => {
                                        const dueDate = new Date(item.due_date);
                                        const isPastDue = new Date() > dueDate;

                                        return (
                                            <tr key={item.id} className="hover:bg-gray-50/60 transition-colors">
                                                <td className="py-4 px-4 max-w-xs">
                                                    <span className="text-xs font-semibold text-indigo-600 block">
                                                        {item.subject?.name}
                                                    </span>
                                                    <span className="font-bold text-gray-900 text-sm block">
                                                        {item.title}
                                                    </span>
                                                    {item.attachment_name && (
                                                        <span className="inline-flex items-center gap-1 text-[11px] text-gray-400 mt-1">
                                                            📎 {item.attachment_name}
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="py-4 px-4">
                                                    <div className="font-semibold text-gray-900 text-xs">
                                                        {item.school_class?.name || (item.grade_level ? `Tingkat ${item.grade_level.name}` : 'Semua Rombel')}
                                                    </div>
                                                    <span className="text-[11px] text-gray-400 block mt-0.5 capitalize">
                                                        Mode: {item.submission_type === 'both' ? 'File & Teks' : item.submission_type === 'file_upload' ? 'Upload Berkas' : 'Jawaban Teks'}
                                                    </span>
                                                </td>
                                                <td className="py-4 px-4 whitespace-nowrap">
                                                    <div className="text-xs font-mono font-semibold text-gray-800">
                                                        {dueDate.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                                                    </div>
                                                    <div className="text-[11px] text-gray-500 font-mono">
                                                        {dueDate.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })} WIB
                                                    </div>
                                                    {isPastDue ? (
                                                        <span className="text-[10px] text-rose-600 font-semibold mt-0.5 block">
                                                            ● Tenggat Berakhir
                                                        </span>
                                                    ) : (
                                                        <span className="text-[10px] text-emerald-600 font-semibold mt-0.5 block">
                                                            ● Masih Terbuka
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="py-4 px-4 text-center">
                                                    <div className="inline-flex flex-col items-center">
                                                        <span className="text-sm font-bold text-gray-900">
                                                            {item.total_submissions || 0} Siswa
                                                        </span>
                                                        <span className="text-[10px] text-gray-400">
                                                            {item.graded_submissions || 0} telah dinilai
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="py-4 px-4 text-center">
                                                    {item.status === 'published' && (
                                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700">
                                                            Aktif
                                                        </span>
                                                    )}
                                                    {item.status === 'draft' && (
                                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-gray-100 text-gray-700">
                                                            Draft
                                                        </span>
                                                    )}
                                                    {item.status === 'closed' && (
                                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-100 text-rose-700">
                                                            Ditutup
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="py-4 px-4 text-center">
                                                    <div className="flex items-center justify-center gap-1.5">
                                                        <Link
                                                            href={route('assignments.show', item.id)}
                                                            className="px-2.5 py-1 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm transition-colors"
                                                            title={canGrade ? 'Buka & Koreksi Tugas' : 'Buka Tugas'}
                                                        >
                                                            {canGrade ? 'Koreksi' : 'Buka Tugas'}
                                                        </Link>
                                                        {canManage && (
                                                            <>
                                                                <button
                                                                    onClick={() => openEditModal(item)}
                                                                    className="p-1 text-gray-400 hover:text-indigo-600 rounded-lg hover:bg-gray-100 transition-colors"
                                                                    title="Edit Tugas"
                                                                >
                                                                    ✎
                                                                </button>
                                                                <button
                                                                    onClick={() => openDeleteModal(item)}
                                                                    className="p-1 text-gray-400 hover:text-rose-600 rounded-lg hover:bg-gray-100 transition-colors"
                                                                    title="Hapus Tugas"
                                                                >
                                                                    ✕
                                                                </button>
                                                            </>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {/* Pagination */}
                    {assignments.links && assignments.links.length > 3 && (
                        <div className="p-4 border-t border-gray-100 flex items-center justify-between">
                            <span className="text-xs text-gray-500">
                                Menampilkan {assignments.from || 0} - {assignments.to || 0} dari total {assignments.total} tugas
                            </span>
                            <div className="flex gap-1">
                                {assignments.links.map((link, i) => (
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
            </div>

            {/* Modal Form Tambah / Edit Tugas */}
            <Modal show={showModal} onClose={closeModal} maxWidth="2xl">
                <form onSubmit={handleSave} className="p-6">
                    <div className="flex items-center justify-between border-b border-gray-100 pb-4">
                        <h3 className="text-lg font-bold text-gray-900">
                            {editingItem ? 'Edit Tugas Pembelajaran' : 'Buat Tugas Pembelajaran Baru'}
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
                        {/* Mapel & Rombel Sasaran */}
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
                                <InputLabel htmlFor="school_class_id" value="Kelas Sasaran / Rombel (Opsional)" />
                                <select
                                    id="school_class_id"
                                    value={data.school_class_id}
                                    onChange={(e) => handleSchoolClassChange(e.target.value)}
                                    className="mt-1 block w-full rounded-xl border-gray-300 text-xs focus:border-indigo-500 focus:ring-indigo-500 shadow-sm"
                                >
                                    <option value="">
                                        {data.grade_level_id ? 'Semua Rombel di Tingkat Ini' : 'Semua Rombel / Tingkat'}
                                    </option>
                                    {filteredModalClasses.map((cls) => (
                                        <option key={cls.id} value={cls.id}>
                                            {cls.name}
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

                        {/* Judul Tugas */}
                        <div>
                            <InputLabel htmlFor="title" value="Judul Tugas Asesmen *" />
                            <TextInput
                                id="title"
                                type="text"
                                value={data.title}
                                onChange={(e) => setData('title', e.target.value)}
                                placeholder="Contoh: Tugas Mandiri: Analisis Studi Kasus Ekosistem Lingkungan"
                                className="mt-1 block w-full text-xs"
                                required
                            />
                            <InputError message={errors.title} className="mt-1" />
                        </div>

                        {/* Instruksi Soal */}
                        <div>
                            <InputLabel htmlFor="instructions" value="Instruksi & Petunjuk Pengerjaan Tugas" />
                            <textarea
                                id="instructions"
                                rows={4}
                                value={data.instructions}
                                onChange={(e) => setData('instructions', e.target.value)}
                                placeholder="Jelaskan instruksi pengerjaan, format laporan, kriteria penilaian, atau nomor soal..."
                                className="mt-1 block w-full rounded-xl border-gray-300 text-xs focus:border-indigo-500 focus:ring-indigo-500 shadow-sm font-sans leading-relaxed"
                            />
                            <InputError message={errors.instructions} className="mt-1" />
                        </div>

                        {/* Batas Waktu, Skor Maksimal, & Mode Pengumpulan */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <div>
                                <InputLabel htmlFor="due_date" value="Batas Waktu (Tenggat) *" />
                                <input
                                    type="datetime-local"
                                    id="due_date"
                                    value={data.due_date}
                                    onChange={(e) => setData('due_date', e.target.value)}
                                    className="mt-1 block w-full rounded-xl border-gray-300 text-xs font-mono focus:border-indigo-500 focus:ring-indigo-500 shadow-sm"
                                    required
                                />
                                <InputError message={errors.due_date} className="mt-1" />
                            </div>

                            <div>
                                <InputLabel htmlFor="max_score" value="Skor Maksimal (0 - 100)" />
                                <input
                                    type="number"
                                    id="max_score"
                                    min="1"
                                    max="100"
                                    value={data.max_score}
                                    onChange={(e) => setData('max_score', Number(e.target.value))}
                                    className="mt-1 block w-full rounded-xl border-gray-300 text-xs focus:border-indigo-500 focus:ring-indigo-500 shadow-sm"
                                />
                                <InputError message={errors.max_score} className="mt-1" />
                            </div>

                            <div>
                                <InputLabel htmlFor="submission_type" value="Metode Pengumpulan *" />
                                <select
                                    id="submission_type"
                                    value={data.submission_type}
                                    onChange={(e) => setData('submission_type', e.target.value as SubmissionType)}
                                    className="mt-1 block w-full rounded-xl border-gray-300 text-xs focus:border-indigo-500 focus:ring-indigo-500 shadow-sm"
                                >
                                    <option value="both">Unggah File & Jawaban Teks</option>
                                    <option value="file_upload">Khusus Unggah Berkas/File</option>
                                    <option value="text_entry">Khusus Jawaban Teks Langsung</option>
                                </select>
                                <InputError message={errors.submission_type} className="mt-1" />
                            </div>
                        </div>

                        {/* Lampiran Soal & Status */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center pt-2">
                            <div>
                                <InputLabel htmlFor="attachment" value="Lampiran Lembar Soal (Opsional)" />
                                <input
                                    type="file"
                                    id="attachment"
                                    onChange={(e) => setData('attachment', e.target.files ? e.target.files[0] : null)}
                                    className="mt-1 block w-full text-xs text-gray-500 file:mr-4 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                                />
                                {editingItem?.attachment_name && !data.attachment && (
                                    <p className="mt-1 text-[11px] text-indigo-600">
                                        Lampiran saat ini: {editingItem.attachment_name}
                                    </p>
                                )}
                                <InputError message={errors.attachment} className="mt-1" />
                            </div>

                            <div>
                                <InputLabel htmlFor="status" value="Status Publikasi Tugas" />
                                <select
                                    id="status"
                                    value={data.status}
                                    onChange={(e) => setData('status', e.target.value as AssignmentStatus)}
                                    className="mt-1 block w-full rounded-xl border-gray-300 text-xs focus:border-indigo-500 focus:ring-indigo-500 shadow-sm"
                                >
                                    <option value="published">Diterbitkan (Siswa dapat melihat & mengumpulkan)</option>
                                    <option value="draft">Draft (Tersimpan Sementara)</option>
                                    <option value="closed">Ditutup (Pengumpulan dihentikan)</option>
                                </select>
                                <InputError message={errors.status} className="mt-1" />
                            </div>
                        </div>
                    </div>

                    <div className="mt-8 flex justify-end gap-3 border-t border-gray-100 pt-4">
                        <SecondaryButton type="button" onClick={closeModal}>
                            Batal
                        </SecondaryButton>
                        <PrimaryButton disabled={processing}>
                            {processing ? 'Menyimpan...' : editingItem ? 'Simpan Perubahan' : 'Terbitkan Tugas'}
                        </PrimaryButton>
                    </div>
                </form>
            </Modal>

            {/* Modal Konfirmasi Hapus */}
            <Modal show={showDeleteModal} onClose={() => setShowDeleteModal(false)} maxWidth="sm">
                <div className="p-6">
                    <h3 className="text-lg font-bold text-gray-900">Konfirmasi Hapus</h3>
                    <p className="mt-2 text-sm text-gray-600">
                        Apakah Anda yakin ingin menghapus tugas <strong>"{itemToDelete?.title}"</strong> beserta seluruh data pengumpulan siswa yang terkait?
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
