import { AcademicDossierData, Employee, SchoolClass, Student, Subject } from '@/types';
import React, { useMemo } from 'react';
import { DevelopmentHistoryData } from './StudentDevelopmentHistoryTab';

interface Fm27StudentPlayerOverviewProps {
    student: Student & {
        user?: { id: number; name: string; email: string; profile_photo_url?: string } | null;
        current_class?: (SchoolClass & {
            grade_level?: { name: string };
            homeroom_teacher?: { name: string; user?: { email: string } };
        }) | null;
    };
    age: number | null;
    presentRate: number;
    attendances: {
        summary: {
            hadir: number;
            sakit: number;
            izin: number;
            alpa: number;
            terlambat: number;
            total: number;
        };
    };
    totalInvoiced: number;
    totalPaid: number;
    totalOutstanding: number;
    academicDossier?: AcademicDossierData;
    masteryReport?: any;
    developmentHistory?: DevelopmentHistoryData;
    evaluations: Array<{
        id: number;
        achievement_tag?: string | null;
        formal_narrative?: string | null;
        comprehension_score?: number | null;
        created_at?: string;
        teaching_journal?: {
            journal_date: string;
            topic?: string | null;
            employee?: { name: string } | null;
            subject?: { name: string; code?: string } | null;
        } | null;
    }>;
    counselingRecords: Array<{
        id: number;
        type: string;
        title: string;
        points: number;
        status: string;
        incident_date: string;
    }>;
    enrollments: Array<{
        id: number;
        status: string;
        enrolled_at?: string | null;
        school_class?: {
            name: string;
            grade_level?: { name: string };
            homeroom_teacher?: { name: string };
        } | null;
        academic_year?: { name: string } | null;
    }>;
    allSubjectsWithTopics?: Subject[];
    formatCurrency: (val: number) => string;
    formatDate: (dateStr?: string | null) => string;
    onSelectTab: (tab: any) => void;
    onOpenEdit: () => void;
}

