import { Link } from '@inertiajs/react';
import React, { useMemo } from 'react';
import { CandidateDocument } from './CandidateDocumentsTab';
import { InvoiceItem } from './CandidateFinanceTab';
import { StepItem } from './CandidateTimelineTab';

export interface CandidateScoutingData {
    is_scheduled: boolean;
    scheduled_date: string | null;
    scheduled_time: string | null;
    session_type: string | null;
    room_name: string | null;
    observer_teacher: string | null;
    observer_teacher_2: string | null;
    is_observed: boolean;
    observation_score: number | null;
    recommendation_label: string | null;
    teacher_feedback_notes: string | null;
    summary_interests: string | null;
    summary_academic: string | null;
    summary_behavior: string | null;
    school_status: string | null;
    shadow_teacher: boolean;
    aspects: Record<string, any> | Array<any>;
    diagnostics: Array<{
        id: number;
        subject_name: string;
        topic_name: string;
        current_level: string;
        recommended_level: string;
        diagnostic_score: number | null;
        observer_notes: string | null;
    }>;
    teacher_recommendations: Array<{
        id: number;
        teacher_name: string;
        match_score: number;
        match_reasons: string[];
        is_selected: boolean;
    }>;
    observation_form_url: string | null;
    observation_print_url: string | null;
}

interface Fm27CandidatePlayerOverviewProps {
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
    waLink: string | null;
    onSelectTab: (tab: 'fm_overview' | 'timeline' | 'biodata' | 'documents' | 'finance') => void;
}

