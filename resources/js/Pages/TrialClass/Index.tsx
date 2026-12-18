import Pagination from '@/Components/Pagination';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import {
    AcademicYear,
    AdmissionFeeComponent,
    GradeLevel,
    PageProps,
    PaginatedData,
    Subject,
    TrialClassItem,
    TrialClassOfferItem,
    TrialPipelineData,
} from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import React, { Suspense, lazy, useEffect, useState } from 'react';
import { getConvertPayableItems } from './Partials/trialClassHelpers';

const AgreeDealModal = lazy(() => import('./Partials/AgreeDealModal'));
const CompleteInquiryModal = lazy(() => import('./Partials/CompleteInquiryModal'));
const ConvertModal = lazy(() => import('./Partials/ConvertModal'));
const CreateLeadModal = lazy(() => import('./Partials/CreateLeadModal'));
const EditLeadModal = lazy(() => import('./Partials/EditLeadModal'));
const FeedbackModal = lazy(() => import('./Partials/FeedbackModal'));
const NegotiateModal = lazy(() => import('./Partials/NegotiateModal'));
const OfferModal = lazy(() => import('./Partials/OfferModal'));
const ParentInquiryModal = lazy(() => import('./Partials/ParentInquiryModal'));
const ScheduleModal = lazy(() => import('./Partials/ScheduleModal'));
const TrialClassDiagnosticModal = lazy(() => import('./Partials/TrialClassDiagnosticModal'));
const UploadStudentContractModal = lazy(() => import('./Partials/UploadStudentContractModal'));
const VerifyPaymentModal = lazy(() => import('./Partials/VerifyPaymentModal'));

interface FeeTariffOption {
    id: number;
    name: string;
    code: string;
    amount: number;
    fee_type: string;
    billing_cycle: string;
}

interface IncomeCategoryOption {
    id: number;
    code: string;
    name: string;
    type: string;
}

interface CashAccountOption {
    id: number;
    name: string;
    type: string;
    bank_name?: string | null;
    account_number?: string | null;
}

interface Props {
    pipelines: TrialPipelineData;
    list: PaginatedData<TrialClassItem>;
    teachers: Array<{ id: number; name: string; nip?: string | null; specialization?: string | null }>;
    rooms: Array<{ id: number; name: string; code?: string | null }>;
    gradeLevels: GradeLevel[];
    academicYears: AcademicYear[];
    classes: Array<{ id: number; name: string; grade_level_id: number; capacity: number }>;
    feeTariffs?: FeeTariffOption[];
    incomeCategories?: IncomeCategoryOption[];
    cashAccounts?: CashAccountOption[];
    admissionFeeComponents?: AdmissionFeeComponent[];
    allSubjectsWithTopics?: Subject[];
    allGradeLevels?: GradeLevel[];
    filters: {
        search?: string;
        status?: string;
        grade_level_id?: string | number;
        view_mode?: string;
    };
    stats: {
        total_leads: number;
        scheduled: number;
        completed: number;
        in_negotiation: number;
        payment_verification?: number;
        converted_deals: number;
        conversion_rate: number;
    };
}

type StageFilterType = 'all' | 'pending' | 'scheduled' | 'completed' | 'negotiation' | 'payment_verification' | 'converted';

