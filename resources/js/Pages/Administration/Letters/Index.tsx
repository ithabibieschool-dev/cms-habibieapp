import DangerButton from '@/Components/DangerButton';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import {
    IncomingLetterItem,
    LetterTemplateItem,
    OfficialLetterItem,
    PageProps,
    PaginatedData,
    Student,
} from '@/types';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import { FormEventHandler, Suspense, lazy, useEffect, useState } from 'react';

const LettersModals = lazy(() => import('./Partials/LettersModals'));

interface Props {
    letters: PaginatedData<OfficialLetterItem>;
    incomingLetters: PaginatedData<IncomingLetterItem>;
    stats: {
        total_letters_issued: number;
        letters_issued_this_month: number;
        total_incoming_letters: number;
        pending_disposition: number;
    };
    templates: LetterTemplateItem[];
    students: Array<Student & { current_class?: { name: string } | null }>;
    filters: {
        search?: string;
        letter_type?: string;
        status?: string;
        start_date?: string;
        end_date?: string;
        tab?: string;
        incoming_search?: string;
        incoming_urgency?: string;
        incoming_status?: string;
    };
}

export default function LettersIndex({
    letters,
    incomingLetters,
    stats,
    templates,
    students,
    filters,
}: Props) {
    const { flash, systemSettings, activeTemplate } = usePage<PageProps>().props;
    const isFm27 = activeTemplate?.slug === 'fm27' || activeTemplate?.layout_shell === 'dual-topbar-widescreen';
    const [dismissFlash, setDismissFlash] = useState(false);

    // Active Tab
    const [activeTab, setActiveTab] = useState<'outgoing' | 'incoming'>(
        filters.tab === 'incoming' ? 'incoming' : 'outgoing'
    );

    // Filter states for Surat Keluar
    const [search, setSearch] = useState(filters.search || '');
    const [selectedType, setSelectedType] = useState(filters.letter_type || '');
    const [selectedStatus, setSelectedStatus] = useState(filters.status || '');
    const [startDate, setStartDate] = useState(filters.start_date || '');
    const [endDate, setEndDate] = useState(filters.end_date || '');

    // Filter states for Surat Masuk
    const [incomingSearch, setIncomingSearch] = useState(filters.incoming_search || '');
    const [incomingUrgency, setIncomingUrgency] = useState(filters.incoming_urgency || '');
    const [incomingStatus, setIncomingStatus] = useState(filters.incoming_status || '');

    // Modals
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showIncomingModal, setShowIncomingModal] = useState(false);
    const [showDispositionModal, setShowDispositionModal] = useState(false);
    const [showCancelModal, setShowCancelModal] = useState(false);
    const [showPreviewModal, setShowPreviewModal] = useState(false);
    const [showQrModal, setShowQrModal] = useState(false);
    const [showDeleteIncomingModal, setShowDeleteIncomingModal] = useState(false);

    // Selected items for modal actions
    const [activeLetter, setActiveLetter] = useState<OfficialLetterItem | null>(null);
    const [activeIncoming, setActiveIncoming] = useState<IncomingLetterItem | null>(null);
    const [copiedCode, setCopiedCode] = useState<string | null>(null);

    // Form Penerbitan E-Surat Keluar
    const createForm = useForm({
        letter_template_id: templates[0]?.id || 0,
        student_id: students[0]?.id || (null as number | null),
        letter_date: new Date().toISOString().split('T')[0],
        valid_until: '',
        purpose: 'Keperluan Administratif & Akademik',
        notes: '',
        custom_variables: {
            sekolah_tujuan: '',
            alasan_pindah: '',
            kota_tujuan: '',
            nama_kegiatan: '',
            tanggal_mulai: '',
            tanggal_selesai: '',
            lokasi_kegiatan: '',
            instansi_tujuan: '',
        } as Record<string, string>,
    });

    // Form Surat Masuk
    const incomingForm = useForm<{
        reference_number: string;
        sender: string;
        recipient: string;
        subject: string;
        letter_date: string;
        received_date: string;
        urgency: 'biasa' | 'penting' | 'segera' | 'rahasia';
        disposition_to: string;
        disposition_notes: string;
        status: 'diterima' | 'didisposisikan' | 'diproses' | 'selesai';
        file: File | null;
    }>({
        reference_number: '',
        sender: '',
        recipient: 'Kepala Sekolah',
        subject: '',
        letter_date: new Date().toISOString().split('T')[0],
        received_date: new Date().toISOString().split('T')[0],
        urgency: 'biasa',
        disposition_to: '',
        disposition_notes: '',
        status: 'diterima',
        file: null,
    });

    // Form Disposisi Surat Masuk
    const dispositionForm = useForm({
        disposition_to: '',
        disposition_notes: '',
        status: 'didisposisikan' as 'diterima' | 'didisposisikan' | 'diproses' | 'selesai',
    });

    // Form Pembatalan Surat
    const cancelForm = useForm({
        reason: '',
    });

    // Selected Template info for dynamic fields in Create Modal
    const selectedTemplate = templates.find((t) => t.id === Number(createForm.data.letter_template_id)) || templates[0];
    const selectedStudent = students.find((s) => s.id === Number(createForm.data.student_id));

    // Handle filter submit for Outgoing Letters
    const applyOutgoingFilters = (e: React.FormEvent) => {
        e.preventDefault();
        router.get(
            route('letters.index'),
            {
                tab: 'outgoing',
                search: search || undefined,
                letter_type: selectedType || undefined,
                status: selectedStatus || undefined,
                start_date: startDate || undefined,
                end_date: endDate || undefined,
            },
            { preserveState: true, preserveScroll: true }
        );
    };

    const resetOutgoingFilters = () => {
        setSearch('');
        setSelectedType('');
        setSelectedStatus('');
        setStartDate('');
        setEndDate('');
        router.get(route('letters.index'), { tab: 'outgoing' }, { preserveState: true });
    };

    // Handle filter submit for Incoming Letters
    const applyIncomingFilters = (e: React.FormEvent) => {
        e.preventDefault();
        router.get(
            route('letters.index'),
            {
                tab: 'incoming',
                incoming_search: incomingSearch || undefined,
                incoming_urgency: incomingUrgency || undefined,
                incoming_status: incomingStatus || undefined,
            },
            { preserveState: true, preserveScroll: true }
        );
    };

    const resetIncomingFilters = () => {
        setIncomingSearch('');
        setIncomingUrgency('');
        setIncomingStatus('');
        router.get(route('letters.index'), { tab: 'incoming' }, { preserveState: true });
    };

    // Copy to clipboard helper
    const handleCopy = (text: string) => {
        navigator.clipboard.writeText(text);
        setCopiedCode(text);
        setTimeout(() => setCopiedCode(null), 2500);
    };

    // Submit Create Official Letter
    const handleCreateLetter: FormEventHandler = (e) => {
        e.preventDefault();
        createForm.post(route('letters.store'), {
            onSuccess: () => {
                setShowCreateModal(false);
                createForm.reset();
            },
        });
    };

    // Submit Incoming Letter
    const handleCreateIncomingLetter: FormEventHandler = (e) => {
        e.preventDefault();
        incomingForm.post(route('incoming-letters.store'), {
            forceFormData: true,
            onSuccess: () => {
                setShowIncomingModal(false);
                incomingForm.reset();
            },
        });
    };

    // Submit Disposition Update
    const handleUpdateDisposition: FormEventHandler = (e) => {
        e.preventDefault();
        if (!activeIncoming) return;
        dispositionForm.patch(route('incoming-letters.disposition', activeIncoming.id), {
            onSuccess: () => {
                setShowDispositionModal(false);
                dispositionForm.reset();
                setActiveIncoming(null);
            },
        });
    };

    // Open Disposition Modal
    const openDispositionModal = (letter: IncomingLetterItem) => {
        setActiveIncoming(letter);
        dispositionForm.setData({
            disposition_to: letter.disposition_to || '',
            disposition_notes: letter.disposition_notes || '',
            status: letter.status === 'diterima' ? 'didisposisikan' : letter.status,
        });
        setShowDispositionModal(true);
    };

    // Submit Cancel Official Letter
    const handleCancelLetter: FormEventHandler = (e) => {
        e.preventDefault();
        if (!activeLetter) return;
        cancelForm.post(route('letters.cancel', activeLetter.id), {
            onSuccess: () => {
                setShowCancelModal(false);
                cancelForm.reset();
                setActiveLetter(null);
            },
        });
    };

    // Open Cancel Modal
    const openCancelModal = (letter: OfficialLetterItem) => {
        setActiveLetter(letter);
        cancelForm.reset();
        setShowCancelModal(true);
    };

    // Open Preview / Print Modal
    const openPreviewModal = (letter: OfficialLetterItem) => {
        setActiveLetter(letter);
        setShowPreviewModal(true);
    };

    // Open QR Modal
    const openQrModal = (letter: OfficialLetterItem) => {
        setActiveLetter(letter);
        setShowQrModal(true);
    };

    // Open Delete Incoming Modal
    const openDeleteIncomingModal = (letter: IncomingLetterItem) => {
        setActiveIncoming(letter);
        setShowDeleteIncomingModal(true);
    };

    const handleDeleteIncoming = () => {
        if (!activeIncoming) return;
        router.delete(route('incoming-letters.destroy', activeIncoming.id), {
            onSuccess: () => {
                setShowDeleteIncomingModal(false);
                setActiveIncoming(null);
            },
        });
    };

    // Urgency Badge Colors
    const urgencyBadge = (urgency: string) => {
        switch (urgency) {
            case 'rahasia':
                return 'bg-purple-100 text-purple-800 border-purple-200';
            case 'segera':
                return 'bg-rose-100 text-rose-800 border-rose-200 animate-pulse';
            case 'penting':
                return 'bg-amber-100 text-amber-800 border-amber-200';
            default:
                return 'bg-slate-100 text-slate-700 border-slate-200';
        }
    };

    // Status Badge Colors for Incoming
    const incomingStatusBadge = (status: string) => {
        switch (status) {
            case 'selesai':
                return 'bg-emerald-100 text-emerald-800 border-emerald-200';
            case 'diproses':
                return 'bg-blue-100 text-blue-800 border-blue-200';
            case 'didisposisikan':
                return 'bg-amber-100 text-amber-800 border-amber-200';
            default:
                return 'bg-slate-100 text-slate-700 border-slate-200';
        }
    };

    const schoolName = systemSettings?.school_name || 'Sekolah Karakter Bangsa';
    const schoolAddress = systemSettings?.school_address || 'Jl. Pendidikan Karakter Bangsa No. 123, Nusantara';
    const schoolPhone = systemSettings?.school_phone || '(021) 7890-1234';
    const schoolEmail = systemSettings?.school_email || 'info@sekolahkarakterbangsa.sch.id';
    const schoolPrincipal = systemSettings?.school_principal_name || 'Dr. H. Ahmad Dahlan, M.Pd.';
    const schoolNpsn = systemSettings?.school_npsn || '69781234';

    return (
        <AuthenticatedLayout>
            <Head title="Tata Usaha & Persuratan" />

            <div className={isFm27 ? 'flex-1 flex flex-col gap-2 min-h-0 h-full overflow-y-auto pr-0.5 select-none' : 'py-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6'}>
                {/* Flash Message */}
                {flash?.success && !dismissFlash && (
                    <div className="flex items-center justify-between p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 shadow-xs">
                        <div className="flex items-center gap-3">
                            <span className="flex items-center justify-center w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 font-bold">✓</span>
                            <p className="text-sm font-medium">{flash.success}</p>
                        </div>
                        <button
                            type="button"
                            onClick={() => setDismissFlash(true)}
                            className="text-emerald-500 hover:text-emerald-700 font-bold text-lg"
                        >
                            &times;
                        </button>
                    </div>
                )}

                {flash?.error && !dismissFlash && (
                    <div className="flex items-center justify-between p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 shadow-xs">
                        <div className="flex items-center gap-3">
                            <span className="flex items-center justify-center w-8 h-8 rounded-full bg-rose-100 text-rose-600 font-bold">!</span>
                            <p className="text-sm font-medium">{flash.error}</p>
                        </div>
                        <button
                            type="button"
                            onClick={() => setDismissFlash(true)}
                            className="text-rose-500 hover:text-rose-700 font-bold text-lg"
                        >
                            &times;
                        </button>
                    </div>
                )}

                {/* Header Page */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-100 shadow-xs">
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold tracking-wider uppercase bg-indigo-50 text-indigo-700 border border-indigo-100">
                                Tata Usaha & Kearsipan
                            </span>
                            <span className="text-xs text-slate-400">• Persuratan Dinas & QR Code</span>
                        </div>
                        <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                            Buku Agenda & E-Surat Resmi
                        </h1>
                        <p className="text-sm text-slate-500 mt-0.5">
                            Penerbitan surat keterangan dinas berstempel QR verifikasi publik dan pencatatan buku agenda surat masuk.
                        </p>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                        <SecondaryButton
                            onClick={() => setShowIncomingModal(true)}
                            className="gap-2 text-xs py-2.5 border-slate-200 hover:bg-slate-50"
                        >
                            <svg className="w-4 h-4 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                            </svg>
                            <span>Catat Surat Masuk</span>
                        </SecondaryButton>

                        <PrimaryButton
                            onClick={() => setShowCreateModal(true)}
                            className="gap-2 text-xs py-2.5 bg-indigo-600 hover:bg-indigo-700 shadow-indigo-100 shadow-md"
                        >
                            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                            </svg>
                            <span>Terbitkan E-Surat Resmi</span>
                        </PrimaryButton>
                    </div>
                </div>

                {/* KPI Stat Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {/* Card 1: Total Surat Keluar Terbit */}
                    <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs flex items-center justify-between">
                        <div>
                            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                                E-Surat Keluar Terbit
                            </p>
                            <h3 className="text-2xl font-black text-slate-900 mt-1">
                                {stats.total_letters_issued}
                            </h3>
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 mt-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Dokumen Aktif
                            </span>
                        </div>
                        <div className="w-12 h-12 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                        </div>
                    </div>

                    {/* Card 2: Terbit Bulan Ini */}
                    <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs flex items-center justify-between">
                        <div>
                            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                                Terbit Bulan Ini
                            </p>
                            <h3 className="text-2xl font-black text-slate-900 mt-1">
                                {stats.letters_issued_this_month}
                            </h3>
                            <span className="text-[11px] text-slate-400 mt-1 block">
                                Periode {new Date().toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}
                            </span>
                        </div>
                        <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                        </div>
                    </div>

                    {/* Card 3: Total Surat Masuk */}
                    <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs flex items-center justify-between">
                        <div>
                            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                                Total Agenda Masuk
                            </p>
                            <h3 className="text-2xl font-black text-slate-900 mt-1">
                                {stats.total_incoming_letters}
                            </h3>
                            <span className="text-[11px] text-slate-400 mt-1 block">
                                Tercatat di buku kearsipan
                            </span>
                        </div>
                        <div className="w-12 h-12 rounded-xl bg-amber-50 border border-amber-100 text-amber-600 flex items-center justify-center shrink-0">
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                            </svg>
                        </div>
                    </div>

                    {/* Card 4: Perlu Disposisi */}
                    <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs flex items-center justify-between">
                        <div>
                            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                                Menunggu Disposisi
                            </p>
                            <h3 className="text-2xl font-black text-rose-600 mt-1">
                                {stats.pending_disposition}
                            </h3>
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-600 mt-1">
                                {stats.pending_disposition > 0 ? 'Perlu tindakan pimpinan' : 'Semua surat terdisposisi'}
                            </span>
                        </div>
                        <div className="w-12 h-12 rounded-xl bg-rose-50 border border-rose-100 text-rose-600 flex items-center justify-center shrink-0">
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                            </svg>
                        </div>
                    </div>
                </div>

                {/* Tab Switcher */}
                <div className="flex border-b border-slate-200 bg-white px-6 pt-3 rounded-t-2xl shadow-xs">
                    <button
                        type="button"
                        onClick={() => setActiveTab('outgoing')}
                        className={`pb-3 px-4 font-bold text-sm border-b-2 flex items-center gap-2 transition ${
                            activeTab === 'outgoing'
                                ? 'border-indigo-600 text-indigo-600'
                                : 'border-transparent text-slate-500 hover:text-slate-700'
                        }`}
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                        </svg>
                        <span>E-Surat Keluar Resmi</span>
                        <span className="px-2 py-0.5 rounded-full text-xs bg-indigo-50 text-indigo-700 font-semibold border border-indigo-100">
                            {letters.total}
                        </span>
                    </button>

                    <button
                        type="button"
                        onClick={() => setActiveTab('incoming')}
                        className={`pb-3 px-4 font-bold text-sm border-b-2 flex items-center gap-2 transition ${
                            activeTab === 'incoming'
                                ? 'border-indigo-600 text-indigo-600'
                                : 'border-transparent text-slate-500 hover:text-slate-700'
                        }`}
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                        </svg>
                        <span>Agenda Surat Masuk</span>
                        {stats.pending_disposition > 0 && (
                            <span className="px-2 py-0.5 rounded-full text-xs bg-rose-50 text-rose-700 font-semibold border border-rose-100">
                                {stats.pending_disposition} butuh disposisi
                            </span>
                        )}
                    </button>
                </div>

                {/* TAB 1: SURAT KELUAR RESMI */}
                {activeTab === 'outgoing' && (
                    <div className="bg-white rounded-b-2xl border border-t-0 border-slate-100 shadow-xs overflow-hidden">
                        {/* Filter Bar */}
                        <form onSubmit={applyOutgoingFilters} className="p-5 border-b border-slate-100 bg-slate-50/50">
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                                <div className="lg:col-span-2">
                                    <TextInput
                                        placeholder="Cari no. surat, perihal, nama siswa, kode verifikasi..."
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        className="w-full text-xs"
                                    />
                                </div>

                                <div>
                                    <select
                                        value={selectedType}
                                        onChange={(e) => setSelectedType(e.target.value)}
                                        className="w-full text-xs border-slate-300 rounded-lg focus:border-indigo-500 focus:ring-indigo-500 bg-white"
                                    >
                                        <option value="">Semua Jenis Templat</option>
                                        {templates.map((tpl) => (
                                            <option key={tpl.id} value={tpl.code}>
                                                {tpl.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <select
                                        value={selectedStatus}
                                        onChange={(e) => setSelectedStatus(e.target.value)}
                                        className="w-full text-xs border-slate-300 rounded-lg focus:border-indigo-500 focus:ring-indigo-500 bg-white"
                                    >
                                        <option value="">Semua Status</option>
                                        <option value="terbit">Resmi Terbit</option>
                                        <option value="batal">Dibatalkan</option>
                                    </select>
                                </div>

                                <div className="flex gap-2">
                                    <PrimaryButton type="submit" className="w-full text-xs justify-center py-2">
                                        Filter
                                    </PrimaryButton>
                                    {(search || selectedType || selectedStatus || startDate || endDate) && (
                                        <SecondaryButton
                                            type="button"
                                            onClick={resetOutgoingFilters}
                                            className="text-xs px-3"
                                            title="Reset Filter"
                                        >
                                            Reset
                                        </SecondaryButton>
                                    )}
                                </div>
                            </div>
                        </form>

                        {/* Table Surat Keluar */}
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs border-collapse">
                                <thead>
                                    <tr className="bg-slate-50/80 text-slate-500 font-bold border-b border-slate-200/80 uppercase tracking-wider text-[11px]">
                                        <th className="py-3.5 px-4">No. Surat & Kode Validasi</th>
                                        <th className="py-3.5 px-4">Jenis Surat & Keperluan</th>
                                        <th className="py-3.5 px-4">Penerima (Siswa)</th>
                                        <th className="py-3.5 px-4">Tgl Terbit / Masa Berlaku</th>
                                        <th className="py-3.5 px-4">Status Dokumen</th>
                                        <th className="py-3.5 px-4 text-right">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 text-slate-700">
                                    {letters.data.length === 0 ? (
                                        <tr>
                                            <td colSpan={6} className="py-12 text-center text-slate-400">
                                                <div className="max-w-xs mx-auto space-y-2">
                                                    <svg className="w-10 h-10 mx-auto text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                                    </svg>
                                                    <p className="font-semibold text-slate-600">Belum Ada E-Surat Terbit</p>
                                                    <p className="text-xs text-slate-400">
                                                        Klik tombol "Terbitkan E-Surat Resmi" untuk membuat surat keterangan siswa.
                                                    </p>
                                                </div>
                                            </td>
                                        </tr>
                                    ) : (
                                        letters.data.map((letter) => (
                                            <tr key={letter.id} className="hover:bg-slate-50/70 transition">
                                                {/* No. Surat & Kode QR */}
                                                <td className="py-3.5 px-4">
                                                    <div className="font-mono font-bold text-slate-900 flex items-center gap-2">
                                                        <span>{letter.letter_number}</span>
                                                        <button
                                                            type="button"
                                                            onClick={() => handleCopy(letter.letter_number)}
                                                            className="text-slate-400 hover:text-indigo-600"
                                                            title="Salin No. Surat"
                                                        >
                                                            {copiedCode === letter.letter_number ? (
                                                                <span className="text-[10px] text-emerald-600 font-sans">Tersalin!</span>
                                                            ) : (
                                                                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                                                                </svg>
                                                            )}
                                                        </button>
                                                    </div>
                                                    <div className="flex items-center gap-1.5 mt-0.5">
                                                        <span className="font-mono text-[10px] text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded border border-indigo-100">
                                                            {letter.verification_code}
                                                        </span>
                                                        <button
                                                            type="button"
                                                            onClick={() => openQrModal(letter)}
                                                            className="text-[10px] text-slate-500 hover:text-indigo-600 font-semibold underline"
                                                        >
                                                            QR Scan
                                                        </button>
                                                    </div>
                                                </td>

                                                {/* Jenis & Keperluan */}
                                                <td className="py-3.5 px-4">
                                                    <div className="font-bold text-slate-900">{letter.title}</div>
                                                    <div className="text-[11px] text-slate-500 line-clamp-1 italic">
                                                        "{letter.purpose}"
                                                    </div>
                                                </td>

                                                {/* Siswa */}
                                                <td className="py-3.5 px-4">
                                                    {letter.student ? (
                                                        <div>
                                                            <div className="font-semibold text-slate-900">
                                                                {letter.student.name}
                                                            </div>
                                                            <div className="text-[11px] text-slate-400">
                                                                NIS: {letter.student.nis || '-'} • {letter.student.current_class?.name || 'Fase Fondasi'}
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        <span className="text-slate-400 italic">Umum / Instansi Luar</span>
                                                    )}
                                                </td>

                                                {/* Tanggal */}
                                                <td className="py-3.5 px-4">
                                                    <div className="font-medium text-slate-800">
                                                        {new Date(letter.letter_date).toLocaleDateString('id-ID', {
                                                            day: 'numeric',
                                                            month: 'short',
                                                            year: 'numeric',
                                                        })}
                                                    </div>
                                                    <div className="text-[11px] text-slate-400">
                                                        {letter.valid_until
                                                            ? `s/d ${new Date(letter.valid_until).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}`
                                                            : 'Berlaku Permanen'}
                                                    </div>
                                                </td>

                                                {/* Status */}
                                                <td className="py-3.5 px-4">
                                                    {letter.status === 'terbit' ? (
                                                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                                            Resmi Terbit
                                                        </span>
                                                    ) : (
                                                        <div>
                                                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                                                                <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                                                                Dibatalkan
                                                            </span>
                                                            {letter.cancellation_reason && (
                                                                <p className="text-[10px] text-rose-500 mt-0.5 line-clamp-1 italic">
                                                                    Ket: {letter.cancellation_reason}
                                                                </p>
                                                            )}
                                                        </div>
                                                    )}
                                                </td>

                                                {/* Aksi */}
                                                <td className="py-3.5 px-4 text-right">
                                                    <div className="flex items-center justify-end gap-1.5">
                                                        {/* Preview & Cetak A4 */}
                                                        <button
                                                            type="button"
                                                            onClick={() => openPreviewModal(letter)}
                                                            className="p-1.5 rounded-lg border border-slate-200 hover:border-indigo-600 hover:text-indigo-600 text-slate-600 transition"
                                                            title="Pratinjau & Cetak Dokumen A4"
                                                        >
                                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                                                            </svg>
                                                        </button>

                                                        {/* Batalkan Surat */}
                                                        {letter.status === 'terbit' && (
                                                            <button
                                                                type="button"
                                                                onClick={() => openCancelModal(letter)}
                                                                className="p-1.5 rounded-lg border border-rose-200 hover:bg-rose-50 text-rose-600 transition"
                                                                title="Batalkan Surat Resmi"
                                                            >
                                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                                                                </svg>
                                                            </button>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination Surat Keluar */}
                        {letters.last_page > 1 && (
                            <div className="flex items-center justify-between p-4 border-t border-slate-100 bg-slate-50/50 text-xs text-slate-500">
                                <div>
                                    Menampilkan {letters.from || 0} - {letters.to || 0} dari {letters.total} surat
                                </div>
                                <div className="flex gap-1">
                                    {letters.links.map((link, idx) => (
                                        <button
                                            key={idx}
                                            onClick={() => link.url && router.visit(link.url, { preserveScroll: true })}
                                            disabled={!link.url || link.active}
                                            dangerouslySetInnerHTML={{ __html: link.label }}
                                            className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition ${
                                                link.active
                                                    ? 'bg-indigo-600 text-white border-indigo-600 font-bold'
                                                    : link.url
                                                    ? 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                                                    : 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                                            }`}
                                        />
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* TAB 2: SURAT MASUK & DISPOSISI */}
                {activeTab === 'incoming' && (
                    <div className="bg-white rounded-b-2xl border border-t-0 border-slate-100 shadow-xs overflow-hidden">
                        {/* Filter Bar Surat Masuk */}
                        <form onSubmit={applyIncomingFilters} className="p-5 border-b border-slate-100 bg-slate-50/50">
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                                <div className="lg:col-span-2">
                                    <TextInput
                                        placeholder="Cari no. agenda, no. surat asal, pengirim, perihal..."
                                        value={incomingSearch}
                                        onChange={(e) => setIncomingSearch(e.target.value)}
                                        className="w-full text-xs"
                                    />
                                </div>

                                <div>
                                    <select
                                        value={incomingUrgency}
                                        onChange={(e) => setIncomingUrgency(e.target.value)}
                                        className="w-full text-xs border-slate-300 rounded-lg focus:border-indigo-500 focus:ring-indigo-500 bg-white"
                                    >
                                        <option value="">Semua Tingkat Urgensi</option>
                                        <option value="biasa">Biasa</option>
                                        <option value="penting">Penting</option>
                                        <option value="segera">Segera</option>
                                        <option value="rahasia">Rahasia</option>
                                    </select>
                                </div>

                                <div>
                                    <select
                                        value={incomingStatus}
                                        onChange={(e) => setIncomingStatus(e.target.value)}
                                        className="w-full text-xs border-slate-300 rounded-lg focus:border-indigo-500 focus:ring-indigo-500 bg-white"
                                    >
                                        <option value="">Semua Status Agenda</option>
                                        <option value="diterima">Diterima (Menunggu Disposisi)</option>
                                        <option value="didisposisikan">Didisposisikan</option>
                                        <option value="diproses">Sedang Diproses</option>
                                        <option value="selesai">Selesai / Diarsipkan</option>
                                    </select>
                                </div>

                                <div className="flex gap-2">
                                    <PrimaryButton type="submit" className="w-full text-xs justify-center py-2">
                                        Filter
                                    </PrimaryButton>
                                    {(incomingSearch || incomingUrgency || incomingStatus) && (
                                        <SecondaryButton
                                            type="button"
                                            onClick={resetIncomingFilters}
                                            className="text-xs px-3"
                                            title="Reset Filter"
                                        >
                                            Reset
                                        </SecondaryButton>
                                    )}
                                </div>
                            </div>
                        </form>

                        {/* Table Surat Masuk */}
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs border-collapse">
                                <thead>
                                    <tr className="bg-slate-50/80 text-slate-500 font-bold border-b border-slate-200/80 uppercase tracking-wider text-[11px]">
                                        <th className="py-3.5 px-4">No. Agenda & Tgl Terima</th>
                                        <th className="py-3.5 px-4">Pengirim & No. Surat Asal</th>
                                        <th className="py-3.5 px-4">Perihal & Sifat</th>
                                        <th className="py-3.5 px-4">Status & Lembar Disposisi</th>
                                        <th className="py-3.5 px-4">Berkas Scan</th>
                                        <th className="py-3.5 px-4 text-right">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 text-slate-700">
                                    {incomingLetters.data.length === 0 ? (
                                        <tr>
                                            <td colSpan={6} className="py-12 text-center text-slate-400">
                                                <div className="max-w-xs mx-auto space-y-2">
                                                    <svg className="w-10 h-10 mx-auto text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                                                    </svg>
                                                    <p className="font-semibold text-slate-600">Belum Ada Agenda Surat Masuk</p>
                                                    <p className="text-xs text-slate-400">
                                                        Klik tombol "Catat Surat Masuk" untuk mengagendakan surat fisik yang masuk ke sekolah.
                                                    </p>
                                                </div>
                                            </td>
                                        </tr>
                                    ) : (
                                        incomingLetters.data.map((item) => (
                                            <tr key={item.id} className="hover:bg-slate-50/70 transition">
                                                {/* No Agenda & Tgl Terima */}
                                                <td className="py-3.5 px-4">
                                                    <div className="font-mono font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded inline-block">
                                                        {item.agenda_number}
                                                    </div>
                                                    <div className="text-[11px] text-slate-400 mt-1">
                                                        Diterima:{' '}
                                                        {new Date(item.received_date).toLocaleDateString('id-ID', {
                                                            day: 'numeric',
                                                            month: 'short',
                                                            year: 'numeric',
                                                        })}
                                                    </div>
                                                </td>

                                                {/* Pengirim & No Surat Asal */}
                                                <td className="py-3.5 px-4">
                                                    <div className="font-bold text-slate-900">{item.sender}</div>
                                                    <div className="font-mono text-[11px] text-slate-500">
                                                        No: {item.reference_number}
                                                    </div>
                                                    <div className="text-[10px] text-slate-400">
                                                        Tgl Surat:{' '}
                                                        {new Date(item.letter_date).toLocaleDateString('id-ID', {
                                                            day: 'numeric',
                                                            month: 'short',
                                                            year: 'numeric',
                                                        })}
                                                    </div>
                                                </td>

                                                {/* Perihal & Sifat */}
                                                <td className="py-3.5 px-4 max-w-xs">
                                                    <div className="font-medium text-slate-900 line-clamp-2">
                                                        {item.subject}
                                                    </div>
                                                    <div className="mt-1">
                                                        <span
                                                            className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border ${urgencyBadge(
                                                                item.urgency
                                                            )}`}
                                                        >
                                                            {item.urgency}
                                                        </span>
                                                    </div>
                                                </td>

                                                {/* Status & Disposisi */}
                                                <td className="py-3.5 px-4">
                                                    <span
                                                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${incomingStatusBadge(
                                                            item.status
                                                        )}`}
                                                    >
                                                        {item.status.toUpperCase()}
                                                    </span>
                                                    {item.disposition_to ? (
                                                        <div className="mt-1 text-[11px]">
                                                            <span className="text-slate-400">Tujuan:</span>{' '}
                                                            <span className="font-semibold text-slate-800">
                                                                {item.disposition_to}
                                                            </span>
                                                            {item.disposition_notes && (
                                                                <p className="text-[10px] text-slate-500 italic line-clamp-1 mt-0.5">
                                                                    "{item.disposition_notes}"
                                                                </p>
                                                            )}
                                                        </div>
                                                    ) : (
                                                        <div className="mt-1 text-[10px] text-rose-500 font-medium">
                                                            Belum didisposisikan
                                                        </div>
                                                    )}
                                                </td>

                                                {/* Berkas Scan */}
                                                <td className="py-3.5 px-4">
                                                    {item.file_path ? (
                                                        <a
                                                            href={`/storage/${item.file_path}`}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-slate-200 text-indigo-600 hover:bg-indigo-50 font-semibold text-[11px] transition"
                                                        >
                                                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                                                            </svg>
                                                            <span>Unduh Dokumen</span>
                                                        </a>
                                                    ) : (
                                                        <span className="text-slate-400 text-[11px] italic">Tidak ada lampiran</span>
                                                    )}
                                                </td>

                                                {/* Aksi */}
                                                <td className="py-3.5 px-4 text-right">
                                                    <div className="flex items-center justify-end gap-1.5">
                                                        <button
                                                            type="button"
                                                            onClick={() => openDispositionModal(item)}
                                                            className="p-1.5 rounded-lg border border-indigo-200 hover:bg-indigo-50 text-indigo-600 transition"
                                                            title="Perbarui Lembar Disposisi"
                                                        >
                                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                                            </svg>
                                                        </button>

                                                        <button
                                                            type="button"
                                                            onClick={() => openDeleteIncomingModal(item)}
                                                            className="p-1.5 rounded-lg border border-slate-200 hover:bg-rose-50 hover:border-rose-200 text-slate-500 hover:text-rose-600 transition"
                                                            title="Hapus Surat Masuk"
                                                        >
                                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                            </svg>
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination Surat Masuk */}
                        {incomingLetters.last_page > 1 && (
                            <div className="flex items-center justify-between p-4 border-t border-slate-100 bg-slate-50/50 text-xs text-slate-500">
                                <div>
                                    Menampilkan {incomingLetters.from || 0} - {incomingLetters.to || 0} dari {incomingLetters.total} surat masuk
                                </div>
                                <div className="flex gap-1">
                                    {incomingLetters.links.map((link, idx) => (
                                        <button
                                            key={idx}
                                            onClick={() => link.url && router.visit(link.url, { preserveScroll: true })}
                                            disabled={!link.url || link.active}
                                            dangerouslySetInnerHTML={{ __html: link.label }}
                                            className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition ${
                                                link.active
                                                    ? 'bg-indigo-600 text-white border-indigo-600 font-bold'
                                                    : link.url
                                                    ? 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                                                    : 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                                            }`}
                                        />
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {(showCreateModal ||
                showIncomingModal ||
                showDispositionModal ||
                showCancelModal ||
                showQrModal ||
                showPreviewModal ||
                showDeleteIncomingModal) && (
                <Suspense fallback={null}>
                    <LettersModals
                        templates={templates}
                        students={students}
                        selectedStudent={selectedStudent}
                        selectedTemplate={selectedTemplate}
                        showCreateModal={showCreateModal}
                        setShowCreateModal={setShowCreateModal}
                        createForm={createForm}
                        handleCreateLetter={handleCreateLetter}
                        showIncomingModal={showIncomingModal}
                        setShowIncomingModal={setShowIncomingModal}
                        incomingForm={incomingForm}
                        handleCreateIncomingLetter={handleCreateIncomingLetter}
                        showDispositionModal={showDispositionModal}
                        setShowDispositionModal={setShowDispositionModal}
                        activeIncoming={activeIncoming}
                        dispositionForm={dispositionForm}
                        handleUpdateDisposition={handleUpdateDisposition}
                        showCancelModal={showCancelModal}
                        setShowCancelModal={setShowCancelModal}
                        activeLetter={activeLetter}
                        cancelForm={cancelForm}
                        handleCancelLetter={handleCancelLetter}
                        showQrModal={showQrModal}
                        setShowQrModal={setShowQrModal}
                        showPreviewModal={showPreviewModal}
                        setShowPreviewModal={setShowPreviewModal}
                        schoolName={schoolName}
                        schoolNpsn={schoolNpsn}
                        schoolAddress={schoolAddress}
                        schoolPhone={schoolPhone}
                        schoolEmail={schoolEmail}
                        schoolPrincipal={schoolPrincipal}
                        showDeleteIncomingModal={showDeleteIncomingModal}
                        setShowDeleteIncomingModal={setShowDeleteIncomingModal}
                        handleDeleteIncoming={handleDeleteIncoming}
                    />
                </Suspense>
            )}
        </AuthenticatedLayout>
    );
}
