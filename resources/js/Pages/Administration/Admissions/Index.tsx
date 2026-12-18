import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import {
    AdmissionApplicationItem,
    AdmissionBatchItem,
    AdmissionStats,
    AdmissionStatus,
    GradeLevel,
    PageProps,
    PaginatedData,
} from '@/types';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { FormEventHandler, Suspense, lazy, useEffect, useState } from 'react';

const AdmissionsModals = lazy(() => import('./Partials/AdmissionsModals'));

interface Props {
    applications: PaginatedData<AdmissionApplicationItem>;
    batches: AdmissionBatchItem[];
    classes: Array<{
        id: number;
        name: string;
        grade_level_id: number;
        capacity: number;
        grade_level?: { id: number; name: string } | null;
    }>;
    gradeLevels: GradeLevel[];
    stats: AdmissionStats;
    filters: {
        search?: string;
        batch_id?: string | number;
        status?: string;
        learning_type?: string;
        grade_level_id?: string | number;
        tab?: string;
    };
}

export default function AdmissionsIndex({
    applications,
    batches,
    classes,
    gradeLevels,
    stats,
    filters,
}: Props) {
    const { flash, activeTemplate } = usePage<PageProps>().props;
    const isFm27 = activeTemplate?.slug === 'fm27' || activeTemplate?.layout_shell === 'dual-topbar-widescreen';
    const [dismissFlash, setDismissFlash] = useState(false);

    // Active Tab
    const [activeTab, setActiveTab] = useState<'applications' | 'batches'>(
        filters.tab === 'batches' ? 'batches' : 'applications'
    );

    // Filter states
    const [search, setSearch] = useState(filters.search || '');
    const [selectedBatchId, setSelectedBatchId] = useState(filters.batch_id ? String(filters.batch_id) : '');
    const [selectedStatus, setSelectedStatus] = useState(filters.status || '');
    const [selectedLearningType, setSelectedLearningType] = useState(filters.learning_type || '');
    const [selectedGradeLevelId, setSelectedGradeLevelId] = useState(filters.grade_level_id ? String(filters.grade_level_id) : '');

    // Modals
    const [showReviewModal, setShowReviewModal] = useState(false);
    const [showConvertModal, setShowConvertModal] = useState(false);
    const [showBatchModal, setShowBatchModal] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);

    // Selected Items
    const [selectedApp, setSelectedApp] = useState<AdmissionApplicationItem | null>(null);
    const [editingBatch, setEditingBatch] = useState<AdmissionBatchItem | null>(null);

    // Forms
    const reviewForm = useForm<{
        status: AdmissionStatus;
        review_notes: string;
        assessment_score: string | number;
        verified_documents: string[];
    }>({
        status: 'under_review',
        review_notes: '',
        assessment_score: '',
        verified_documents: [],
    });

    const convertForm = useForm<{
        school_class_id: string | number;
        nis: string;
    }>({
        school_class_id: '',
        nis: '',
    });

    const batchForm = useForm<{
        name: string;
        batch_code: string;
        start_date: string;
        end_date: string;
        quota: number | string;
        registration_fee: number | string;
        is_active: boolean;
        description: string;
        required_documents: string[];
    }>({
        name: '',
        batch_code: '',
        start_date: new Date().toISOString().split('T')[0],
        end_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        quota: 60,
        registration_fee: 150000,
        is_active: true,
        description: '',
        required_documents: ['Akta Kelahiran', 'Kartu Keluarga', 'Pas Foto 3x4', 'Salinan Rapor Terakhir'],
    });

    // Auto dismiss flash
    useEffect(() => {
        if (flash.success || flash.error) {
            setDismissFlash(false);
            const timer = setTimeout(() => setDismissFlash(true), 6000);
            return () => clearTimeout(timer);
        }
    }, [flash]);

    // Handle filter submit
    const handleFilter = (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        router.get(
            route('admissions.index'),
            {
                search: search || undefined,
                batch_id: selectedBatchId || undefined,
                status: selectedStatus || undefined,
                learning_type: selectedLearningType || undefined,
                grade_level_id: selectedGradeLevelId || undefined,
                tab: activeTab,
            },
            { preserveState: true, replace: true }
        );
    };

    const handleResetFilter = () => {
        setSearch('');
        setSelectedBatchId('');
        setSelectedStatus('');
        setSelectedLearningType('');
        setSelectedGradeLevelId('');
        router.get(route('admissions.index'), { tab: activeTab }, { preserveState: true, replace: true });
    };

    // Open Review Modal
    const openReviewModal = (app: AdmissionApplicationItem) => {
        setSelectedApp(app);
        const docs = app.documents || [];
        const verifiedDocKeys = docs.filter((d) => d.verified).map((d) => d.key);

        reviewForm.setData({
            status: app.status,
            review_notes: app.review_notes || '',
            assessment_score: app.assessment_score !== null && app.assessment_score !== undefined ? app.assessment_score : '',
            verified_documents: verifiedDocKeys,
        });
        setShowReviewModal(true);
    };

    const handleReviewSubmit: FormEventHandler = (e) => {
        e.preventDefault();
        if (!selectedApp) return;

        reviewForm.patch(route('admissions.status', selectedApp.id), {
            onSuccess: () => {
                setShowReviewModal(false);
                setSelectedApp(null);
            },
        });
    };

    // Open Convert Modal
    const openConvertModal = (app: AdmissionApplicationItem) => {
        setSelectedApp(app);
        // Find best match class for grade level
        const matchingClass = classes.find((c) => c.grade_level_id === app.target_grade_level_id);
        convertForm.setData({
            school_class_id: matchingClass ? matchingClass.id : (classes[0]?.id || ''),
            nis: app.nisn || '',
        });
        setShowConvertModal(true);
    };

    const handleConvertSubmit: FormEventHandler = (e) => {
        e.preventDefault();
        if (!selectedApp) return;

        convertForm.post(route('admissions.convert', selectedApp.id), {
            onSuccess: () => {
                setShowConvertModal(false);
                setSelectedApp(null);
            },
        });
    };

    // Open Batch Modal (New or Edit)
    const openNewBatchModal = () => {
        setEditingBatch(null);
        batchForm.reset();
        batchForm.setData({
            name: '',
            batch_code: `GEL-${new Date().getFullYear()}-${batches.length + 1}`,
            start_date: new Date().toISOString().split('T')[0],
            end_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            quota: 60,
            registration_fee: 150000,
            is_active: true,
            description: '',
            required_documents: ['Akta Kelahiran', 'Kartu Keluarga', 'Pas Foto 3x4', 'Salinan Rapor Terakhir'],
        });
        setShowBatchModal(true);
    };

    const openEditBatchModal = (batch: AdmissionBatchItem) => {
        setEditingBatch(batch);
        batchForm.setData({
            name: batch.name,
            batch_code: batch.batch_code,
            start_date: batch.start_date,
            end_date: batch.end_date,
            quota: batch.quota,
            registration_fee: batch.registration_fee,
            is_active: batch.is_active,
            description: batch.description || '',
            required_documents: batch.required_documents || ['Akta Kelahiran', 'Kartu Keluarga', 'Pas Foto 3x4'],
        });
        setShowBatchModal(true);
    };

    const handleBatchSubmit: FormEventHandler = (e) => {
        e.preventDefault();
        if (editingBatch) {
            batchForm.put(route('admissions.batches.update', editingBatch.id), {
                onSuccess: () => {
                    setShowBatchModal(false);
                    setEditingBatch(null);
                },
            });
        } else {
            batchForm.post(route('admissions.batches.store'), {
                onSuccess: () => {
                    setShowBatchModal(false);
                },
            });
        }
    };

    const handleToggleBatch = (batch: AdmissionBatchItem) => {
        if (confirm(`Apakah Anda yakin ingin ${batch.is_active ? 'menonaktifkan' : 'mengaktifkan'} gelombang "${batch.name}"?`)) {
            router.patch(route('admissions.batches.toggle', batch.id));
        }
    };

    // Open Delete Modal
    const openDeleteModal = (app: AdmissionApplicationItem) => {
        setSelectedApp(app);
        setShowDeleteModal(true);
    };

    const handleDeleteSubmit: FormEventHandler = (e) => {
        e.preventDefault();
        if (!selectedApp) return;

        router.delete(route('admissions.destroy', selectedApp.id), {
            onSuccess: () => {
                setShowDeleteModal(false);
                setSelectedApp(null);
            },
        });
    };

    // Format currency
    const formatRupiah = (val: number) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            maximumFractionDigits: 0,
        }).format(val);
    };

    // Format date
    const formatDate = (dateStr?: string | null) => {
        if (!dateStr) return '-';
        return new Date(dateStr).toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
        });
    };

    // Status helpers
    const getStatusBadge = (status: AdmissionStatus, isConverted?: boolean) => {
        if (isConverted) {
            return (
                <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-300">
                    <svg className="w-3.5 h-3.5 mr-1 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    Siswa Aktif
                </span>
            );
        }

        switch (status) {
            case 'submitted':
                return (
                    <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 border border-blue-200">
                        Menunggu Verifikasi
                    </span>
                );
            case 'under_review':
                return (
                    <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-amber-100 text-amber-800 border border-amber-200">
                        Sedang Ditinjau
                    </span>
                );
            case 'assessed':
                return (
                    <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800 border border-purple-200">
                        Asesmen Selesai
                    </span>
                );
            case 'accepted':
                return (
                    <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800 border border-green-300">
                        Diterima
                    </span>
                );
            case 'rejected':
                return (
                    <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-rose-100 text-rose-800 border border-rose-200">
                        Tidak Diterima
                    </span>
                );
            default:
                return null;
        }
    };

    // WhatsApp quick link
    const getWaLink = (phone?: string | null, studentName?: string, regNo?: string) => {
        if (!phone) return null;
        let clean = phone.replace(/[^0-9]/g, '');
        if (clean.startsWith('0')) {
            clean = '62' + clean.slice(1);
        }
        const text = encodeURIComponent(
            `Halo Bapak/Ibu orang tua/wali dari calon siswa ${studentName || ''} (No. Registrasi PPDB: ${regNo || ''}). Kami dari Tim Panitia Admisi Sekolah...`
        );
        return `https://wa.me/${clean}?text=${text}`;
    };

    const documentChecklistOptions = [
        'Akta Kelahiran',
        'Kartu Keluarga',
        'Pas Foto 3x4',
        'Salinan Rapor Terakhir',
        'Surat Keterangan Lulus / Ijazah',
        'Surat Rekomendasi / Psikolog',
    ];

    return (
        <AuthenticatedLayout
            header={
                isFm27 ? undefined : (
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900 leading-tight">
                            Admisi & PPDB Online Mandiri
                        </h2>
                        <p className="text-sm text-gray-500 mt-1">
                            Manajemen gelombang seleksi, verifikasi berkas calon siswa baru, serta konversi 1-klik ke Buku Induk Siswa.
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <a
                            href={route('ppdb.index')}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center px-3.5 py-2 border border-gray-300 rounded-lg shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 transition"
                        >
                            <svg className="w-4 h-4 mr-2 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                            </svg>
                            Laman Pendaftaran Publik
                        </a>
                        <PrimaryButton onClick={openNewBatchModal} className="flex items-center gap-1.5 shadow-sm">
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                            </svg>
                            Tambah Gelombang
                        </PrimaryButton>
                    </div>
                </div>
                )
            }
        >
            <Head title="Admisi & PPDB Online" />

            <div className={isFm27 ? 'flex-1 flex flex-col gap-2 min-h-0 h-full select-none' : 'py-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6'}>
                {/* Flash Messages */}
                {flash.success && !dismissFlash && (
                    <div className={isFm27
                        ? 'fm-panel px-3 py-1.5 text-xs font-bold text-emerald-800 bg-emerald-100 border-emerald-400 flex items-center justify-between shrink-0'
                        : 'p-4 bg-emerald-50 border-l-4 border-emerald-500 rounded-r-lg shadow-sm flex items-start justify-between'
                    }>
                        <div className="flex items-center">
                            <svg className="w-4 h-4 text-emerald-600 mr-2 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <p className="text-xs sm:text-sm font-medium text-emerald-800">{flash.success}</p>
                        </div>
                        <button onClick={() => setDismissFlash(true)} className="text-emerald-600 hover:text-emerald-800 font-bold">
                            &times;
                        </button>
                    </div>
                )}
                {flash.error && !dismissFlash && (
                    <div className={isFm27
                        ? 'fm-panel px-3 py-1.5 text-xs font-bold text-rose-800 bg-rose-100 border-rose-400 flex items-center justify-between shrink-0'
                        : 'p-4 bg-rose-50 border-l-4 border-rose-500 rounded-r-lg shadow-sm flex items-start justify-between'
                    }>
                        <div className="flex items-center">
                            <svg className="w-4 h-4 text-rose-600 mr-2 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <p className="text-xs sm:text-sm font-medium text-rose-800">{flash.error}</p>
                        </div>
                        <button onClick={() => setDismissFlash(true)} className="text-rose-600 hover:text-rose-800 font-bold">
                            &times;
                        </button>
                    </div>
                )}

                {isFm27 ? (
                    <>
                        {/* FM27 4 Stat KPI Cards */}
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 shrink-0">
                            <div className="fm-top-card p-2.5 border-l-4 border-l-blue-600">
                                <div className="text-[10px] font-bold uppercase text-slate-600">Total Pendaftar</div>
                                <div className="text-xl font-extrabold text-slate-900 mt-0.5">{stats.total_applications}</div>
                                <div className="text-[10px] text-slate-500">Seluruh berkas masuk</div>
                            </div>
                            <div className="fm-top-card p-2.5 border-l-4 border-l-amber-500">
                                <div className="text-[10px] font-bold uppercase text-amber-700">Perlu Verifikasi</div>
                                <div className="text-xl font-extrabold text-amber-700 mt-0.5">{stats.pending_review}</div>
                                <div className="text-[10px] text-slate-500">Menunggu pemeriksaan tim</div>
                            </div>
                            <div className="fm-top-card p-2.5 border-l-4 border-l-purple-600">
                                <div className="text-[10px] font-bold uppercase text-purple-700">Sedang Diasesmen</div>
                                <div className="text-xl font-extrabold text-purple-700 mt-0.5">{stats.assessed}</div>
                                <div className="text-[10px] text-slate-500">Observasi & wawancara</div>
                            </div>
                            <div className="fm-top-card p-2.5 border-l-4 border-l-emerald-600">
                                <div className="text-[10px] font-bold uppercase text-emerald-700">Calon Siswa Diterima</div>
                                <div className="text-xl font-extrabold text-emerald-700 mt-0.5">{stats.accepted}</div>
                                <div className="text-[10px] text-slate-500">Siap konversi ke Buku Induk</div>
                            </div>
                        </div>

                        {/* FM27 Tactical Tab & Action Strip */}
                        <div className="fm-panel p-2 shrink-0 flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5">
                                <span className="text-[11px] font-extrabold text-blue-700 uppercase mr-1">
                                    🎓 ADMISI & PPDB:
                                </span>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setActiveTab('applications');
                                        router.get(route('admissions.index'), { tab: 'applications' }, { preserveState: true });
                                    }}
                                    className={`px-2.5 py-1 text-[11px] font-bold uppercase rounded-sm border transition ${
                                        activeTab === 'applications'
                                            ? 'bg-slate-800 text-white border-slate-900'
                                            : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                                    }`}
                                >
                                    📋 Antrean Calon Siswa ({applications.total})
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setActiveTab('batches');
                                        router.get(route('admissions.index'), { tab: 'batches' }, { preserveState: true });
                                    }}
                                    className={`px-2.5 py-1 text-[11px] font-bold uppercase rounded-sm border transition ${
                                        activeTab === 'batches'
                                            ? 'bg-slate-800 text-white border-slate-900'
                                            : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                                    }`}
                                >
                                    📅 Gelombang PPDB ({batches.length})
                                </button>
                            </div>
                            <div className="flex items-center gap-1.5">
                                <a
                                    href={route('ppdb.index')}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="px-2.5 py-1 text-[11px] font-bold bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 rounded-sm"
                                >
                                    🌐 Laman Publik
                                </a>
                                <button
                                    type="button"
                                    onClick={openNewBatchModal}
                                    className="px-2.5 py-1 text-[11px] font-bold bg-blue-600 text-white hover:bg-blue-700 rounded-sm"
                                >
                                    + Tambah Gelombang
                                </button>
                            </div>
                        </div>
                    </>
                ) : (
                    <>

                {/* 4 Stat KPI Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm hover:shadow transition">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                                    Total Pendaftar
                                </p>
                                <p className="text-2xl font-black text-gray-900 mt-1">
                                    {stats.total_applications}
                                </p>
                                <p className="text-xs text-gray-400 mt-1">Seluruh berkas masuk</p>
                            </div>
                            <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
                                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                                </svg>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm hover:shadow transition">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-wider text-amber-600">
                                    Perlu Verifikasi
                                </p>
                                <p className="text-2xl font-black text-amber-700 mt-1">
                                    {stats.pending_review}
                                </p>
                                <p className="text-xs text-gray-400 mt-1">Menunggu pemeriksaan tim</p>
                            </div>
                            <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
                                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm hover:shadow transition">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-wider text-purple-600">
                                    Sedang Diasesmen
                                </p>
                                <p className="text-2xl font-black text-purple-700 mt-1">
                                    {stats.assessed}
                                </p>
                                <p className="text-xs text-gray-400 mt-1">Observasi & wawancara</p>
                            </div>
                            <div className="p-3 bg-purple-50 text-purple-600 rounded-xl">
                                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                                </svg>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm hover:shadow transition">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600">
                                    Calon Siswa Diterima
                                </p>
                                <p className="text-2xl font-black text-emerald-700 mt-1">
                                    {stats.accepted}
                                </p>
                                <p className="text-xs text-gray-400 mt-1">Siap dikonversi ke Buku Induk</p>
                            </div>
                            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
                                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                                </svg>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Tabs Navigation */}
                <div className="border-b border-gray-200">
                    <nav className="-mb-px flex space-x-8">
                        <button
                            onClick={() => {
                                setActiveTab('applications');
                                router.get(route('admissions.index'), { tab: 'applications' }, { preserveState: true });
                            }}
                            className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center transition ${
                                activeTab === 'applications'
                                    ? 'border-indigo-600 text-indigo-600'
                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                            }`}
                        >
                            <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                            </svg>
                            Antrean Calon Siswa
                            <span className="ml-2 py-0.5 px-2 rounded-full text-xs font-semibold bg-gray-100 text-gray-600">
                                {applications.total}
                            </span>
                        </button>

                        <button
                            onClick={() => {
                                setActiveTab('batches');
                                router.get(route('admissions.index'), { tab: 'batches' }, { preserveState: true });
                            }}
                            className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center transition ${
                                activeTab === 'batches'
                                    ? 'border-indigo-600 text-indigo-600'
                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                            }`}
                        >
                            <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                            Gelombang PPDB
                            <span className="ml-2 py-0.5 px-2 rounded-full text-xs font-semibold bg-gray-100 text-gray-600">
                                {batches.length}
                            </span>
                        </button>
                    </nav>
                </div>
                    </>
                )}

                {/* TAB 1: Antrean Calon Siswa */}
                {activeTab === 'applications' && (
                    <div className={isFm27 ? 'flex-1 min-h-0 flex flex-col gap-2' : 'space-y-4'}>
                        {/* Filter Bar */}
                        <div className={isFm27
                            ? 'fm-panel p-2 shrink-0'
                            : 'bg-white p-4 rounded-xl shadow-sm border border-gray-100'
                        }>
                            <form onSubmit={handleFilter} className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 ${isFm27 ? 'gap-1.5' : 'gap-3'}`}>
                                <div className="lg:col-span-2">
                                    <TextInput
                                        type="text"
                                        placeholder="Cari Nama / No. Registrasi / NISN..."
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        className={`w-full ${isFm27 ? 'text-[11px] py-1 px-2 rounded-sm' : 'text-sm'}`}
                                    />
                                </div>
                                <div>
                                    <select
                                        value={selectedBatchId}
                                        onChange={(e) => setSelectedBatchId(e.target.value)}
                                        className={`w-full border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 ${isFm27 ? 'text-[11px] py-1 px-2 rounded-sm bg-white' : 'text-sm rounded-lg shadow-sm'}`}
                                    >
                                        <option value="">Semua Gelombang</option>
                                        {batches.map((b) => (
                                            <option key={b.id} value={b.id}>
                                                {b.name} ({b.batch_code})
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <select
                                        value={selectedStatus}
                                        onChange={(e) => setSelectedStatus(e.target.value)}
                                        className={`w-full border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 ${isFm27 ? 'text-[11px] py-1 px-2 rounded-sm bg-white' : 'text-sm rounded-lg shadow-sm'}`}
                                    >
                                        <option value="">Semua Status</option>
                                        <option value="submitted">Menunggu Verifikasi</option>
                                        <option value="under_review">Sedang Ditinjau</option>
                                        <option value="assessed">Asesmen Selesai</option>
                                        <option value="accepted">Diterima</option>
                                        <option value="rejected">Tidak Diterima</option>
                                    </select>
                                </div>
                                <div>
                                    <select
                                        value={selectedLearningType}
                                        onChange={(e) => setSelectedLearningType(e.target.value)}
                                        className={`w-full border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 ${isFm27 ? 'text-[11px] py-1 px-2 rounded-sm bg-white' : 'text-sm rounded-lg shadow-sm'}`}
                                    >
                                        <option value="">Semua Jalur</option>
                                        <option value="reguler">Reguler</option>
                                        <option value="homeschooling">Homeschooling</option>
                                    </select>
                                </div>
                                <div className="flex items-center gap-1.5">
                                    <PrimaryButton type="submit" className={`w-full justify-center ${isFm27 ? '!py-1 !text-[11px] !rounded-sm' : ''}`}>
                                        Filter
                                    </PrimaryButton>
                                    {(search || selectedBatchId || selectedStatus || selectedLearningType || selectedGradeLevelId) && (
                                        <SecondaryButton type="button" onClick={handleResetFilter} title="Reset Filter" className={isFm27 ? '!py-1 !text-[11px] !rounded-sm' : ''}>
                                            Reset
                                        </SecondaryButton>
                                    )}
                                </div>
                            </form>
                        </div>

                        {/* Applications Table */}
                        <div className={isFm27
                            ? 'fm-panel flex-1 min-h-0 flex flex-col overflow-hidden'
                            : 'bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden'
                        }>
                            <div className={isFm27 ? 'flex-1 min-h-0 overflow-auto' : 'overflow-x-auto'}>
                                <table className={isFm27 ? 'fm-table w-full' : 'min-w-full divide-y divide-gray-200'}>
                                    <thead className={isFm27 ? 'sticky top-0 z-10' : 'bg-gray-50 text-xs font-semibold uppercase tracking-wider text-gray-500'}>
                                        <tr>
                                            <th className="px-5 py-3.5 text-left">No. Registrasi</th>
                                            <th className="px-5 py-3.5 text-left">Calon Siswa</th>
                                            <th className="px-5 py-3.5 text-left">Jenjang & Jalur</th>
                                            <th className="px-5 py-3.5 text-left">Gelombang</th>
                                            <th className="px-5 py-3.5 text-left">Kontak Orang Tua</th>
                                            <th className="px-5 py-3.5 text-center">Berkas</th>
                                            <th className="px-5 py-3.5 text-center">Status</th>
                                            <th className="px-5 py-3.5 text-right">Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100 text-sm">
                                        {applications.data.length === 0 ? (
                                            <tr>
                                                <td colSpan={8} className="px-5 py-12 text-center text-gray-400">
                                                    <svg className="w-12 h-12 mx-auto text-gray-300 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                                    </svg>
                                                    Belum ada berkas pendaftaran calon siswa pada kriteria filter ini.
                                                </td>
                                            </tr>
                                        ) : (
                                            applications.data.map((app) => {
                                                const uploadedDocsCount = (app.documents || []).filter((d) => d.path).length;
                                                const totalDocsCount = (app.documents || []).length;
                                                const parentPhone = app.father_phone || app.mother_phone || app.phone;
                                                const parentName = app.father_name || app.mother_name || 'Orang Tua / Wali';
                                                const waLink = getWaLink(parentPhone, app.name, app.registration_number);

                                                return (
                                                    <tr key={app.id} className="hover:bg-gray-50/70 transition">
                                                        <td className="px-5 py-4 whitespace-nowrap">
                                                            <div className="font-mono font-bold text-indigo-600 text-xs">
                                                                {app.registration_number}
                                                            </div>
                                                            <div className="text-xs text-gray-400 mt-0.5">
                                                                {formatDate(app.created_at)}
                                                            </div>
                                                        </td>
                                                        <td className="px-5 py-4">
                                                            <div className="font-semibold text-gray-900">
                                                                {app.name}
                                                            </div>
                                                            <div className="text-xs text-gray-500 flex items-center gap-1.5 mt-0.5">
                                                                <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                                                                    app.gender === 'L' ? 'bg-blue-50 text-blue-600' : 'bg-pink-50 text-pink-600'
                                                                }`}>
                                                                    {app.gender === 'L' ? 'Laki-laki' : 'Perempuan'}
                                                                </span>
                                                                <span>•</span>
                                                                <span>{app.birth_place || '-'}, {formatDate(app.birth_date)}</span>
                                                            </div>
                                                            {app.nisn && (
                                                                <div className="text-[11px] text-gray-400 font-mono mt-0.5">
                                                                    NISN: {app.nisn}
                                                                </div>
                                                            )}
                                                        </td>
                                                        <td className="px-5 py-4 whitespace-nowrap">
                                                            <div className="font-medium text-gray-800 text-xs">
                                                                {app.grade_level?.name || 'Jenjang Belum Dipilih'}
                                                            </div>
                                                            <span className={`inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-semibold ${
                                                                app.learning_type === 'homeschooling'
                                                                    ? 'bg-amber-100 text-amber-800'
                                                                    : 'bg-indigo-100 text-indigo-800'
                                                            }`}>
                                                                {app.learning_type === 'homeschooling' ? 'Homeschooling' : 'Reguler'}
                                                            </span>
                                                        </td>
                                                        <td className="px-5 py-4 whitespace-nowrap">
                                                            <div className="text-xs font-medium text-gray-700">
                                                                {app.batch?.name || '-'}
                                                            </div>
                                                            <div className="text-[10px] text-gray-400 font-mono">
                                                                {app.batch?.batch_code}
                                                            </div>
                                                        </td>
                                                        <td className="px-5 py-4 whitespace-nowrap">
                                                            <div className="text-xs font-medium text-gray-800">
                                                                {parentName}
                                                            </div>
                                                            {parentPhone ? (
                                                                <div className="flex items-center gap-1.5 mt-1">
                                                                    <span className="text-xs text-gray-500 font-mono">
                                                                        {parentPhone}
                                                                    </span>
                                                                    {waLink && (
                                                                        <a
                                                                            href={waLink}
                                                                            target="_blank"
                                                                            rel="noopener noreferrer"
                                                                            title="Kirim pesan WhatsApp"
                                                                            className="p-1 bg-green-50 text-green-600 hover:bg-green-100 rounded-md transition"
                                                                        >
                                                                            <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
                                                                                <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.711 2.598 2.669-.699c.969.54 1.772.822 2.791.822 3.181 0 5.767-2.586 5.768-5.766 0-3.18-2.587-5.808-5.768-5.808zm3.385 8.213c-.149.42-1.002.822-1.391.849-.389.027-.852.126-2.502-.556-1.986-.82-3.238-2.829-3.336-2.961-.099-.132-.801-1.066-.801-2.033 0-.967.509-1.442.69-1.638.181-.196.396-.245.528-.245.132 0 .264.002.378.008.12.006.28-.046.438.334.162.388.552 1.346.599 1.445.048.099.08.214.015.343-.065.129-.098.211-.196.326-.098.115-.207.257-.295.345-.098.098-.201.205-.087.401.114.196.507.838 1.09 1.356.751.668 1.385.875 1.581.973.196.098.312.083.428-.05.116-.133.498-.58.631-.779.133-.199.265-.166.444-.099.179.066 1.139.537 1.335.635.196.098.328.147.378.23.05.083.05.479-.099.899zM12 2C6.477 2 2 6.477 2 12c0 1.89.525 3.66 1.438 5.168L2 22l4.98-1.306C8.423 21.549 10.155 22 12 22c5.523 0 10-4.477 10-10S17.523 2 12 2zm0 18c-1.637 0-3.167-.47-4.46-1.282l-.32-.2-2.96.776.79-2.885-.208-.332C3.99 14.805 3.5 13.447 3.5 12c0-4.687 3.813-8.5 8.5-8.5s8.5 3.813 8.5 8.5-3.813 8.5-8.5 8.5z" />
                                                                            </svg>
                                                                        </a>
                                                                    )}
                                                                </div>
                                                            ) : (
                                                                <span className="text-xs text-gray-400 italic">Tidak ada nomor</span>
                                                            )}
                                                        </td>
                                                        <td className="px-5 py-4 whitespace-nowrap text-center">
                                                            <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                                                                uploadedDocsCount > 0
                                                                    ? 'bg-blue-50 text-blue-700'
                                                                    : 'bg-gray-100 text-gray-500'
                                                            }`}>
                                                                {uploadedDocsCount} / {totalDocsCount || 0}
                                                            </span>
                                                        </td>
                                                        <td className="px-5 py-4 whitespace-nowrap text-center">
                                                            {getStatusBadge(app.status, app.is_converted)}
                                                            {app.assessment_score !== null && app.assessment_score !== undefined && (
                                                                <div className="text-[11px] text-gray-500 font-semibold mt-1">
                                                                    Skor: {app.assessment_score}
                                                                </div>
                                                            )}
                                                        </td>
                                                        <td className="px-5 py-4 whitespace-nowrap text-right space-x-1.5">
                                                            <button
                                                                onClick={() => openReviewModal(app)}
                                                                title="Tinjau Berkas & Penilaian"
                                                                className="px-2.5 py-1.5 text-xs font-medium text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-md transition"
                                                            >
                                                                Tinjau
                                                            </button>

                                                            {app.status === 'accepted' && !app.is_converted && (
                                                                <button
                                                                    onClick={() => openConvertModal(app)}
                                                                    title="Konversi ke Siswa Aktif di Buku Induk"
                                                                    className="px-2.5 py-1.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-md shadow-sm transition"
                                                                >
                                                                    + Masuk Buku Induk
                                                                </button>
                                                            )}

                                                            {!app.is_converted && (
                                                                <button
                                                                    onClick={() => openDeleteModal(app)}
                                                                    title="Hapus pendaftaran"
                                                                    className="p-1.5 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition"
                                                                >
                                                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                                    </svg>
                                                                </button>
                                                            )}
                                                        </td>
                                                    </tr>
                                                );
                                            })
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            {/* Pagination Links */}
                            {applications.links && applications.links.length > 3 && (
                                <div className="px-5 py-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between">
                                    <div className="text-xs text-gray-500">
                                        Menampilkan <span className="font-semibold">{applications.from || 0}</span> sampai{' '}
                                        <span className="font-semibold">{applications.to || 0}</span> dari{' '}
                                        <span className="font-semibold">{applications.total}</span> calon siswa
                                    </div>
                                    <div className="flex gap-1">
                                        {applications.links.map((link, idx) => (
                                            <Link
                                                key={idx}
                                                href={link.url || '#'}
                                                className={`px-3 py-1.5 text-xs rounded-md transition ${
                                                    link.active
                                                        ? 'bg-indigo-600 text-white font-semibold'
                                                        : link.url
                                                        ? 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-100'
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
                )}

                {/* TAB 2: Gelombang PPDB */}
                {activeTab === 'batches' && (
                    <div className={isFm27 ? 'flex-1 min-h-0 flex flex-col' : 'space-y-4'}>
                        <div className={isFm27
                            ? 'fm-panel flex-1 min-h-0 flex flex-col overflow-hidden'
                            : 'bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden'
                        }>
                            <div className={isFm27 ? 'flex-1 min-h-0 overflow-auto' : 'overflow-x-auto'}>
                                <table className={isFm27 ? 'fm-table w-full' : 'min-w-full divide-y divide-gray-200'}>
                                    <thead className={isFm27 ? 'sticky top-0 z-10' : 'bg-gray-50 text-xs font-semibold uppercase tracking-wider text-gray-500'}>
                                        <tr>
                                            <th className="px-5 py-3.5 text-left">Gelombang & Kode</th>
                                            <th className="px-5 py-3.5 text-left">Periode Pendaftaran</th>
                                            <th className="px-5 py-3.5 text-center">Kuota & Terisi</th>
                                            <th className="px-5 py-3.5 text-right">Biaya Registrasi</th>
                                            <th className="px-5 py-3.5 text-left">Dokumen Persyaratan</th>
                                            <th className="px-5 py-3.5 text-center">Status</th>
                                            <th className="px-5 py-3.5 text-right">Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100 text-sm">
                                        {batches.length === 0 ? (
                                            <tr>
                                                <td colSpan={7} className="px-5 py-12 text-center text-gray-400">
                                                    Belum ada gelombang pendaftaran yang dibuat.
                                                </td>
                                            </tr>
                                        ) : (
                                            batches.map((batch) => {
                                                const totalEnrolled = batch.applications_count || 0;
                                                const percentFilled = Math.min(100, Math.round((totalEnrolled / (batch.quota || 1)) * 100));

                                                return (
                                                    <tr key={batch.id} className="hover:bg-gray-50/70 transition">
                                                        <td className="px-5 py-4 whitespace-nowrap">
                                                            <div className="font-semibold text-gray-900">
                                                                {batch.name}
                                                            </div>
                                                            <div className="text-xs text-gray-400 font-mono mt-0.5">
                                                                {batch.batch_code}
                                                            </div>
                                                            {batch.description && (
                                                                <div className="text-xs text-gray-500 mt-1 max-w-xs truncate">
                                                                    {batch.description}
                                                                </div>
                                                            )}
                                                        </td>
                                                        <td className="px-5 py-4 whitespace-nowrap">
                                                            <div className="text-xs text-gray-800 font-medium">
                                                                {formatDate(batch.start_date)} — {formatDate(batch.end_date)}
                                                            </div>
                                                            <div className="mt-1">
                                                                {batch.is_open ? (
                                                                    <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-100 text-emerald-800">
                                                                        Sedang Dibuka
                                                                    </span>
                                                                ) : (
                                                                    <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold bg-gray-100 text-gray-600">
                                                                        Ditutup
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </td>
                                                        <td className="px-5 py-4 whitespace-nowrap text-center">
                                                            <div className="text-xs font-bold text-gray-800">
                                                                {totalEnrolled} / {batch.quota} siswa
                                                            </div>
                                                            <div className="w-24 bg-gray-200 h-1.5 rounded-full mx-auto mt-1.5 overflow-hidden">
                                                                <div
                                                                    className={`h-full rounded-full ${
                                                                        percentFilled >= 90 ? 'bg-rose-500' : 'bg-indigo-600'
                                                                    }`}
                                                                    style={{ width: `${percentFilled}%` }}
                                                                />
                                                            </div>
                                                            <div className="text-[10px] text-gray-400 mt-1">
                                                                Sisa {batch.remaining_quota || Math.max(0, batch.quota - totalEnrolled)} kursi
                                                            </div>
                                                        </td>
                                                        <td className="px-5 py-4 whitespace-nowrap text-right font-medium text-gray-900">
                                                            {formatRupiah(batch.registration_fee)}
                                                        </td>
                                                        <td className="px-5 py-4">
                                                            <div className="flex flex-wrap gap-1 max-w-xs">
                                                                {(batch.required_documents || []).map((doc, dIdx) => (
                                                                    <span
                                                                        key={dIdx}
                                                                        className="px-2 py-0.5 rounded text-[10px] bg-gray-100 text-gray-600 border border-gray-200"
                                                                    >
                                                                        {doc}
                                                                    </span>
                                                                ))}
                                                            </div>
                                                        </td>
                                                        <td className="px-5 py-4 whitespace-nowrap text-center">
                                                            <button
                                                                onClick={() => handleToggleBatch(batch)}
                                                                title="Klik untuk ubah status aktif gelombang"
                                                                className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold transition ${
                                                                    batch.is_active
                                                                        ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                                                                        : 'bg-rose-100 text-rose-800 hover:bg-rose-200'
                                                                }`}
                                                            >
                                                                <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${batch.is_active ? 'bg-emerald-600' : 'bg-rose-600'}`} />
                                                                {batch.is_active ? 'Aktif' : 'Nonaktif'}
                                                            </button>
                                                        </td>
                                                        <td className="px-5 py-4 whitespace-nowrap text-right">
                                                            <SecondaryButton
                                                                onClick={() => openEditBatchModal(batch)}
                                                                className="text-xs"
                                                            >
                                                                Edit
                                                            </SecondaryButton>
                                                        </td>
                                                    </tr>
                                                );
                                            })
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            <Suspense fallback={null}>
                {(showReviewModal || showConvertModal || showBatchModal || showDeleteModal) && (
                    <AdmissionsModals
                        showReviewModal={showReviewModal}
                        setShowReviewModal={setShowReviewModal}
                        showConvertModal={showConvertModal}
                        setShowConvertModal={setShowConvertModal}
                        showBatchModal={showBatchModal}
                        setShowBatchModal={setShowBatchModal}
                        showDeleteModal={showDeleteModal}
                        setShowDeleteModal={setShowDeleteModal}
                        selectedApp={selectedApp}
                        editingBatch={editingBatch}
                        classes={classes}
                        documentChecklistOptions={documentChecklistOptions}
                        formatDate={formatDate}
                        reviewForm={reviewForm}
                        convertForm={convertForm}
                        batchForm={batchForm}
                        handleReviewSubmit={handleReviewSubmit}
                        handleConvertSubmit={handleConvertSubmit}
                        handleBatchSubmit={handleBatchSubmit}
                        handleDeleteSubmit={handleDeleteSubmit}
                    />
                )}
            </Suspense>
        </AuthenticatedLayout>
    );
}