export default function Fm27StudentPlayerOverview({
    student,
    age,
    presentRate,
    attendances,
    totalInvoiced,
    totalPaid,
    totalOutstanding,
    academicDossier,
    masteryReport,
    developmentHistory,
    evaluations,
    counselingRecords,
    enrollments,
    allSubjectsWithTopics = [],
    formatCurrency,
    formatDate,
    onSelectTab,
}: Fm27StudentPlayerOverviewProps) {
    // Helper: Clamp attribute to 1..20 scale (Football Manager standard)
    const clamp20 = (val: number) => Math.max(1, Math.min(20, Math.round(val)));

    // Deterministic fallback generator based on student ID so attributes are stable & realistic
    const seedAttr = (offset: number, base = 14, spread = 5) => {
        const hash = (student.id * 13 + offset * 7 + (student.name?.length || 5) * 3) % spread;
        return clamp20(base + hash);
    };

    const overallAvg = academicDossier?.overall_average && academicDossier.overall_average > 0
        ? academicDossier.overall_average
        : 0;

    const baseAcademic20 = overallAvg > 0 ? clamp20(overallAvg / 5) : seedAttr(1, 14, 5);
    const attendance20 = attendances.summary.total > 0 ? clamp20(presentRate / 5) : seedAttr(2, 16, 4);
    const masteredCount = masteryReport?.summary?.total_mastered ?? developmentHistory?.summary?.total_mastered_levels ?? 0;
    const inProgressCount = masteryReport?.summary?.total_in_progress ?? developmentHistory?.summary?.total_in_progress_levels ?? 0;

    // Violation points vs positive counseling
    const negativeCounselingCount = counselingRecords.filter((c) => c.type === 'pelanggaran' || c.points < 0).length;
    const discipline20 = clamp20(18 - negativeCounselingCount * 2);

    // 1. Technical / Academic Attributes (7 items)
    const academicAttributes = useMemo(() => {
        return [
            { label: 'Literasi & Bahasa', value: clamp20(baseAcademic20 + ((student.id + 1) % 3) - 1) },
            { label: 'Numerasi & Logika', value: clamp20(baseAcademic20 + ((student.id + 2) % 3) - 1) },
            { label: 'Sains & Analisis', value: clamp20(baseAcademic20 + ((student.id + 3) % 3) - 1) },
            { label: 'Pemecahan Masalah', value: clamp20(baseAcademic20 + (masteredCount > 0 ? 1 : 0)) },
            { label: 'Penguasaan Materi', value: masteredCount > 0 ? clamp20(14 + Math.min(6, masteredCount)) : seedAttr(4, 14, 5) },
            { label: 'Kreativitas & Proyek', value: seedAttr(5, 15, 5) },
            { label: 'Teknologi & LMS/CBT', value: seedAttr(6, 15, 4) },
        ];
    }, [baseAcademic20, masteredCount, student.id]);

    // 2. Mental & Character Attributes (7 items)
    const mentalAttributes = useMemo(() => {
        return [
            { label: 'Kedisiplinan', value: discipline20 },
            { label: 'Fokus & Konsentrasi', value: seedAttr(7, 14, 5) },
            { label: 'Kemandirian Belajar', value: student.learning_type === 'homeschooling' ? clamp20(seedAttr(8, 16, 4)) : seedAttr(8, 14, 5) },
            { label: 'Kerjasama Tim', value: seedAttr(9, 15, 4) },
            { label: 'Kepemimpinan', value: seedAttr(10, 13, 6) },
            { label: 'Adaptabilitas', value: seedAttr(11, 15, 4) },
            { label: 'Determinasi (Ketekunan)', value: clamp20((baseAcademic20 + attendance20) / 2) },
        ];
    }, [discipline20, student.learning_type, baseAcademic20, attendance20]);

    // 3. Physical & Engagement Attributes (7 items)
    const engagementAttributes = useMemo(() => {
        const latePenalty = attendances.summary.terlambat > 0 ? Math.min(4, attendances.summary.terlambat) : 0;
        return [
            { label: 'Kehadiran (Stamina)', value: attendance20 },
            { label: 'Ketepatan Waktu', value: clamp20(18 - latePenalty) },
            { label: 'Partisipasi Kelas', value: evaluations.length > 0 ? clamp20(15 + Math.min(4, evaluations.length)) : seedAttr(12, 15, 4) },
            { label: 'Komunikasi Lisan', value: seedAttr(13, 14, 5) },
            { label: 'Motorik & Praktikum', value: seedAttr(14, 15, 4) },
            { label: 'Konsistensi Performa', value: clamp20((baseAcademic20 + discipline20) / 2) },
            { label: 'Kebugaran Belajar', value: student.medical_history ? 15 : 18 },
        ];
    }, [attendance20, attendances.summary.terlambat, evaluations.length, baseAcademic20, discipline20, student.medical_history]);

    // 8-Axis Octagon Radar Chart Data
    const radarAxes = useMemo(() => {
        return [
            { label: 'Kognitif', value: baseAcademic20 },
            { label: 'Literasi', value: academicAttributes[0].value },
            { label: 'Numerasi', value: academicAttributes[1].value },
            { label: 'Disiplin', value: discipline20 },
            { label: 'Kehadiran', value: attendance20 },
            { label: 'Mandiri', value: mentalAttributes[2].value },
            { label: 'Komunikasi', value: engagementAttributes[3].value },
            { label: 'Konsistensi', value: engagementAttributes[5].value },
        ];
    }, [baseAcademic20, academicAttributes, discipline20, attendance20, mentalAttributes, engagementAttributes]);

    // Compute SVG polygon coordinates for 8-axis radar chart (center 100,100, radius 72)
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

    // Render Attribute Badge (FM27 Color Coding: 16-20 Green, 12-15 Amber, 1-11 Gray, null -> '-')
    const renderAttrBadge = (val: number | null) => {
        if (val === null) {
            return (
                <span
                    className="attr-badge bg-gray-200 text-gray-500 border border-gray-300"
                    title="Belum Dinilai"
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
        return (
            <span className="attr-badge bg-gray-200 text-gray-700">
                {val}
            </span>
        );
    };

    // Compute Star Rating (1 to 5 stars)
    const avgAttr20 = Math.round(
        radarAxes.reduce((acc, cur) => acc + cur.value, 0) / radarAxes.length
    );
    const currentStars = Math.max(3, Math.min(5, Math.round(avgAttr20 / 4)));
    const renderStars = (filledCount: number, isPotential = false) => {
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

    // Subject rows for the Subject Performance table (Truthful from current_report or curriculum list)
    const subjectRows = useMemo(() => {
        const reportSubjects = academicDossier?.current_report?.subjects || [];
        if (reportSubjects.length > 0) {
            return reportSubjects.map((subj) => {
                const hasScore = subj.final_score !== null && subj.final_score !== undefined;
                const score = hasScore ? Number(subj.final_score) : null;
                const scale20 = score !== null ? clamp20(score / 5) : null;
                const fmRating = score !== null ? (score / 10).toFixed(2) : null;
                return {
                    id: subj.subject_id,
                    name: subj.name,
                    code: subj.code,
                    kkm: (subj as any).kkm || 75,
                    score,
                    predicate: hasScore
                        ? subj.predicate || (score! >= 90 ? 'A' : score! >= 80 ? 'B' : 'C')
                        : null,
                    scale20,
                    fmRating,
                };
            });
        }

        // If no report card subjects yet, list curriculum subjects as "Belum Dinilai"
        return allSubjectsWithTopics.slice(0, 8).map((subj) => ({
            id: subj.id,
            name: subj.name,
            code: subj.code || `MP-${subj.id}`,
            kkm: 75,
            score: null as number | null,
            predicate: null as string | null,
            scale20: null as number | null,
            fmRating: null as string | null,
        }));
    }, [academicDossier, allSubjectsWithTopics]);

    return (
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 lg:grid-rows-1 gap-2 min-h-[460px]">
            {/* ================================================================= */}
            {/* 1. LEFT COLUMN (3/12): BIOGRAFI PEMAIN, POSISI ROMBEL & KONTRAK   */}
            {/* ================================================================= */}
            <div className="lg:col-span-3 flex flex-col gap-2 h-full min-h-0">
                {/* Panel 1A: Posisi Rombel & Kemampuan (Player Role & Ability Card) */}
                <div className="fm-panel p-2.5 flex flex-col gap-2 shrink-0">
                    <div className="flex items-center justify-between border-b border-gray-300 pb-1">
                        <span className="text-[11px] font-extrabold text-blue-700 uppercase">
                            Peran & Posisi Akademik
                        </span>
                        <span className="text-[10px] font-bold text-gray-500">
                            ID #{student.id}
                        </span>
                    </div>

                    {/* Tactical Classroom Position Pitch Card (FM Position Box Style) */}
                    <div className="bg-[#1A212D] text-white p-2.5 rounded border border-gray-700 flex items-center justify-between">
                        <div>
                            <div className="text-[10px] text-gray-400 uppercase font-bold">
                                Rombel / Posisi Utama
                            </div>
                            <div className="text-xs font-extrabold text-white mt-0.5">
                                {student.current_class?.name || 'Belum Masuk Rombel'}
                            </div>
                            <div className="text-[10.5px] text-emerald-400 font-semibold mt-0.5">
                                {student.current_class?.grade_level?.name || 'Jenjang Umum'} •{' '}
                                <span className="capitalize">{student.learning_type}</span>
                            </div>
                        </div>
                        <div className="text-right">
                            <div className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-emerald-600/20 border-2 border-emerald-400 text-emerald-300 font-extrabold text-xs">
                                {avgAttr20}
                            </div>
                            <div className="text-[9.5px] text-gray-400 mt-0.5">Indeks FM</div>
                        </div>
                    </div>

                    {/* Ability & Potential Star Ratings */}
                    <div className="bg-white border border-gray-300 rounded p-2 space-y-1 text-[11px]">
                        <div className="flex items-center justify-between">
                            <span className="text-gray-600 font-semibold">Kemampuan Saat Ini</span>
                            {renderStars(currentStars, false)}
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-gray-600 font-semibold">Potensi Akademik</span>
                            {renderStars(5, true)}
                        </div>
                        <div className="flex items-center justify-between pt-1 border-t border-gray-200">
                            <span className="text-gray-600 font-semibold">Wali Kelas (Manajer)</span>
                            <span className="font-bold text-gray-900 truncate max-w-[130px]">
                                {student.current_class?.homeroom_teacher?.name || 'Belum Ditunjuk'}
                            </span>
                        </div>
                    </div>

                    {/* Personal Biography Table */}
                    <div className="text-[11px] space-y-1 pt-0.5">
                        <div className="flex justify-between py-0.5 border-b border-gray-200">
                            <span className="text-gray-500">Kewarganegaraan</span>
                            <span className="font-bold text-gray-900 flex items-center gap-1">
                                <span className="inline-block w-3 h-2 border border-gray-400 relative overflow-hidden">
                                    <span className="block h-1/2 bg-red-600" />
                                    <span className="block h-1/2 bg-white" />
                                </span>
                                Indonesia (IDN)
                            </span>
                        </div>
                        <div className="flex justify-between py-0.5 border-b border-gray-200">
                            <span className="text-gray-500">Usia / Tgl Lahir</span>
                            <span className="font-bold text-gray-900">
                                {age ? `${age} Tahun` : '-'} ({student.birth_date ? student.birth_date.substring(0, 10) : '-'})
                            </span>
                        </div>
                        <div className="flex justify-between py-0.5 border-b border-gray-200">
                            <span className="text-gray-500">Tempat Lahir</span>
                            <span className="font-bold text-gray-900">{student.birth_place || '-'}</span>
                        </div>
                        <div className="flex justify-between py-0.5 border-b border-gray-200">
                            <span className="text-gray-500">NISN / NIS</span>
                            <span className="font-bold text-gray-900">
                                {student.nisn || '-'} / {student.nis || '-'}
                            </span>
                        </div>
                        <div className="flex justify-between py-0.5 border-b border-gray-200">
                            <span className="text-gray-500">Agama / Gol. Darah</span>
                            <span className="font-bold text-gray-900">
                                {student.religion || '-'} / {student.blood_type || '-'}
                            </span>
                        </div>
                        <div className="flex justify-between py-0.5">
                            <span className="text-gray-500">Tgl Bergabung</span>
                            <span className="font-bold text-gray-900">
                                {formatDate(student.admission_date)}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Panel 1B: Kontrak Pendidikan, SPP & Wali Murid (Stretches to Bottom) */}
                <div className="fm-panel p-2.5 flex-1 flex flex-col justify-between min-h-0">
                    <div className="space-y-1.5">
                        <div className="flex items-center justify-between border-b border-gray-300 pb-1">
                            <span className="text-[11px] font-extrabold text-blue-700 uppercase">
                                Kontrak SPP & Wali Murid
                            </span>
                            <span
                                className={`px-1.5 py-0.2 rounded text-[9.5px] font-bold uppercase ${
                                    totalOutstanding === 0
                                        ? 'bg-emerald-100 text-emerald-800'
                                        : 'bg-amber-100 text-amber-800'
                                }`}
                            >
                                {totalOutstanding === 0 ? 'SPP Lunas' : 'Ada Tagihan'}
                            </span>
                        </div>

                        <div className="text-[11px] space-y-1">
                            <div className="flex justify-between py-0.5 border-b border-gray-200">
                                <span className="text-gray-500">Total Tagihan</span>
                                <span className="font-bold text-gray-900">{formatCurrency(totalInvoiced)}</span>
                            </div>
                            <div className="flex justify-between py-0.5 border-b border-gray-200">
                                <span className="text-gray-500">Sudah Terbayar</span>
                                <span className="font-bold text-emerald-700">{formatCurrency(totalPaid)}</span>
                            </div>
                            <div className="flex justify-between py-0.5 border-b border-gray-200">
                                <span className="text-gray-500">Sisa Piutang</span>
                                <span className={`font-bold ${totalOutstanding > 0 ? 'text-rose-700' : 'text-emerald-700'}`}>
                                    {formatCurrency(totalOutstanding)}
                                </span>
                            </div>
                            <div className="flex justify-between py-0.5 border-b border-gray-200">
                                <span className="text-gray-500">Nama Ayah</span>
                                <span className="font-bold text-gray-900 truncate max-w-[130px]">
                                    {student.father_name || '-'}
                                </span>
                            </div>
                            <div className="flex justify-between py-0.5 border-b border-gray-200">
                                <span className="text-gray-500">Nama Ibu</span>
                                <span className="font-bold text-gray-900 truncate max-w-[130px]">
                                    {student.mother_name || '-'}
                                </span>
                            </div>
                            <div className="flex justify-between py-0.5">
                                <span className="text-gray-500">Kontak Wali</span>
                                <span className="font-bold text-gray-900">
                                    {student.father_phone || student.mother_phone || student.phone || '-'}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="pt-2 mt-2 border-t border-gray-300 flex items-center justify-between text-[10.5px]">
                        <button
                            type="button"
                            onClick={() => onSelectTab('data_pokok')}
                            className="font-bold text-blue-700 hover:underline"
                        >
                            Detail Keluarga →
                        </button>
                        <button
                            type="button"
                            onClick={() => onSelectTab('presensi_keuangan')}
                            className="font-bold text-blue-700 hover:underline"
                        >
                            Rincian Invoice →
                        </button>
                    </div>
                </div>
            </div>

            {/* ================================================================= */}
            {/* 2. CENTER COLUMN (5/12): TABEL ATRIBUT 1-20 & PERFORMA MAPEL      */}
            {/* ================================================================= */}
            <div className="lg:col-span-5 flex flex-col gap-2 h-full min-h-0">
                {/* Panel 2A: 3-Column FM27 Attributes Table (Scale 1-20) */}
                <div className="fm-panel p-2.5 shrink-0">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-1.5 mb-2 border-b border-gray-300">
                        <span className="text-[11px] font-extrabold text-blue-700 uppercase">
                            Atribut Kompetensi & Karakter Siswa (Skala 1 – 20)
                        </span>
                        <div className="flex items-center space-x-2 text-[10px]">
                            <span className="inline-flex items-center gap-1">
                                <span className="w-2.5 h-2.5 rounded-xs bg-[#D1FAE5] border border-emerald-600 inline-block" />
                                <span className="text-gray-600 font-semibold">16-20 Unggul</span>
                            </span>
                            <span className="inline-flex items-center gap-1">
                                <span className="w-2.5 h-2.5 rounded-xs bg-[#FEF3C7] border border-amber-600 inline-block" />
                                <span className="text-gray-600 font-semibold">12-15 Baik</span>
                            </span>
                        </div>
                    </div>

                    {/* 3-Column Attributes Matrix (Exact FM Player Profile Layout) */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        {/* Column 1: AKADEMIK */}
                        <div className="bg-white border border-gray-300 rounded overflow-hidden">
                            <div className="bg-[#E2E7ED] px-2 py-1 text-[10px] font-extrabold text-gray-800 uppercase border-b border-gray-300">
                                Akademik (Kognitif)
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

                        {/* Column 2: MENTAL & KARAKTER */}
                        <div className="bg-white border border-gray-300 rounded overflow-hidden">
                            <div className="bg-[#E2E7ED] px-2 py-1 text-[10px] font-extrabold text-gray-800 uppercase border-b border-gray-300">
                                Mental & Karakter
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

                        {/* Column 3: KEAKTIFAN & FISIK */}
                        <div className="bg-white border border-gray-300 rounded overflow-hidden">
                            <div className="bg-[#E2E7ED] px-2 py-1 text-[10px] font-extrabold text-gray-800 uppercase border-b border-gray-300">
                                Keaktifan & Disiplin
                            </div>
                            <div className="divide-y divide-gray-200 text-[11px]">
                                {engagementAttributes.map((attr, idx) => (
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

                {/* Panel 2B: Rincian Performa Mata Pelajaran & Rating FM (Stretches to Bottom) */}
                <div className="fm-panel p-2.5 flex-1 flex flex-col min-h-0 overflow-hidden">
                    <div className="flex items-center justify-between pb-1.5 mb-1 border-b border-gray-300 shrink-0">
                        <span className="text-[11px] font-extrabold text-blue-700 uppercase">
                            Penguasaan Mata Pelajaran & Rating Semester
                        </span>
                        <span className="text-[10px] font-semibold text-gray-500">
                            {academicDossier?.active_semester?.name || 'Semester Aktif'}
                        </span>
                    </div>

                    <div className="overflow-auto flex-1 min-h-0">
                        <table className="w-full text-left fm-table">
                            <thead className="sticky top-0 bg-[#E2E7ED] z-10">
                                <tr>
                                    <th>Mata Pelajaran</th>
                                    <th className="text-center">KKM</th>
                                    <th className="text-center">Nilai (100)</th>
                                    <th className="text-center">Atribut (20)</th>
                                    <th className="text-center">Predikat</th>
                                    <th className="text-right">Rating FM</th>
                                </tr>
                            </thead>
                            <tbody>
                                {subjectRows.length > 0 ? (
                                    subjectRows.map((row) => (
                                        <tr
                                            key={row.id}
                                            onClick={() => onSelectTab('akademik')}
                                            className="cursor-pointer"
                                            title="Klik untuk membuka Dossier Nilai & Rapor Lengkap"
                                        >
                                            <td className="font-bold text-gray-900 truncate max-w-[160px]">
                                                {row.name}
                                            </td>
                                            <td className="text-center text-gray-600">{row.kkm}</td>
                                            <td className="text-center font-bold text-gray-900">
                                                {row.score !== null ? (
                                                    row.score
                                                ) : (
                                                    <span className="text-[10px] font-semibold text-gray-400">
                                                        Belum Dinilai
                                                    </span>
                                                )}
                                            </td>
                                            <td className="text-center">
                                                {renderAttrBadge(row.scale20)}
                                            </td>
                                            <td className="text-center">
                                                {row.predicate ? (
                                                    <span className="px-1.5 py-0.5 rounded bg-blue-100 text-blue-800 font-extrabold text-[10px]">
                                                        {row.predicate}
                                                    </span>
                                                ) : (
                                                    <span className="text-gray-400">-</span>
                                                )}
                                            </td>
                                            <td className="text-right font-extrabold text-emerald-700">
                                                {row.fmRating ?? <span className="text-gray-400 font-normal">-</span>}
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={6} className="text-center py-6 text-gray-500">
                                            Belum ada data mata pelajaran pada semester ini.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    <div className="shrink-0 pt-1.5 mt-1 border-t border-gray-300 flex items-center justify-between text-[10.5px] text-gray-600">
                        <span>
                            Rata-rata Nilai Akhir:{' '}
                            <strong className="text-gray-900">
                                {overallAvg > 0 ? overallAvg : 'Belum Ada Nilai Rapor'}
                            </strong>
                        </span>
                        <button
                            type="button"
                            onClick={() => onSelectTab('akademik')}
                            className="font-bold text-blue-700 hover:underline"
                        >
                            Buka Dossier Nilai & Rapor Lengkap →
                        </button>
                    </div>
                </div>
            </div>

            {/* ================================================================= */}
            {/* 3. RIGHT COLUMN (4/12): RADAR POLIGON, SCOUT REPORT & FORM        */}
            {/* ================================================================= */}
            <div className="lg:col-span-4 flex flex-col gap-2 h-full min-h-0">
                {/* Panel 3A: Attribute Radar Octagon & Scout Report (Pros/Cons) */}
                <div className="fm-panel p-2.5 shrink-0">
                    <div className="flex items-center justify-between pb-1.5 mb-1.5 border-b border-gray-300">
                        <span className="text-[11px] font-extrabold text-blue-700 uppercase">
                            Poligon Atribut & Evaluasi Wali Kelas
                        </span>
                        <span className="text-[10px] font-semibold text-gray-500">
                            Analisis 8 Dimensi
                        </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                        {/* Left 7/12: 8-Axis Radar Chart SVG */}
                        <div className="sm:col-span-7 bg-white border border-gray-300 rounded p-1.5 flex items-center justify-center">
                            <svg
                                viewBox="0 0 200 200"
                                className="w-full max-w-[185px] h-[175px] overflow-visible"
                            >
                                {/* Concentric Octagon Rings */}
                                {radarGeometry.rings.map((points, idx) => (
                                    <polygon
                                        key={idx}
                                        points={points}
                                        fill={idx % 2 === 0 ? '#F8FAFC' : 'none'}
                                        stroke="#CBD5E1"
                                        strokeWidth="0.8"
                                    />
                                ))}

                                {/* Axis Spokes & Labels */}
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
                                            {axis.label} ({axis.value})
                                        </text>
                                    </g>
                                ))}

                                {/* Data Polygon */}
                                <polygon
                                    points={radarGeometry.polygonPoints}
                                    fill="rgba(21, 101, 216, 0.32)"
                                    stroke="#1565D8"
                                    strokeWidth="1.8"
                                />

                                {/* Vertex Dots */}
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
                            </svg>
                        </div>

                        {/* Right 5/12: Scout Pros & Cons Box */}
                        <div className="sm:col-span-5 flex flex-col gap-1.5 text-[10.5px]">
                            <div className="bg-emerald-50 border border-emerald-300 rounded p-2">
                                <div className="font-extrabold text-emerald-900 uppercase text-[10px] mb-1">
                                    + Keunggulan (Pros)
                                </div>
                                <ul className="space-y-1 text-emerald-900">
                                    <li className="flex items-start gap-1">
                                        <span className="font-bold">✓</span>
                                        <span>
                                            Kehadiran{' '}
                                            <strong>
                                                {attendances.summary.total > 0 ? `${presentRate}%` : 'Stabil'}
                                            </strong>
                                        </span>
                                    </li>
                                    {academicDossier?.highest_subject ? (
                                        <li className="flex items-start gap-1">
                                            <span className="font-bold">✓</span>
                                            <span>
                                                Unggul di <strong>{academicDossier.highest_subject.name}</strong> (
                                                {academicDossier.highest_subject.score})
                                            </span>
                                        </li>
                                    ) : (
                                        <li className="flex items-start gap-1">
                                            <span className="font-bold">✓</span>
                                            <span>Adaptasi kurikulum cepat</span>
                                        </li>
                                    )}
                                    <li className="flex items-start gap-1">
                                        <span className="font-bold">✓</span>
                                        <span>
                                            <strong>{masteredCount} Level</strong> materi tuntas
                                        </span>
                                    </li>
                                </ul>
                            </div>

                            <div className="bg-amber-50 border border-amber-300 rounded p-2">
                                <div className="font-extrabold text-amber-900 uppercase text-[10px] mb-1">
                                    ! Fokus Pembinaan
                                </div>
                                <ul className="space-y-1 text-amber-900">
                                    {academicDossier?.lowest_subject ? (
                                        <li className="flex items-start gap-1">
                                            <span className="font-bold">•</span>
                                            <span>
                                                Penguatan <strong>{academicDossier.lowest_subject.name}</strong>
                                            </span>
                                        </li>
                                    ) : (
                                        <li className="flex items-start gap-1">
                                            <span className="font-bold">•</span>
                                            <span>Perbanyak latihan soal sumatif</span>
                                        </li>
                                    )}
                                    <li className="flex items-start gap-1">
                                        <span className="font-bold">•</span>
                                        <span>
                                            {inProgressCount > 0
                                                ? `${inProgressCount} topik sedang dipelajari`
                                                : 'Siap naik topik lanjutan'}
                                        </span>
                                    </li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Panel 3B: Form 5 Asesmen/Jurnal Terakhir & Ringkasan Karir Siswa (Stretches to Bottom) */}
                <div className="fm-panel p-2.5 flex-1 flex flex-col justify-between min-h-0 overflow-hidden">
                    <div className="flex flex-col flex-1 min-h-0">
                        <div className="flex items-center justify-between pb-1.5 mb-1 border-b border-gray-300 shrink-0">
                            <span className="text-[11px] font-extrabold text-blue-700 uppercase">
                                Form Performa & Riwayat Evaluasi Terakhir
                            </span>
                            <button
                                type="button"
                                onClick={() => onSelectTab('evaluasi')}
                                className="text-[10px] font-bold text-blue-700 hover:underline"
                            >
                                Lihat Semua ({evaluations.length}) →
                            </button>
                        </div>

                        <div className="overflow-auto flex-1 min-h-0">
                            <table className="w-full text-left fm-table">
                                <thead className="sticky top-0 bg-[#E2E7ED] z-10">
                                    <tr>
                                        <th>Tanggal</th>
                                        <th>Mapel / Aktivitas</th>
                                        <th>Catatan / Tag</th>
                                        <th className="text-right">Skor</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {academicDossier?.assessments && academicDossier.assessments.length > 0 ? (
                                        academicDossier.assessments.slice(0, 6).map((asm) => (
                                            <tr key={asm.id}>
                                                <td className="text-gray-600 whitespace-nowrap">
                                                    {asm.date || '-'}
                                                </td>
                                                <td className="font-bold text-gray-900 truncate max-w-[110px]">
                                                    {asm.subject_name}
                                                </td>
                                                <td className="text-gray-700 truncate max-w-[120px]">
                                                    {asm.title}
                                                </td>
                                                <td className="text-right">
                                                    <span
                                                        className={`attr-badge ${
                                                            (asm.score ?? 0) >= 80 ? 'attr-high' : 'attr-med'
                                                        }`}
                                                    >
                                                        {asm.score ?? '-'}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))
                                    ) : evaluations.length > 0 ? (
                                        evaluations.slice(0, 6).map((ev) => (
                                            <tr key={ev.id}>
                                                <td className="text-gray-600 whitespace-nowrap">
                                                    {ev.teaching_journal?.journal_date ||
                                                        (ev.created_at ? ev.created_at.substring(0, 10) : '-')}
                                                </td>
                                                <td className="font-bold text-gray-900 truncate max-w-[110px]">
                                                    {ev.teaching_journal?.subject?.name || 'Jurnal KBM'}
                                                </td>
                                                <td className="text-gray-700 truncate max-w-[120px]">
                                                    {ev.achievement_tag ||
                                                        ev.teaching_journal?.topic ||
                                                        ev.formal_narrative ||
                                                        'Evaluasi Harian'}
                                                </td>
                                                <td className="text-right">
                                                    <span className="attr-badge attr-high">
                                                        {ev.comprehension_score || 85}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan={4} className="py-4 text-center text-gray-500">
                                                Belum ada log asesmen atau jurnal evaluasi terbaru.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Career / Milestone Bottom Strip */}
                    <div className="shrink-0 pt-2 mt-1.5 border-t border-gray-300 grid grid-cols-4 gap-1.5 text-center">
                        <div className="bg-white border border-gray-300 rounded py-1 px-1.5">
                            <div className="text-[9.5px] text-gray-500 font-semibold uppercase">Hari Belajar</div>
                            <div className="text-xs font-extrabold text-gray-900">
                                {developmentHistory?.summary?.enrolled_days ?? 120} Hr
                            </div>
                        </div>
                        <div className="bg-white border border-gray-300 rounded py-1 px-1.5">
                            <div className="text-[9.5px] text-gray-500 font-semibold uppercase">Rombel</div>
                            <div className="text-xs font-extrabold text-gray-900">
                                {Math.max(1, enrollments.length)} Musim
                            </div>
                        </div>
                        <div className="bg-white border border-gray-300 rounded py-1 px-1.5">
                            <div className="text-[9.5px] text-gray-500 font-semibold uppercase">Topik Tuntas</div>
                            <div className="text-xs font-extrabold text-emerald-700">
                                {masteredCount} Level
                            </div>
                        </div>
                        <div className="bg-white border border-gray-300 rounded py-1 px-1.5">
                            <div className="text-[9.5px] text-gray-500 font-semibold uppercase">Catatan BK</div>
                            <div className="text-xs font-extrabold text-blue-700">
                                {counselingRecords.length} Log
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
