import React, { useState } from 'react';
import { Link } from '@inertiajs/react';

export interface DevelopmentHistoryData {
    admission: {
        type: string;
        label: string;
        registered_at?: string | null;
        registration_number?: string | null;
        parent_name?: string | null;
        parent_phone?: string | null;
        interests?: string | null;
        admission_date?: string | null;
        batch_name?: string | null;
        academic_year?: string | null;
        target_grade?: string | null;
        previous_school?: string | null;
        assessment_score?: number | null;
        reviewer_name?: string | null;
        review_notes?: string | null;
    };
    trial_class?: {
        id: number;
        registration_number: string;
        date?: string | null;
        time?: string | null;
        session_type?: string | null;
        status: string;
        academic_teacher?: string | null;
        playground_teacher?: string | null;
        room?: string | null;
        target_grade?: string | null;
        interests_notes?: string | null;
        school_status?: string | null;
        shadow_teacher: boolean;
        summary_interests?: string | null;
        summary_academic?: string | null;
        summary_behavior?: string | null;
        aspects?: Record<string, any>;
        diagnostics: Array<{
            id: number;
            subject_name: string;
            topic_name: string;
            current_level: string;
            current_scope: string;
            current_rank: number;
            recommended_level: string;
            recommended_scope: string;
            recommended_rank: number;
            diagnostic_score?: number | null;
            observer_notes?: string | null;
        }>;
        recommendations: Array<{
            id: number;
            teacher_name: string;
            match_score: number;
            match_reasons?: string[] | null;
            is_selected: boolean;
        }>;
        offer?: {
            offer_number: string;
            deal_date?: string | null;
            payment_scheme?: string | null;
            installment_count?: number | null;
            down_payment?: number | null;
            standard_entrance_fee?: number | null;
            standard_monthly_spp?: number | null;
            negotiated_entrance_fee?: number | null;
            negotiated_monthly_spp?: number | null;
            discount_amount?: number | null;
            discount_notes?: string | null;
            installment_details?: Array<{
                term?: number;
                installment_number?: number;
                due_date: string;
                amount: number;
                description?: string;
            }> | null;
            contract_file_url?: string | null;
            payment_receipt_urls?: string[] | null;
            initial_payment_notes?: string | null;
            status?: string | null;
        } | null;
        print_url: string;
    } | null;
    mastery_timeline: Array<{
        id: number;
        subject_name: string;
        topic_name: string;
        level_name: string;
        level_scope: string;
        level_rank: number;
        status: string;
        mastery_score?: number | null;
        started_at?: string | null;
        completed_at?: string | null;
        teacher_name?: string | null;
        teacher_notes?: string | null;
    }>;
    summary: {
        enrolled_days: number;
        baseline_diagnostics_count: number;
        total_mastered_levels: number;
        total_in_progress_levels: number;
        average_mastery_score: number;
        total_evaluations: number;
    };
}

interface Props {
    student: any;
    history: DevelopmentHistoryData;
    evaluations?: any[];
    enrollments?: any[];
}

