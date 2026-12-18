import React, { useState } from 'react';
import { router } from '@inertiajs/react';
import {
    AcademicDossierData,
    AcademicYear,
    SchoolClass,
    Student,
} from '@/types';

export interface EnrollmentItem {
    id: number;
    student_id: number;
    school_class_id: number;
    academic_year_id: number;
    status: string;
    enrolled_at?: string | null;
    created_at?: string;
    school_class?: (SchoolClass & {
        grade_level?: { name: string };
        homeroom_teacher?: { name: string };
    }) | null;
    academic_year?: AcademicYear | null;
}

interface Props {
    student: Student;
    academicDossier: AcademicDossierData;
    enrollments: EnrollmentItem[];
    attendanceSummary?: {
        hadir: number;
        sakit: number;
        izin: number;
        alpa: number;
        terlambat: number;
        total: number;
    };
}

export default function StudentAcademicDossierTab({
    student,
    academicDossier,
    enrollments,
    attendanceSummary = { hadir: 0, sakit: 0, izin: 0, alpa: 0, terlambat: 0, total: 0 },
}: Props) {
    const [subTab, setSubTab] = useState<'matrix' | 'assessments' | 'archive' | 'enrollments'>('matrix');
    const [assessmentFilter, setAssessmentFilter] = useState<string>('all');

    const {
        active_semester,
        semesters = [],
        current_report,
        overall_average = 0,
        total_graded_subjects = 0,
        total_subjects = 0,
        highest_subject,
        lowest_subject,
        assessments = [],
        report_archive = [],
        quick_print_url,
        quick_print_url_sekolah,
    } = academicDossier || {};

    const subjects = current_report?.subjects || [];

    // Filter assessments by type
    const filteredAssessments = assessments.filter((item) => {
        if (assessmentFilter === 'all') return true;
        const typeLower = (item.type || '').toLowerCase();
        const titleLower = (item.title || '').toLowerCase();
        if (assessmentFilter === 'uas') {
            return typeLower.includes('uas') || titleLower.includes('uas') || titleLower.includes('akhir semester');
        }
        if (assessmentFilter === 'uts') {
            return typeLower.includes('uts') || titleLower.includes('uts') || titleLower.includes('tengah semester');
        }
        if (assessmentFilter === 'sumatif') {
            return typeLower.includes('sumatif');
        }
        if (assessmentFilter === 'formatif') {
            return typeLower.includes('formatif') || typeLower.includes('tugas') || typeLower.includes('kuis') || typeLower.includes('harian');
        }
        return true;
    });

    const handleSemesterChange = (semesterId: number) => {
        router.get(
            route('students.show', student.id),
            { semester_id: semesterId },
            { preserveState: true, preserveScroll: true }
        );
    };

    // Football Manager attribute color helper
    const getFmAttributeBadge = (score: number | null | undefined) => {
        if (score === null || score === undefined) {
            return (
                <span className="inline-flex items-center justify-center w-10 h-8 rounded-lg bg-slate-100 text-slate-500 font-mono font-bold text-xs">
                    -
                </span>
            );
        }
        if (score >= 90) {
            return (
                <span className="inline-flex items-center justify-center w-10 h-8 rounded-lg bg-emerald-600 text-white font-mono font-black text-sm shadow-xs" title="Sangat Baik / Exceptional">
                    {score}
                </span>
            );
        }
        if (score >= 80) {
            return (
                <span className="inline-flex items-center justify-center w-10 h-8 rounded-lg bg-blue-600 text-white font-mono font-black text-sm shadow-xs" title="Baik / Proficient">
                    {score}
                </span>
            );
        }
        if (score >= 75) {
            return (
                <span className="inline-flex items-center justify-center w-10 h-8 rounded-lg bg-amber-500 text-white font-mono font-black text-sm shadow-xs" title="Cukup / Competent (KKM)">
                    {score}
                </span>
            );
        }
        return (
            <span className="inline-flex items-center justify-center w-10 h-8 rounded-lg bg-rose-600 text-white font-mono font-black text-sm shadow-xs" title="Perlu Bimbingan / Below KKM">
                {score}
            </span>
        );
    };

    // Calculate assessment stats
    const totalExams = assessments.length;
    const passedExams = assessments.filter((a) => a.is_passed).length;
    const passRate = totalExams > 0 ? Math.round((passedExams / totalExams) * 100) : 0;
    const avgExamScore =
        totalExams > 0
            ? Math.round(assessments.reduce((sum, a) => sum + (a.score || 0), 0) / totalExams)
            : 0;

    const presentRate =
        attendanceSummary.total > 0
            ? Math.round((attendanceSummary.hadir / attendanceSummary.total) * 100)
            : 100;

    return (
        <div className="space-y-6">
            {/* 1. FOOTBALL MANAGER PLAYER DOSSIER HEADER */}
            <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 rounded-2xl p-6 text-white shadow-xl border border-indigo-800/40 relative overflow-hidden">
                {/* Background stadium/mesh glow decoration */}
                <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute -bottom-10 -left-10 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

                <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-white/10">
                    <div className="flex items-start gap-4">
                        <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center text-3xl font-black shadow-lg ring-4 ring-white/10 flex-shrink-0">
                            {student.gender === 'L' ? '👨‍🎓' : '👩‍🎓'}
                        </div>
                        <div>
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="px-2.5 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-400/30 text-xs font-bold uppercase tracking-wider">
                                    Dossier Nilai Siswa
                                </span>
                                {active_semester && (
                                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-xs font-bold">
                                        ● {active_semester.name} ({active_semester.academic_year || 'Tahun Ajaran Aktif'})
                                    </span>
                                )}
                            </div>
                            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white mt-1">
                                {student.name}
                            </h2>
                            <p className="text-xs text-slate-300 mt-0.5">
                                NIS: <strong className="text-white font-mono">{student.nis || '-'}</strong> • NISN:{' '}
                                <strong className="text-white font-mono">{student.nisn || '-'}</strong> • Rombel:{' '}
                                <strong className="text-white">{student.current_class?.name || '-'}</strong>
                            </p>
                        </div>
                    </div>

                    {/* ACTIONS & SEMESTER SWITCHER */}
                    <div className="flex flex-wrap items-center gap-2.5">
                        {semesters.length > 0 && (
                            <div className="relative">
                                <select
                                    value={active_semester?.id || ''}
                                    onChange={(e) => handleSemesterChange(Number(e.target.value))}
                                    aria-label="Pilih Semester Rapor"
                                    className="bg-white/10 hover:bg-white/15 text-white text-xs font-bold rounded-xl px-3 py-2 border border-white/20 focus:outline-hidden focus:ring-2 focus:ring-blue-400 cursor-pointer transition-colors"
                                >
                                    {semesters.map((sem) => (
                                        <option key={sem.id} value={sem.id} className="bg-slate-900 text-white">
                                            {sem.name} {sem.is_active ? '★ (Aktif)' : ''}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        )}

                        {quick_print_url && (
                            <a
                                href={quick_print_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-black shadow-md transition-all hover:scale-102"
                            >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                                </svg>
                                Cetak Rapor Nasional
                            </a>
                        )}

                        {quick_print_url_sekolah && (
                            <a
                                href={quick_print_url_sekolah}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black shadow-md transition-all hover:scale-102"
                            >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                                </svg>
                                Cetak Rapor Sekolah
                            </a>
                        )}
                    </div>
                </div>

                {/* 2. FOOTBALL MANAGER KEY ATTRIBUTES & FORM GUIDE */}
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3 pt-6">
                    {/* OVERALL RATING */}
                    <div className="bg-white/5 border border-white/10 rounded-xl p-3 text-center">
                        <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                            Rata-Rata Rapor
                        </span>
                        <div className="flex items-center justify-center gap-1.5 mt-1">
                            <span className="text-2xl font-black text-white">
                                {overall_average > 0 ? overall_average : '-'}
                            </span>
                            {overall_average > 0 && (
                                <span className={`text-xs font-bold px-1.5 py-0.5 rounded ${
                                    overall_average >= 85 ? 'bg-emerald-500/20 text-emerald-300' : 'bg-blue-500/20 text-blue-300'
                                }`}>
                                    {overall_average >= 90 ? 'A' : overall_average >= 80 ? 'B' : overall_average >= 75 ? 'C' : 'D'}
                                </span>
                            )}
                        </div>
                        <span className="text-[10px] text-slate-400 block mt-0.5">
                            {total_graded_subjects}/{total_subjects} Mapel Terisi
                        </span>
                    </div>

                    {/* ATTENDANCE RATING */}
                    <div className="bg-white/5 border border-white/10 rounded-xl p-3 text-center">
                        <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                            Disiplin Presensi
                        </span>
                        <div className="text-2xl font-black text-emerald-400 mt-1">
                            {presentRate}%
                        </div>
                        <span className="text-[10px] text-slate-400 block mt-0.5">
                            {attendanceSummary.hadir} Hadir • {attendanceSummary.alpa} Alpa
                        </span>
                    </div>

                    {/* TOP SKILL / SUBJECT */}
                    <div className="bg-white/5 border border-white/10 rounded-xl p-3 text-center col-span-2 sm:col-span-1">
                        <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                            Mapel Terbaik
                        </span>
                        <div className="text-sm font-black text-amber-300 truncate mt-1.5" title={highest_subject?.name}>
                            {highest_subject ? highest_subject.name : '-'}
                        </div>
                        <span className="text-[10px] text-emerald-400 font-bold block mt-0.5">
                            {highest_subject ? `Skor: ${highest_subject.score} (${highest_subject.predicate})` : 'Belum Ada'}
                        </span>
                    </div>

                    {/* AREA FOR IMPROVEMENT */}
                    <div className="bg-white/5 border border-white/10 rounded-xl p-3 text-center col-span-2 sm:col-span-1">
                        <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                            Fokus Perbaikan
                        </span>
                        <div className="text-sm font-black text-slate-200 truncate mt-1.5" title={lowest_subject?.name}>
                            {lowest_subject ? lowest_subject.name : '-'}
                        </div>
                        <span className="text-[10px] text-slate-400 font-bold block mt-0.5">
                            {lowest_subject ? `Skor: ${lowest_subject.score} (${lowest_subject.predicate})` : 'Belum Ada'}
                        </span>
                    </div>

                    {/* RECENT EXAMS FORM (LAST 5 ASSESTMENTS) */}
                    <div className="bg-white/5 border border-white/10 rounded-xl p-3 text-center col-span-2 sm:col-span-2">
                        <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                            Performa Ujian Terakhir (Form Guide)
                        </span>
                        <div className="flex items-center justify-center gap-1.5 mt-2">
                            {assessments.slice(0, 5).length > 0 ? (
                                assessments.slice(0, 5).map((asm) => (
                                    <span
                                        key={asm.id}
                                        title={`${asm.title} - ${asm.subject_name}: ${asm.score ?? '-'}`}
                                        className={`inline-flex items-center justify-center w-7 h-7 rounded-lg text-xs font-black shadow-xs ${
                                            (asm.score || 0) >= 90
                                                ? 'bg-emerald-500 text-white'
                                                : (asm.score || 0) >= 80
                                                ? 'bg-blue-500 text-white'
                                                : (asm.score || 0) >= 75
                                                ? 'bg-amber-500 text-white'
                                                : 'bg-rose-500 text-white'
                                        }`}
                                    >
                                        {asm.score !== null ? Math.round(asm.score) : '-'}
                                    </span>
                                ))
                            ) : (
                                <span className="text-xs text-slate-400 italic">Belum ada riwayat ujian</span>
                            )}
                        </div>
                        <span className="text-[10px] text-slate-400 block mt-1">
                            {totalExams} Total Asesmen • Rata-rata Ujian: {avgExamScore}
                        </span>
                    </div>
                </div>
            </div>

            {/* 3. DOSSIER SUB-NAVIGATION TABS */}
            <div className="flex border-b border-gray-200 bg-white rounded-xl px-4 shadow-xs">
                <button
                    type="button"
                    onClick={() => setSubTab('matrix')}
                    className={`py-3 px-4 text-xs font-bold uppercase tracking-wider border-b-2 transition-all flex items-center gap-2 ${
                        subTab === 'matrix'
                            ? 'border-indigo-600 text-indigo-600 bg-indigo-50/50'
                            : 'border-transparent text-gray-500 hover:text-gray-800'
                    }`}
                >
                    <span className="text-sm">📊</span>
                    <span>1. Matriks Rapor Mapel ({subjects.length})</span>
                </button>

                <button
                    type="button"
                    onClick={() => setSubTab('assessments')}
                    className={`py-3 px-4 text-xs font-bold uppercase tracking-wider border-b-2 transition-all flex items-center gap-2 ${
                        subTab === 'assessments'
                            ? 'border-indigo-600 text-indigo-600 bg-indigo-50/50'
                            : 'border-transparent text-gray-500 hover:text-gray-800'
                    }`}
                >
                    <span className="text-sm">📝</span>
                    <span>2. Riwayat Ujian & Asesmen ({assessments.length})</span>
                </button>

                <button
                    type="button"
                    onClick={() => setSubTab('archive')}
                    className={`py-3 px-4 text-xs font-bold uppercase tracking-wider border-b-2 transition-all flex items-center gap-2 ${
                        subTab === 'archive'
                            ? 'border-indigo-600 text-indigo-600 bg-indigo-50/50'
                            : 'border-transparent text-gray-500 hover:text-gray-800'
                    }`}
                >
                    <span className="text-sm">🗂️</span>
                    <span>3. Arsip Rapor Per Semester ({report_archive.length})</span>
                </button>

                <button
                    type="button"
                    onClick={() => setSubTab('enrollments')}
                    className={`py-3 px-4 text-xs font-bold uppercase tracking-wider border-b-2 transition-all flex items-center gap-2 ${
                        subTab === 'enrollments'
                            ? 'border-indigo-600 text-indigo-600 bg-indigo-50/50'
                            : 'border-transparent text-gray-500 hover:text-gray-800'
                    }`}
                >
                    <span className="text-sm">🏛️</span>
                    <span>4. Riwayat Kelas / Rombel ({enrollments.length})</span>
                </button>
            </div>

            {/* 4. SUB-TAB 1: MATRIKS NILAI RAPOR & MAPEL (FM ATTRIBUTES MATRIX) */}
            {subTab === 'matrix' && (
                <div className="space-y-4">
                    {/* Header info */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-xl border border-gray-200">
                        <div>
                            <h3 className="text-sm font-bold text-gray-900">
                                Nilai Akhir Rapor Mata Pelajaran ({active_semester?.name || 'Semester Ini'})
                            </h3>
                            <p className="text-xs text-gray-500 mt-0.5">
                                KKM Sekolah: <strong className="text-gray-800">75.0</strong>. Warna nilai mengikuti standar Football Manager (Hijau: 90+, Biru: 80-89, Kuning: 75-79, Merah: &lt;75).
                            </p>
                        </div>
                        <div className="flex items-center gap-2 text-xs">
                            <span className="flex items-center gap-1 font-bold text-emerald-700 bg-emerald-50 px-2 py-1 rounded border border-emerald-200">
                                90+ Sangat Baik
                            </span>
                            <span className="flex items-center gap-1 font-bold text-blue-700 bg-blue-50 px-2 py-1 rounded border border-blue-200">
                                80-89 Baik
                            </span>
                            <span className="flex items-center gap-1 font-bold text-amber-700 bg-amber-50 px-2 py-1 rounded border border-amber-200">
                                75-79 KKM
                            </span>
                            <span className="flex items-center gap-1 font-bold text-rose-700 bg-rose-50 px-2 py-1 rounded border border-rose-200">
                                &lt;75 Bimbingan
                            </span>
                        </div>
                    </div>

                    {/* Table of Subjects */}
                    <div className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm border-collapse">
                                <thead className="bg-slate-50 text-slate-700 text-xs font-bold uppercase tracking-wider border-b border-gray-200">
                                    <tr>
                                        <th className="py-3 px-3 text-center w-12">No</th>
                                        <th className="py-3 px-4 w-52">Mata Pelajaran</th>
                                        <th className="py-3 px-3 text-center w-20">Nilai</th>
                                        <th className="py-3 px-3 text-center w-16">Predikat</th>
                                        <th className="py-3 px-4 w-36">Kelulusan KKM</th>
                                        <th className="py-3 px-4">Capaian Kompetensi Tertinggi</th>
                                        <th className="py-3 px-4">Capaian yang Perlu Ditingkatkan</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {subjects.length === 0 ? (
                                        <tr>
                                            <td colSpan={7} className="py-12 text-center text-gray-500">
                                                Belum ada data mata pelajaran untuk semester ini.
                                            </td>
                                        </tr>
                                    ) : (
                                        subjects.map((sub, idx) => {
                                            const hasScore = sub.final_score !== null && sub.final_score !== undefined;
                                            const isPassed = hasScore && sub.final_score! >= 75.0;

                                            return (
                                                <tr key={sub.subject_id} className="hover:bg-slate-50/70 align-top transition-colors">
                                                    <td className="py-3 px-3 text-center text-xs font-bold text-slate-400">
                                                        {idx + 1}
                                                    </td>
                                                    <td className="py-3 px-4">
                                                        <div className="font-bold text-gray-900 leading-tight">
                                                            {sub.name}
                                                        </div>
                                                        <div className="flex items-center gap-1.5 mt-1">
                                                            <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-slate-100 text-slate-600">
                                                                {sub.code}
                                                            </span>
                                                            {sub.updated_by_homeroom && (
                                                                <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-amber-100 text-amber-800 border border-amber-200">
                                                                    ✏️ Diubah Wali Kelas
                                                                </span>
                                                            )}
                                                        </div>
                                                        {sub.homeroom_change_reason && (
                                                            <div className="text-[10px] text-amber-900 bg-amber-50 rounded px-1.5 py-0.5 mt-1 border border-amber-200/50">
                                                                Catatan: {sub.homeroom_change_reason}
                                                            </div>
                                                        )}
                                                    </td>
                                                    <td className="py-3 px-3 text-center">
                                                        {getFmAttributeBadge(sub.final_score)}
                                                    </td>
                                                    <td className="py-3 px-3 text-center">
                                                        <span className="text-xs font-black text-gray-700">
                                                            {sub.predicate || '-'}
                                                        </span>
                                                    </td>
                                                    <td className="py-3 px-4">
                                                        {hasScore ? (
                                                            <div>
                                                                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                                                    isPassed
                                                                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                                                        : 'bg-rose-50 text-rose-700 border border-rose-200'
                                                                }`}>
                                                                    {isPassed ? '✓ Tuntas KKM' : '⚠ Di Bawah KKM'}
                                                                </span>
                                                                <div className="w-full bg-slate-100 h-1.5 rounded-full mt-1.5 overflow-hidden">
                                                                    <div
                                                                        className={`h-full ${
                                                                            sub.final_score! >= 90
                                                                                ? 'bg-emerald-500'
                                                                                : sub.final_score! >= 80
                                                                                ? 'bg-blue-500'
                                                                                : sub.final_score! >= 75
                                                                                ? 'bg-amber-500'
                                                                                : 'bg-rose-500'
                                                                        }`}
                                                                        style={{ width: `${Math.min(100, Math.max(0, sub.final_score!))}%` }}
                                                                    />
                                                                </div>
                                                            </div>
                                                        ) : (
                                                            <span className="text-[11px] text-slate-400 italic">
                                                                Belum Dinilai
                                                            </span>
                                                        )}
                                                    </td>
                                                    <td className="py-3 px-4 text-xs text-gray-800 leading-relaxed">
                                                        {hasScore ? (sub.competence_achieved || '-') : '-'}
                                                    </td>
                                                    <td className="py-3 px-4 text-xs text-gray-800 leading-relaxed">
                                                        {hasScore ? (sub.competence_improved || '-') : '-'}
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

            {/* 5. SUB-TAB 2: RIWAYAT UJIAN & ASESMEN LENGKAP */}
            {subTab === 'assessments' && (
                <div className="space-y-4">
                    {/* Filter bar */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-xl border border-gray-200">
                        <div className="flex flex-wrap items-center gap-1.5">
                            {[
                                { key: 'all', label: 'Semua Ujian' },
                                { key: 'uas', label: 'UAS' },
                                { key: 'uts', label: 'UTS' },
                                { key: 'sumatif', label: 'Sumatif' },
                                { key: 'formatif', label: 'Formatif / Tugas' },
                            ].map((tab) => (
                                <button
                                    key={tab.key}
                                    type="button"
                                    onClick={() => setAssessmentFilter(tab.key)}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                                        assessmentFilter === tab.key
                                            ? 'bg-indigo-600 text-white shadow-xs'
                                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                    }`}
                                >
                                    {tab.label}
                                </button>
                            ))}
                        </div>

                        <div className="text-xs text-slate-500">
                            Menampilkan <strong className="text-slate-800">{filteredAssessments.length}</strong> dari {assessments.length} ujian
                        </div>
                    </div>

                    {/* Table of Assessments */}
                    <div className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm border-collapse">
                                <thead className="bg-slate-50 text-slate-700 text-xs font-bold uppercase tracking-wider border-b border-gray-200">
                                    <tr>
                                        <th className="py-3 px-3 text-center w-12">No</th>
                                        <th className="py-3 px-4">Nama Asesmen / Ujian</th>
                                        <th className="py-3 px-4">Mata Pelajaran</th>
                                        <th className="py-3 px-3 text-center w-28">Tipe</th>
                                        <th className="py-3 px-3 text-center w-20">Nilai</th>
                                        <th className="py-3 px-3 text-center w-28">Status KKM</th>
                                        <th className="py-3 px-4 w-32 font-mono">Tanggal</th>
                                        <th className="py-3 px-4">Feedback / Catatan Guru</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {filteredAssessments.length === 0 ? (
                                        <tr>
                                            <td colSpan={8} className="py-12 text-center text-gray-500">
                                                Tidak ada riwayat ujian yang sesuai dengan filter.
                                            </td>
                                        </tr>
                                    ) : (
                                        filteredAssessments.map((asm, idx) => (
                                            <tr key={asm.id} className="hover:bg-slate-50/70 align-top transition-colors">
                                                <td className="py-3 px-3 text-center text-xs font-bold text-slate-400">
                                                    {idx + 1}
                                                </td>
                                                <td className="py-3 px-4 font-bold text-gray-900">
                                                    {asm.title}
                                                    {asm.semester_name && (
                                                        <span className="block text-[10px] text-slate-500 font-normal">
                                                            {asm.semester_name}
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="py-3 px-4 text-xs font-semibold text-slate-800">
                                                    {asm.subject_name}
                                                    <span className="block text-[10px] font-mono text-slate-400">
                                                        {asm.subject_code}
                                                    </span>
                                                </td>
                                                <td className="py-3 px-3 text-center">
                                                    <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                                                        asm.type === 'sumatif' || asm.title.toLowerCase().includes('uas') || asm.title.toLowerCase().includes('uts')
                                                            ? 'bg-purple-100 text-purple-800 border border-purple-200'
                                                            : 'bg-sky-100 text-sky-800 border border-sky-200'
                                                    }`}>
                                                        {asm.type}
                                                    </span>
                                                </td>
                                                <td className="py-3 px-3 text-center">
                                                    {getFmAttributeBadge(asm.score)}
                                                </td>
                                                <td className="py-3 px-3 text-center">
                                                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                                        asm.is_passed
                                                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                                            : 'bg-rose-50 text-rose-700 border border-rose-200'
                                                    }`}>
                                                        {asm.is_passed ? '✓ Tuntas' : '⚠ Remedial'}
                                                    </span>
                                                </td>
                                                <td className="py-3 px-4 text-xs font-mono text-slate-500">
                                                    {asm.date || '-'}
                                                </td>
                                                <td className="py-3 px-4 text-xs text-gray-600 italic">
                                                    {asm.feedback || '-'}
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}

            {/* 6. SUB-TAB 3: RIWAYAT ARSIP RAPOR ANTAR SEMESTER */}
            {subTab === 'archive' && (
                <div className="space-y-4">
                    <div className="bg-white p-4 rounded-xl border border-gray-200 flex items-center justify-between">
                        <div>
                            <h3 className="text-sm font-bold text-gray-900">
                                Arsip Lembar Rapor Siswa ({report_archive.length} Semester)
                            </h3>
                            <p className="text-xs text-gray-500 mt-0.5">
                                Akses dan cetak kembali rapor yang telah diterbitkan atau dikunci secara permanen (snapshot).
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {report_archive.length === 0 ? (
                            <div className="col-span-2 bg-white rounded-2xl border border-gray-200 p-12 text-center text-gray-500">
                                Belum ada arsip rapor yang terdaftar untuk siswa ini.
                            </div>
                        ) : (
                            report_archive.map((rep) => (
                                <div key={rep.id} className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs space-y-4 hover:border-indigo-300 transition-colors">
                                    <div className="flex items-start justify-between">
                                        <div>
                                            <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider block">
                                                {rep.academic_year_name}
                                            </span>
                                            <h4 className="text-base font-black text-gray-900 mt-0.5">
                                                {rep.semester_name}
                                            </h4>
                                            <p className="text-xs text-gray-500">
                                                Format: <strong className="capitalize">{rep.format_type}</strong> • Ukuran Kertas: <strong>{rep.paper_size}</strong>
                                            </p>
                                        </div>

                                        <div className="text-right">
                                            {rep.is_locked ? (
                                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-purple-50 text-purple-700 border border-purple-200">
                                                    🔒 Snapshot Terkunci
                                                </span>
                                            ) : rep.status === 'published' ? (
                                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                                    ● Diterbitkan
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
                                                    Draf
                                                </span>
                                            )}
                                            {rep.overall_average > 0 && (
                                                <div className="text-sm font-black text-indigo-700 mt-1">
                                                    Rata-rata: {rep.overall_average}
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {rep.homeroom_notes && (
                                        <div className="p-3 bg-slate-50 rounded-xl text-xs text-gray-700 italic border border-slate-100">
                                            "{rep.homeroom_notes}"
                                        </div>
                                    )}

                                    <div className="flex items-center gap-2 pt-2 border-t border-gray-100">
                                        <a
                                            href={rep.print_url_nasional}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs transition-colors"
                                        >
                                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                                            </svg>
                                            Buka Rapor Nasional
                                        </a>

                                        <a
                                            href={rep.print_url_sekolah}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition-colors"
                                        >
                                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                                            </svg>
                                            Buka Rapor Sekolah
                                        </a>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            )}

            {/* 7. SUB-TAB 4: RIWAYAT KELAS / ROMBEL */}
            {subTab === 'enrollments' && (
                <div className="bg-white rounded-2xl border border-gray-200/80 shadow-xs overflow-hidden">
                    <div className="p-5 border-b border-gray-100 flex items-center justify-between">
                        <div>
                            <h3 className="text-base font-bold text-gray-900">Riwayat Penempatan Rombel Siswa</h3>
                            <p className="text-xs text-gray-500 mt-0.5">
                                Catatan perjalanan kelas siswa dari awal masuk hingga rombel terkini.
                            </p>
                        </div>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs sm:text-sm">
                            <thead className="bg-gray-50/75 text-gray-600 uppercase text-[11px] font-semibold border-b border-gray-200">
                                <tr>
                                    <th className="py-3 px-4">Tahun Ajaran</th>
                                    <th className="py-3 px-4">Nama Kelas / Rombel</th>
                                    <th className="py-3 px-4">Tingkat Jenjang</th>
                                    <th className="py-3 px-4">Wali Kelas</th>
                                    <th className="py-3 px-4 font-mono">Tanggal Masuk</th>
                                    <th className="py-3 px-4 text-center">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {enrollments.length > 0 ? (
                                    enrollments.map((en) => (
                                        <tr key={en.id} className="hover:bg-slate-50/50 transition">
                                            <td className="py-3 px-4 font-semibold text-gray-900">
                                                {en.academic_year?.name || '-'}
                                            </td>
                                            <td className="py-3 px-4 font-bold text-indigo-700">
                                                {en.school_class?.name || '-'}
                                            </td>
                                            <td className="py-3 px-4 text-gray-600">
                                                {en.school_class?.grade_level?.name || '-'}
                                            </td>
                                            <td className="py-3 px-4 text-gray-700 font-medium">
                                                {en.school_class?.homeroom_teacher?.name || '-'}
                                            </td>
                                            <td className="py-3 px-4 text-gray-500 font-mono">
                                                {(en.enrolled_at || en.created_at) ? new Date(en.enrolled_at || en.created_at || '').toLocaleDateString('id-ID') : '-'}
                                            </td>
                                            <td className="py-3 px-4 text-center">
                                                <span
                                                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${
                                                        en.status === 'aktif'
                                                            ? 'bg-emerald-100 text-emerald-800'
                                                            : 'bg-gray-100 text-gray-700'
                                                    }`}
                                                >
                                                    {en.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={6} className="py-8 text-center text-gray-500">
                                            Belum ada riwayat kelas yang tercatat.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
}