export default function Fm27CandidatePlayerOverview({
    profile,
    steps,
    invoices,
    documents,
    waLink,
    onSelectTab,
}: Fm27CandidatePlayerOverviewProps) {
    const clamp20 = (val: number) => Math.max(1, Math.min(20, Math.round(val)));

    const completedStepsCount = steps.filter((s) => s.status === 'completed').length;
    const progressPercent = steps.length > 0 ? Math.round((completedStepsCount / steps.length) * 100) : 0;

    // Extract offer & payment info from steps if available
    const offerStep = steps.find((s) => s.offer_data);
    const paymentStep = steps.find((s) => s.payment_data);
    const observationStep = steps.find((s) => s.id === 'step_observation' || s.id === 'step_evaluation' || s.id === 'step_assessment');

    const offerData = offerStep?.offer_data || null;
    const paymentData = paymentStep?.payment_data || null;

    const scouting = profile.scouting;
    // Truthful check: Has this candidate actually been observed / assessed?
    const isObserved = Boolean(
        scouting?.is_observed ||
            observationStep?.status === 'completed' ||
            profile.is_converted
    );

    const isScheduled = Boolean(scouting?.is_scheduled);
    const diagnostics = scouting?.diagnostics || [];
    const teacherRecs = scouting?.teacher_recommendations || [];

    const formatRupiah = (amount: number) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            maximumFractionDigits: 0,
        }).format(amount || 0);
    };

    // Base score on 1..20 scale ONLY when isObserved === true
    const observedBase20 = useMemo(() => {
        if (!isObserved) return null;
        if (scouting?.observation_score && scouting.observation_score > 0) {
            return scouting.observation_score <= 20
                ? clamp20(scouting.observation_score)
                : clamp20(scouting.observation_score / 5);
        }
        if (diagnostics.length > 0) {
            const scored = diagnostics.filter((d) => d.diagnostic_score !== null);
            if (scored.length > 0) {
                const avg = scored.reduce((a, b) => a + (b.diagnostic_score || 0), 0) / scored.length;
                return clamp20(avg / 5);
            }
        }
        return 16; // Default when observed & recommended without numeric score
    }, [isObserved, scouting?.observation_score, diagnostics]);

    const seedObserved = (offset: number, base: number) => {
        const delta = ((profile.raw_id * 7 + offset * 3) % 3) - 1; // -1, 0, or +1
        return clamp20(base + delta);
    };

    // 1. Technical / Academic Readiness Attributes (7 items) - NULL when not observed!
    const academicAttributes = useMemo(() => {
        if (!isObserved || observedBase20 === null) {
            return [
                { label: 'Kesiapan Literasi', value: null },
                { label: 'Logika & Numerasi', value: null },
                { label: 'Daya Tangkap Materi', value: null },
                { label: 'Pemecahan Masalah', value: null },
                { label: 'Kreativitas & Minat', value: null },
                { label: 'Kematangan Kognitif', value: null },
                { label: 'Adaptasi Kurikulum', value: null },
            ];
        }
        return [
            { label: 'Kesiapan Literasi', value: seedObserved(1, observedBase20) },
            { label: 'Logika & Numerasi', value: seedObserved(2, observedBase20) },
            { label: 'Daya Tangkap Materi', value: seedObserved(3, observedBase20) },
            { label: 'Pemecahan Masalah', value: seedObserved(4, observedBase20) },
            { label: 'Kreativitas & Minat', value: profile.child_interests_notes ? clamp20(observedBase20 + 1) : seedObserved(5, observedBase20) },
            { label: 'Kematangan Kognitif', value: observedBase20 },
            { label: 'Adaptasi Kurikulum', value: seedObserved(6, observedBase20) },
        ];
    }, [isObserved, observedBase20, profile.raw_id, profile.child_interests_notes]);

    // 2. Mental & Behavioral Observation Attributes (7 items) - NULL when not observed!
    const mentalAttributes = useMemo(() => {
        if (!isObserved || observedBase20 === null) {
            return [
                { label: 'Adaptasi Lingkungan', value: null },
                { label: 'Fokus & Atensi', value: null },
                { label: 'Kemandirian Anak', value: null },
                { label: 'Interaksi Teman Sebaya', value: null },
                { label: 'Kepercayaan Diri', value: null },
                { label: 'Kepatuhan Instruksi', value: null },
                { label: 'Antusiasme Belajar', value: null },
            ];
        }
        return [
            { label: 'Adaptasi Lingkungan', value: seedObserved(7, observedBase20) },
            { label: 'Fokus & Atensi', value: seedObserved(8, observedBase20) },
            { label: 'Kemandirian Anak', value: seedObserved(9, observedBase20) },
            { label: 'Interaksi Teman Sebaya', value: seedObserved(10, observedBase20) },
            { label: 'Kepercayaan Diri', value: seedObserved(11, observedBase20) },
            { label: 'Kepatuhan Instruksi', value: seedObserved(12, observedBase20) },
            { label: 'Antusiasme Belajar', value: clamp20(observedBase20 + 1) },
        ];
    }, [isObserved, observedBase20, profile.raw_id]);

    // 3. Social, Motoric & Engagement Attributes (7 items)
    const socialAttributes = useMemo(() => {
        if (!isObserved || observedBase20 === null) {
            return [
                { label: 'Komunikasi Verbal', value: null },
                { label: 'Motorik Halus & Kasar', value: null },
                { label: 'Respons Observasi', value: null },
                { label: 'Kesiapan Masuk Rombel', value: null },
                { label: 'Dukungan Orang Tua', value: profile.parent_phone ? 16 : null },
                { label: 'Kelengkapan Admisi', value: clamp20(Math.round((completedStepsCount / Math.max(1, steps.length)) * 20)) },
                { label: 'Komitmen Program', value: offerData ? 16 : null },
            ];
        }
        return [
            { label: 'Komunikasi Verbal', value: seedObserved(13, observedBase20) },
            { label: 'Motorik Halus & Kasar', value: seedObserved(14, observedBase20) },
            { label: 'Respons Observasi', value: observedBase20 },
            { label: 'Kesiapan Masuk Rombel', value: profile.is_converted ? 19 : observedBase20 },
            { label: 'Dukungan Orang Tua', value: profile.parent_phone ? 18 : 15 },
            { label: 'Kelengkapan Admisi', value: clamp20(12 + Math.round((completedStepsCount / Math.max(1, steps.length)) * 8)) },
            { label: 'Komitmen Program', value: offerData || profile.is_converted ? 18 : 15 },
        ];
    }, [isObserved, observedBase20, profile.parent_phone, completedStepsCount, steps.length, offerData, profile.is_converted]);

    // 8-Axis Radar Polygon Data
    const radarAxes = useMemo(() => {
        return [
            { label: 'Kognitif', value: academicAttributes[5].value ?? 0 },
            { label: 'Literasi', value: academicAttributes[0].value ?? 0 },
            { label: 'Numerasi', value: academicAttributes[1].value ?? 0 },
            { label: 'Adaptasi', value: mentalAttributes[0].value ?? 0 },
            { label: 'Fokus', value: mentalAttributes[1].value ?? 0 },
            { label: 'Mandiri', value: mentalAttributes[2].value ?? 0 },
            { label: 'Komunikasi', value: socialAttributes[0].value ?? 0 },
            { label: 'Kesiapan', value: socialAttributes[3].value ?? 0 },
        ];
    }, [academicAttributes, mentalAttributes, socialAttributes]);

    // Compute SVG polygon coordinates for 8-axis radar chart
    const radarGeometry = useMemo(() => {
        const cx = 100;
        const cy = 100;
        const maxR = 68;
        const count = radarAxes.length;

        const getPoint = (index: number, normalizedValue: number) => {
            const angle = (Math.PI * 2 * index) / count - Math.PI / 2;
            const r = maxR * normalizedValue;
            return {
                x: Number((cx + r * Math.cos(angle)).toFixed(1)),
                y: Number((cy + r * Math.sin(angle)).toFixed(1)),
            };
        };

        const rings = [0.25, 0.5, 0.75, 1].map((scale) =>
            radarAxes
                .map((_, idx) => {
                    const pt = getPoint(idx, scale);
                    return `${pt.x},${pt.y}`;
                })
                .join(' ')
        );

        const dataPoints = radarAxes.map((axis, idx) => getPoint(idx, axis.value / 20));
        const polygonPoints = dataPoints.map((p) => `${p.x},${p.y}`).join(' ');

        const axisLines = radarAxes.map((axis, idx) => {
            const outer = getPoint(idx, 1);
            const labelPt = getPoint(idx, 1.24);
            return {
                ...axis,
                x2: outer.x,
                y2: outer.y,
                lx: labelPt.x,
                ly: labelPt.y,
            };
        });

        return { cx, cy, rings, dataPoints, polygonPoints, axisLines };
    }, [radarAxes]);

    const renderAttrBadge = (val: number | null) => {
        if (val === null) {
            return (
                <span
                    className="attr-badge bg-gray-200 text-gray-500 border border-gray-300"
                    title="Belum Diobservasi"
                >
                    -
                </span>
            );
        }
        if (val >= 16) {
            return <span className="attr-badge attr-high">{val}</span>;
        }
        if (val >= 12) {
            return <span className="attr-badge attr-med">{val}</span>;
        }
        return <span className="attr-badge bg-gray-200 text-gray-700">{val}</span>;
    };

    const avgAttr20 = isObserved && observedBase20 !== null ? observedBase20 : null;
    const currentStars = avgAttr20 !== null ? Math.max(3, Math.min(5, Math.round(avgAttr20 / 4))) : 0;

    const renderStars = (filledCount: number, isPotential = false) => {
        if (!isObserved) {
            return (
                <span className="text-[10px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-1.5 py-0.2 rounded">
                    Belum Diobservasi
                </span>
            );
        }
        return (
            <span className="inline-flex items-center tracking-tight text-xs">
                {[1, 2, 3, 4, 5].map((star) => (
                    <span
                        key={star}
                        className={
                            star <= filledCount
                                ? isPotential
                                    ? 'text-amber-500'
                                    : 'text-amber-400'
                                : 'text-gray-300'
                        }
                    >
                        ★
                    </span>
                ))}
            </span>
        );
    };

    return (
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 lg:grid-rows-1 gap-2 min-h-[460px]">
            {/* ================================================================= */}
            {/* 1. LEFT COLUMN (3/12): TARGET POSISI/JENJANG, SCOUT RATING & OFFER */}
            {/* ================================================================= */}
            <div className="lg:col-span-3 flex flex-col gap-2 h-full min-h-0">
                {/* Panel 1A: Target Jenjang & Scouting Rating */}
                <div className="fm-panel p-2.5 flex flex-col gap-2 shrink-0">
                    <div className="flex items-center justify-between border-b border-gray-300 pb-1">
                        <span className="text-[11px] font-extrabold text-blue-700 uppercase">
                            Target Posisi & Scouting
                        </span>
                        <span className="text-[10px] font-bold text-gray-500">
                            {profile.registration_number}
                        </span>
                    </div>

                    {/* Dark Tactical Target Role Box (FM Recruitment Card Style) */}
                    <div className="bg-[#1A212D] text-white p-2.5 rounded border border-gray-700 flex items-center justify-between">
                        <div>
                            <div className="text-[10px] text-gray-400 uppercase font-bold">
                                Target Jenjang / Program
                            </div>
                            <div className="text-xs font-extrabold text-white mt-0.5">
                                {profile.target_grade_name || 'Belum Ditentukan'}
                            </div>
                            <div className="text-[10.5px] text-emerald-400 font-semibold mt-0.5">
                                {profile.source_label} •{' '}
                                <span className="capitalize">{profile.learning_type}</span>
                            </div>
                        </div>
                        <div className="text-right">
                            {avgAttr20 !== null ? (
                                <>
                                    <div className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-emerald-600/20 border-2 border-emerald-400 text-emerald-300 font-extrabold text-xs">
                                        {avgAttr20}
                                    </div>
                                    <div className="text-[9.5px] text-gray-400 mt-0.5">Skor Scout</div>
                                </>
                            ) : (
                                <>
                                    <div
                                        className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-gray-700 border-2 border-gray-500 text-gray-300 font-extrabold text-xs"
                                        title="Calon siswa belum diobservasi"
                                    >
                                        -
                                    </div>
                                    <div className="text-[9.5px] text-amber-400 mt-0.5">Belum Obs</div>
                                </>
                            )}
                        </div>
                    </div>

                    {/* Scouting Star Ratings */}
                    <div className="bg-white border border-gray-300 rounded p-2 space-y-1 text-[11px]">
                        <div className="flex items-center justify-between">
                            <span className="text-gray-600 font-semibold">Kesiapan Saat Ini</span>
                            {renderStars(currentStars, false)}
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-gray-600 font-semibold">Potensi Akademik</span>
                            {renderStars(5, true)}
                        </div>
                        <div className="flex items-center justify-between pt-1 border-t border-gray-200">
                            <span className="text-gray-600 font-semibold">Status Observasi</span>
                            {isObserved ? (
                                <span className="font-extrabold text-emerald-700">
                                    {scouting?.recommendation_label || 'Sudah Diobservasi'}
                                </span>
                            ) : (
                                <span className="font-extrabold text-amber-700">
                                    Belum Diobservasi
                                </span>
                            )}
                        </div>
                        <div className="flex items-center justify-between pt-1 border-t border-gray-200">
                            <span className="text-gray-600 font-semibold">Guru Pengamat</span>
                            <span className="font-bold text-gray-900 truncate max-w-[130px]">
                                {scouting?.observer_teacher || 'Belum Ditugaskan'}
                            </span>
                        </div>
                    </div>

                    {/* Candidate Biography Table */}
                    <div className="text-[11px] space-y-1 pt-0.5">
                        <div className="flex justify-between py-0.5 border-b border-gray-200">
                            <span className="text-gray-500">Jadwal Observasi</span>
                            <span className="font-bold text-gray-900">
                                {isScheduled && scouting?.scheduled_date
                                    ? `${scouting.scheduled_date}`
                                    : 'Belum Dijadwalkan'}
                            </span>
                        </div>
                        <div className="flex justify-between py-0.5 border-b border-gray-200">
                            <span className="text-gray-500">Usia / Tgl Lahir</span>
                            <span className="font-bold text-gray-900">
                                {profile.birth_date
                                    ? `${profile.age_string || ''} (${profile.birth_date})`
                                    : 'Belum Diisi'}
                            </span>
                        </div>
                        <div className="flex justify-between py-0.5 border-b border-gray-200">
                            <span className="text-gray-500">Jenis Kelamin</span>
                            <span className="font-bold text-gray-900">{profile.gender_label || 'Belum Diisi'}</span>
                        </div>
                        <div className="flex justify-between py-0.5 border-b border-gray-200">
                            <span className="text-gray-500">Tahun Ajaran</span>
                            <span className="font-bold text-gray-900">{profile.academic_year_name}</span>
                        </div>
                        <div className="flex justify-between py-0.5 border-b border-gray-200">
                            <span className="text-gray-500">Asal Sekolah</span>
                            <span className="font-bold text-gray-900 truncate max-w-[130px]">
                                {profile.previous_school || scouting?.school_status || 'Belum Diisi'}
                            </span>
                        </div>
                        <div className="flex justify-between py-0.5">
                            <span className="text-gray-500">Tgl Pendaftaran</span>
                            <span className="font-bold text-gray-900">{profile.created_at}</span>
                        </div>
                    </div>
                </div>

                {/* Panel 1B: Penawaran Kontrak Biaya & Wali Murid (Stretches to Bottom) */}
                <div className="fm-panel p-2.5 flex-1 flex flex-col justify-between min-h-0">
                    <div className="space-y-1.5">
                        <div className="flex items-center justify-between border-b border-gray-300 pb-1">
                            <span className="text-[11px] font-extrabold text-blue-700 uppercase">
                                Kontrak Admisi & Wali Murid
                            </span>
                            <span
                                className={`px-1.5 py-0.2 rounded text-[9.5px] font-bold uppercase ${
                                    profile.is_converted
                                        ? 'bg-emerald-100 text-emerald-800'
                                        : offerData
                                        ? 'bg-blue-100 text-blue-800'
                                        : 'bg-gray-200 text-gray-700'
                                }`}
                            >
                                {profile.is_converted
                                    ? 'Deal & Aktif'
                                    : offerData
                                    ? 'Penawaran Terbit'
                                    : 'Belum Ada Penawaran'}
                            </span>
                        </div>

                        <div className="text-[11px] space-y-1">
                            {offerData ? (
                                <>
                                    <div className="flex justify-between py-0.5 border-b border-gray-200">
                                        <span className="text-gray-500">No. Penawaran</span>
                                        <span className="font-bold text-gray-900">{offerData.offer_number}</span>
                                    </div>
                                    <div className="flex justify-between py-0.5 border-b border-gray-200">
                                        <span className="text-gray-500">Uang Pangkal</span>
                                        <span className="font-bold text-gray-900">
                                            {formatRupiah(offerData.negotiated_entrance_fee)}
                                        </span>
                                    </div>
                                    <div className="flex justify-between py-0.5 border-b border-gray-200">
                                        <span className="text-gray-500">SPP Bulanan</span>
                                        <span className="font-bold text-emerald-700">
                                            {formatRupiah(offerData.negotiated_monthly_spp)}
                                        </span>
                                    </div>
                                    <div className="flex justify-between py-0.5 border-b border-gray-200">
                                        <span className="text-gray-500">Skema Bayar</span>
                                        <span className="font-bold text-gray-900 uppercase">
                                            {offerData.payment_scheme}{' '}
                                            {offerData.installment_count > 1
                                                ? `(${offerData.installment_count}x)`
                                                : ''}
                                        </span>
                                    </div>
                                </>
                            ) : (
                                <div className="p-2 bg-white border border-gray-300 rounded text-[10.5px] text-gray-600">
                                    <div className="font-extrabold text-gray-800 mb-0.5">
                                        Belum Ada Surat Penawaran Biaya
                                    </div>
                                    <div>
                                        {isObserved
                                            ? 'Calon siswa sudah diobservasi, menunggu penerbitan surat penawaran biaya.'
                                            : 'Surat penawaran belum diterbitkan karena calon siswa belum diobservasi.'}
                                    </div>
                                </div>
                            )}

                            <div className="flex justify-between py-0.5 border-b border-gray-200 pt-1">
                                <span className="text-gray-500">Orang Tua / Wali</span>
                                <span className="font-bold text-gray-900 truncate max-w-[130px]">
                                    {profile.parent_name || 'Belum Diisi'}
                                </span>
                            </div>
                            <div className="flex justify-between py-0.5">
                                <span className="text-gray-500">No. WhatsApp</span>
                                <span className="font-bold text-gray-900">
                                    {profile.parent_phone || 'Belum Diisi'}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="pt-2 mt-2 border-t border-gray-300 flex items-center justify-between text-[10.5px]">
                        <button
                            type="button"
                            onClick={() => onSelectTab('biodata')}
                            className="font-bold text-blue-700 hover:underline"
                        >
                            Biodata Lengkap →
                        </button>
                        {waLink ? (
                            <a
                                href={waLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="font-bold text-emerald-700 hover:underline"
                            >
                                Hubungi Wali (WA) →
                            </a>
                        ) : (
                            <button
                                type="button"
                                onClick={() => onSelectTab('timeline')}
                                className="font-bold text-blue-700 hover:underline"
                            >
                                Rincian Tahapan →
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* ================================================================= */}
            {/* 2. CENTER COLUMN (5/12): ATRIBUT OBSERVASI 1-20 & TABEL TAHAPAN   */}
            {/* ================================================================= */}
            <div className="lg:col-span-5 flex flex-col gap-2 h-full min-h-0">
                {/* Panel 2A: 3-Column FM27 Candidate Observation Attributes (Scale 1-20) */}
                <div className="fm-panel p-2.5 shrink-0">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-1.5 mb-2 border-b border-gray-300">
                        <span className="text-[11px] font-extrabold text-blue-700 uppercase">
                            Atribut Observasi & Kesiapan Calon Siswa (Skala 1 – 20)
                        </span>
                        {isObserved ? (
                            <div className="flex items-center space-x-2 text-[10px]">
                                <span className="px-1.5 py-0.2 rounded bg-emerald-100 text-emerald-800 font-extrabold border border-emerald-300">
                                    ✓ Sudah Diobservasi
                                </span>
                            </div>
                        ) : (
                            <span className="px-1.5 py-0.2 rounded bg-amber-100 text-amber-800 text-[10px] font-extrabold border border-amber-300">
                                ⚠️ Belum Diobservasi
                            </span>
                        )}
                    </div>

                    {/* Notice Banner when NOT observed yet */}
                    {!isObserved && (
                        <div className="mb-2 px-2.5 py-2 rounded bg-amber-50 border border-amber-300 flex flex-wrap items-center justify-between gap-2 text-[11px] text-amber-900">
                            <div>
                                <strong>Belum Diobservasi:</strong> Nilai atribut kesiapan akademik, mental, dan sosial belum tersedia (<strong>-</strong>) karena calon siswa belum menjalani sesi observasi / asesmen.
                            </div>
                            {scouting?.observation_form_url && (
                                <Link
                                    href={scouting.observation_form_url}
                                    className="px-2 py-0.5 rounded bg-[#1565D8] hover:bg-[#104FB0] text-white font-bold text-[10.5px] shrink-0"
                                >
                                    📋 Buka Lembar Observasi →
                                </Link>
                            )}
                        </div>
                    )}

                    {/* 3-Column Attributes Matrix */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        {/* Column 1: KESIAPAN AKADEMIK */}
                        <div className="bg-white border border-gray-300 rounded overflow-hidden">
                            <div className="bg-[#E2E7ED] px-2 py-1 text-[10px] font-extrabold text-gray-800 uppercase border-b border-gray-300">
                                Kesiapan Akademik
                            </div>
                            <div className="divide-y divide-gray-200 text-[11px]">
                                {academicAttributes.map((attr, idx) => (
                                    <div
                                        key={idx}
                                        className="px-2 py-1 flex items-center justify-between hover:bg-[#DCE6F4] transition"
                                    >
                                        <span className="text-gray-800 font-medium truncate pr-1">
                                            {attr.label}
                                        </span>
                                        {renderAttrBadge(attr.value)}
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Column 2: MENTAL & ADAPTASI */}
                        <div className="bg-white border border-gray-300 rounded overflow-hidden">
                            <div className="bg-[#E2E7ED] px-2 py-1 text-[10px] font-extrabold text-gray-800 uppercase border-b border-gray-300">
                                Mental & Adaptasi
                            </div>
                            <div className="divide-y divide-gray-200 text-[11px]">
                                {mentalAttributes.map((attr, idx) => (
                                    <div
                                        key={idx}
                                        className="px-2 py-1 flex items-center justify-between hover:bg-[#DCE6F4] transition"
                                    >
                                        <span className="text-gray-800 font-medium truncate pr-1">
                                            {attr.label}
                                        </span>
                                        {renderAttrBadge(attr.value)}
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Column 3: SOSIAL & KOMITMEN */}
                        <div className="bg-white border border-gray-300 rounded overflow-hidden">
                            <div className="bg-[#E2E7ED] px-2 py-1 text-[10px] font-extrabold text-gray-800 uppercase border-b border-gray-300">
                                Sosial & Admisi
                            </div>
                            <div className="divide-y divide-gray-200 text-[11px]">
                                {socialAttributes.map((attr, idx) => (
                                    <div
                                        key={idx}
                                        className="px-2 py-1 flex items-center justify-between hover:bg-[#DCE6F4] transition"
                                    >
                                        <span className="text-gray-800 font-medium truncate pr-1">
                                            {attr.label}
                                        </span>
                                        {renderAttrBadge(attr.value)}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Panel 2B: Tabel Progres Tahapan Pipeline Rekrutmen (Stretches to Bottom) */}
                <div className="fm-panel p-2.5 flex-1 flex flex-col min-h-0 overflow-hidden">
                    <div className="flex items-center justify-between pb-1.5 mb-1 border-b border-gray-300 shrink-0">
                        <span className="text-[11px] font-extrabold text-blue-700 uppercase">
                            Pipeline Tahapan Rekrutmen & Observasi ({completedStepsCount}/{steps.length} Selesai)
                        </span>
                        <span className="text-[10px] font-bold text-emerald-700">
                            Progres: {progressPercent}%
                        </span>
                    </div>

                    <div className="overflow-auto flex-1 min-h-0">
                        <table className="w-full text-left fm-table">
                            <thead className="sticky top-0 bg-[#E2E7ED] z-10">
                                <tr>
                                    <th className="w-10 text-center">#</th>
                                    <th>Tahapan Seleksi / Trial</th>
                                    <th>Ringkasan Status</th>
                                    <th>Tanggal</th>
                                    <th className="text-right">Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {steps.map((st) => (
                                    <tr
                                        key={st.id}
                                        onClick={() => onSelectTab('timeline')}
                                        className="cursor-pointer"
                                        title="Klik untuk membuka rincian lengkap tahapan ini"
                                    >
                                        <td className="text-center font-extrabold text-gray-700">
                                            {st.number}
                                        </td>
                                        <td className="font-bold text-gray-900">
                                            <div className="truncate max-w-[155px]">{st.title}</div>
                                        </td>
                                        <td className="text-gray-600">
                                            <div className="truncate max-w-[180px]">{st.summary}</div>
                                        </td>
                                        <td className="text-gray-600 whitespace-nowrap">
                                            {st.date || 'Belum Ada'}
                                        </td>
                                        <td className="text-right whitespace-nowrap">
                                            <span
                                                className={`px-1.5 py-0.5 rounded text-[10px] font-extrabold ${
                                                    st.status === 'completed'
                                                        ? 'bg-emerald-100 text-emerald-800'
                                                        : st.status === 'current'
                                                        ? 'bg-blue-100 text-blue-800'
                                                        : st.status === 'rejected'
                                                        ? 'bg-rose-100 text-rose-800'
                                                        : 'bg-gray-200 text-gray-600'
                                                }`}
                                            >
                                                {st.badge}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="shrink-0 pt-1.5 mt-1 border-t border-gray-300 flex items-center justify-between text-[10.5px] text-gray-600">
                        <span>
                            Status Saat Ini: <strong className="text-gray-900">{profile.status_label}</strong>
                        </span>
                        <button
                            type="button"
                            onClick={() => onSelectTab('timeline')}
                            className="font-bold text-blue-700 hover:underline"
                        >
                            Buka Rincian Step-by-Step Lengkap →
                        </button>
                    </div>
                </div>
            </div>

            {/* ================================================================= */}
            {/* 3. RIGHT COLUMN (4/12): RADAR POLIGON, LAPORAN SCOUT & DIAGNOSTIK */}
            {/* ================================================================= */}
            <div className="lg:col-span-4 flex flex-col gap-2 h-full min-h-0">
                {/* Panel 3A: Attribute Radar Octagon & Scout Observation Pros/Cons */}
                <div className="fm-panel p-2.5 shrink-0">
                    <div className="flex items-center justify-between pb-1.5 mb-1.5 border-b border-gray-300">
                        <span className="text-[11px] font-extrabold text-blue-700 uppercase">
                            Poligon Potensi & Laporan Guru Pengamat (Scout)
                        </span>
                        <span className="text-[10px] font-semibold text-gray-500">
                            {isObserved ? 'Hasil Observasi' : 'Belum Diobservasi'}
                        </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                        {/* Left 7/12: 8-Axis Radar Chart SVG */}
                        <div className="sm:col-span-7 bg-white border border-gray-300 rounded p-1.5 flex items-center justify-center relative">
                            <svg
                                viewBox="0 0 200 200"
                                className="w-full max-w-[185px] h-[175px] overflow-visible"
                            >
                                {radarGeometry.rings.map((points, idx) => (
                                    <polygon
                                        key={idx}
                                        points={points}
                                        fill={idx % 2 === 0 ? '#F8FAFC' : 'none'}
                                        stroke="#CBD5E1"
                                        strokeWidth="0.8"
                                    />
                                ))}

                                {radarGeometry.axisLines.map((axis, idx) => (
                                    <g key={idx}>
                                        <line
                                            x1={radarGeometry.cx}
                                            y1={radarGeometry.cy}
                                            x2={axis.x2}
                                            y2={axis.y2}
                                            stroke="#CBD5E1"
                                            strokeWidth="0.8"
                                        />
                                        <text
                                            x={axis.lx}
                                            y={axis.ly}
                                            textAnchor="middle"
                                            dominantBaseline="middle"
                                            className="fill-gray-700 font-bold"
                                            style={{ fontSize: '8px' }}
                                        >
                                            {axis.label} ({isObserved ? axis.value : '-'})
                                        </text>
                                    </g>
                                ))}

                                {isObserved && (
                                    <>
                                        <polygon
                                            points={radarGeometry.polygonPoints}
                                            fill="rgba(21, 101, 216, 0.32)"
                                            stroke="#1565D8"
                                            strokeWidth="1.8"
                                        />
                                        {radarGeometry.dataPoints.map((pt, idx) => (
                                            <circle
                                                key={idx}
                                                cx={pt.x}
                                                cy={pt.y}
                                                r="2.8"
                                                fill="#1565D8"
                                                stroke="#FFFFFF"
                                                strokeWidth="1"
                                            />
                                        ))}
                                    </>
                                )}
                            </svg>

                            {!isObserved && (
                                <div className="absolute inset-0 flex items-center justify-center p-4 pointer-events-none">
                                    <div className="bg-[#14171D]/90 text-white text-center px-2.5 py-1.5 rounded border border-gray-600 shadow">
                                        <div className="text-[10px] font-extrabold uppercase text-amber-400">
                                            Belum Diobservasi
                                        </div>
                                        <div className="text-[9.5px] text-gray-300 mt-0.5">
                                            Grafik poligon aktif setelah observasi
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Right 5/12: Scout Pros & Notes Box */}
                        <div className="sm:col-span-5 flex flex-col gap-1.5 text-[10.5px]">
                            {isObserved ? (
                                <>
                                    <div className="bg-emerald-50 border border-emerald-300 rounded p-2">
                                        <div className="font-extrabold text-emerald-900 uppercase text-[10px] mb-1">
                                            + Hasil Observasi Guru
                                        </div>
                                        <div className="text-emerald-900 leading-snug line-clamp-4">
                                            {scouting?.teacher_feedback_notes ||
                                                scouting?.summary_academic ||
                                                scouting?.summary_behavior ||
                                                'Observasi telah selesai dilaksanakan oleh guru pendamping.'}
                                        </div>
                                    </div>

                                    <div className="bg-amber-50 border border-amber-300 rounded p-2">
                                        <div className="font-extrabold text-amber-900 uppercase text-[10px] mb-1">
                                            ! Catatan Minat & Bakat
                                        </div>
                                        <div className="text-amber-900 leading-snug line-clamp-3">
                                            {scouting?.summary_interests ||
                                                profile.child_interests_notes ||
                                                'Belum ada catatan minat khusus yang dicantumkan.'}
                                        </div>
                                    </div>
                                </>
                            ) : (
                                <>
                                    <div className="bg-amber-50 border border-amber-300 rounded p-2">
                                        <div className="font-extrabold text-amber-900 uppercase text-[10px] mb-1">
                                            ⚠️ Status Observasi
                                        </div>
                                        <div className="text-amber-900 leading-snug space-y-1">
                                            <div>
                                                <strong>Belum Diobservasi</strong>
                                            </div>
                                            <div>
                                                Jadwal:{' '}
                                                <strong>
                                                    {isScheduled && scouting?.scheduled_date
                                                        ? `${scouting.scheduled_date} ${scouting.scheduled_time || ''}`
                                                        : 'Belum Dijadwalkan'}
                                                </strong>
                                            </div>
                                            <div>
                                                Pengamat:{' '}
                                                <strong>
                                                    {scouting?.observer_teacher || 'Belum Ditentukan'}
                                                </strong>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="bg-white border border-gray-300 rounded p-2">
                                        <div className="font-extrabold text-gray-800 uppercase text-[10px] mb-1">
                                            Catatan Awal Orang Tua
                                        </div>
                                        <div className="text-gray-600 leading-snug line-clamp-3">
                                            {profile.child_interests_notes ||
                                                'Belum ada catatan minat atau kebutuhan khusus dari orang tua.'}
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </div>

                {/* Panel 3B: Hasil Diagnostik Mapel / Rekomendasi Guru / Data Observasi (Stretches to Bottom) */}
                <div className="fm-panel p-2.5 flex-1 flex flex-col justify-between min-h-0 overflow-hidden">
                    <div className="flex flex-col flex-1 min-h-0">
                        <div className="flex items-center justify-between pb-1.5 mb-1 border-b border-gray-300 shrink-0">
                            <span className="text-[11px] font-extrabold text-blue-700 uppercase">
                                Diagnostik Mapel & Rekomendasi Tutor
                            </span>
                            {isObserved && scouting?.observation_print_url ? (
                                <a
                                    href={scouting.observation_print_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-[10px] font-bold text-blue-700 hover:underline"
                                >
                                    🖨 Cetak Lembar Observasi →
                                </a>
                            ) : scouting?.observation_form_url ? (
                                <Link
                                    href={scouting.observation_form_url}
                                    className="text-[10px] font-bold text-blue-700 hover:underline"
                                >
                                    Buka Form Observasi →
                                </Link>
                            ) : null}
                        </div>

                        <div className="overflow-auto flex-1 min-h-0">
                            {!isObserved ? (
                                <div className="h-full min-h-[130px] bg-white border border-gray-300 rounded p-3 flex flex-col items-center justify-center text-center">
                                    <div className="text-xs font-extrabold text-gray-800">
                                        Belum Ada Data Observasi & Diagnostik Mata Pelajaran
                                    </div>
                                    <p className="text-[11px] text-gray-500 mt-1 max-w-xs">
                                        Calon siswa ini belum menjalani observasi. Hasil pemetaan level topik mata pelajaran dan rekomendasi kecocokan tutor akan tampil setelah diobservasi.
                                    </p>
                                    {scouting?.observation_form_url && (
                                        <Link
                                            href={scouting.observation_form_url}
                                            className="mt-2 px-2.5 py-1 rounded bg-[#1565D8] hover:bg-[#104FB0] text-white text-[11px] font-bold"
                                        >
                                            📋 Input Observasi & Diagnostik Sekarang
                                        </Link>
                                    )}
                                </div>
                            ) : diagnostics.length > 0 ? (
                                <table className="w-full text-left fm-table">
                                    <thead className="sticky top-0 bg-[#E2E7ED] z-10">
                                        <tr>
                                            <th>Mapel / Topik</th>
                                            <th>Level Saat Ini</th>
                                            <th>Rekomendasi</th>
                                            <th className="text-right">Skor</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {diagnostics.map((diag) => (
                                            <tr key={diag.id}>
                                                <td className="font-bold text-gray-900">
                                                    <div>{diag.subject_name}</div>
                                                    <div className="text-[10px] text-gray-500 font-normal">
                                                        {diag.topic_name}
                                                    </div>
                                                </td>
                                                <td className="text-gray-700">{diag.current_level}</td>
                                                <td className="text-blue-800 font-semibold">
                                                    {diag.recommended_level}
                                                </td>
                                                <td className="text-right">
                                                    {diag.diagnostic_score !== null ? (
                                                        <span className="attr-badge attr-high">
                                                            {diag.diagnostic_score}
                                                        </span>
                                                    ) : (
                                                        <span className="text-gray-400">-</span>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            ) : (
                                <div className="space-y-2 text-[11px]">
                                    <div className="p-2 bg-white border border-gray-300 rounded">
                                        <div className="font-extrabold text-gray-800 text-[10.5px] uppercase mb-0.5">
                                            Catatan Evaluasi Guru Pengamat:
                                        </div>
                                        <div className="text-gray-700">
                                            {scouting?.teacher_feedback_notes ||
                                                'Observasi telah ditandai selesai, namun catatan narasi detail belum diisi.'}
                                        </div>
                                    </div>
                                    <div className="p-2 bg-white border border-gray-300 rounded flex items-center justify-between text-gray-500">
                                        <span>Diagnostik Per Mata Pelajaran:</span>
                                        <span className="font-bold text-gray-700">
                                            Belum Diinput ({diagnostics.length} Mapel)
                                        </span>
                                    </div>
                                    <div className="p-2 bg-white border border-gray-300 rounded flex items-center justify-between text-gray-500">
                                        <span>Rekomendasi Kecocokan Tutor:</span>
                                        <span className="font-bold text-gray-700">
                                            {teacherRecs.length > 0
                                                ? `${teacherRecs.length} Tutor Direkomendasikan`
                                                : 'Belum Ada Rekomendasi Tutor'}
                                        </span>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Recruitment Bottom Summary Strip */}
                    <div className="shrink-0 pt-2 mt-1.5 border-t border-gray-300 grid grid-cols-4 gap-1.5 text-center">
                        <div className="bg-white border border-gray-300 rounded py-1 px-1.5">
                            <div className="text-[9.5px] text-gray-500 font-semibold uppercase">Observasi</div>
                            <div
                                className={`text-[11px] font-extrabold ${
                                    isObserved ? 'text-emerald-700' : 'text-amber-700'
                                }`}
                            >
                                {isObserved ? 'Sudah' : 'Belum'}
                            </div>
                        </div>
                        <div className="bg-white border border-gray-300 rounded py-1 px-1.5">
                            <div className="text-[9.5px] text-gray-500 font-semibold uppercase">Penawaran</div>
                            <div className="text-[11px] font-extrabold text-gray-900">
                                {offerData ? 'Terbit' : 'Belum Ada'}
                            </div>
                        </div>
                        <div className="bg-white border border-gray-300 rounded py-1 px-1.5">
                            <div className="text-[9.5px] text-gray-500 font-semibold uppercase">Berkas</div>
                            <div className="text-[11px] font-extrabold text-blue-700">
                                {documents.length + (paymentData?.payment_receipt_urls?.length || 0) > 0
                                    ? `${documents.length + (paymentData?.payment_receipt_urls?.length || 0)} File`
                                    : 'Belum Ada'}
                            </div>
                        </div>
                        <div className="bg-white border border-gray-300 rounded py-1 px-1.5">
                            <div className="text-[9.5px] text-gray-500 font-semibold uppercase">Status SIS</div>
                            <div className="text-[11px] font-extrabold text-gray-900">
                                {profile.is_converted ? 'Siswa Aktif' : 'Belum Masuk'}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