export default function StudentDevelopmentHistoryTab({
    student,
    history,
    evaluations = [],
    enrollments = [],
}: Props) {
    const [filterCategory, setFilterCategory] = useState<'all' | 'trial' | 'mastery' | 'evaluasi'>('all');

    const trial = history.trial_class;
    const admission = history.admission;
    const masteryTimeline = history.mastery_timeline || [];
    const summary = history.summary;

    const formatDate = (dateString?: string | null) => {
        if (!dateString) return '-';
        try {
            const date = new Date(dateString);
            return new Intl.DateTimeFormat('id-ID', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
            }).format(date);
        } catch {
            return dateString;
        }
    };

    const formatCurrency = (val?: number | null) => {
        if (!val) return 'Rp 0';
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            maximumFractionDigits: 0,
        }).format(val);
    };

    const getScopeBadge = (scope: string) => {
        switch (scope?.toLowerCase()) {
            case 'dasar':
                return 'bg-blue-100 text-blue-800 border-blue-200';
            case 'mudah':
                return 'bg-teal-100 text-teal-800 border-teal-200';
            case 'menengah':
                return 'bg-amber-100 text-amber-800 border-amber-200';
            case 'mahir':
                return 'bg-purple-100 text-purple-800 border-purple-200';
            default:
                return 'bg-gray-100 text-gray-700 border-gray-200';
        }
    };

    return (
        <div className="space-y-8 animate-fadeIn">
            {/* 1. Header Highlight & Milestone Summary Banner */}
            <div className="bg-gradient-to-br from-indigo-900 via-indigo-800 to-slate-900 rounded-2xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden border border-indigo-700/50">
                <div className="absolute top-0 right-0 -mt-10 -mr-10 w-64 h-64 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute bottom-0 left-1/3 -mb-10 w-48 h-48 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />

                <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
                    <div>
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/30 text-indigo-200 border border-indigo-400/30 mb-3">
                            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                            Linimasa Perkembangan Belajar Siswa (Student Growth Journey)
                        </div>
                        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white flex items-center gap-3">
                            <span>{student.name}</span>
                            <span className="text-xs font-medium px-2.5 py-1 rounded-md bg-white/10 text-indigo-100 border border-white/20">
                                NIS: {student.nis || '-'}
                            </span>
                        </h2>
                        <p className="mt-2 text-sm text-indigo-200/90 max-w-2xl leading-relaxed">
                            Rekam jejak komprehensif perjalanan belajar mandiri sejak hari pertama mendaftar, hasil observasi & diagnostik trial class, hingga capaian level materi dan evaluasi guru terkini.
                        </p>
                    </div>

                    {/* Quick Stats Grid */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-xl p-3.5 text-center">
                            <span className="text-[11px] font-bold text-indigo-200 uppercase tracking-wider block">Masa Belajar</span>
                            <span className="text-xl sm:text-2xl font-black text-white block mt-0.5">{summary.enrolled_days}</span>
                            <span className="text-[10px] text-indigo-200/70">Hari Sejak Masuk</span>
                        </div>

                        <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-xl p-3.5 text-center">
                            <span className="text-[11px] font-bold text-indigo-200 uppercase tracking-wider block">Level Tuntas</span>
                            <span className="text-xl sm:text-2xl font-black text-emerald-400 block mt-0.5">{summary.total_mastered_levels}</span>
                            <span className="text-[10px] text-indigo-200/70">{summary.total_in_progress_levels} Sedang Belajar</span>
                        </div>

                        <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-xl p-3.5 text-center">
                            <span className="text-[11px] font-bold text-indigo-200 uppercase tracking-wider block">Rata-rata Skor</span>
                            <span className="text-xl sm:text-2xl font-black text-amber-300 block mt-0.5">
                                {summary.average_mastery_score > 0 ? summary.average_mastery_score : '-'}
                            </span>
                            <span className="text-[10px] text-indigo-200/70">Skala 100</span>
                        </div>

                        <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-xl p-3.5 text-center">
                            <span className="text-[11px] font-bold text-indigo-200 uppercase tracking-wider block">Evaluasi Guru</span>
                            <span className="text-xl sm:text-2xl font-black text-cyan-300 block mt-0.5">{summary.total_evaluations}</span>
                            <span className="text-[10px] text-indigo-200/70">Catatan Sesi KBM</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* 2. Filter Tab Kategori Linimasa */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-200 pb-4">
                <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Tampilkan Linimasa:</span>
                    <div className="inline-flex rounded-lg bg-gray-100 p-1 border border-gray-200 text-xs font-medium">
                        <button
                            type="button"
                            onClick={() => setFilterCategory('all')}
                            className={`px-3 py-1.5 rounded-md transition-all ${
                                filterCategory === 'all'
                                    ? 'bg-white text-indigo-700 shadow-sm font-bold'
                                    : 'text-gray-600 hover:text-gray-900'
                            }`}
                        >
                            Semua Perjalanan
                        </button>
                        <button
                            type="button"
                            onClick={() => setFilterCategory('trial')}
                            className={`px-3 py-1.5 rounded-md transition-all ${
                                filterCategory === 'trial'
                                    ? 'bg-white text-indigo-700 shadow-sm font-bold'
                                    : 'text-gray-600 hover:text-gray-900'
                            }`}
                        >
                            Observasi Trial Class
                        </button>
                        <button
                            type="button"
                            onClick={() => setFilterCategory('mastery')}
                            className={`px-3 py-1.5 rounded-md transition-all ${
                                filterCategory === 'mastery'
                                    ? 'bg-white text-indigo-700 shadow-sm font-bold'
                                    : 'text-gray-600 hover:text-gray-900'
                            }`}
                        >
                            Capaian Level Materi ({masteryTimeline.length})
                        </button>
                        <button
                            type="button"
                            onClick={() => setFilterCategory('evaluasi')}
                            className={`px-3 py-1.5 rounded-md transition-all ${
                                filterCategory === 'evaluasi'
                                    ? 'bg-white text-indigo-700 shadow-sm font-bold'
                                    : 'text-gray-600 hover:text-gray-900'
                            }`}
                        >
                            Catatan Sesi Guru ({evaluations.length})
                        </button>
                    </div>
                </div>

                {trial && (
                    <a
                        href={trial.print_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-bold bg-white text-gray-700 border border-gray-300 shadow-sm hover:bg-gray-50 transition-colors"
                    >
                        <svg className="w-4 h-4 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                        </svg>
                        Cetak Lembar Observasi Fisik (A4)
                    </a>
                )}
            </div>

            {/* 3. The Vertical Growth Journey Timeline */}
            <div className="relative pl-6 sm:pl-8 border-l-2 border-indigo-200 space-y-10 my-4">

                {/* =========================================================================
                    MILESTONE 1: PENDAFTARAN AWAL
                   ========================================================================= */}
                {(filterCategory === 'all' || filterCategory === 'trial') && (
                    <div className="relative group">
                        {/* Dot indicator */}
                        <div className="absolute -left-[31px] sm:-left-[39px] top-1.5 w-6 h-6 rounded-full bg-blue-600 border-4 border-white shadow-md flex items-center justify-center text-white text-[10px]">
                            1
                        </div>

                        <div className="bg-white rounded-xl border border-blue-200/80 p-5 shadow-sm hover:shadow-md transition-shadow">
                            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-3">
                                <div className="flex items-center gap-2">
                                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-800">
                                        Titik Awal: {admission.label}
                                    </span>
                                    <span className="text-xs font-mono text-gray-500">
                                        No. Reg: <strong>{admission.registration_number}</strong>
                                    </span>
                                </div>
                                <span className="text-xs font-semibold text-gray-400">
                                    📅 {formatDate(admission.registered_at)}
                                </span>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4 text-xs">
                                <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                                    <span className="font-bold text-gray-500 block uppercase tracking-wider text-[10px]">Wali Pendaftar</span>
                                    <span className="font-semibold text-gray-900 mt-0.5 block">{admission.parent_name || '-'}</span>
                                    <span className="text-gray-500 text-[11px]">{admission.parent_phone || '-'}</span>
                                </div>

                                <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 md:col-span-2">
                                    <span className="font-bold text-gray-500 block uppercase tracking-wider text-[10px]">Catatan Minat & Kondisi Awal Siswa</span>
                                    <p className="text-gray-700 italic mt-0.5">
                                        "{admission.interests || 'Belum ada catatan khusus yang dicantumkan saat mendaftar.'}"
                                    </p>
                                </div>
                            </div>

                            {/* Info Tambahan Jika Jalur PPDB Online */}
                            {admission.type === 'ppdb' && (
                                <div className="mt-4 pt-3 border-t border-blue-100 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                                    <div className="p-2.5 bg-blue-50/50 rounded-lg border border-blue-100">
                                        <span className="text-[10px] font-bold text-blue-800 uppercase block">Gelombang PPDB</span>
                                        <span className="font-semibold text-gray-900 mt-0.5 block">{admission.batch_name || '-'}</span>
                                    </div>
                                    <div className="p-2.5 bg-blue-50/50 rounded-lg border border-blue-100">
                                        <span className="text-[10px] font-bold text-blue-800 uppercase block">Tahun Ajaran Target</span>
                                        <span className="font-semibold text-gray-900 mt-0.5 block">{admission.academic_year || '-'}</span>
                                    </div>
                                    <div className="p-2.5 bg-blue-50/50 rounded-lg border border-blue-100">
                                        <span className="text-[10px] font-bold text-blue-800 uppercase block">Asal Sekolah</span>
                                        <span className="font-semibold text-gray-900 mt-0.5 block">{admission.previous_school || '-'}</span>
                                    </div>
                                    <div className="p-2.5 bg-blue-50/50 rounded-lg border border-blue-100">
                                        <span className="text-[10px] font-bold text-blue-800 uppercase block">Skor Penilaian</span>
                                        <span className="font-bold text-blue-700 mt-0.5 block">{admission.assessment_score ?? '-'}</span>
                                    </div>
                                    {admission.review_notes && (
                                        <div className="col-span-2 sm:col-span-4 p-2.5 bg-slate-50 rounded-lg border border-slate-200 text-xs">
                                            <span className="font-bold text-gray-700 block">Catatan Verifikator PPDB ({admission.reviewer_name || 'Reviewer'}):</span>
                                            <p className="text-gray-600 mt-0.5">{admission.review_notes}</p>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* =========================================================================
                    MILESTONE 2: HASIL OBSERVASI TRIAL CLASS (HABIBIE SCHOOL SHEET)
                   ========================================================================= */}
                {(filterCategory === 'all' || filterCategory === 'trial') && trial && (
                    <div className="relative group">
                        {/* Dot indicator */}
                        <div className="absolute -left-[31px] sm:-left-[39px] top-1.5 w-6 h-6 rounded-full bg-emerald-600 border-4 border-white shadow-md flex items-center justify-center text-white text-[10px]">
                            2
                        </div>

                        <div className="bg-white rounded-xl border border-emerald-300 p-5 shadow-sm hover:shadow-md transition-shadow">
                            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-3">
                                <div>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-emerald-100 text-emerald-800">
                                            Asesmen Baseline: Observasi Trial Class
                                        </span>
                                        <span className="text-xs font-semibold px-2 py-0.5 rounded bg-gray-100 text-gray-700">
                                            {trial.session_type === 'online' ? 'Daring' : 'Tatap Muka Onsite'}
                                        </span>
                                        {trial.target_grade && (
                                            <span className="text-xs font-medium text-gray-500">
                                                Target: <strong>{trial.target_grade}</strong>
                                            </span>
                                        )}
                                    </div>
                                    <span className="text-xs text-gray-500 mt-1 block">
                                        Pelaksanaan: {formatDate(trial.date)} ({trial.time || '-'}) • Ruangan: {trial.room || 'Ruang Observasi'}
                                    </span>
                                </div>

                                <a
                                    href={trial.print_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-200 hover:bg-indigo-100 transition-colors"
                                >
                                    <span>Lihat Lembar Fisik</span>
                                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                    </svg>
                                </a>
                            </div>

                            {/* Status Baseline Kesiswaan & Guru Pengamat */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-4 text-xs">
                                <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Riwayat Sekolah</span>
                                    <span className="font-extrabold text-sm text-gray-800 mt-0.5 block">
                                        {trial.school_status === 'sekolah' ? '✓ Pernah Bersekolah' : '✕ Belum Pernah Sekolah'}
                                    </span>
                                </div>

                                <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Kebutuhan Pendampingan</span>
                                    <span className={`font-extrabold text-sm mt-0.5 block ${trial.shadow_teacher ? 'text-amber-600' : 'text-emerald-600'}`}>
                                        {trial.shadow_teacher ? '⚠️ Butuh Shadow Teacher' : '✓ Mandiri (Tanpa Shadow)'}
                                    </span>
                                </div>

                                <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Guru Akademis</span>
                                    <span className="font-extrabold text-sm text-indigo-700 mt-0.5 block">
                                        {trial.academic_teacher || 'Belum Ditugaskan'}
                                    </span>
                                </div>

                                <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Guru Playground</span>
                                    <span className="font-extrabold text-sm text-emerald-700 mt-0.5 block">
                                        {trial.playground_teacher || 'Belum Ditugaskan'}
                                    </span>
                                </div>
                            </div>

                            {/* Ringkasan Evaluasi Perilaku */}
                            <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                                <div className="bg-amber-50/60 p-3 rounded-lg border border-amber-200/60">
                                    <span className="font-bold text-amber-900 block text-[11px] mb-1">🎯 Minat & Bakat Anak</span>
                                    <p className="text-gray-700 leading-relaxed">
                                        {trial.summary_interests || trial.interests_notes || '-'}
                                    </p>
                                </div>

                                <div className="bg-blue-50/60 p-3 rounded-lg border border-blue-200/60">
                                    <span className="font-bold text-blue-900 block text-[11px] mb-1">📚 Kemampuan Akademis Awal</span>
                                    <p className="text-gray-700 leading-relaxed">
                                        {trial.summary_academic || '-'}
                                    </p>
                                </div>

                                <div className="bg-emerald-50/60 p-3 rounded-lg border border-emerald-200/60">
                                    <span className="font-bold text-emerald-900 block text-[11px] mb-1">🤝 Perilaku & Interaksi Sosial</span>
                                    <p className="text-gray-700 leading-relaxed">
                                        {trial.summary_behavior || '-'}
                                    </p>
                                </div>
                            </div>

                            {/* Diagnostik Materi Akademis Awal (Layer 3) */}
                            {trial.diagnostics && trial.diagnostics.length > 0 && (
                                <div className="mt-5 border-t border-gray-100 pt-4">
                                    <span className="text-xs font-bold text-gray-800 uppercase tracking-wider block mb-2">
                                        🔬 Pemetaan Diagnostik Akademik Berjenjang (Layer 3 Baseline):
                                    </span>
                                    <div className="overflow-x-auto">
                                        <table className="w-full text-left text-xs border border-gray-200 rounded-lg overflow-hidden">
                                            <thead className="bg-gray-50 text-gray-600 font-semibold border-b border-gray-200">
                                                <tr>
                                                    <th className="py-2.5 px-3">Mata Pelajaran & Topik</th>
                                                    <th className="py-2.5 px-3">Tingkat Awal Saat Trial</th>
                                                    <th className="py-2.5 px-3">Rekomendasi Level</th>
                                                    <th className="py-2.5 px-3 text-center">Skor Diagnostik</th>
                                                    <th className="py-2.5 px-3">Catatan Pengamat</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-gray-100">
                                                {trial.diagnostics.map((diag) => (
                                                    <tr key={diag.id} className="hover:bg-slate-50/80">
                                                        <td className="py-2 px-3">
                                                            <span className="font-bold text-gray-900 block">{diag.subject_name}</span>
                                                            <span className="text-gray-500 text-[11px]">{diag.topic_name}</span>
                                                        </td>
                                                        <td className="py-2 px-3">
                                                            <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold border ${getScopeBadge(diag.current_scope)}`}>
                                                                {diag.current_level}
                                                            </span>
                                                        </td>
                                                        <td className="py-2 px-3">
                                                            <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold border ${getScopeBadge(diag.recommended_scope)}`}>
                                                                {diag.recommended_level}
                                                            </span>
                                                        </td>
                                                        <td className="py-2 px-3 text-center">
                                                            <span className="font-black text-indigo-700 bg-indigo-50 px-2 py-1 rounded">
                                                                {diag.diagnostic_score ?? '-'}
                                                            </span>
                                                        </td>
                                                        <td className="py-2 px-3 text-gray-600 italic text-[11px]">
                                                            {diag.observer_notes || '-'}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* =========================================================================
                    MILESTONE 3: PENAWARAN BIAYA & KESEPAKATAN DEAL
                   ========================================================================= */}
                {(filterCategory === 'all' || filterCategory === 'trial') && trial?.offer && (
                    <div className="relative group">
                        {/* Dot indicator */}
                        <div className="absolute -left-[31px] sm:-left-[39px] top-1.5 w-6 h-6 rounded-full bg-purple-600 border-4 border-white shadow-md flex items-center justify-center text-white text-[10px]">
                            3
                        </div>

                        <div className="bg-white rounded-xl border border-purple-200 p-5 shadow-sm hover:shadow-md transition-shadow">
                            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-3">
                                <div className="flex items-center gap-2">
                                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-purple-100 text-purple-800">
                                        Kesepakatan Biaya & Deal Masuk
                                    </span>
                                    <span className="text-xs font-mono text-gray-600 font-bold">
                                        No. {trial.offer.offer_number}
                                    </span>
                                </div>
                                <span className="text-xs font-semibold text-gray-500">
                                    Tanggal Deal: {formatDate(trial.offer.deal_date)}
                                </span>
                            </div>

                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4 text-xs">
                                <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Skema Pembayaran</span>
                                    <span className="font-bold text-gray-900 mt-0.5 block uppercase">
                                        {trial.offer.payment_scheme?.replace('_', ' ') || 'Lunas Tunai'}
                                    </span>
                                    <span className="text-[10px] text-gray-500 block">
                                        {trial.offer.installment_count && trial.offer.installment_count > 1 ? `${trial.offer.installment_count}x Angsuran` : 'Sekali Bayar'}
                                    </span>
                                </div>

                                <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Uang Pangkal Disepakati</span>
                                    <span className="font-extrabold text-indigo-700 mt-0.5 block">
                                        {formatCurrency(trial.offer.negotiated_entrance_fee)}
                                    </span>
                                    {trial.offer.standard_entrance_fee && trial.offer.standard_entrance_fee > (trial.offer.negotiated_entrance_fee || 0) && (
                                        <span className="text-[10px] text-gray-400 line-through block">
                                            Standar: {formatCurrency(trial.offer.standard_entrance_fee)}
                                        </span>
                                    )}
                                </div>

                                <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">SPP Bulanan</span>
                                    <span className="font-extrabold text-emerald-700 mt-0.5 block">
                                        {formatCurrency(trial.offer.negotiated_monthly_spp)}
                                    </span>
                                    {trial.offer.standard_monthly_spp && trial.offer.standard_monthly_spp > (trial.offer.negotiated_monthly_spp || 0) && (
                                        <span className="text-[10px] text-gray-400 line-through block">
                                            Standar: {formatCurrency(trial.offer.standard_monthly_spp)}
                                        </span>
                                    )}
                                </div>

                                <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Uang Muka (DP)</span>
                                    <span className="font-bold text-emerald-600 mt-0.5 block">
                                        {trial.offer.down_payment ? formatCurrency(trial.offer.down_payment) : 'Lunas'}
                                    </span>
                                    <span className="inline-block mt-0.5 px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                                        ✓ {trial.offer.status || 'Deal & Siswa Aktif'}
                                    </span>
                                </div>
                            </div>

                            {/* Diskon / Keringanan Biaya Khusus */}
                            {trial.offer.discount_amount && trial.offer.discount_amount > 0 && (
                                <div className="mt-3 p-3 rounded-lg bg-rose-50/60 border border-rose-200/80 text-xs flex flex-wrap items-center justify-between gap-2">
                                    <div className="flex items-center gap-2">
                                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-800 uppercase">
                                            Keringanan / Diskon
                                        </span>
                                        <span className="font-bold text-rose-700">
                                            Hemat {formatCurrency(trial.offer.discount_amount)}
                                        </span>
                                    </div>
                                    {trial.offer.discount_notes && (
                                        <span className="text-gray-600 text-[11px] italic">
                                            Catatan: {trial.offer.discount_notes}
                                        </span>
                                    )}
                                </div>
                            )}

                            {/* Jadwal Termin Cicilan Jika Ada */}
                            {trial.offer.installment_details && trial.offer.installment_details.length > 0 && (
                                <div className="mt-3 pt-3 border-t border-purple-100">
                                    <span className="text-[11px] font-bold text-gray-600 uppercase tracking-wider block mb-2">
                                        Rincian Termin Angsuran:
                                    </span>
                                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2 text-xs">
                                        {trial.offer.installment_details.map((inst, i) => (
                                            <div key={i} className="p-2 bg-slate-50 rounded-md border border-slate-200 text-center">
                                                <span className="text-[10px] font-bold text-gray-400 block">
                                                    Termin #{inst.installment_number || inst.term || (i + 1)}
                                                </span>
                                                <span className="font-bold text-indigo-700 block mt-0.5">
                                                    {formatCurrency(inst.amount)}
                                                </span>
                                                <span className="text-[10px] text-gray-500 block">
                                                    {formatDate(inst.due_date)}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Berkas Kontrak & Bukti Bayar */}
                            {(trial.offer.contract_file_url || (trial.offer.payment_receipt_urls && trial.offer.payment_receipt_urls.length > 0)) && (
                                <div className="mt-4 pt-3 border-t border-purple-100 flex flex-wrap items-center gap-2">
                                    {trial.offer.contract_file_url && (
                                        <a
                                            href={trial.offer.contract_file_url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-50 border border-indigo-200 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 transition shadow-xs"
                                        >
                                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                            </svg>
                                            Unduh Dokumen Kontrak / SPK
                                        </a>
                                    )}
                                    {trial.offer.payment_receipt_urls?.map((url, idx) => (
                                        <a
                                            key={idx}
                                            href={url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 transition shadow-xs"
                                        >
                                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                            </svg>
                                            Bukti Transfer DP #{idx + 1}
                                        </a>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* =========================================================================
                    MILESTONE 4: PENEMPATAN KELAS & ROMBEL
                   ========================================================================= */}
                {(filterCategory === 'all' || filterCategory === 'mastery') && enrollments.length > 0 && (
                    <div className="relative group">
                        {/* Dot indicator */}
                        <div className="absolute -left-[31px] sm:-left-[39px] top-1.5 w-6 h-6 rounded-full bg-indigo-600 border-4 border-white shadow-md flex items-center justify-center text-white text-[10px]">
                            4
                        </div>

                        <div className="bg-white rounded-xl border border-indigo-200 p-5 shadow-sm">
                            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-100 text-indigo-800">
                                    Penempatan Rombongan Belajar
                                </span>
                                <span className="text-xs text-gray-400">Total {enrollments.length} Tahun Ajaran</span>
                            </div>

                            <div className="space-y-2.5 mt-3">
                                {enrollments.map((enr, idx) => (
                                    <div key={enr.id || idx} className="flex flex-wrap items-center justify-between p-3 rounded-lg bg-slate-50 border border-slate-200/80 text-xs">
                                        <div>
                                            <span className="font-extrabold text-sm text-gray-900">
                                                {enr.school_class?.name || 'Rombel Kelas'}
                                            </span>
                                            {enr.school_class?.grade_level && (
                                                <span className="text-gray-500 text-xs ml-1">
                                                    ({enr.school_class.grade_level.name})
                                                </span>
                                            )}
                                            <span className="text-gray-400 text-xs block">
                                                Tahun Ajaran: {enr.academic_year?.name || '-'}
                                            </span>
                                        </div>

                                        <div className="text-right">
                                            <span className="text-gray-500 text-[11px] block">Wali Kelas:</span>
                                            <span className="font-bold text-gray-800">
                                                {enr.school_class?.homeroom_teacher?.name || '-'}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {/* =========================================================================
                    MILESTONE 5: LINIMASA PENCAPAIAN LEVEL MATERI BERJENJANG (LAYER 5)
                   ========================================================================= */}
                {(filterCategory === 'all' || filterCategory === 'mastery') && (
                    <div className="relative group">
                        {/* Dot indicator */}
                        <div className="absolute -left-[31px] sm:-left-[39px] top-1.5 w-6 h-6 rounded-full bg-teal-600 border-4 border-white shadow-md flex items-center justify-center text-white text-[10px]">
                            5
                        </div>

                        <div className="bg-white rounded-xl border border-teal-200 p-5 shadow-sm">
                            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-3">
                                <div>
                                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-teal-100 text-teal-800">
                                        Pencapaian Penguasaan Materi (Layer 5 Mastery Progression)
                                    </span>
                                    <span className="text-xs text-gray-500 block mt-1">
                                        Progres dari tingkat dasar hingga mahir yang berhasil dituntaskan siswa.
                                    </span>
                                </div>
                                <span className="text-xs font-extrabold text-teal-700 bg-teal-50 px-2.5 py-1 rounded-md border border-teal-200">
                                    {summary.total_mastered_levels} Tuntas • {summary.total_in_progress_levels} Berjalan
                                </span>
                            </div>

                            {masteryTimeline.length === 0 ? (
                                <p className="text-xs text-gray-500 italic mt-4">
                                    Belum ada rekam jejak progres materi yang dicatat. Buka tab <strong>Progres Materi</strong> untuk memperbarui.
                                </p>
                            ) : (
                                <div className="space-y-3 mt-4">
                                    {masteryTimeline.map((item) => (
                                        <div
                                            key={item.id}
                                            className={`p-3.5 rounded-xl border transition-all text-xs ${
                                                item.status === 'tuntas'
                                                    ? 'bg-emerald-50/50 border-emerald-200'
                                                    : item.status === 'sedang_belajar'
                                                    ? 'bg-blue-50/50 border-blue-200'
                                                    : 'bg-amber-50/50 border-amber-200'
                                            }`}
                                        >
                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                                <div className="flex items-center gap-2">
                                                    <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider border ${getScopeBadge(item.level_scope)}`}>
                                                        Rank {item.level_rank} • {item.level_scope}
                                                    </span>
                                                    <span className="font-extrabold text-gray-900 text-sm">
                                                        {item.subject_name}: {item.topic_name}
                                                    </span>
                                                </div>

                                                <div className="flex items-center gap-2">
                                                    {item.status === 'tuntas' && (
                                                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                                                            ✓ Tuntas
                                                        </span>
                                                    )}
                                                    {item.status === 'sedang_belajar' && (
                                                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800 animate-pulse">
                                                            ● Sedang Ditempuh
                                                        </span>
                                                    )}
                                                    {item.mastery_score && (
                                                        <span className="font-black text-xs text-indigo-700 bg-white px-2 py-0.5 rounded border border-indigo-200 shadow-2xs">
                                                            Skor: {item.mastery_score}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="flex flex-wrap items-center justify-between gap-y-1 text-gray-500 mt-2 text-[11px] pt-2 border-t border-gray-100">
                                                <span>
                                                    Level: <strong className="text-gray-700">{item.level_name}</strong>
                                                    {item.teacher_name && <span> • Guru: <strong className="text-gray-700">{item.teacher_name}</strong></span>}
                                                </span>
                                                <span>
                                                    {item.completed_at ? (
                                                        <span>Tuntas pada: <strong>{formatDate(item.completed_at)}</strong></span>
                                                    ) : item.started_at ? (
                                                        <span>Mulai sejak: <strong>{formatDate(item.started_at)}</strong></span>
                                                    ) : null}
                                                </span>
                                            </div>

                                            {item.teacher_notes && (
                                                <p className="mt-2 text-[11px] text-gray-600 bg-white/80 p-2 rounded border border-gray-100 italic">
                                                    "{item.teacher_notes}"
                                                </p>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* =========================================================================
                    MILESTONE 6: CATATAN EVALUASI GURU & PERKEMBANGAN HARIAN
                   ========================================================================= */}
                {(filterCategory === 'all' || filterCategory === 'evaluasi') && evaluations.length > 0 && (
                    <div className="relative group">
                        {/* Dot indicator */}
                        <div className="absolute -left-[31px] sm:-left-[39px] top-1.5 w-6 h-6 rounded-full bg-amber-500 border-4 border-white shadow-md flex items-center justify-center text-white text-[10px]">
                            6
                        </div>

                        <div className="bg-white rounded-xl border border-amber-200 p-5 shadow-sm">
                            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                                <div>
                                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800">
                                        Evaluasi Guru & Catatan Sesi KBM
                                    </span>
                                    <span className="text-xs text-gray-500 block mt-1">
                                        Narasi perkembangan sosio-emosional & pemahaman belajar di kelas.
                                    </span>
                                </div>
                                <span className="text-xs text-gray-400 font-medium">
                                    {evaluations.length} Evaluasi Tercatat
                                </span>
                            </div>

                            <div className="space-y-3 mt-4">
                                {evaluations.slice(0, 5).map((ev) => (
                                    <div key={ev.id} className="p-3 bg-slate-50 rounded-lg border border-slate-200/80 text-xs">
                                        <div className="flex flex-wrap items-center justify-between gap-1 mb-1.5">
                                            <div className="flex items-center gap-2">
                                                <span className="font-bold text-gray-900">
                                                    {ev.teaching_journal?.subject?.name || 'Sesi KBM'}
                                                </span>
                                                {ev.achievement_tag && (
                                                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-100 text-indigo-700">
                                                        {ev.achievement_tag}
                                                    </span>
                                                )}
                                            </div>
                                            <span className="text-gray-400 text-[11px]">
                                                {formatDate(ev.teaching_journal?.journal_date || ev.created_at)}
                                            </span>
                                        </div>

                                        <p className="text-gray-700 leading-relaxed italic bg-white p-2.5 rounded border border-gray-100">
                                            "{ev.formal_narrative || ev.raw_voice_transcript || 'Tidak ada narasi evaluasi.'}"
                                        </p>

                                        {ev.teaching_journal?.employee && (
                                            <span className="text-[10px] text-gray-400 block text-right mt-1">
                                                — {ev.teaching_journal.employee.name}
                                            </span>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {/* =========================================================================
                    MILESTONE 7: REFLEKSI PERTUMBUHAN SISWA (BEFORE VS NOW SUMMARY)
                   ========================================================================= */}
                {filterCategory === 'all' && (
                    <div className="relative group">
                        {/* Dot indicator */}
                        <div className="absolute -left-[31px] sm:-left-[39px] top-1.5 w-6 h-6 rounded-full bg-emerald-500 border-4 border-white shadow-md flex items-center justify-center text-white text-[10px]">
                            ★
                        </div>

                        <div className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl border border-emerald-300 p-5 shadow-sm">
                            <div className="flex items-center gap-2 border-b border-emerald-200 pb-3 mb-4">
                                <span className="text-xl">🌱</span>
                                <div>
                                    <h4 className="font-extrabold text-sm text-emerald-900">
                                        Refleksi Pertumbuhan Siswa: Awal Masuk vs Kondisi Saat Ini
                                    </h4>
                                    <p className="text-xs text-emerald-700">
                                        Perbandingan nyata perkembangan kompetensi, kemandirian, dan capaian materi anak.
                                    </p>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                                <div className="bg-white p-4 rounded-xl border border-emerald-200/80 shadow-2xs">
                                    <span className="font-bold text-gray-500 block uppercase tracking-wider text-[10px] mb-2">
                                        📍 Baseline Awal Saat Trial Class
                                    </span>
                                    <ul className="space-y-2 text-gray-700">
                                        <li className="flex items-start gap-1.5">
                                            <span className="text-amber-500 font-bold">•</span>
                                            <span>
                                                Status Masuk: <strong>{trial?.school_status === 'sekolah' ? 'Pernah Bersekolah' : 'Belum Bersekolah'}</strong>
                                            </span>
                                        </li>
                                        <li className="flex items-start gap-1.5">
                                            <span className="text-amber-500 font-bold">•</span>
                                            <span>
                                                Pendampingan: <strong>{trial?.shadow_teacher ? 'Memerlukan Shadow Teacher' : 'Mandiri'}</strong>
                                            </span>
                                        </li>
                                        <li className="flex items-start gap-1.5">
                                            <span className="text-amber-500 font-bold">•</span>
                                            <span>
                                                Diagnostik Awal: <strong>{trial?.diagnostics?.length || 0} topik materi</strong> diuji coba.
                                            </span>
                                        </li>
                                    </ul>
                                </div>

                                <div className="bg-white p-4 rounded-xl border border-emerald-200/80 shadow-2xs">
                                    <span className="font-bold text-emerald-700 block uppercase tracking-wider text-[10px] mb-2">
                                        🚀 Capaian & Standing Saat Ini
                                    </span>
                                    <ul className="space-y-2 text-gray-700">
                                        <li className="flex items-start gap-1.5">
                                            <span className="text-emerald-500 font-bold">✓</span>
                                            <span>
                                                Rombel Aktif: <strong>{student.current_class?.name || 'Kelas Aktif'}</strong>
                                            </span>
                                        </li>
                                        <li className="flex items-start gap-1.5">
                                            <span className="text-emerald-500 font-bold">✓</span>
                                            <span>
                                                Penguasaan Kurikulum: <strong>{summary.total_mastered_levels} Level Berhasil Dituntaskan</strong>
                                            </span>
                                        </li>
                                        <li className="flex items-start gap-1.5">
                                            <span className="text-emerald-500 font-bold">✓</span>
                                            <span>
                                                Rata-rata Skor Kemampuan: <strong>{summary.average_mastery_score}/100</strong>
                                            </span>
                                        </li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

