import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { PageProps } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import React, { useState } from 'react';
import CandidateTimelineTab, { StepItem } from './Partials/CandidateTimelineTab';
import CandidateBiodataTab from './Partials/CandidateBiodataTab';
import CandidateDocumentsTab, { CandidateDocument } from './Partials/CandidateDocumentsTab';
import CandidateFinanceTab, { InvoiceItem } from './Partials/CandidateFinanceTab';
import Fm27CandidatePlayerOverview, { CandidateScoutingData } from './Partials/Fm27CandidatePlayerOverview';

interface CandidateProfileProps {
    profile: {
        id: string;
        raw_id: number;
        source: 'ppdb' | 'trial_class';
        source_label: string;
        registration_number: string;
        student_name: string;
        gender: 'L' | 'P';
        gender_label: string;
        birth_date: string | null;
        birth_date_formatted: string | null;
        birth_place?: string | null;
        age_string: string | null;
        nisn?: string | null;
        nik?: string | null;
        religion?: string | null;
        blood_type?: string | null;
        address?: string | null;
        previous_school?: string | null;
        target_grade_level_id: number | null;
        target_grade_name: string;
        academic_year_name: string;
        batch_name?: string;
        learning_type: string;
        status: string;
        status_label: string;
        status_color: string;
        created_at: string;
        parent_name: string;
        parent_phone: string;
        parent_email: string | null;
        child_interests_notes?: string | null;
        father?: {
            name: string | null;
            phone: string | null;
            occupation: string | null;
        };
        mother?: {
            name: string | null;
            phone: string | null;
            occupation: string | null;
        };
        guardian?: {
            name: string | null;
            phone: string | null;
        };
        is_converted: boolean;
        converted_student: {
            id: number;
            name: string;
            nis: string | null;
            nisn: string | null;
            classroom_name: string;
            status: string;
        } | null;
        pipeline_url: string;
        scouting?: CandidateScoutingData;
    };
    steps: StepItem[];
    invoices: InvoiceItem[];
    documents: CandidateDocument[];
}

