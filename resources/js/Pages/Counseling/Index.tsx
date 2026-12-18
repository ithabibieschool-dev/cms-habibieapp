import DangerButton from '@/Components/DangerButton';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import {
    CounselingRecordItem,
    CounselingRecordStatus,
    CounselingRecordType,
    CounselingStats,
    PageProps,
    PaginatedData,
    Student,
} from '@/types';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import { FormEventHandler, useState } from 'react';

interface Props {
    records: PaginatedData<CounselingRecordItem>;
    stats: CounselingStats;
    students: Array<Student & { current_class?: { name: string } | null }>;
    filters: {
        search?: string;
        type?: string;
        status?: string;
        student_id?: string;
    };
}

export default function CounselingIndex({
    records,
    stats,
    students,
    filters,
}: Props) {
    const { flash, activeTemplate } = usePage<PageProps>().props;
    const isFm27 = activeTemplate?.slug === 'fm27' || activeTemplate?.layout_shell === 'dual-topbar-widescreen';
    const [dismissFlash, setDismissFlash] = useState(false);

    // Filter local states
    const [search, setSearch] = useState(filters.search || '');
    const [selectedType, setSelectedType] = useState(filters.type || '');
    const [selectedStatus, setSelectedStatus] = useState(filters.status || '');

    // Modals
    const [showRecordModal, setShowRecordModal] = useState(false);
    const [editingRecord, setEditingRecord] = useState<CounselingRecordItem | null>(null);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [recordToDelete, setRecordToDelete] = useState<CounselingRecordItem | null>(null);

    // Form
    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm({
        student_id: students[0]?.id || 0,
        type: 'pelanggaran' as CounselingRecordType,
        category: 'Kedisiplinan & Tata Tertib',
        title: '',
        description: '',
        points: 5,
        action_taken: '',
        follow_up_notes: '',
        status: 'selesai' as CounselingRecordStatus,
        is_confidential: false,
        incident_date: new Date().toISOString().split('T')[0],
    });

    const handleSearchSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        router.get(
            route('counseling.index'),
            {
                search: search || undefined,
                type: selectedType || undefined,
                status: selectedStatus || undefined,
            },
            {
                preserveState: true,
                preserveScroll: true,
            }
        );
    };

    const handleFilterChange = (typeVal: string, statusVal: string) => {
        setSelectedType(typeVal);
        setSelectedStatus(statusVal);
        router.get(
            route('counseling.index'),
            {
                search: search || undefined,
                type: typeVal || undefined,
                status: statusVal || undefined,
            },
            {
                preserveState: true,
                preserveScroll: true,
            }
        );
    };

    const openCreateModal = () => {
        setEditingRecord(null);
        clearErrors();
        setData({
            student_id: students[0]?.id || 0,
            type: 'pelanggaran',
            category: 'Kedisiplinan & Tata Tertib',
            title: '',
            description: '',
            points: 5,
            action_taken: '',
            follow_up_notes: '',
            status: 'selesai',
            is_confidential: false,
            incident_date: new Date().toISOString().split('T')[0],
        });
        setShowRecordModal(true);
    };

    const openEditModal = (item: CounselingRecordItem) => {
        setEditingRecord(item);
        clearErrors();
        setData({
            student_id: item.student_id,
            type: item.type,
            category: item.category,
            title: item.title,
            description: item.description || '',
            points: item.points,
            action_taken: item.action_taken || '',
            follow_up_notes: item.follow_up_notes || '',
            status: item.status,
            is_confidential: item.is_confidential,
            incident_date: typeof item.incident_date === 'string' ? item.incident_date.split('T')[0] : '',
        });
        setShowRecordModal(true);
    };

    const closeRecordModal = () => {
        setShowRecordModal(false);
        setEditingRecord(null);
        reset();
    };

    const handleSaveRecord: FormEventHandler = (e) => {
        e.preventDefault();
        if (editingRecord) {
            put(route('counseling.update', editingRecord.id), {
                onSuccess: () => {
                    closeRecordModal();
                    setDismissFlash(false);
                },
            });
        } else {
            post(route('counseling.store'), {
                onSuccess: () => {
                    closeRecordModal();
                    setDismissFlash(false);
                },
            });
        }
    };

    const openDeleteModal = (item: CounselingRecordItem) => {
        setRecordToDelete(item);
        setShowDeleteModal(true);
    };

    const handleDeleteRecord = () => {
        if (!recordToDelete) return;
        router.delete(route('counseling.destroy', recordToDelete.id), {
            onSuccess: () => {
                setShowDeleteModal(false);
                setRecordToDelete(null);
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
                            Bimbingan Konseling & Kedisiplinan Siswa
                        </h2>
                        <p className="mt-1 text-sm text-gray-500">
                            Pencatatan pelanggaran tata tertib berbobot poin, rekognisi prestasi, dan sesi konseling pembinaan.
                        </p>
                    </div>
                    <PrimaryButton onClick={openCreateModal} className="shadow-sm">
                        + Catat Insiden / Prestasi / BK
                    </PrimaryButton>
                </div>
                )
            }
        >
            <Head title="BK & Kedisiplinan Siswa" />

            <div className={isFm27 ? 'flex-1 flex flex-col gap-2 min-h-0 h-full overflow-y-auto pr-0.5 select-none' : 'py-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6'}>
                {isFm27 && (
                    <div className="fm-panel p-2 shrink-0 flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] font-extrabold text-blue-700 uppercase">
                            🛡️ BIMBINGAN KONSELING &amp; KEDISIPLINAN SISWA
                        </span>
                        <button type="button" onClick={openCreateModal} className="px-2.5 py-1 text-[11px] font-bold rounded-sm bg-blue-600 text-white hover:bg-blue-700">
                            + Catat Insiden / BK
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

                {/* Dashboard Stats */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="rounded-2xl border border-rose-100 bg-rose-50/50 p-5 shadow-sm">
                        <p className="text-xs font-semibold uppercase tracking-wider text-rose-700">Pelanggaran Tata Tertib</p>
                        <p className="mt-2 text-2xl font-black text-rose-900">{stats.total_violations}</p>
                        <span className="text-xs text-rose-600">Poin kedisiplinan minus</span>
                    </div>
                    <div className="rounded-2xl border border-emerald-100 bg-emerald-50/50 p-5 shadow-sm">
                        <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">Prestasi & Apresiasi</p>
                        <p className="mt-2 text-2xl font-black text-emerald-900">{stats.total_achievements}</p>
                        <span className="text-xs text-emerald-600">Poin penghargaan plus</span>
                    </div>
                    <div className="rounded-2xl border border-indigo-100 bg-indigo-50/50 p-5 shadow-sm">
                        <p className="text-xs font-semibold uppercase tracking-wider text-indigo-700">Sesi Bimbingan BK</p>
                        <p className="mt-2 text-2xl font-black text-indigo-900">{stats.total_counseling}</p>
                        <span className="text-xs text-indigo-600">Konseling & pembinaan diri</span>
                    </div>
                    <div className="rounded-2xl border border-amber-100 bg-amber-50/50 p-5 shadow-sm">
                        <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">Kasus Aktif / Tindak Lanjut</p>
                        <p className="mt-2 text-2xl font-black text-amber-900">{stats.active_cases}</p>
                        <span className="text-xs text-amber-600">Dalam proses pembinaan</span>
                    </div>
                </div>

                {/* Filter and Search Bar */}
                <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm space-y-4">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        {/* Type Tabs */}
                        <div className="flex items-center gap-1.5 p-1 bg-gray-100 rounded-xl overflow-x-auto text-xs font-semibold">
                            <button
                                type="button"
                                onClick={() => handleFilterChange('', selectedStatus)}
                                className={`px-3 py-1.5 rounded-lg transition-colors ${
                                    selectedType === '' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600 hover:text-gray-900'
                                }`}
                            >
                                Semua Jenis
                            </button>
                            <button
                                type="button"
                                onClick={() => handleFilterChange('pelanggaran', selectedStatus)}
                                className={`px-3 py-1.5 rounded-lg transition-colors ${
                                    selectedType === 'pelanggaran' ? 'bg-white text-rose-700 shadow-sm' : 'text-gray-600 hover:text-rose-700'
                                }`}
                            >
                                Pelanggaran
                            </button>
                            <button
                                type="button"
                                onClick={() => handleFilterChange('prestasi', selectedStatus)}
                                className={`px-3 py-1.5 rounded-lg transition-colors ${
                                    selectedType === 'prestasi' ? 'bg-white text-emerald-700 shadow-sm' : 'text-gray-600 hover:text-emerald-700'
                                }`}
                            >
                                Prestasi
                            </button>
                            <button
                                type="button"
                                onClick={() => handleFilterChange('konseling', selectedStatus)}
                                className={`px-3 py-1.5 rounded-lg transition-colors ${
                                    selectedType === 'konseling' ? 'bg-white text-indigo-700 shadow-sm' : 'text-gray-600 hover:text-indigo-700'
                                }`}
                            >
                                Konseling (BK)
                            </button>
                        </div>

                        {/* Status Select & Search Bar */}
                        <div className="flex items-center gap-3">
                            <select
                                value={selectedStatus}
                                onChange={(e) => handleFilterChange(selectedType, e.target.value)}
                                className="rounded-xl border-gray-300 text-xs focus:border-indigo-500 focus:ring-indigo-500 shadow-sm"
                            >
                                <option value="">Semua Status Kasus</option>
                                <option value="terbuka">Terbuka (Baru)</option>
                                <option value="dalam_proses">Dalam Proses</option>
                                <option value="selesai">Selesai / Dituntaskan</option>
                            </select>

                            <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
                                <TextInput
                                    type="text"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Cari siswa, NISN, judul..."
                                    className="text-xs py-1.5 w-48 sm:w-64"
                                />
                                <SecondaryButton type="submit" className="text-xs py-1.5">
                                    Cari
                                </SecondaryButton>
                            </form>
                        </div>
                    </div>
                </div>

                {/* Records Table */}
                <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
                    {records.data.length === 0 ? (
                        <div className="py-16 text-center">
                            <svg className="mx-auto h-12 w-12 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                            <p className="mt-3 text-sm font-medium text-gray-500">Belum ada rekam catatan yang sesuai filter.</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm text-gray-600">
                                <thead className="bg-gray-50/80 text-xs uppercase tracking-wider text-gray-600 border-b border-gray-100">
                                    <tr>
                                        <th className="py-3.5 px-4 font-semibold w-28">Tanggal</th>
                                        <th className="py-3.5 px-4 font-semibold">Identitas Siswa</th>
                                        <th className="py-3.5 px-4 font-semibold text-center w-28">Jenis</th>
                                        <th className="py-3.5 px-4 font-semibold">Kasus / Prestasi</th>
                                        <th className="py-3.5 px-4 font-semibold text-center w-20">Poin</th>
                                        <th className="py-3.5 px-4 font-semibold">Tindak Lanjut / Solusi</th>
                                        <th className="py-3.5 px-4 font-semibold text-center w-28">Status</th>
                                        <th className="py-3.5 px-4 font-semibold text-center w-24">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {records.data.map((item) => (
                                        <tr key={item.id} className="hover:bg-gray-50/60 transition-colors">
                                            <td className="py-4 px-4 text-xs font-mono text-gray-500 whitespace-nowrap">
                                                {typeof item.incident_date === 'string' ? item.incident_date.split('T')[0] : ''}
                                                {item.is_confidential && (
                                                    <span className="block text-[10px] text-amber-600 font-semibold mt-0.5">
                                                        🔒 Rahasia
                                                    </span>
                                                )}
                                            </td>
                                            <td className="py-4 px-4">
                                                <div className="font-semibold text-gray-900">{item.student?.name}</div>
                                                <div className="text-xs text-gray-400">
                                                    Kelas: {item.student?.current_class?.name || '-'} • NISN: {item.student?.nisn || '-'}
                                                </div>
                                            </td>
                                            <td className="py-4 px-4 text-center">
                                                {item.type === 'pelanggaran' && (
                                                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-rose-100 text-rose-700">
                                                        Pelanggaran
                                                    </span>
                                                )}
                                                {item.type === 'prestasi' && (
                                                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700">
                                                        Prestasi
                                                    </span>
                                                )}
                                                {item.type === 'konseling' && (
                                                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-indigo-100 text-indigo-700">
                                                        Konseling BK
                                                    </span>
                                                )}
                                            </td>
                                            <td className="py-4 px-4 max-w-xs">
                                                <div className="font-semibold text-gray-900 text-xs">{item.title}</div>
                                                <div className="text-[11px] text-indigo-600 font-medium">{item.category}</div>
                                                {item.description && (
                                                    <p className="text-xs text-gray-500 mt-1 line-clamp-2">
                                                        {item.description}
                                                    </p>
                                                )}
                                            </td>
                                            <td className="py-4 px-4 text-center font-bold">
                                                {item.type === 'pelanggaran' ? (
                                                    <span className="text-rose-600 font-mono">-{item.points}</span>
                                                ) : item.type === 'prestasi' ? (
                                                    <span className="text-emerald-600 font-mono">+{item.points}</span>
                                                ) : (
                                                    <span className="text-gray-400 font-mono">0</span>
                                                )}
                                            </td>
                                            <td className="py-4 px-4 max-w-xs">
                                                <p className="text-xs text-gray-700 line-clamp-2">
                                                    {item.action_taken || '-'}
                                                </p>
                                                {item.reporter && (
                                                    <span className="text-[10px] text-gray-400 block mt-1">
                                                        Oleh: {item.reporter.name}
                                                    </span>
                                                )}
                                            </td>
                                            <td className="py-4 px-4 text-center">
                                                {item.status === 'selesai' && (
                                                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                                                        Selesai
                                                    </span>
                                                )}
                                                {item.status === 'dalam_proses' && (
                                                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200">
                                                        Proses
                                                    </span>
                                                )}
                                                {item.status === 'terbuka' && (
                                                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-rose-50 text-rose-700 border border-rose-200">
                                                        Terbuka
                                                    </span>
                                                )}
                                            </td>
                                            <td className="py-4 px-4 text-center">
                                                <div className="flex items-center justify-center gap-2">
                                                    <button
                                                        onClick={() => openEditModal(item)}
                                                        className="p-1.5 text-gray-400 hover:text-indigo-600 rounded-lg hover:bg-gray-100 transition-colors"
                                                        title="Edit Catatan"
                                                    >
                                                        ✎
                                                    </button>
                                                    <button
                                                        onClick={() => openDeleteModal(item)}
                                                        className="p-1.5 text-gray-400 hover:text-rose-600 rounded-lg hover:bg-gray-100 transition-colors"
                                                        title="Hapus Catatan"
                                                    >
                                                        ✕
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {/* Pagination */}
                    {records.links && records.links.length > 3 && (
                        <div className="p-4 border-t border-gray-100 flex items-center justify-between">
                            <span className="text-xs text-gray-500">
                                Menampilkan {records.from || 0} - {records.to || 0} dari total {records.total} data
                            </span>
                            <div className="flex gap-1">
                                {records.links.map((link, i) => (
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

            {/* Modal Tambah / Edit Catatan BK & Kedisiplinan */}
            <Modal show={showRecordModal} onClose={closeRecordModal} maxWidth="2xl">
                <form onSubmit={handleSaveRecord} className="p-6">
                    <div className="flex items-center justify-between border-b border-gray-100 pb-4">
                        <h3 className="text-lg font-bold text-gray-900">
                            {editingRecord ? 'Perbarui Rekam Kasus / BK' : 'Catat Insiden / Prestasi / BK'}
                        </h3>
                        <button
                            type="button"
                            onClick={closeRecordModal}
                            className="text-gray-400 hover:text-gray-500 font-bold text-sm"
                        >
                            ✕
                        </button>
                    </div>

                    <div className="mt-6 space-y-4">
                        {/* Pilih Siswa */}
                        <div>
                            <InputLabel htmlFor="student_id" value="Pilih Peserta Didik *" />
                            <select
                                id="student_id"
                                value={data.student_id}
                                onChange={(e) => setData('student_id', Number(e.target.value))}
                                className="mt-1 block w-full rounded-xl border-gray-300 text-sm focus:border-indigo-500 focus:ring-indigo-500 shadow-sm"
                                required
                            >
                                {students.map((s) => (
                                    <option key={s.id} value={s.id}>
                                        {s.name} ({s.current_class?.name || 'Tanpa Kelas'} - NISN: {s.nisn || '-'})
                                    </option>
                                ))}
                            </select>
                            <InputError message={errors.student_id} className="mt-1" />
                        </div>

                        {/* Jenis Rekam Jejak */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <div>
                                <InputLabel htmlFor="type" value="Jenis Catatan *" />
                                <select
                                    id="type"
                                    value={data.type}
                                    onChange={(e) => {
                                        const val = e.target.value as CounselingRecordType;
                                        setData('type', val);
                                        if (val === 'prestasi') {
                                            setData('points', 10);
                                            setData('category', 'Akademik & Sains');
                                        } else if (val === 'pelanggaran') {
                                            setData('points', 5);
                                            setData('category', 'Kedisiplinan & Tata Tertib');
                                        } else {
                                            setData('points', 0);
                                            setData('category', 'Konseling Sosial & Karakter');
                                        }
                                    }}
                                    className="mt-1 block w-full rounded-xl border-gray-300 text-sm focus:border-indigo-500 focus:ring-indigo-500 shadow-sm"
                                >
                                    <option value="pelanggaran">Pelanggaran Kedisiplinan</option>
                                    <option value="prestasi">Pencapaian Prestasi</option>
                                    <option value="konseling">Sesi Konseling BK</option>
                                </select>
                                <InputError message={errors.type} className="mt-1" />
                            </div>

                            <div>
                                <InputLabel htmlFor="category" value="Kategori Kasus *" />
                                <input
                                    type="text"
                                    id="category"
                                    value={data.category}
                                    onChange={(e) => setData('category', e.target.value)}
                                    placeholder="Kedisiplinan / Sikap / Lomba..."
                                    className="mt-1 block w-full rounded-xl border-gray-300 text-sm focus:border-indigo-500 focus:ring-indigo-500 shadow-sm"
                                    required
                                />
                                <InputError message={errors.category} className="mt-1" />
                            </div>

                            <div>
                                <InputLabel htmlFor="points" value="Bobot Poin (0 - 100)" />
                                <input
                                    type="number"
                                    id="points"
                                    min="0"
                                    max="100"
                                    value={data.points}
                                    onChange={(e) => setData('points', Number(e.target.value))}
                                    className="mt-1 block w-full rounded-xl border-gray-300 text-sm focus:border-indigo-500 focus:ring-indigo-500 shadow-sm"
                                />
                                <InputError message={errors.points} className="mt-1" />
                            </div>
                        </div>

                        {/* Judul Kasus / Prestasi */}
                        <div>
                            <InputLabel htmlFor="title" value="Judul Peristiwa / Nama Prestasi *" />
                            <TextInput
                                id="title"
                                type="text"
                                value={data.title}
                                onChange={(e) => setData('title', e.target.value)}
                                placeholder="Contoh: Terlambat upacara bendera / Juara 1 Lomba Pidato..."
                                className="mt-1 block w-full text-sm"
                                required
                            />
                            <InputError message={errors.title} className="mt-1" />
                        </div>

                        {/* Kronologi / Deskripsi */}
                        <div>
                            <InputLabel htmlFor="description" value="Kronologi / Rincian Keterangan" />
                            <textarea
                                id="description"
                                rows={2}
                                value={data.description}
                                onChange={(e) => setData('description', e.target.value)}
                                placeholder="Jelaskan detail peristiwa secara objektif..."
                                className="mt-1 block w-full rounded-xl border-gray-300 text-sm focus:border-indigo-500 focus:ring-indigo-500 shadow-sm"
                            />
                            <InputError message={errors.description} className="mt-1" />
                        </div>

                        {/* Tindak Lanjut & Evaluasi */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <InputLabel htmlFor="action_taken" value="Tindakan / Solusi yang Diberikan" />
                                <textarea
                                    id="action_taken"
                                    rows={2}
                                    value={data.action_taken}
                                    onChange={(e) => setData('action_taken', e.target.value)}
                                    placeholder="Teguran lisan / Penghargaan sertifikat / Konseling..."
                                    className="mt-1 block w-full rounded-xl border-gray-300 text-sm focus:border-indigo-500 focus:ring-indigo-500 shadow-sm"
                                />
                                <InputError message={errors.action_taken} className="mt-1" />
                            </div>

                            <div>
                                <InputLabel htmlFor="follow_up_notes" value="Rencana Tindak Lanjut (Follow-Up)" />
                                <textarea
                                    id="follow_up_notes"
                                    rows={2}
                                    value={data.follow_up_notes}
                                    onChange={(e) => setData('follow_up_notes', e.target.value)}
                                    placeholder="Pemantauan perilaku 2 pekan / Panggilan ortu jika berulang..."
                                    className="mt-1 block w-full rounded-xl border-gray-300 text-sm focus:border-indigo-500 focus:ring-indigo-500 shadow-sm"
                                />
                                <InputError message={errors.follow_up_notes} className="mt-1" />
                            </div>
                        </div>

                        {/* Status, Tanggal, & Confidential */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
                            <div>
                                <InputLabel htmlFor="status" value="Status Kasus *" />
                                <select
                                    id="status"
                                    value={data.status}
                                    onChange={(e) => setData('status', e.target.value as CounselingRecordStatus)}
                                    className="mt-1 block w-full rounded-xl border-gray-300 text-sm focus:border-indigo-500 focus:ring-indigo-500 shadow-sm"
                                >
                                    <option value="selesai">Selesai / Tuntas</option>
                                    <option value="dalam_proses">Dalam Proses Pembinaan</option>
                                    <option value="terbuka">Terbuka (Baru Dilaporkan)</option>
                                </select>
                                <InputError message={errors.status} className="mt-1" />
                            </div>

                            <div>
                                <InputLabel htmlFor="incident_date" value="Tanggal Peristiwa *" />
                                <input
                                    type="date"
                                    id="incident_date"
                                    value={data.incident_date}
                                    onChange={(e) => setData('incident_date', e.target.value)}
                                    className="mt-1 block w-full rounded-xl border-gray-300 text-sm focus:border-indigo-500 focus:ring-indigo-500 shadow-sm"
                                    required
                                />
                                <InputError message={errors.incident_date} className="mt-1" />
                            </div>

                            <div className="pt-5 flex items-center gap-2">
                                <input
                                    type="checkbox"
                                    id="is_confidential"
                                    checked={data.is_confidential}
                                    onChange={(e) => setData('is_confidential', e.target.checked)}
                                    className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 h-4 w-4"
                                />
                                <label htmlFor="is_confidential" className="text-xs font-medium text-gray-700 cursor-pointer">
                                    🔒 Rahasia BK (Hanya Guru & Konselor)
                                </label>
                            </div>
                        </div>
                    </div>

                    <div className="mt-8 flex justify-end gap-3 border-t border-gray-100 pt-4">
                        <SecondaryButton type="button" onClick={closeRecordModal}>
                            Batal
                        </SecondaryButton>
                        <PrimaryButton disabled={processing}>
                            {processing ? 'Menyimpan...' : editingRecord ? 'Simpan Perubahan' : 'Catat ke Sistem'}
                        </PrimaryButton>
                    </div>
                </form>
            </Modal>

            {/* Modal Konfirmasi Hapus */}
            <Modal show={showDeleteModal} onClose={() => setShowDeleteModal(false)} maxWidth="sm">
                <div className="p-6">
                    <h3 className="text-lg font-bold text-gray-900">Konfirmasi Hapus</h3>
                    <p className="mt-2 text-sm text-gray-600">
                        Apakah Anda yakin ingin menghapus catatan "{recordToDelete?.title}" atas nama siswa{' '}
                        <strong>{recordToDelete?.student?.name}</strong>? Tindakan ini tidak dapat dibatalkan.
                    </p>
                    <div className="mt-6 flex justify-end gap-3">
                        <SecondaryButton onClick={() => setShowDeleteModal(false)}>
                            Batal
                        </SecondaryButton>
                        <DangerButton onClick={handleDeleteRecord}>
                            Ya, Hapus
                        </DangerButton>
                    </div>
                </div>
            </Modal>
        </AuthenticatedLayout>
    );
}