export default function TrialClassIndex({
    pipelines,
    list,
    teachers,
    rooms,
    gradeLevels,
    academicYears,
    classes,
    feeTariffs = [],
    incomeCategories = [],
    cashAccounts = [],
    admissionFeeComponents = [],
    allSubjectsWithTopics = [],
    allGradeLevels = [],
    filters,
    stats,
}: Props) {
    const { flash, activeTemplate } = usePage<PageProps>().props;
    const isFm27 = activeTemplate?.slug === 'fm27' || activeTemplate?.layout_shell === 'dual-topbar-widescreen';
    const [dismissFlash, setDismissFlash] = useState(false);

    // View Mode: 'kanban' | 'table'
    const [viewMode, setViewMode] = useState<'kanban' | 'table'>(
        filters.view_mode === 'table' ? 'table' : 'kanban'
    );

    // Filters & Search
    const [search, setSearch] = useState(filters.search || '');
    const [selectedGradeLevel, setSelectedGradeLevel] = useState(filters.grade_level_id || '');
    const [selectedStatus, setSelectedStatus] = useState(filters.status || '');
    const [stageFilter, setStageFilter] = useState<StageFilterType>('all');

    // Modal Target States
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [editLeadTarget, setEditLeadTarget] = useState<TrialClassItem | null>(null);
    const [showInquiryModal, setShowInquiryModal] = useState(false);
    const [completeInquiryTarget, setCompleteInquiryTarget] = useState<TrialClassItem | null>(null);
    const [scheduleTarget, setScheduleTarget] = useState<TrialClassItem | null>(null);
    const [feedbackTarget, setFeedbackTarget] = useState<TrialClassItem | null>(null);
    const [feedbackInitialStatus, setFeedbackInitialStatus] = useState<'selesai' | 'dibatalkan'>('selesai');
    const [diagnosticTarget, setDiagnosticTarget] = useState<TrialClassItem | null>(null);
    const [offerTarget, setOfferTarget] = useState<TrialClassItem | null>(null);
    const [negotiateTarget, setNegotiateTarget] = useState<TrialClassOfferItem | null>(null);
    const [agreeDealTarget, setAgreeDealTarget] = useState<TrialClassOfferItem | null>(null);
    const [verifyPaymentTarget, setVerifyPaymentTarget] = useState<TrialClassOfferItem | null>(null);
    const [convertTarget, setConvertTarget] = useState<TrialClassOfferItem | null>(null);
    const [uploadContractTarget, setUploadContractTarget] = useState<TrialClassOfferItem | null>(null);

    // Deep link open_offer URL parameter check
    useEffect(() => {
        if (typeof window !== 'undefined') {
            const urlParams = new URLSearchParams(window.location.search);
            const openOfferId = urlParams.get('open_offer');
            if (openOfferId) {
                const found = pipelines.negotiation.find(
                    (p) => p.latest_offer && String(p.latest_offer.id) === openOfferId
                );
                if (found && found.latest_offer) {
                    setNegotiateTarget(found.latest_offer);
                }
            }
        }
    }, [pipelines]);

    const handleFilterApply = (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        router.get(
            route('trial-classes.index'),
            {
                search: search || undefined,
                grade_level_id: selectedGradeLevel || undefined,
                status: selectedStatus || undefined,
                view_mode: viewMode,
            },
            {
                preserveState: true,
                preserveScroll: true,
            }
        );
    };

    const handleResetFilter = () => {
        setSearch('');
        setSelectedGradeLevel('');
        setSelectedStatus('');
        router.get(route('trial-classes.index'));
    };

    const copyPublicUrl = () => {
        const url = `${window.location.origin}/trial-class`;
        navigator.clipboard.writeText(url);
        alert('Tautan formulir pendaftaran trial publik disalin ke clipboard:\n' + url);
    };

    // Open feedback modal with initial intent
    const openFeedback = (item: TrialClassItem, initialStatus: 'selesai' | 'dibatalkan' = 'selesai') => {
        setFeedbackInitialStatus(initialStatus);
        setFeedbackTarget(item);
    };

    // Calculate stage counts
    const pendingCount = pipelines.pending.length;
    const scheduledCount = pipelines.scheduled.length;
    const completedCount = pipelines.completed.length;
    const negotiationCount = pipelines.negotiation.length;
    const paymentVerificationCount = pipelines.payment_verification ? pipelines.payment_verification.length : 0;
    const convertedCount = pipelines.converted.length;
    const totalAllCount = pendingCount + scheduledCount + completedCount + negotiationCount + paymentVerificationCount + convertedCount;

    return (
        <AuthenticatedLayout>
            <Head title="Trial Class & Admissions Pipeline" />

            <div className={isFm27 ? 'flex-1 flex flex-col gap-2 min-h-0 h-full select-none' : 'py-6 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-4'}>
                {/* Flash Messages */}
                {flash.success && !dismissFlash && (
                    <div className={isFm27
                        ? 'fm-panel px-3 py-1.5 text-xs font-bold text-emerald-800 bg-emerald-100 border-emerald-400 flex items-center justify-between shrink-0'
                        : 'flex items-center justify-between p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-800 shadow-xs animate-fadeIn'
                    }>
                        <div className="flex items-center gap-2">
                            <span className={isFm27 ? 'text-emerald-700 font-bold' : 'p-1.5 bg-emerald-100 rounded-xl text-emerald-600'}>
                                {isFm27 ? '✓' : (
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                                    </svg>
                                )}
                            </span>
                            <p className="text-xs sm:text-sm font-semibold">{flash.success}</p>
                        </div>
                        <button
                            onClick={() => setDismissFlash(true)}
                            className="text-emerald-600 hover:text-emerald-800 p-1 font-bold text-sm leading-none"
                        >
                            &times;
                        </button>
                    </div>
                )}

                {/* COMPACT UNIFIED TOP BAR */}
                <div className={isFm27
                    ? 'fm-panel p-2.5 shrink-0 flex flex-col lg:flex-row lg:items-center justify-between gap-2'
                    : 'bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4'
                }>
                    {/* Title & Badge */}
                    <div className="flex items-center gap-3">
                        <span className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl shrink-0">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                            </svg>
                        </span>
                        <div>
                            <div className="flex items-center gap-2">
                                <h1 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight">
                                    Trial Class & Admissions
                                </h1>
                                <span className="hidden sm:inline-block px-2 py-0.5 bg-indigo-50 text-indigo-700 text-[10px] font-bold rounded-full">
                                    Pipeline CRM
                                </span>
                            </div>
                            <p className="text-xs text-slate-500 mt-0.5">
                                Pantau perjalanan calon siswa dari pendaftaran hingga registrasi resmi.
                            </p>
                        </div>
                    </div>

                    {/* Integrated Search & Actions Strip */}
                    <div className="flex flex-wrap items-center gap-2">
                        {/* Live Search Input */}
                        <form onSubmit={handleFilterApply} className="relative min-w-[220px] sm:min-w-[260px] flex-1 sm:flex-initial">
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Cari nama, wali, atau no registrasi..."
                                className="w-full text-xs rounded-xl border-slate-200 pl-8 pr-7 py-2 focus:border-indigo-500 focus:ring-indigo-500 bg-slate-50/60"
                            />
                            <svg className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            </svg>
                            {search && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSearch('');
                                        router.get(route('trial-classes.index'));
                                    }}
                                    className="absolute right-2 top-2 text-slate-400 hover:text-slate-600 text-xs font-bold"
                                >
                                    &times;
                                </button>
                            )}
                        </form>

                        {/* Jenjang Filter */}
                        <select
                            value={selectedGradeLevel}
                            onChange={(e) => {
                                setSelectedGradeLevel(e.target.value);
                                router.get(
                                    route('trial-classes.index'),
                                    {
                                        search: search || undefined,
                                        grade_level_id: e.target.value || undefined,
                                        status: selectedStatus || undefined,
                                        view_mode: viewMode,
                                    },
                                    { preserveState: true }
                                );
                            }}
                            className="text-xs rounded-xl border-slate-200 py-2 px-2.5 focus:border-indigo-500 focus:ring-indigo-500 text-slate-700 bg-white"
                        >
                            <option value="">Semua Jenjang</option>
                            {gradeLevels.map((g) => (
                                <option key={g.id} value={g.id}>
                                    {g.name}
                                </option>
                            ))}
                        </select>

                        {/* View Switcher: Kanban / Tabel */}
                        <div className="flex items-center bg-slate-100 p-0.5 rounded-xl border border-slate-200/60">
                            <button
                                type="button"
                                onClick={() => setViewMode('kanban')}
                                className={`px-2.5 py-1.5 text-xs font-semibold rounded-lg transition ${
                                    viewMode === 'kanban'
                                        ? 'bg-white text-indigo-700 shadow-2xs'
                                        : 'text-slate-600 hover:text-slate-900'
                                }`}
                                title="Tampilan Papan Kanban Funnel"
                            >
                                📊 Kanban
                            </button>
                            <button
                                type="button"
                                onClick={() => setViewMode('table')}
                                className={`px-2.5 py-1.5 text-xs font-semibold rounded-lg transition ${
                                    viewMode === 'table'
                                        ? 'bg-white text-indigo-700 shadow-2xs'
                                        : 'text-slate-600 hover:text-slate-900'
                                }`}
                                title="Tampilan Tabel Data Rinci"
                            >
                                📋 Tabel
                            </button>
                        </div>

                        {/* Link Form Publik */}
                        <button
                            type="button"
                            onClick={copyPublicUrl}
                            className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold rounded-xl border border-slate-200 transition"
                            title="Salin tautan formulir pendaftaran trial publik"
                        >
                            <svg className="w-3.5 h-3.5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                            </svg>
                            <span className="hidden sm:inline">Link Publik</span>
                        </button>

                        {/* Create Parent Inquiry Action */}
                        <button
                            type="button"
                            onClick={() => setShowInquiryModal(true)}
                            className="inline-flex items-center gap-1.5 px-3 py-2 bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-bold rounded-xl border border-amber-200 transition"
                        >
                            <span>📞 Catat Ortu Minat</span>
                        </button>

                        {/* Create Lead Primary Action */}
                        <button
                            type="button"
                            onClick={() => setShowCreateModal(true)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-xs transition"
                        >
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M12 4v16m8-8H4" />
                            </svg>
                            <span>Daftar Trial Baru</span>
                        </button>
                    </div>
                </div>

                {/* UNIFIED INTERACTIVE FUNNEL STAGE NAVIGATION BAR (Merged Stats + Stage Filter) */}
                {isFm27 ? (
                    <div className="shrink-0 space-y-1.5">
                        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-1.5">
                            {[
                                { key: 'all' as StageFilterType, label: 'SEMUA FUNNEL', count: totalAllCount, badge: 'TOTAL', border: 'border-l-slate-700', text: 'text-slate-700' },
                                { key: 'pending' as StageFilterType, label: '1. PENDAFTARAN', count: pendingCount, badge: 'BARU', border: 'border-l-slate-400', text: 'text-slate-600' },
                                { key: 'scheduled' as StageFilterType, label: '2. TERJADWAL', count: scheduledCount, badge: 'AKTIF', border: 'border-l-blue-600', text: 'text-blue-700' },
                                { key: 'completed' as StageFilterType, label: '3. OBSERVASI', count: completedCount, badge: 'SIAP OFFER', border: 'border-l-purple-600', text: 'text-purple-700' },
                                { key: 'negotiation' as StageFilterType, label: '4. NEGOSIASI', count: negotiationCount, badge: 'PROSES', border: 'border-l-amber-500', text: 'text-amber-700' },
                                { key: 'payment_verification' as StageFilterType, label: '5. VERIFIKASI', count: paymentVerificationCount, badge: 'CEK BUKTI', border: 'border-l-cyan-600', text: 'text-cyan-700' },
                                { key: 'converted' as StageFilterType, label: '6. TERDAFTAR', count: convertedCount, badge: `${stats.conversion_rate}% CONV`, border: 'border-l-emerald-600', text: 'text-emerald-700' },
                            ].map((st) => (
                                <button
                                    key={st.key}
                                    type="button"
                                    onClick={() => setStageFilter(st.key)}
                                    className={`fm-top-card p-2 border-l-4 ${st.border} text-left transition-all ${
                                        stageFilter === st.key ? 'ring-2 ring-blue-600 bg-white' : 'hover:bg-white/70'
                                    }`}
                                >
                                    <div className="flex items-center justify-between gap-1">
                                        <span className={`text-[9px] font-extrabold uppercase tracking-wider truncate ${st.text}`}>
                                            {st.label}
                                        </span>
                                        {stageFilter === st.key && (
                                            <span className="w-1.5 h-1.5 rounded-full bg-blue-600 shrink-0" />
                                        )}
                                    </div>
                                    <div className="flex items-baseline justify-between mt-1">
                                        <span className="text-lg font-extrabold text-slate-900 leading-none">{st.count}</span>
                                        <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-slate-200/70 text-slate-700">
                                            {st.badge}
                                        </span>
                                    </div>
                                </button>
                            ))}
                        </div>
                        {stageFilter !== 'all' && (
                            <div className="fm-panel px-2.5 py-1 flex items-center justify-between text-[11px]">
                                <span className="text-slate-600">
                                    Fokus Tahap: <strong className="text-slate-900 uppercase">{stageFilter.replace('_', ' ')}</strong>
                                </span>
                                <button
                                    type="button"
                                    onClick={() => setStageFilter('all')}
                                    className="text-blue-700 hover:underline font-bold"
                                >
                                    ← Tampilkan Semua Kolom
                                </button>
                            </div>
                        )}
                    </div>
                ) : (
                <div className="bg-white p-2 sm:p-2.5 rounded-2xl border border-slate-200/80 shadow-xs">
                    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-1.5">
                        {/* Tab 0: Semua Tahapan */}
                        <button
                            type="button"
                            onClick={() => setStageFilter('all')}
                            className={`p-2 sm:p-2.5 rounded-xl text-left transition-all flex flex-col justify-between ${
                                stageFilter === 'all'
                                    ? 'bg-slate-900 text-white shadow-xs ring-2 ring-slate-900/20'
                                    : 'bg-slate-50 hover:bg-slate-100/80 text-slate-700 border border-slate-200/60'
                            }`}
                        >
                            <div className="flex items-center justify-between gap-1">
                                <span className={`text-[10px] font-bold uppercase tracking-wider ${stageFilter === 'all' ? 'text-slate-300' : 'text-slate-500'}`}>
                                    Semua Funnel
                                </span>
                                <span className={`w-2 h-2 rounded-full ${stageFilter === 'all' ? 'bg-indigo-400' : 'bg-slate-400'}`} />
                            </div>
                            <div className="flex items-baseline justify-between mt-1">
                                <span className="text-lg sm:text-xl font-black">{totalAllCount}</span>
                                <span className={`text-[10px] px-1.5 py-0.2 rounded font-bold ${
                                    stageFilter === 'all' ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-600'
                                }`}>
                                    Total
                                </span>
                            </div>
                        </button>

                        {/* Tab 1: Pendaftaran Baru */}
                        <button
                            type="button"
                            onClick={() => setStageFilter('pending')}
                            className={`p-2 sm:p-2.5 rounded-xl text-left transition-all flex flex-col justify-between ${
                                stageFilter === 'pending'
                                    ? 'bg-slate-700 text-white shadow-xs ring-2 ring-slate-700/20'
                                    : 'bg-slate-50 hover:bg-slate-100/80 text-slate-700 border border-slate-200/60'
                            }`}
                        >
                            <div className="flex items-center justify-between gap-1">
                                <span className={`text-[10px] font-bold uppercase tracking-wider ${stageFilter === 'pending' ? 'text-slate-200' : 'text-slate-500'}`}>
                                    1. Pendaftaran
                                </span>
                                <span className="w-2 h-2 rounded-full bg-slate-400" />
                            </div>
                            <div className="flex items-baseline justify-between mt-1">
                                <span className="text-lg sm:text-xl font-black">{pendingCount}</span>
                                <span className={`text-[10px] px-1.5 py-0.2 rounded font-bold ${
                                    stageFilter === 'pending' ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-600'
                                }`}>
                                    Baru
                                </span>
                            </div>
                        </button>

                        {/* Tab 2: Trial Terjadwal */}
                        <button
                            type="button"
                            onClick={() => setStageFilter('scheduled')}
                            className={`p-2 sm:p-2.5 rounded-xl text-left transition-all flex flex-col justify-between ${
                                stageFilter === 'scheduled'
                                    ? 'bg-blue-600 text-white shadow-xs ring-2 ring-blue-600/20'
                                    : 'bg-blue-50/60 hover:bg-blue-50 text-blue-900 border border-blue-200/60'
                            }`}
                        >
                            <div className="flex items-center justify-between gap-1">
                                <span className={`text-[10px] font-bold uppercase tracking-wider ${stageFilter === 'scheduled' ? 'text-blue-100' : 'text-blue-600'}`}>
                                    2. Terjadwal
                                </span>
                                <span className="w-2 h-2 rounded-full bg-blue-500" />
                            </div>
                            <div className="flex items-baseline justify-between mt-1">
                                <span className="text-lg sm:text-xl font-black">{scheduledCount}</span>
                                <span className={`text-[10px] px-1.5 py-0.2 rounded font-bold ${
                                    stageFilter === 'scheduled' ? 'bg-white/20 text-white' : 'bg-blue-200/80 text-blue-800'
                                }`}>
                                    Aktif
                                </span>
                            </div>
                        </button>

                        {/* Tab 3: Observasi Selesai */}
                        <button
                            type="button"
                            onClick={() => setStageFilter('completed')}
                            className={`p-2 sm:p-2.5 rounded-xl text-left transition-all flex flex-col justify-between ${
                                stageFilter === 'completed'
                                    ? 'bg-purple-600 text-white shadow-xs ring-2 ring-purple-600/20'
                                    : 'bg-purple-50/60 hover:bg-purple-50 text-purple-900 border border-purple-200/60'
                            }`}
                        >
                            <div className="flex items-center justify-between gap-1">
                                <span className={`text-[10px] font-bold uppercase tracking-wider ${stageFilter === 'completed' ? 'text-purple-100' : 'text-purple-600'}`}>
                                    3. Observasi
                                </span>
                                <span className="w-2 h-2 rounded-full bg-purple-500" />
                            </div>
                            <div className="flex items-baseline justify-between mt-1">
                                <span className="text-lg sm:text-xl font-black">{completedCount}</span>
                                <span className={`text-[10px] px-1.5 py-0.2 rounded font-bold ${
                                    stageFilter === 'completed' ? 'bg-white/20 text-white' : 'bg-purple-200/80 text-purple-800'
                                }`}>
                                    Siap Offer
                                </span>
                            </div>
                        </button>

                        {/* Tab 4: Penawaran & Negosiasi */}
                        <button
                            type="button"
                            onClick={() => setStageFilter('negotiation')}
                            className={`p-2 sm:p-2.5 rounded-xl text-left transition-all flex flex-col justify-between ${
                                stageFilter === 'negotiation'
                                    ? 'bg-amber-600 text-white shadow-xs ring-2 ring-amber-600/20'
                                    : 'bg-amber-50/60 hover:bg-amber-50 text-amber-900 border border-amber-200/60'
                            }`}
                        >
                            <div className="flex items-center justify-between gap-1">
                                <span className={`text-[10px] font-bold uppercase tracking-wider ${stageFilter === 'negotiation' ? 'text-amber-100' : 'text-amber-600'}`}>
                                    4. Negosiasi
                                </span>
                                <span className="w-2 h-2 rounded-full bg-amber-500" />
                            </div>
                            <div className="flex items-baseline justify-between mt-1">
                                <span className="text-lg sm:text-xl font-black">{negotiationCount}</span>
                                <span className={`text-[10px] px-1.5 py-0.2 rounded font-bold ${
                                    stageFilter === 'negotiation' ? 'bg-white/20 text-white' : 'bg-amber-200/80 text-amber-800'
                                }`}>
                                    Proses
                                </span>
                            </div>
                        </button>

                        {/* Tab 5: Verifikasi Bayar */}
                        <button
                            type="button"
                            onClick={() => setStageFilter('payment_verification')}
                            className={`p-2 sm:p-2.5 rounded-xl text-left transition-all flex flex-col justify-between ${
                                stageFilter === 'payment_verification'
                                    ? 'bg-cyan-600 text-white shadow-xs ring-2 ring-cyan-600/20'
                                    : 'bg-cyan-50/60 hover:bg-cyan-50 text-cyan-900 border border-cyan-200/60'
                            }`}
                        >
                            <div className="flex items-center justify-between gap-1">
                                <span className={`text-[10px] font-bold uppercase tracking-wider ${stageFilter === 'payment_verification' ? 'text-cyan-100' : 'text-cyan-700'}`}>
                                    5. Verifikasi
                                </span>
                                <span className="w-2 h-2 rounded-full bg-cyan-500 animate-pulse" />
                            </div>
                            <div className="flex items-baseline justify-between mt-1">
                                <span className="text-lg sm:text-xl font-black">{paymentVerificationCount}</span>
                                <span className={`text-[10px] px-1.5 py-0.2 rounded font-bold ${
                                    stageFilter === 'payment_verification' ? 'bg-white/20 text-white' : 'bg-cyan-200/80 text-cyan-800'
                                }`}>
                                    Cek Bukti
                                </span>
                            </div>
                        </button>

                        {/* Tab 6: Deal & Terdaftar */}
                        <button
                            type="button"
                            onClick={() => setStageFilter('converted')}
                            className={`p-2 sm:p-2.5 rounded-xl text-left transition-all flex flex-col justify-between ${
                                stageFilter === 'converted'
                                    ? 'bg-emerald-600 text-white shadow-xs ring-2 ring-emerald-600/20'
                                    : 'bg-emerald-50/60 hover:bg-emerald-50 text-emerald-900 border border-emerald-200/60'
                            }`}
                        >
                            <div className="flex items-center justify-between gap-1">
                                <span className={`text-[10px] font-bold uppercase tracking-wider ${stageFilter === 'converted' ? 'text-emerald-100' : 'text-emerald-600'}`}>
                                    6. Terdaftar
                                </span>
                                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                            </div>
                            <div className="flex items-baseline justify-between mt-1">
                                <span className="text-lg sm:text-xl font-black">{convertedCount}</span>
                                <span className={`text-[10px] px-1.5 py-0.2 rounded font-bold ${
                                    stageFilter === 'converted' ? 'bg-white/20 text-white' : 'bg-emerald-200/80 text-emerald-800'
                                }`}>
                                    {stats.conversion_rate}% Conv
                                </span>
                            </div>
                        </button>
                    </div>

                    {/* Filter Active Notice & Show All Switch */}
                    {stageFilter !== 'all' && (
                        <div className="flex items-center justify-between pt-2 mt-2 border-t border-slate-100 text-xs px-1">
                            <span className="text-slate-500">
                                Menampilkan fokus kolom tahap: <strong className="text-slate-900 capitalize">{stageFilter.replace('_', ' ')}</strong>
                            </span>
                            <button
                                type="button"
                                onClick={() => setStageFilter('all')}
                                className="text-indigo-600 hover:text-indigo-800 font-bold flex items-center gap-1 hover:underline"
                            >
                                <span>← Tampilkan Semua Kolom</span>
                            </button>
                        </div>
                    )}
                </div>
                )}

                {/* TABEL DAFTAR ORANG TUA MINAT DAFTAR (PRE-REGISTRASI SEBELUM FUNNEL 1) */}
                {(() => {
                    const inquiryRows = pipelines.inquiries || [];
                    const formatWa = (phone: string) => {
                        let clean = (phone || '').replace(/[^0-9]/g, '');
                        if (clean.startsWith('0')) clean = '62' + clean.slice(1);
                        return `https://wa.me/${clean}`;
                    };

                    const formatInquiryDate = (isoDate?: string | null) => {
                        if (!isoDate) return '-';
                        const d = new Date(isoDate);
                        if (Number.isNaN(d.getTime())) return '-';
                        return d.toLocaleDateString('id-ID', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                        });
                    };
                    const formatInquiryTime = (isoDate?: string | null) => {
                        if (!isoDate) return '';
                        const d = new Date(isoDate);
                        if (Number.isNaN(d.getTime())) return '';
                        return d.toLocaleTimeString('id-ID', {
                            hour: '2-digit',
                            minute: '2-digit',
                        });
                    };

                    return (
                        <div className={isFm27
                            ? 'fm-panel p-2.5 shrink-0 space-y-2'
                            : 'bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden'
                        }>
                            <div className={isFm27
                                ? 'flex flex-wrap items-center justify-between gap-2'
                                : 'px-4 py-3 bg-amber-50/50 border-b border-amber-100 flex flex-wrap items-center justify-between gap-2'
                            }>
                                <div className="flex items-center gap-2">
                                    <span className="text-xs font-extrabold text-slate-900 uppercase">
                                        📞 Daftar Orang Tua Minat Daftar ({inquiryRows.length})
                                    </span>
                                    <span className="text-[11px] text-slate-500 hidden sm:inline">
                                        Kontak awal orang tua — lengkapi data anak setelah dihubungi untuk masuk ke Funnel 1 (Pendaftaran Baru).
                                    </span>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setShowInquiryModal(true)}
                                    className="px-2.5 py-1 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-[11px] font-bold transition"
                                >
                                    + Tambah Kontak Ortu
                                </button>
                            </div>

                            <div className="overflow-x-auto max-h-56 overflow-y-auto">
                                <table className={isFm27 ? 'fm-table w-full' : 'w-full text-left text-xs text-slate-600'}>
                                    <thead className={isFm27 ? 'sticky top-0 z-10' : 'bg-slate-50 border-b border-slate-200 text-[10px] uppercase font-bold text-slate-500'}>
                                        <tr>
                                            <th className="py-2 px-3">No. Reg</th>
                                            <th className="py-2 px-3">Tgl Daftar</th>
                                            <th className="py-2 px-3">Nama Orang Tua</th>
                                            <th className="py-2 px-3">Alamat</th>
                                            <th className="py-2 px-3">No. Telepon</th>
                                            <th className="py-2 px-3">Catatan Awal</th>
                                            <th className="py-2 px-3 text-right">Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {inquiryRows.map((inq) => (
                                            <tr key={inq.id} className="hover:bg-slate-50/60">
                                                <td className="py-2 px-3 font-semibold text-slate-500 text-[11px]">
                                                    {inq.registration_number}
                                                </td>
                                                <td className="py-2 px-3 whitespace-nowrap text-slate-700">
                                                    <span className="font-semibold block text-[11px]">
                                                        {formatInquiryDate(inq.created_at)}
                                                    </span>
                                                    {formatInquiryTime(inq.created_at) && (
                                                        <span className="text-[10px] text-slate-400">
                                                            {formatInquiryTime(inq.created_at)} WIB
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="py-2 px-3 font-bold text-slate-900">
                                                    {inq.parent_name}
                                                    {inq.student_name && (
                                                        <span className="block text-[10px] font-normal text-slate-500">
                                                            Calon Anak: {inq.student_name}
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="py-2 px-3 text-slate-700 max-w-xs truncate">
                                                    {inq.parent_address || '-'}
                                                </td>
                                                <td className="py-2 px-3 font-semibold text-slate-800">
                                                    {inq.parent_phone}
                                                </td>
                                                <td className="py-2 px-3 text-slate-500 max-w-xs truncate">
                                                    {inq.child_interests_notes || '-'}
                                                </td>
                                                <td className="py-2 px-3 text-right">
                                                    <div className="inline-flex items-center gap-1.5">
                                                        <a
                                                            href={formatWa(inq.parent_phone)}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-[11px] font-bold"
                                                        >
                                                            📞 Hubungi Ortu
                                                        </a>
                                                        <button
                                                            type="button"
                                                            onClick={() => setCompleteInquiryTarget(inq)}
                                                            className="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold"
                                                        >
                                                            ✏️ Lengkapi Data
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                        {inquiryRows.length === 0 && (
                                            <tr>
                                                <td colSpan={7} className="py-4 text-center text-slate-400 text-xs">
                                                    Belum ada kontak orang tua di antrean minat daftar. Klik &ldquo;+ Tambah Kontak Ortu&rdquo; untuk mencatat.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    );
                })()}

                {/* VIEW 1: KANBAN FUNNEL */}
                {viewMode === 'kanban' && (
                    <div className={`${
                        isFm27 ? 'flex-1 min-h-0 overflow-y-auto pr-0.5 ' : ''
                    }${
                        stageFilter === 'all'
                            ? `grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 ${isFm27 ? 'gap-2.5' : 'gap-4'} items-start`
                            : 'space-y-4'
                    }`}>
                        {/* COLUMN 1: Pendaftaran Baru */}
                        {(stageFilter === 'all' || stageFilter === 'pending') && (
                            <div className="bg-slate-50/90 rounded-2xl p-4 border border-slate-200/80 space-y-3">
                                <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                                    <div className="flex items-center gap-2">
                                        <span className="w-2.5 h-2.5 rounded-full bg-slate-400" />
                                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                                            1. Pendaftaran Baru
                                        </h3>
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        <span className="text-[11px] px-2 py-0.5 bg-slate-200 text-slate-700 font-bold rounded-full">
                                            {pipelines.pending.length}
                                        </span>
                                        {stageFilter === 'all' && (
                                            <button
                                                type="button"
                                                onClick={() => setStageFilter('pending')}
                                                className="p-1 text-slate-400 hover:text-slate-700 transition"
                                                title="Fokus ke tahap ini"
                                            >
                                                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
                                                </svg>
                                            </button>
                                        )}
                                    </div>
                                </div>

                                <div className={stageFilter === 'all' ? 'space-y-3 min-h-[120px]' : 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 min-h-[120px]'}>
                                    {pipelines.pending.map((item) => (
                                        <div
                                            key={item.id}
                                            className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs hover:border-indigo-300 transition space-y-2.5"
                                        >
                                            <div className="flex items-start justify-between gap-2">
                                                <div>
                                                    <span className="text-[10px] font-mono font-semibold text-slate-400">
                                                        {item.registration_number}
                                                    </span>
                                                    <h4 className="text-sm font-bold text-slate-900 leading-snug">
                                                        {item.student_name}
                                                    </h4>
                                                </div>
                                                <span className="text-[10px] px-2 py-0.5 bg-indigo-50 text-indigo-700 rounded-md font-semibold shrink-0">
                                                    {item.target_grade_level?.name}
                                                </span>
                                            </div>

                                            <div className="text-xs text-slate-500 space-y-1">
                                                <div className="flex items-center gap-1.5">
                                                    <svg className="w-3.5 h-3.5 text-slate-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                                    </svg>
                                                    <span className="truncate">Ortu: {item.parent_name}</span>
                                                </div>
                                                <div className="flex items-center gap-1.5">
                                                    <svg className="w-3.5 h-3.5 text-slate-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                                                    </svg>
                                                    <span>{item.parent_phone}</span>
                                                </div>
                                                {item.child_interests && (
                                                    <p className="text-[11px] bg-slate-50 p-1.5 rounded-lg text-slate-600 line-clamp-2">
                                                        🎯 {item.child_interests}
                                                    </p>
                                                )}
                                            </div>

                                            <div className="flex items-center gap-1.5 mt-2">
                                                <button
                                                    type="button"
                                                    onClick={() => setEditLeadTarget(item)}
                                                    className="py-2 px-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-lg flex items-center justify-center gap-1 transition"
                                                    title="Edit data pendaftaran"
                                                >
                                                    <span>✏️ Edit</span>
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => setScheduleTarget(item)}
                                                    className="flex-1 py-2 px-3 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 transition"
                                                >
                                                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                                    </svg>
                                                    <span>Jadwalkan Trial</span>
                                                </button>
                                            </div>
                                        </div>
                                    ))}

                                    {pipelines.pending.length === 0 && (
                                        <div className={stageFilter === 'all' ? 'text-center py-8 text-xs text-slate-400' : 'col-span-full text-center py-10 text-xs text-slate-400'}>
                                            Tidak ada pendaftaran baru menunggu penjadwalan
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* COLUMN 2: Trial Terjadwal */}
                        {(stageFilter === 'all' || stageFilter === 'scheduled') && (
                            <div className="bg-blue-50/50 rounded-2xl p-4 border border-blue-200/60 space-y-3">
                                <div className="flex items-center justify-between pb-2 border-b border-blue-200">
                                    <div className="flex items-center gap-2">
                                        <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                                        <h3 className="text-xs font-bold uppercase tracking-wider text-blue-900">
                                            2. Trial Terjadwal
                                        </h3>
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        <span className="text-[11px] px-2 py-0.5 bg-blue-200 text-blue-800 font-bold rounded-full">
                                            {pipelines.scheduled.length}
                                        </span>
                                        {stageFilter === 'all' && (
                                            <button
                                                type="button"
                                                onClick={() => setStageFilter('scheduled')}
                                                className="p-1 text-blue-400 hover:text-blue-700 transition"
                                                title="Fokus ke tahap ini"
                                            >
                                                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
                                                </svg>
                                            </button>
                                        )}
                                    </div>
                                </div>

                                <div className={stageFilter === 'all' ? 'space-y-3 min-h-[120px]' : 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 min-h-[120px]'}>
                                    {pipelines.scheduled.map((item) => (
                                        <div
                                            key={item.id}
                                            className="bg-white p-3.5 rounded-xl border border-blue-200 shadow-2xs hover:border-blue-400 transition space-y-2.5"
                                        >
                                            <div className="flex items-start justify-between gap-2">
                                                <div>
                                                    <span className="text-[10px] font-mono font-semibold text-slate-400">
                                                        {item.registration_number}
                                                    </span>
                                                    <h4 className="text-sm font-bold text-slate-900 leading-snug">
                                                        {item.student_name}
                                                    </h4>
                                                </div>
                                                <span className="text-[10px] px-2 py-0.5 bg-blue-50 text-blue-700 rounded-md font-semibold shrink-0">
                                                    {item.target_grade_level?.name}
                                                </span>
                                            </div>

                                            <div className="text-xs text-slate-600 bg-blue-50/70 p-2 rounded-xl space-y-1">
                                                <div className="font-semibold text-blue-900 flex items-center gap-1.5">
                                                    <svg className="w-3.5 h-3.5 text-blue-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                    </svg>
                                                    <span>{item.scheduled_date} ({item.scheduled_time_start?.substring(0, 5)} - {item.scheduled_time_end?.substring(0, 5)})</span>
                                                </div>
                                                <div className="text-[11px] text-slate-600 space-y-0.5">
                                                    <div>
                                                        👨‍🏫 Guru Utama: <strong className="text-slate-800">{item.assigned_teacher?.name || '-'}</strong>
                                                    </div>
                                                    {item.assigned_teacher_2 && (
                                                        <div className="text-indigo-700">
                                                            👥 Pendamping 2: <strong className="text-indigo-900">{item.assigned_teacher_2.name}</strong>
                                                        </div>
                                                    )}
                                                </div>
                                                {item.room && (
                                                    <div className="text-[11px] text-slate-500">
                                                        🏫 Ruang: <strong className="text-slate-800">{item.room.name}</strong>
                                                    </div>
                                                )}
                                            </div>

                                            <div className="space-y-2 pt-1 border-t border-blue-100">
                                                {/* Observation Status Tag */}
                                                {(item.teacher_feedback_notes || item.observation_sheet_data) ? (
                                                    <div className="flex items-center justify-between text-[11px] bg-emerald-50 text-emerald-800 px-2 py-1 rounded-lg border border-emerald-200">
                                                        <span className="flex items-center gap-1 font-semibold">
                                                            <span className="text-emerald-600 font-bold">✓</span> Observasi Telah Diisi
                                                        </span>
                                                        <span className="text-[9px] text-emerald-700 bg-emerald-100/70 px-1 py-0.2 rounded font-bold">
                                                            Siap Lanjut
                                                        </span>
                                                    </div>
                                                ) : (
                                                    <div className="text-[11px] text-slate-500 flex items-center gap-1">
                                                        <span>⏱️</span>
                                                        <span>Jadwal aktif, siap observasi</span>
                                                    </div>
                                                )}

                                                {/* Card Action Buttons */}
                                                <div className="flex flex-col gap-1.5">
                                                    <Link
                                                        href={route('trial-classes.show', item.id)}
                                                        className="w-full py-1.5 px-3 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 shadow-2xs transition"
                                                        title="Buka Lembar Kerja Observasi & Diagnostik Terpadu"
                                                    >
                                                        <span>📋</span>
                                                        <span>Input / Edit Lembar Observasi</span>
                                                    </Link>
                                                    <div className="grid grid-cols-2 gap-1.5">
                                                        <button
                                                            type="button"
                                                            onClick={() => openFeedback(item, 'selesai')}
                                                            className="py-1.5 px-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg flex items-center justify-center gap-1 transition shadow-2xs"
                                                            title="Lanjut ke Observasi Selesai (Siap Penawaran Biaya)"
                                                        >
                                                            <span>✓</span>
                                                            <span>Lanjut</span>
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => openFeedback(item, 'dibatalkan')}
                                                            className="py-1.5 px-2 bg-slate-100 hover:bg-rose-50 hover:text-rose-700 text-slate-700 border border-slate-200 hover:border-rose-200 text-xs font-semibold rounded-lg flex items-center justify-center gap-1 transition"
                                                            title="Tandai Tidak Lanjut / Tidak Hadir"
                                                        >
                                                            <span>✕</span>
                                                            <span>Batal</span>
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}

                                    {pipelines.scheduled.length === 0 && (
                                        <div className={stageFilter === 'all' ? 'text-center py-8 text-xs text-slate-400' : 'col-span-full text-center py-10 text-xs text-slate-400'}>
                                            Tidak ada trial terjadwal saat ini
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* COLUMN 3: Observasi Selesai */}
                        {(stageFilter === 'all' || stageFilter === 'completed') && (
                            <div className="bg-purple-50/50 rounded-2xl p-4 border border-purple-200/60 space-y-3">
                                <div className="flex items-center justify-between pb-2 border-b border-purple-200">
                                    <div className="flex items-center gap-2">
                                        <span className="w-2.5 h-2.5 rounded-full bg-purple-500" />
                                        <h3 className="text-xs font-bold uppercase tracking-wider text-purple-900">
                                            3. Observasi Selesai
                                        </h3>
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        <span className="text-[11px] px-2 py-0.5 bg-purple-200 text-purple-800 font-bold rounded-full">
                                            {pipelines.completed.length}
                                        </span>
                                        {stageFilter === 'all' && (
                                            <button
                                                type="button"
                                                onClick={() => setStageFilter('completed')}
                                                className="p-1 text-purple-400 hover:text-purple-700 transition"
                                                title="Fokus ke tahap ini"
                                            >
                                                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
                                                </svg>
                                            </button>
                                        )}
                                    </div>
                                </div>

                                <div className={stageFilter === 'all' ? 'space-y-3 min-h-[120px]' : 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 min-h-[120px]'}>
                                    {pipelines.completed.map((item) => (
                                        <div
                                            key={item.id}
                                            className="bg-white p-3.5 rounded-xl border border-purple-200 shadow-2xs hover:border-purple-400 transition space-y-2.5"
                                        >
                                            <div className="flex items-start justify-between gap-2">
                                                <div>
                                                    <span className="text-[10px] font-mono font-semibold text-slate-400">
                                                        {item.registration_number}
                                                    </span>
                                                    <h4 className="text-sm font-bold text-slate-900 leading-snug">
                                                        {item.student_name}
                                                    </h4>
                                                </div>
                                                <span className="text-[10px] px-2 py-0.5 bg-purple-50 text-purple-700 rounded-md font-bold shrink-0">
                                                    Skor: {item.observation_score ?? 80}
                                                </span>
                                            </div>

                                            <div className="text-xs space-y-1">
                                                <span className="text-[10px] px-2 py-0.5 rounded font-bold bg-emerald-50 text-emerald-700 inline-block">
                                                    {item.recommendation === 'recommended'
                                                        ? '✓ Direkomendasikan'
                                                        : item.recommendation === 'recommended_with_notes'
                                                        ? '⚠️ Rekomendasi Khusus'
                                                        : 'Belum Sesuai'}
                                                </span>
                                                {item.teacher_notes && (
                                                    <p className="text-[11px] bg-slate-50 p-2 rounded-lg text-slate-600 line-clamp-2 italic">
                                                        &ldquo;{item.teacher_notes}&rdquo;
                                                    </p>
                                                )}
                                            </div>

                                            <div className="flex flex-col gap-1.5 pt-1">
                                                <button
                                                    type="button"
                                                    onClick={() => setOfferTarget(item)}
                                                    className="w-full py-2 px-3 bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 shadow-2xs transition"
                                                >
                                                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 14l6-6m0 0l-6-6m6 6H3" />
                                                    </svg>
                                                    <span>Buat Surat Penawaran Biaya</span>
                                                </button>
                                                <Link
                                                    href={route('trial-classes.show', item.id)}
                                                    className="text-center text-[11px] text-indigo-600 hover:text-indigo-800 font-semibold"
                                                >
                                                    Lihat Lembar Observasi →
                                                </Link>
                                            </div>
                                        </div>
                                    ))}

                                    {pipelines.completed.length === 0 && (
                                        <div className={stageFilter === 'all' ? 'text-center py-8 text-xs text-slate-400' : 'col-span-full text-center py-10 text-xs text-slate-400'}>
                                            Tidak ada observasi selesai menunggu penawaran
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* COLUMN 4: Penawaran & Negosiasi */}
                        {(stageFilter === 'all' || stageFilter === 'negotiation') && (
                            <div className="bg-amber-50/50 rounded-2xl p-4 border border-amber-200/60 space-y-3">
                                <div className="flex items-center justify-between pb-2 border-b border-amber-200">
                                    <div className="flex items-center gap-2">
                                        <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                                        <h3 className="text-xs font-bold uppercase tracking-wider text-amber-900">
                                            4. Penawaran & Negosiasi
                                        </h3>
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        <span className="text-[11px] px-2 py-0.5 bg-amber-200 text-amber-800 font-bold rounded-full">
                                            {pipelines.negotiation.length}
                                        </span>
                                        {stageFilter === 'all' && (
                                            <button
                                                type="button"
                                                onClick={() => setStageFilter('negotiation')}
                                                className="p-1 text-amber-500 hover:text-amber-800 transition"
                                                title="Fokus ke tahap ini"
                                            >
                                                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
                                                </svg>
                                            </button>
                                        )}
                                    </div>
                                </div>

                                <div className={stageFilter === 'all' ? 'space-y-3 min-h-[120px]' : 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 min-h-[120px]'}>
                                    {pipelines.negotiation.map((item) => {
                                        const offer = item.latest_offer;
                                        return (
                                            <div
                                                key={item.id}
                                                className="bg-white p-3.5 rounded-xl border border-amber-200 shadow-2xs hover:border-amber-400 transition space-y-2.5"
                                            >
                                                <div className="flex items-start justify-between gap-2">
                                                    <div>
                                                        <span className="text-[10px] font-mono font-semibold text-slate-400">
                                                            {offer?.offer_number || item.registration_number}
                                                        </span>
                                                        <h4 className="text-sm font-bold text-slate-900 leading-snug">
                                                            {item.student_name}
                                                        </h4>
                                                    </div>
                                                    <span className="text-[10px] px-2 py-0.5 bg-amber-100 text-amber-800 rounded-md font-bold shrink-0">
                                                        {offer?.payment_scheme.replace('_', ' ').toUpperCase()}
                                                    </span>
                                                </div>

                                                {offer && (
                                                    <div className="text-xs bg-amber-50/80 p-2.5 rounded-xl space-y-1">
                                                        <div className="flex justify-between items-center text-slate-600">
                                                            <span>Uang Pangkal:</span>
                                                            <span className="font-semibold text-slate-900">
                                                                Rp {Number(offer.nominal_uang_pangkal - offer.discount_uang_pangkal).toLocaleString('id-ID')}
                                                            </span>
                                                        </div>
                                                        <div className="flex justify-between items-center text-slate-600">
                                                            <span>SPP Bulanan:</span>
                                                            <span className="font-semibold text-slate-900">
                                                                Rp {Number(offer.nominal_spp_bulanan - offer.discount_spp).toLocaleString('id-ID')}
                                                            </span>
                                                        </div>
                                                        <div className="pt-1 border-t border-amber-200 flex justify-between items-center font-bold text-amber-900">
                                                            <span>Total Deal:</span>
                                                            <span>
                                                                Rp {Number(offer.total_final || (offer.nominal_uang_pangkal - offer.discount_uang_pangkal + offer.nominal_spp_bulanan - offer.discount_spp)).toLocaleString('id-ID')}
                                                            </span>
                                                        </div>
                                                    </div>
                                                )}

                                                <div className="flex items-center gap-1.5 pt-1">
                                                    {offer && (
                                                        <>
                                                            <button
                                                                type="button"
                                                                onClick={() => setNegotiateTarget(offer)}
                                                                className="flex-1 py-1.5 px-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-[11px] font-semibold rounded-lg text-center transition"
                                                            >
                                                                Negosiasi
                                                            </button>

                                                            <a
                                                                href={route('trial-classes.offers.print', offer.id)}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg transition"
                                                                title="Cetak Surat Penawaran Resmi"
                                                            >
                                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                                                                </svg>
                                                            </a>

                                                            <button
                                                                type="button"
                                                                onClick={() => setAgreeDealTarget(offer)}
                                                                className="py-1.5 px-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold rounded-lg transition flex items-center gap-1 shadow-2xs"
                                                                title="Orang tua deal, upload bukti persetujuan & lanjut verifikasi pembayaran"
                                                            >
                                                                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                                                                </svg>
                                                                <span>Deal Ortu →</span>
                                                            </button>
                                                        </>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}

                                    {pipelines.negotiation.length === 0 && (
                                        <div className={stageFilter === 'all' ? 'text-center py-8 text-xs text-slate-400' : 'col-span-full text-center py-10 text-xs text-slate-400'}>
                                            Tidak ada penawaran dalam proses negosiasi
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* COLUMN 5: Verifikasi Pembayaran */}
                        {(stageFilter === 'all' || stageFilter === 'payment_verification') && (
                            <div className="bg-cyan-50/50 rounded-2xl p-4 border border-cyan-200/60 space-y-3">
                                <div className="flex items-center justify-between pb-2 border-b border-cyan-200">
                                    <div className="flex items-center gap-2">
                                        <span className="w-2.5 h-2.5 rounded-full bg-cyan-500 animate-pulse" />
                                        <h3 className="text-xs font-bold uppercase tracking-wider text-cyan-900">
                                            5. Verifikasi Pembayaran
                                        </h3>
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        <span className="text-[11px] px-2 py-0.5 bg-cyan-200 text-cyan-800 font-bold rounded-full">
                                            {pipelines.payment_verification ? pipelines.payment_verification.length : 0}
                                        </span>
                                        {stageFilter === 'all' && (
                                            <button
                                                type="button"
                                                onClick={() => setStageFilter('payment_verification')}
                                                className="p-1 text-cyan-500 hover:text-cyan-800 transition"
                                                title="Fokus ke tahap ini"
                                            >
                                                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
                                                </svg>
                                            </button>
                                        )}
                                    </div>
                                </div>

                                <div className={stageFilter === 'all' ? 'space-y-3 min-h-[120px]' : 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 min-h-[120px]'}>
                                    {(pipelines.payment_verification || []).map((item) => {
                                        const offer = item.latest_offer;
                                        const payableItems = getConvertPayableItems(offer);
                                        const verifiedKeys = (offer?.verified_paid_items as string[]) || [];
                                        const paidCount = payableItems.filter((p) => verifiedKeys.includes(p.key)).length;
                                        const totalCount = payableItems.length;
                                        const isAllPaid = totalCount > 0 && paidCount >= totalCount;
                                        const isPartiallyPaid = paidCount > 0 && !isAllPaid;

                                        const requiredItems = payableItems.filter((p) => p.is_required_for_admission);
                                        const requiredCount = requiredItems.length;
                                        const paidRequiredCount = requiredItems.filter((p) => verifiedKeys.includes(p.key)).length;
                                        const isEligibleForAcceptance = requiredCount > 0 && paidRequiredCount >= requiredCount;

                                        return (
                                            <div
                                                key={item.id}
                                                className="bg-white p-3.5 rounded-xl border border-cyan-200 shadow-2xs hover:border-cyan-400 transition space-y-2.5"
                                            >
                                                <div className="flex items-start justify-between gap-2">
                                                    <div>
                                                        <span className="text-[10px] font-mono font-semibold text-slate-400">
                                                            {offer?.offer_number || item.registration_number}
                                                        </span>
                                                        <h4 className="text-sm font-bold text-slate-900 leading-snug">
                                                            {item.student_name}
                                                        </h4>
                                                    </div>
                                                    <span className={`text-[10px] px-2 py-0.5 rounded-md font-bold shrink-0 ${
                                                        isAllPaid
                                                            ? 'bg-emerald-100 text-emerald-800'
                                                            : isEligibleForAcceptance
                                                            ? 'bg-teal-100 text-teal-800'
                                                            : isPartiallyPaid
                                                            ? 'bg-blue-100 text-blue-800'
                                                            : 'bg-amber-100 text-amber-800'
                                                    }`}>
                                                        {isAllPaid ? 'LUNAS' : isEligibleForAcceptance ? 'SIAP DITERIMA' : isPartiallyPaid ? 'SEBAGIAN' : 'BELUM BAYAR'}
                                                    </span>
                                                </div>

                                                {offer && (
                                                    <div className="text-xs bg-cyan-50/70 p-2.5 rounded-xl space-y-1.5 border border-cyan-100">
                                                        <div className="flex justify-between items-center text-slate-600">
                                                            <span>Item Terbayar:</span>
                                                            <span className="font-bold text-cyan-900 text-right">
                                                                {paidCount} dari {totalCount} item lunas
                                                            </span>
                                                        </div>
                                                        <div className="flex justify-between items-center text-slate-600">
                                                            <span>Total Biaya:</span>
                                                            <span className="font-bold text-slate-900">
                                                                Rp {Number(offer.total_final || offer.nominal_uang_pangkal).toLocaleString('id-ID')}
                                                            </span>
                                                        </div>

                                                        {/* Indicators for receipts and contract */}
                                                        <div className="pt-1.5 border-t border-cyan-200/60 flex items-center justify-between text-[11px]">
                                                            <span className="text-slate-500">Bukti Bayar:</span>
                                                            {offer.payment_receipt_urls && offer.payment_receipt_urls.length > 0 ? (
                                                                <span className="text-emerald-700 font-semibold text-[10px]">
                                                                    ✓ {offer.payment_receipt_urls.length} Berkas
                                                                </span>
                                                            ) : (
                                                                <span className="text-amber-700 font-medium text-[10px]">Belum upload</span>
                                                            )}
                                                        </div>
                                                    </div>
                                                )}

                                                <div className="flex items-center gap-1.5 pt-1">
                                                    {offer && (
                                                        <>
                                                            <button
                                                                type="button"
                                                                onClick={() => setVerifyPaymentTarget(offer)}
                                                                className="flex-1 py-1.5 px-2 bg-cyan-600 hover:bg-cyan-700 text-white text-[11px] font-bold rounded-lg text-center transition flex items-center justify-center gap-1 shadow-2xs"
                                                            >
                                                                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                                                                </svg>
                                                                <span>Verifikasi Bayar</span>
                                                            </button>

                                                            <button
                                                                type="button"
                                                                disabled={!isEligibleForAcceptance}
                                                                onClick={() => isEligibleForAcceptance && setConvertTarget(offer)}
                                                                className={`py-1.5 px-2.5 text-[11px] font-bold rounded-lg transition flex items-center gap-1 ${
                                                                    isEligibleForAcceptance
                                                                        ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-2xs cursor-pointer'
                                                                        : 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200'
                                                                }`}
                                                                title={isEligibleForAcceptance ? 'Terima siswa resmi ke kelas' : 'Lengkapi pembayaran syarat awal'}
                                                            >
                                                                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                                </svg>
                                                                <span>Terima Siswa</span>
                                                            </button>
                                                        </>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}

                                    {(!pipelines.payment_verification || pipelines.payment_verification.length === 0) && (
                                        <div className={stageFilter === 'all' ? 'text-center py-8 text-xs text-slate-400' : 'col-span-full text-center py-10 text-xs text-slate-400'}>
                                            Tidak ada pembayaran menunggu verifikasi
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* COLUMN 6: Deal & Terdaftar */}
                        {(stageFilter === 'all' || stageFilter === 'converted') && (
                            <div className="bg-emerald-50/50 rounded-2xl p-4 border border-emerald-200/60 space-y-3">
                                <div className="flex items-center justify-between pb-2 border-b border-emerald-200">
                                    <div className="flex items-center gap-2">
                                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                                        <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-900">
                                            6. Deal & Terdaftar
                                        </h3>
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        <span className="text-[11px] px-2 py-0.5 bg-emerald-200 text-emerald-800 font-bold rounded-full">
                                            {pipelines.converted.length}
                                        </span>
                                        {stageFilter === 'all' && (
                                            <button
                                                type="button"
                                                onClick={() => setStageFilter('converted')}
                                                className="p-1 text-emerald-500 hover:text-emerald-800 transition"
                                                title="Fokus ke tahap ini"
                                            >
                                                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
                                                </svg>
                                            </button>
                                        )}
                                    </div>
                                </div>

                                <div className={stageFilter === 'all' ? 'space-y-3 min-h-[120px]' : 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 min-h-[120px]'}>
                                    {pipelines.converted.map((item) => {
                                        const offer = item.latest_offer;
                                        return (
                                            <div
                                                key={item.id}
                                                className="bg-white p-3.5 rounded-xl border border-emerald-200 shadow-2xs space-y-2.5"
                                            >
                                                <div className="flex items-start justify-between gap-2">
                                                    <div>
                                                        <span className="text-[10px] font-mono font-semibold text-amber-600 block">
                                                            MENUNGGU KONTRAK SISWA
                                                        </span>
                                                        <h4 className="text-sm font-bold text-slate-900 leading-snug">
                                                            {item.student_name}
                                                        </h4>
                                                    </div>
                                                    <span className="px-2 py-0.5 bg-amber-100 text-amber-700 text-[10px] font-bold rounded-full shrink-0">
                                                        Belum TTD
                                                    </span>
                                                </div>

                                                <div className="text-xs text-slate-500 space-y-0.5">
                                                    <p>
                                                        Jenjang: <strong className="text-slate-800">{item.target_grade_level?.name}</strong>
                                                    </p>
                                                    {offer?.target_school_class && (
                                                        <p>
                                                            Rombel Tujuan: <strong className="text-slate-800">{offer.target_school_class.name}</strong>
                                                        </p>
                                                    )}
                                                </div>

                                                <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center gap-1.5 text-[11px]">
                                                    {offer && (
                                                        <>
                                                            <a
                                                                href={route('trial-classes.offers.print-contract', offer.id)}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold transition"
                                                                title="Cetak dokumen Kontrak Siswa untuk ditandatangani"
                                                            >
                                                                📄 Kontrak Siswa
                                                            </a>
                                                            <button
                                                                type="button"
                                                                onClick={() => setUploadContractTarget(offer)}
                                                                className="flex-1 py-1.5 px-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg transition text-center shadow-2xs"
                                                            >
                                                                📤 Upload Kontrak Siswa
                                                            </button>
                                                        </>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}

                                    {pipelines.converted.length === 0 && (
                                        <div className={stageFilter === 'all' ? 'text-center py-8 text-xs text-slate-400' : 'col-span-full text-center py-10 text-xs text-slate-400'}>
                                            Tidak ada siswa yang menunggu tanda tangan kontrak siswa
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* VIEW 2: TABEL DATA */}
                {viewMode === 'table' && (
                    <div className={isFm27
                        ? 'fm-panel flex-1 min-h-0 flex flex-col overflow-hidden'
                        : 'bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden'
                    }>
                        <div className={isFm27 ? 'flex-1 min-h-0 overflow-auto' : 'overflow-x-auto'}>
                            <table className={isFm27 ? 'fm-table w-full' : 'w-full text-left text-xs text-slate-600'}>
                                <thead className={isFm27 ? 'sticky top-0 z-10' : 'bg-slate-50 border-b border-slate-200 text-[11px] uppercase font-bold text-slate-500 tracking-wider'}>
                                    <tr>
                                        <th className="py-3 px-4">Calon Siswa & No Reg</th>
                                        <th className="py-3 px-4">Jenjang & Ortu</th>
                                        <th className="py-3 px-4">Status Funnel</th>
                                        <th className="py-3 px-4">Jadwal & Guru</th>
                                        <th className="py-3 px-4">Penawaran & Biaya</th>
                                        <th className="py-3 px-4 text-right">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {list.data.map((item) => (
                                        <tr key={item.id} className="hover:bg-slate-50/50 transition">
                                            <td className="py-3.5 px-4">
                                                <Link
                                                    href={route('trial-classes.show', item.id)}
                                                    className="font-bold text-slate-900 hover:text-indigo-600 transition text-sm block"
                                                >
                                                    {item.student_name}
                                                </Link>
                                                <div className="text-[11px] font-mono text-slate-400">{item.registration_number}</div>
                                            </td>
                                            <td className="py-3.5 px-4">
                                                <div className="font-semibold text-slate-800">{item.target_grade_level?.name}</div>
                                                <div className="text-slate-500 text-[11px]">
                                                    Ortu: {item.parent_name} ({item.parent_phone})
                                                </div>
                                            </td>
                                            <td className="py-3.5 px-4">
                                                <span
                                                    className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                                                        item.status === 'pending'
                                                            ? 'bg-slate-100 text-slate-700'
                                                            : item.status === 'scheduled'
                                                            ? 'bg-blue-100 text-blue-800'
                                                            : item.status === 'attended' || item.status === 'completed'
                                                            ? 'bg-purple-100 text-purple-800'
                                                            : item.status === 'converted'
                                                            ? 'bg-emerald-100 text-emerald-800'
                                                            : 'bg-red-100 text-red-800'
                                                    }`}
                                                >
                                                    {item.status}
                                                </span>
                                            </td>
                                            <td className="py-3.5 px-4">
                                                {item.scheduled_date ? (
                                                    <div>
                                                        <div className="font-semibold text-slate-800">{item.scheduled_date}</div>
                                                        <div className="text-[11px] text-slate-600">
                                                            {item.assigned_teacher?.name || 'Belum assign guru'}
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <span className="text-slate-400 italic">Belum dijadwalkan</span>
                                                )}
                                            </td>
                                            <td className="py-3.5 px-4">
                                                {item.latest_offer ? (
                                                    <div>
                                                        <div className="font-semibold text-slate-800">
                                                            Rp {Number(item.latest_offer.total_final || item.latest_offer.nominal_uang_pangkal).toLocaleString('id-ID')}
                                                        </div>
                                                        <div className="text-[11px] text-amber-700">
                                                            Skema: {item.latest_offer.payment_scheme}
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <span className="text-slate-400 italic">Belum ada penawaran</span>
                                                )}
                                            </td>
                                            <td className="py-3.5 px-4 text-right">
                                                <div className="flex items-center justify-end gap-1.5">
                                                    {item.status === 'pending' && (
                                                        <button
                                                            onClick={() => setScheduleTarget(item)}
                                                            className="px-2.5 py-1.5 bg-blue-50 text-blue-700 font-semibold rounded-lg hover:bg-blue-100 text-xs"
                                                        >
                                                            Jadwalkan
                                                        </button>
                                                    )}
                                                    <Link
                                                        href={route('trial-classes.show', item.id)}
                                                        className="px-2.5 py-1.5 bg-indigo-50 text-indigo-700 font-bold rounded-lg hover:bg-indigo-100 text-xs border border-indigo-200 inline-flex items-center gap-1"
                                                    >
                                                        <span>📋</span> Observasi
                                                    </Link>
                                                    {(item.status === 'completed' || item.status === 'attended') && !item.latest_offer && (
                                                        <button
                                                            onClick={() => setOfferTarget(item)}
                                                            className="px-2.5 py-1.5 bg-amber-50 text-amber-700 font-semibold rounded-lg hover:bg-amber-100 text-xs"
                                                        >
                                                            Buat Offer
                                                        </button>
                                                    )}
                                                    {item.latest_offer && item.status !== 'converted' && (
                                                        <>
                                                            <button
                                                                onClick={() => setNegotiateTarget(item.latest_offer!)}
                                                                className="px-2.5 py-1.5 bg-slate-100 text-slate-700 font-semibold rounded-lg hover:bg-slate-200 text-xs"
                                                            >
                                                                Negosiasi
                                                            </button>
                                                            <button
                                                                onClick={() => setConvertTarget(item.latest_offer!)}
                                                                className="px-2.5 py-1.5 bg-emerald-600 text-white font-bold rounded-lg hover:bg-emerald-700 text-xs"
                                                            >
                                                                Deal
                                                            </button>
                                                        </>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}

                                    {list.data.length === 0 && (
                                        <tr>
                                            <td colSpan={6} className="text-center py-10 text-slate-400">
                                                Tidak ada data trial class yang cocok.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        <Pagination
                            links={list.links}
                            from={list.from}
                            to={list.to}
                            total={list.total}
                            itemLabel="pendaftar trial class"
                        />
                    </div>
                )}
            </div>

            <Suspense fallback={null}>
                {/* MODAL 1: DAFTAR TRIAL BARU */}
                {showCreateModal && (
                    <CreateLeadModal
                        show={showCreateModal}
                        onClose={() => setShowCreateModal(false)}
                        academicYears={academicYears}
                        gradeLevels={gradeLevels}
                    />
                )}

                {/* MODAL 2: JADWALKAN TRIAL & PILIH GURU */}
                {!!scheduleTarget && (
                    <ScheduleModal
                        show={!!scheduleTarget}
                        onClose={() => setScheduleTarget(null)}
                        trialClass={scheduleTarget}
                        teachers={teachers}
                        rooms={rooms}
                    />
                )}

                {/* MODAL 3: FEEDBACK & KEPUTUSAN OBSERVASI */}
                {!!feedbackTarget && (
                    <FeedbackModal
                        show={!!feedbackTarget}
                        onClose={() => setFeedbackTarget(null)}
                        trialClass={feedbackTarget}
                        initialStatus={feedbackInitialStatus}
                    />
                )}

                {/* MODAL 4: SURAT PENAWARAN BIAYA */}
                {!!offerTarget && (
                    <OfferModal
                        show={!!offerTarget}
                        onClose={() => setOfferTarget(null)}
                        trialClass={offerTarget}
                        admissionFeeComponents={admissionFeeComponents}
                    />
                )}

                {/* MODAL 5: NEGOSIASI BIAYA */}
                {!!negotiateTarget && (
                    <NegotiateModal
                        show={!!negotiateTarget}
                        onClose={() => setNegotiateTarget(null)}
                        offer={negotiateTarget}
                    />
                )}

                {/* MODAL 6: DEAL & UPLOAD SURAT PERSETUJUAN */}
                {!!agreeDealTarget && (
                    <AgreeDealModal
                        show={!!agreeDealTarget}
                        onClose={() => setAgreeDealTarget(null)}
                        offer={agreeDealTarget}
                    />
                )}

                {/* MODAL 7: VERIFIKASI PEMBAYARAN */}
                {!!verifyPaymentTarget && (
                    <VerifyPaymentModal
                        show={!!verifyPaymentTarget}
                        onClose={() => setVerifyPaymentTarget(null)}
                        offer={verifyPaymentTarget}
                        onProceedToConvert={(offer) => {
                            setVerifyPaymentTarget(null);
                            setConvertTarget(offer);
                        }}
                    />
                )}

                {/* MODAL 8: KONVERSI MENJADI SISWA AKTIF */}
                {!!convertTarget && (
                    <ConvertModal
                        show={!!convertTarget}
                        onClose={() => setConvertTarget(null)}
                        offer={convertTarget}
                        classes={classes}
                    />
                )}

                {/* MODAL 9: ASESMEN DIAGNOSTIK & REKOMENDASI MULTI-GURU */}
                {!!diagnosticTarget && (
                    <TrialClassDiagnosticModal
                        show={!!diagnosticTarget}
                        onClose={() => setDiagnosticTarget(null)}
                        trialClass={diagnosticTarget}
                        allSubjects={allSubjectsWithTopics}
                        allGradeLevels={allGradeLevels.length > 0 ? allGradeLevels : gradeLevels}
                    />
                )}

                {/* MODAL 10: CATAT ORANG TUA MINAT DAFTAR */}
                {showInquiryModal && (
                    <ParentInquiryModal
                        show={showInquiryModal}
                        onClose={() => setShowInquiryModal(false)}
                    />
                )}

            {/* MODAL 11: LENGKAPI DATA ORANG TUA -> FUNNEL 1 PENDAFTARAN BARU */}
                {!!completeInquiryTarget && (
                    <CompleteInquiryModal
                        show={!!completeInquiryTarget}
                        onClose={() => setCompleteInquiryTarget(null)}
                        inquiry={completeInquiryTarget}
                        gradeLevels={gradeLevels}
                    />
                )}

                {/* MODAL 12: UPLOAD KONTRAK SISWA (STEP 6 -> MASUK BUKU INDUK SISWA) */}
                {!!uploadContractTarget && (
                    <UploadStudentContractModal
                        show={!!uploadContractTarget}
                        onClose={() => setUploadContractTarget(null)}
                        offer={uploadContractTarget}
                        classes={classes}
                    />
                )}

                {/* MODAL 13: EDIT DATA PENDAFTARAN (STEP 1) */}
                {!!editLeadTarget && (
                    <EditLeadModal
                        show={!!editLeadTarget}
                        onClose={() => setEditLeadTarget(null)}
                        trialClass={editLeadTarget}
                        gradeLevels={gradeLevels}
                    />
                )}
            </Suspense>
        </AuthenticatedLayout>
    );
}