export default function CandidateShow({
    profile,
    steps,
    invoices,
    documents,
}: CandidateProfileProps) {
    const { activeTemplate } = usePage<PageProps>().props;
    const isFm27 =
        activeTemplate?.slug === 'fm27' ||
        activeTemplate?.layout_shell === 'dual-topbar-widescreen';

    const [activeTab, setActiveTab] = useState<
        'fm_overview' | 'timeline' | 'biodata' | 'documents' | 'finance'
    >(isFm27 ? 'fm_overview' : 'timeline');

    // Helper format nomor WhatsApp
    const formatWaNumber = (phone: string | null | undefined): string | null => {
        if (!phone) return null;
        const cleaned = phone.replace(/[^0-9]/g, '');
        if (!cleaned) return null;
        if (cleaned.startsWith('0')) {
            return '62' + cleaned.substring(1);
        }
        if (cleaned.startsWith('62')) {
            return cleaned;
        }
        return '62' + cleaned;
    };

    const waNumber = formatWaNumber(profile.parent_phone);
    const waMessage = encodeURIComponent(
        `Halo Bapak/Ibu ${profile.parent_name}, kami dari pihak sekolah ingin menyampaikan informasi terkait proses pendaftaran calon siswa ananda *${profile.student_name}* (No: ${profile.registration_number}). Apakah saat ini berkenan untuk berdiskusi? Terima kasih.`
    );
    const waLink = waNumber ? `https://wa.me/${waNumber}?text=${waMessage}` : null;

    // Helper warna badge status umum
    const getBadgeClass = (color: string) => {
        switch (color) {
            case 'emerald':
                return 'bg-emerald-50 text-emerald-700 border-emerald-200';
            case 'blue':
                return 'bg-blue-50 text-blue-700 border-blue-200';
            case 'amber':
                return 'bg-amber-50 text-amber-700 border-amber-200';
            case 'purple':
            case 'violet':
                return 'bg-purple-50 text-purple-700 border-purple-200';
            case 'indigo':
                return 'bg-indigo-50 text-indigo-700 border-indigo-200';
            case 'rose':
                return 'bg-rose-50 text-rose-700 border-rose-200';
            default:
                return 'bg-slate-50 text-slate-700 border-slate-200';
        }
    };

    // Helper ikon stepper
    const getStepIcon = (status: StepItem['status'], number: number) => {
        if (status === 'completed') {
            return (
                <div className="w-9 h-9 rounded-full bg-emerald-500 text-white flex items-center justify-center font-bold text-sm shadow-sm ring-4 ring-emerald-50">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
                    </svg>
                </div>
            );
        }
        if (status === 'current') {
            return (
                <div className="w-9 h-9 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-sm shadow-md ring-4 ring-indigo-100 animate-pulse">
                    <span>{number}</span>
                </div>
            );
        }
        if (status === 'rejected') {
            return (
                <div className="w-9 h-9 rounded-full bg-rose-500 text-white flex items-center justify-center font-bold text-sm shadow-sm ring-4 ring-rose-50">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </div>
            );
        }
        return (
            <div className="w-9 h-9 rounded-full bg-slate-100 border border-slate-300 text-slate-400 flex items-center justify-center font-bold text-sm">
                <span>{number}</span>
            </div>
        );
    };

    return (
        <AuthenticatedLayout
            header={
                isFm27 ? undefined : (
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                            <Link
                                href={route('candidates.index')}
                                className="p-2 rounded-xl border border-slate-200 bg-white text-slate-600 hover:text-indigo-600 hover:border-indigo-200 transition shadow-xs"
                                title="Kembali ke Daftar Calon Siswa"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                                </svg>
                            </Link>
                            <div>
                                <div className="flex items-center gap-2">
                                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                                        Profil Calon Siswa
                                    </span>
                                    <span className="text-slate-300">•</span>
                                    <span className="text-xs font-medium text-slate-500">
                                        {profile.registration_number}
                                    </span>
                                </div>
                                <h1 className="text-lg font-bold text-slate-900 leading-tight">
                                    {profile.student_name}
                                </h1>
                            </div>
                        </div>

                        {/* Tombol Aksi Kanan Atas */}
                        <div className="flex flex-wrap items-center gap-2">
                            {waLink && (
                                <a
                                    href={waLink}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs shadow-sm transition"
                                >
                                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                                        <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.711 2.598 2.664-.698c.969.585 1.961.905 2.796.905 3.181 0 5.767-2.586 5.768-5.766 0-3.18-2.586-5.766-5.768-5.766zm9.969 5.766c0 5.485-4.464 9.949-9.949 9.949-1.745 0-3.376-.455-4.797-1.246l-5.254 1.378 1.402-5.12c-.899-1.488-1.42-3.23-1.42-5.093 0-5.485 4.464-9.949 9.949-9.949 5.485 0 9.949 4.464 9.949 9.949z" />
                                    </svg>
                                    <span>WhatsApp Orang Tua</span>
                                </a>
                            )}

                            <Link
                                href={profile.pipeline_url}
                                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold text-xs transition"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                </svg>
                                <span>Buka di Papan {profile.source === 'trial_class' ? 'Pipeline Trial' : 'Admisi PPDB'}</span>
                            </Link>

                            <button
                                type="button"
                                onClick={() => window.print()}
                                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs transition shadow-xs"
                                title="Cetak Profil Lengkap"
                            >
                                <svg className="w-4 h-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                                </svg>
                                <span>Cetak</span>
                            </button>
                        </div>
                    </div>
                )
            }
        >
            <Head title={`Calon Siswa - ${profile.student_name}`} />

            <div
                className={
                    isFm27
                        ? 'flex-1 flex flex-col gap-2 min-h-0 h-full select-none'
                        : 'py-6 space-y-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'
                }
            >
                {isFm27 ? (
                    /* ================================================================= */
                    /* FM27 CANDIDATE PLAYER HEADER BANNER & TACTICAL SUB-TAB BAR        */
                    /* ================================================================= */
                    <div className="fm-panel p-2.5 shrink-0 space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2.5">
                            {/* Left: Candidate Avatar, Name, Target Grade & Badges */}
                            <div className="flex items-center space-x-3 min-w-0">
                                <div className="relative shrink-0">
                                    <div
                                        className={`w-12 h-12 rounded flex items-center justify-center text-lg font-black border-2 shadow-2xs ${
                                            profile.gender === 'L'
                                                ? 'bg-[#14171D] text-white border-[#1565D8]'
                                                : 'bg-[#14171D] text-rose-300 border-rose-500'
                                        }`}
                                    >
                                        {profile.student_name.charAt(0).toUpperCase()}
                                    </div>
                                    <span className="absolute -bottom-1 -right-1 bg-[#1565D8] text-white text-[9px] font-extrabold px-1.5 py-0.2 rounded border border-white">
                                        #{profile.raw_id}
                                    </span>
                                </div>

                                <div className="min-w-0">
                                    <div className="flex flex-wrap items-center gap-1.5">
                                        <h1 className="text-sm font-black text-gray-900 uppercase tracking-tight truncate">
                                            {profile.student_name}
                                        </h1>
                                        <span className="inline-flex items-center gap-1 px-1.5 py-0.2 rounded bg-white border border-gray-300 text-[10px] font-bold text-gray-800">
                                            <span className="inline-block w-2.5 h-2 border border-gray-400 relative overflow-hidden">
                                                <span className="block h-1/2 bg-red-600" />
                                                <span className="block h-1/2 bg-white" />
                                            </span>
                                            IDN
                                        </span>
                                        <span
                                            className={`px-1.5 py-0.2 rounded text-[10px] font-extrabold uppercase ${
                                                profile.source === 'ppdb'
                                                    ? 'bg-blue-100 text-blue-800 border border-blue-300'
                                                    : 'bg-purple-100 text-purple-800 border border-purple-300'
                                            }`}
                                        >
                                            {profile.source_label}
                                        </span>
                                        <span className="px-1.5 py-0.2 rounded text-[10px] font-extrabold uppercase bg-emerald-100 text-emerald-800 border border-emerald-300">
                                            {profile.status_label}
                                        </span>
                                        <span className="px-1.5 py-0.2 rounded text-[10px] font-bold uppercase bg-[#E2E7ED] text-gray-800 border border-gray-400">
                                            {profile.learning_type}
                                        </span>
                                        {profile.is_converted && (
                                            <span className="px-1.5 py-0.2 rounded text-[10px] font-extrabold bg-emerald-600 text-white">
                                                ✓ SISWA RESMI
                                            </span>
                                        )}
                                    </div>

                                    <div className="text-[11px] text-gray-600 font-semibold mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
                                        <span>
                                            Target Jenjang:{' '}
                                            <strong className="text-gray-900">{profile.target_grade_name}</strong>
                                        </span>
                                        <span>•</span>
                                        <span>
                                            TA: <strong className="text-gray-900">{profile.academic_year_name}</strong>
                                        </span>
                                        <span>•</span>
                                        <span>
                                            Usia:{' '}
                                            <strong className="text-gray-900">
                                                {profile.age_string || '-'}
                                            </strong>{' '}
                                            ({profile.gender_label})
                                        </span>
                                        <span>•</span>
                                        <span>
                                            Wali: <strong className="text-gray-900">{profile.parent_name}</strong> (
                                            {profile.parent_phone})
                                        </span>
                                        <span>•</span>
                                        <span>
                                            No. Reg:{' '}
                                            <strong className="text-gray-900">{profile.registration_number}</strong>
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Right: FM Candidate Quick Stats & Action Buttons */}
                            <div className="flex flex-wrap items-center gap-1.5">
                                <div className="hidden xl:flex items-center space-x-1.5 mr-1">
                                    <div className="bg-white border border-gray-300 rounded px-2 py-1 text-center">
                                        <div className="text-[9px] text-gray-500 font-bold uppercase">Tahapan</div>
                                        <div className="text-xs font-black text-blue-700">
                                            {steps.filter((s) => s.status === 'completed').length}/{steps.length}
                                        </div>
                                    </div>
                                    <div className="bg-white border border-gray-300 rounded px-2 py-1 text-center">
                                        <div className="text-[9px] text-gray-500 font-bold uppercase">Observasi</div>
                                        <div
                                            className={`text-xs font-black ${
                                                profile.scouting?.is_observed
                                                    ? 'text-emerald-700'
                                                    : 'text-amber-700'
                                            }`}
                                        >
                                            {profile.scouting?.is_observed ? 'Sudah Obs' : 'Belum Obs'}
                                        </div>
                                    </div>
                                </div>

                                <Link
                                    href={route('candidates.index')}
                                    className="px-2.5 py-1 text-[11px] font-bold text-gray-800 bg-[#E2E6EC] hover:bg-[#D5DBE3] border border-[#B5BDC6] rounded transition"
                                >
                                    ← Daftar Calon
                                </Link>
                                {waLink && (
                                    <a
                                        href={waLink}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="px-2.5 py-1 text-[11px] font-bold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 rounded transition"
                                    >
                                        💬 WhatsApp Wali
                                    </a>
                                )}
                                <Link
                                    href={profile.pipeline_url}
                                    className="px-2.5 py-1 text-[11px] font-bold text-blue-800 bg-blue-50 hover:bg-blue-100 border border-blue-300 rounded transition"
                                >
                                    📋 Papan {profile.source === 'trial_class' ? 'Pipeline Trial' : 'Admisi PPDB'}
                                </Link>
                                {profile.is_converted && profile.converted_student && (
                                    <Link
                                        href={route('students.show', profile.converted_student.id)}
                                        className="px-2.5 py-1 text-[11px] font-extrabold text-white bg-[#1565D8] hover:bg-[#104FB0] rounded transition shadow-2xs"
                                    >
                                        👤 Profil Siswa SIS →
                                    </Link>
                                )}
                                <button
                                    type="button"
                                    onClick={() => window.print()}
                                    className="px-2.5 py-1 text-[11px] font-bold text-gray-800 bg-white hover:bg-gray-100 border border-[#B5BDC6] rounded transition"
                                >
                                    🖨 Cetak
                                </button>
                            </div>
                        </div>

                        {/* FM27 Candidate Sub-Navigation Tabs Bar (Wrapping Grid, No Horizontal Scroll) */}
                        <div className="pt-1.5 border-t border-gray-300 flex flex-wrap items-center gap-1.5">
                            {[
                                { key: 'fm_overview', label: '⚡ Overview & Atribut Kandidat' },
                                { key: 'timeline', label: `⏱ Riwayat & Rincian Step (${steps.length})` },
                                { key: 'biodata', label: '👤 Biodata & Orang Tua' },
                                { key: 'documents', label: `📎 Berkas Dokumen (${documents.length})` },
                                ...(invoices.length > 0
                                    ? [{ key: 'finance', label: `💰 Faktur & Pembayaran (${invoices.length})` }]
                                    : []),
                            ].map((tab) => {
                                const isActive = activeTab === tab.key;
                                return (
                                    <button
                                        key={tab.key}
                                        type="button"
                                        onClick={() => setActiveTab(tab.key as any)}
                                        className={`px-2.5 py-1 rounded text-[11px] transition border ${
                                            isActive
                                                ? 'bg-[#14171D] text-white border-black font-extrabold shadow-2xs'
                                                : 'bg-[#E2E6EC] text-gray-800 border-[#B5BDC6] font-semibold hover:bg-[#D5DBE3]'
                                        }`}
                                    >
                                        {tab.label}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                ) : (
                    <>
                        {/* 1. KARTU HEADER HERO PROFIL */}
                        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 md:p-6 relative overflow-hidden">
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
                                <div className="flex items-start sm:items-center gap-4">
                                    {/* Avatar Calon Siswa */}
                                    <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white flex items-center justify-center font-bold text-2xl sm:text-3xl shrink-0 shadow-md">
                                        {profile.student_name.charAt(0).toUpperCase()}
                                    </div>

                                    <div className="min-w-0">
                                        <div className="flex flex-wrap items-center gap-2 mb-1">
                                            <span
                                                className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border uppercase tracking-wider ${
                                                    profile.source === 'ppdb'
                                                        ? 'bg-blue-50 text-blue-700 border-blue-200'
                                                        : 'bg-purple-50 text-purple-700 border-purple-200'
                                                }`}
                                            >
                                                {profile.source_label}
                                            </span>

                                            <span
                                                className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${getBadgeClass(
                                                    profile.status_color
                                                )}`}
                                            >
                                                {profile.status_label}
                                            </span>

                                            {profile.is_converted && (
                                                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                                                    ✓ Siswa Resmi SIS
                                                </span>
                                            )}
                                        </div>

                                        <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 truncate">
                                            {profile.student_name}
                                        </h2>

                                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1 text-xs text-slate-500">
                                            <span>
                                                Jenjang:{' '}
                                                <strong className="text-slate-800">{profile.target_grade_name}</strong>
                                            </span>
                                            <span>•</span>
                                            <span>
                                                Tahun Ajaran:{' '}
                                                <strong className="text-slate-800">{profile.academic_year_name}</strong>
                                            </span>
                                            <span>•</span>
                                            <span>
                                                Tipe:{' '}
                                                <strong className="text-slate-800 capitalize">{profile.learning_type}</strong>
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* Kontak Orang Tua Ringkas di Kartu Header */}
                                <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-200/80 min-w-[260px] shrink-0">
                                    <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                                        Kontak Orang Tua / Wali
                                    </div>
                                    <div className="text-sm font-bold text-slate-800 truncate">
                                        {profile.parent_name}
                                    </div>
                                    <div className="text-xs text-slate-600 mt-0.5 flex items-center gap-1.5">
                                        <svg className="w-3.5 h-3.5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                                        </svg>
                                        <span>{profile.parent_phone}</span>
                                    </div>
                                    {profile.parent_email && (
                                        <div className="text-[11px] text-slate-500 truncate mt-0.5">
                                            {profile.parent_email}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* 2. PROGRESSION MINI BAR */}
                        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-4 sm:p-5">
                            <div className="flex items-center justify-between mb-3">
                                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                                    Progres Admisi & Kelengkapan Tahapan ({profile.source === 'trial_class' ? 'Trial Pipeline' : 'PPDB Jalur Reguler'})
                                </span>
                                <span className="text-xs font-semibold text-slate-600">
                                    Tahap {steps.filter((s) => s.status === 'completed').length} dari {steps.length} Selesai
                                </span>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                                {steps.map((st) => (
                                    <div key={st.id} className="flex items-start gap-3">
                                        <div className="shrink-0">{getStepIcon(st.status, st.number)}</div>
                                        <div className="min-w-0 flex-1">
                                            <div className="flex flex-wrap items-center justify-between gap-1">
                                                <h4 className="text-xs font-bold text-slate-800">{st.title}</h4>
                                                <span
                                                    className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${getBadgeClass(
                                                        st.badge_color
                                                    )}`}
                                                >
                                                    {st.badge}
                                                </span>
                                            </div>
                                            <p className="text-[11px] text-slate-500 mt-0.5">{st.summary}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* 3. TAB NAVIGASI */}
                        <div className="flex items-center gap-2 border-b border-slate-200">
                            <button
                                type="button"
                                onClick={() => setActiveTab('timeline')}
                                className={`pb-3 px-3 text-xs sm:text-sm font-bold border-b-2 transition flex items-center gap-2 cursor-pointer ${
                                    activeTab === 'timeline'
                                        ? 'border-indigo-600 text-indigo-600'
                                        : 'border-transparent text-slate-500 hover:text-slate-800'
                                }`}
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                <span>Riwayat & Rincian Step ({steps.length})</span>
                            </button>

                            <button
                                type="button"
                                onClick={() => setActiveTab('biodata')}
                                className={`pb-3 px-3 text-xs sm:text-sm font-bold border-b-2 transition flex items-center gap-2 cursor-pointer ${
                                    activeTab === 'biodata'
                                        ? 'border-indigo-600 text-indigo-600'
                                        : 'border-transparent text-slate-500 hover:text-slate-800'
                                }`}
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                </svg>
                                <span>Biodata Lengkap Calon Siswa</span>
                            </button>

                            <button
                                type="button"
                                onClick={() => setActiveTab('documents')}
                                className={`pb-3 px-3 text-xs sm:text-sm font-bold border-b-2 transition flex items-center gap-2 cursor-pointer ${
                                    activeTab === 'documents'
                                        ? 'border-indigo-600 text-indigo-600'
                                        : 'border-transparent text-slate-500 hover:text-slate-800'
                                }`}
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                                <span>Berkas Dokumen</span>
                            </button>

                            {invoices.length > 0 && (
                                <button
                                    type="button"
                                    onClick={() => setActiveTab('finance')}
                                    className={`pb-3 px-3 text-xs sm:text-sm font-bold border-b-2 transition flex items-center gap-2 cursor-pointer ${
                                        activeTab === 'finance'
                                            ? 'border-indigo-600 text-indigo-600'
                                            : 'border-transparent text-slate-500 hover:text-slate-800'
                                    }`}
                                >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                                    </svg>
                                    <span>Faktur & Pembayaran ({invoices.length})</span>
                                </button>
                            )}
                        </div>
                    </>
                )}

                {/* 4. KONTEN TAB */}
                {activeTab === 'fm_overview' && (
                    <Fm27CandidatePlayerOverview
                        profile={profile}
                        steps={steps}
                        invoices={invoices}
                        documents={documents}
                        waLink={waLink}
                        onSelectTab={(tab) => setActiveTab(tab)}
                    />
                )}

                {activeTab === 'timeline' && (
                    <CandidateTimelineTab
                        steps={steps}
                        getStepIcon={getStepIcon}
                        getBadgeClass={getBadgeClass}
                    />
                )}

                {activeTab === 'biodata' && (
                    <CandidateBiodataTab profile={profile} />
                )}

                {activeTab === 'documents' && (
                    <CandidateDocumentsTab documents={documents} />
                )}

                {activeTab === 'finance' && (
                    <CandidateFinanceTab invoices={invoices} />
                )}
            </div>
        </AuthenticatedLayout>
    );
}
