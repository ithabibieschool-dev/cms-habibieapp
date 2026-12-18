import { CompleteStudentReportData, PageProps } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { IconLock, IconPrinter } from '@/Components/ReportCardIcons';
import React, { useState } from 'react';

interface Props {
    reportData: CompleteStudentReportData;
}

export default function ReportCardShow({ reportData }: Props) {
    const { systemSettings } = usePage<PageProps>().props;

    const {
        student,
        class: schoolClass,
        semester,
        principal,
        subjects = [],
        overall_average,
        attendance_summary = { hadir: 0, sakit: 0, izin: 0, alpa: 0 },
        extracurricular_activities = [],
        report,
        settings,
        format_type: initialFormat = 'nasional',
        paper_size: initialPaper = 'A4',
        school_custom_data = {},
        is_snapshot = false,
    } = reportData;

    // Interactive Paper Size & Format Controls
    const [selectedFormat, setSelectedFormat] = useState<'nasional' | 'sekolah'>(
        (report?.format_type as 'nasional' | 'sekolah') || initialFormat || 'nasional'
    );
    const [selectedPaper, setSelectedPaper] = useState<'A4' | 'F4'>(
        (report?.paper_size as 'A4' | 'F4') || initialPaper || 'A4'
    );

    const handlePrint = () => {
        window.print();
    };

    const handleLockSnapshot = () => {
        if (
            confirm(
                'Kunci arsip (Snapshot) rapor siswa ini? Seluruh nilai dan mata pelajaran pada rapor semester ini akan dibekukan secara permanen agar tidak berubah saat kurikulum masa depan dimodifikasi.'
            )
        ) {
            router.post(
                route('report-cards.lock-snapshot', student.id),
                { semester_id: semester.id },
                { preserveScroll: true }
            );
        }
    };

    const schoolName = systemSettings?.school_name || 'HABIBIE ISLAMIC SCHOOL';
    const schoolAddress = systemSettings?.school_address || 'Jl. Raya Pendidikan No. 45, Jakarta Selatan';
    const schoolEmail = systemSettings?.school_email || 'info@habibieschool.sch.id';
    const schoolPhone = systemSettings?.school_phone || '(021) 7890-1234';
    const schoolNpsn = systemSettings?.school_npsn || '20109988';

    // Kota & Tanggal Titimangsa
    const city = settings?.school_identity?.city || 'Jakarta';
    const signatureDateRaw = report?.issued_date || settings?.school_identity?.signature_date || new Date().toISOString().split('T')[0];
    const signatureDateFormatted = new Date(signatureDateRaw).toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    });

    // Character aspects for school standard
    const characterAspectsConfig = settings?.school?.character_aspects || [];
    const studentCustomData = report?.school_custom_data || school_custom_data || {};
    const tahfidzScore = studentCustomData.tahfidz || 'Juz 30 (Hafalan Terbimbing & Tartil)';
    const studentCharacterAspects: Array<{ id?: string; aspect: string; score: string }> = Array.isArray(studentCustomData.character_aspects)
        ? studentCustomData.character_aspects
        : characterAspectsConfig.map((c) => ({
              id: c.id,
              aspect: c.name,
              score: 'Baik',
          }));

    return (
        <div className="min-h-screen bg-slate-100 py-6 text-gray-900 print:bg-white print:p-0 print:py-0 print:text-black">
            <Head
                title={`Rapor ${selectedFormat === 'sekolah' ? 'Standar Sekolah' : 'Standar Nasional'} - ${student.name} (${selectedPaper})`}
            />

            {/* DYNAMIC CSS PRINT ENGINE RULES */}
            <style>{`
                @page {
                    size: ${selectedPaper === 'F4' ? '215mm 330mm' : '210mm 297mm'};
                    margin: 12mm 15mm 15mm 15mm;
                }
                @media print {
                    body {
                        -webkit-print-color-adjust: exact !important;
                        print-color-adjust: exact !important;
                        background: white !important;
                    }
                    .no-print {
                        display: none !important;
                    }
                    .print-page {
                        box-shadow: none !important;
                        padding: 0 !important;
                        margin: 0 !important;
                        border: none !important;
                        max-width: 100% !important;
                        width: 100% !important;
                    }
                    .break-inside-avoid {
                        break-inside: avoid !important;
                        page-break-inside: avoid !important;
                    }
                }
            `}</style>

            {/* FLOATING ACTION TOOLBAR (HIDDEN IN PRINT) */}
            <div className="max-w-5xl mx-auto mb-6 px-4 no-print flex flex-wrap items-center justify-between gap-4">
                <Link
                    href={route('report-cards.index', {
                        class_id: schoolClass?.id,
                        semester_id: semester?.id,
                    })}
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-gray-700 bg-white rounded-xl border border-gray-200 shadow-sm hover:bg-gray-50 transition-colors"
                >
                    ← Kembali ke Monitoring Rapor
                </Link>

                <div className="flex flex-wrap items-center gap-3">
                    {/* FORMAT SWITCHER */}
                    <div className="flex items-center bg-white p-1 rounded-xl border border-gray-200 shadow-sm">
                        <button
                            type="button"
                            onClick={() => setSelectedFormat('nasional')}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                                selectedFormat === 'nasional'
                                    ? 'bg-[#005A9C] text-white shadow-sm'
                                    : 'text-gray-600 hover:text-gray-900'
                            }`}
                        >
                            Standar Nasional
                        </button>
                        <button
                            type="button"
                            onClick={() => setSelectedFormat('sekolah')}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                                selectedFormat === 'sekolah'
                                    ? 'bg-emerald-600 text-white shadow-sm'
                                    : 'text-gray-600 hover:text-gray-900'
                            }`}
                        >
                            Standar Sekolah
                        </button>
                    </div>

                    {/* PAPER SIZE SWITCHER */}
                    <div className="flex items-center bg-white p-1 rounded-xl border border-gray-200 shadow-sm">
                        <button
                            type="button"
                            onClick={() => setSelectedPaper('A4')}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                                selectedPaper === 'A4'
                                    ? 'bg-indigo-600 text-white shadow-sm'
                                    : 'text-gray-600 hover:text-gray-900'
                            }`}
                        >
                            Kertas A4 (210×297)
                        </button>
                        <button
                            type="button"
                            onClick={() => setSelectedPaper('F4')}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                                selectedPaper === 'F4'
                                    ? 'bg-indigo-600 text-white shadow-sm'
                                    : 'text-gray-600 hover:text-gray-900'
                            }`}
                        >
                            Kertas F4 / Folio (215×330)
                        </button>
                    </div>

                    {/* SNAPSHOT LOCK */}
                    {report?.is_locked || is_snapshot ? (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
                            <IconLock className="w-3.5 h-3.5" /> Arsip Terkunci (Snapshot)
                        </span>
                    ) : (
                        <button
                            type="button"
                            onClick={handleLockSnapshot}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold hover:bg-amber-100 transition-colors"
                        >
                            <IconLock className="w-3.5 h-3.5" /> Kunci Snapshot
                        </button>
                    )}

                    {/* PRINT TRIGGER */}
                    <button
                        type="button"
                        onClick={handlePrint}
                        className="inline-flex items-center gap-2 px-5 py-2 text-xs font-bold text-white bg-[#005A9C] hover:bg-[#00487c] rounded-xl shadow-md transition-all active:scale-95"
                    >
                        <IconPrinter className="w-4 h-4" /> Cetak Rapor / Simpan PDF
                    </button>
                </div>
            </div>

            {/* PRINTABLE SHEET CONTAINER */}
            <div className="print-page max-w-4xl mx-auto bg-white p-8 sm:p-12 shadow-xl rounded-2xl print:shadow-none print:rounded-none print:p-0 print:max-w-full">
                
                {/* 1. KOP SURAT SEKOLAH RESMI */}
                <div className="border-b-4 border-double border-gray-900 pb-3 mb-5 flex items-center justify-between text-center sm:text-left">
                    <div className="flex items-center gap-4 w-full">
                        <div className="h-16 w-16 rounded-xl bg-[#005A9C] text-white flex items-center justify-center font-black text-2xl tracking-wider shadow-sm flex-shrink-0">
                            HS
                        </div>
                        <div className="flex-1 text-center">
                            <h1 className="text-xl sm:text-2xl font-black uppercase tracking-wide text-gray-950 leading-tight">
                                {schoolName}
                            </h1>
                            <p className="text-xs sm:text-sm text-gray-700 font-bold mt-0.5">
                                NPSN: {schoolNpsn} • Status: Terakreditasi A • {selectedFormat === 'sekolah' ? 'Kurikulum Khas Habibie School' : 'Kurikulum Merdeka'}
                            </p>
                            <p className="text-[11px] text-gray-500 mt-0.5">
                                {schoolAddress} | Telp: {schoolPhone} | Email: {schoolEmail}
                            </p>
                        </div>
                    </div>
                </div>

                {/* JUDUL RAPOR */}
                <div className="text-center mb-5">
                    <h2 className="text-base sm:text-lg font-black uppercase tracking-wider text-gray-900 border-b-2 border-gray-800 inline-block pb-0.5">
                        {selectedFormat === 'sekolah'
                            ? 'Laporan Capaian Karakter & Hasil Belajar Siswa'
                            : 'Laporan Capaian Pembelajaran Peserta Didik'}
                    </h2>
                    <div className="text-xs text-gray-500 font-semibold mt-1">
                        {selectedFormat === 'sekolah' ? 'Format Standar Institusi Sekolah' : 'Standar Resmi Kurikulum Merdeka Kemdikbudristek'}
                    </div>
                </div>

                {/* 2. IDENTITAS SISWA & ROMBEL */}
                <div className="grid grid-cols-2 gap-4 text-xs mb-5 bg-gray-50 p-4 rounded-xl border border-gray-200 print:bg-transparent print:border print:border-gray-300 print:p-3">
                    <div className="space-y-1.5">
                        <div className="grid grid-cols-3">
                            <span className="text-gray-500 font-semibold">Nama Siswa</span>
                            <span className="col-span-2 font-bold text-gray-900">: {student.name}</span>
                        </div>
                        <div className="grid grid-cols-3">
                            <span className="text-gray-500 font-semibold">NISN / NIS</span>
                            <span className="col-span-2 font-mono text-gray-800">: {student.nisn || '-'} / {student.nis || '-'}</span>
                        </div>
                        <div className="grid grid-cols-3">
                            <span className="text-gray-500 font-semibold">Kelas / Rombel</span>
                            <span className="col-span-2 font-bold text-gray-900">: {schoolClass?.name || '-'}</span>
                        </div>
                    </div>

                    <div className="space-y-1.5">
                        <div className="grid grid-cols-3">
                            <span className="text-gray-500 font-semibold">Semester</span>
                            <span className="col-span-2 font-bold text-gray-900">: {semester.name}</span>
                        </div>
                        <div className="grid grid-cols-3">
                            <span className="text-gray-500 font-semibold">Tahun Pelajaran</span>
                            <span className="col-span-2 font-bold text-gray-900">: {semester.academic_year?.name || '-'}</span>
                        </div>
                        <div className="grid grid-cols-3">
                            <span className="text-gray-500 font-semibold">Fase / Jalur</span>
                            <span className="col-span-2 font-bold capitalize text-gray-900">: {student.learning_type}</span>
                        </div>
                    </div>
                </div>

                {/* 3. TABEL NILAI AKADEMIK */}
                <div className="mb-5 break-inside-avoid">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-gray-900 mb-2 flex items-center justify-between">
                        <span>A. Nilai Hasil Belajar & Capaian Pembelajaran</span>
                        <span className="text-[11px] text-gray-500 font-normal">KKM Sekolah: 75.0</span>
                    </h3>

                    <table className="w-full text-left text-xs border border-gray-300">
                        <thead className="bg-gray-100 text-gray-800 font-bold border-b border-gray-300 print:bg-gray-200">
                            <tr>
                                <th className="p-2 text-center w-10 border-r border-gray-300">No</th>
                                <th className="p-2 border-r border-gray-300 w-44">Mata Pelajaran</th>
                                <th className="p-2 text-center w-20 border-r border-gray-300">Nilai</th>
                                <th className="p-2 border-r border-gray-300">Capaian Kompetensi Tertinggi</th>
                                <th className="p-2">Capaian Kompetensi yang Perlu Ditingkatkan</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 print:divide-gray-400">
                            {subjects.map((sub, idx) => {
                                const hasScore = sub.final_score !== null && sub.final_score !== undefined;
                                return (
                                    <tr key={sub.subject_id} className="align-top">
                                        <td className="p-2 text-center font-bold text-gray-600 border-r border-gray-200">
                                            {idx + 1}
                                        </td>
                                        <td className="p-2 font-bold text-gray-900 border-r border-gray-200">
                                            {sub.name}
                                            <span className="block text-[10px] text-gray-500 font-mono font-normal">
                                                {sub.code}
                                            </span>
                                        </td>
                                        <td className="p-2 text-center font-black text-sm text-gray-900 border-r border-gray-200">
                                            {hasScore ? sub.final_score : '-'}
                                        </td>
                                        <td
                                            className={`p-2 text-[11px] leading-relaxed text-gray-800 border-r border-gray-200 ${
                                                !hasScore || !sub.competence_achieved || sub.competence_achieved === '-'
                                                    ? 'text-center font-bold text-gray-500'
                                                    : ''
                                            }`}
                                        >
                                            {hasScore ? (sub.competence_achieved || '-') : '-'}
                                        </td>
                                        <td
                                            className={`p-2 text-[11px] leading-relaxed text-gray-800 ${
                                                !hasScore || !sub.competence_improved || sub.competence_improved === '-'
                                                    ? 'text-center font-bold text-gray-500'
                                                    : ''
                                            }`}
                                        >
                                            {hasScore ? (sub.competence_improved || '-') : '-'}
                                        </td>
                                    </tr>
                                );
                            })}
                            <tr className="bg-gray-50 font-bold border-t-2 border-gray-300 print:bg-gray-100">
                                <td colSpan={2} className="p-2 text-right border-r border-gray-300">
                                    Rata-Rata Nilai:
                                </td>
                                <td className="p-2 text-center text-[#005A9C] font-black text-sm border-r border-gray-300">
                                    {overall_average > 0 ? overall_average : '-'}
                                </td>
                                <td colSpan={2} className="p-2 text-[11px] text-gray-600 font-normal">
                                    {overall_average > 0
                                        ? `Rata-rata kumulatif (total nilai dibagi ${subjects.length} seluruh mata pelajaran).`
                                        : 'Nilai mata pelajaran belum terisi.'}
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                {/* KHUSUS FORMAT STANDAR SEKOLAH: ASPEK KARAKTER & TAHFIDZ */}
                {selectedFormat === 'sekolah' && (
                    <div className="mb-5 break-inside-avoid">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-900 mb-2">
                            B. Perkembangan Karakter & Nilai Budaya Habibie School
                        </h3>

                        {/* TAHFIDZ BANNER */}
                        <div className="p-3 bg-emerald-50/70 border border-emerald-300 rounded-lg text-xs mb-3 flex items-center justify-between">
                            <div>
                                <span className="font-bold text-emerald-950">Capaian Tahfidz & Tartil Al-Qur'an:</span>
                                <span className="ml-2 font-medium text-emerald-900">{tahfidzScore}</span>
                            </div>
                            <span className="px-2 py-0.5 rounded bg-emerald-200 text-emerald-950 font-bold text-[10px] uppercase">
                                Mutqin
                            </span>
                        </div>

                        <table className="w-full text-left text-xs border border-gray-300">
                            <thead className="bg-emerald-50 text-emerald-950 font-bold border-b border-gray-300 print:bg-gray-200">
                                <tr>
                                    <th className="p-2 text-center w-10 border-r border-gray-300">No</th>
                                    <th className="p-2 border-r border-gray-300 w-64">Aspek Karakter & Kepribadian</th>
                                    <th className="p-2 text-center w-28 border-r border-gray-300">Predikat</th>
                                    <th className="p-2">Deskripsi Pembiasaan & Keteladanan</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {studentCharacterAspects.map((asp, idx) => (
                                    <tr key={asp.id || idx}>
                                        <td className="p-2 text-center font-bold text-gray-600 border-r border-gray-200">
                                            {idx + 1}
                                        </td>
                                        <td className="p-2 font-bold text-gray-900 border-r border-gray-200">
                                            {asp.aspect}
                                        </td>
                                        <td className="p-2 text-center font-bold text-emerald-800 border-r border-gray-200">
                                            {asp.score || 'Baik'}
                                        </td>
                                        <td className="p-2 text-[11px] text-gray-700">
                                            {asp.score === 'Sangat Baik'
                                                ? 'Menunjukkan konsistensi luar biasa dan menjadi teladan bagi sesama teman dalam aspek ini.'
                                                : asp.score === 'Baik'
                                                ? 'Menunjukkan sikap yang baik dan senantiasa menjaga adab serta ketertiban dengan tertib.'
                                                : 'Mulai menunjukkan perkembangan baik, perlu pendampingan pembiasaan harian yang berkelanjutan.'}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* 4. PRESENSI & EKSTRAKURIKULER */}
                <div className="grid grid-cols-2 gap-4 mb-5 break-inside-avoid">
                    {/* Presensi */}
                    <div>
                        <h3 className="text-xs font-bold uppercase tracking-wider text-gray-900 mb-2">
                            {selectedFormat === 'sekolah' ? 'C.' : 'B.'} Rekapitulasi Presensi Kehadiran
                        </h3>
                        <table className="w-full text-xs border border-gray-300">
                            <thead className="bg-gray-100 text-gray-800 font-bold border-b border-gray-300">
                                <tr>
                                    <th className="p-1.5 text-left border-r border-gray-300">Keterangan</th>
                                    <th className="p-1.5 text-center w-20">Jumlah</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                <tr>
                                    <td className="p-1.5 border-r border-gray-200">Hadir di Sekolah</td>
                                    <td className="p-1.5 text-center font-bold">{attendance_summary.hadir} Hari</td>
                                </tr>
                                <tr>
                                    <td className="p-1.5 border-r border-gray-200">Sakit (S)</td>
                                    <td className="p-1.5 text-center font-bold">{attendance_summary.sakit} Hari</td>
                                </tr>
                                <tr>
                                    <td className="p-1.5 border-r border-gray-200">Izin (I)</td>
                                    <td className="p-1.5 text-center font-bold">{attendance_summary.izin} Hari</td>
                                </tr>
                                <tr>
                                    <td className="p-1.5 border-r border-gray-200">Tanpa Keterangan (A)</td>
                                    <td className="p-1.5 text-center font-bold">{attendance_summary.alpa} Hari</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    {/* Ekstrakurikuler */}
                    <div>
                        <h3 className="text-xs font-bold uppercase tracking-wider text-gray-900 mb-2">
                            {selectedFormat === 'sekolah' ? 'D.' : 'C.'} Kegiatan Ekstrakurikuler
                        </h3>
                        <div className="border border-gray-300 rounded p-2.5 text-xs space-y-2 h-[calc(100%-1.8rem)]">
                            {extracurricular_activities.length > 0 ? (
                                extracurricular_activities.map((ekskul) => (
                                    <div key={ekskul.extracurricular_id} className="border-b border-gray-100 pb-1.5 last:border-none">
                                        <div className="flex justify-between font-bold text-gray-900">
                                            <span>{ekskul.name}</span>
                                            <span className="text-blue-700">Predikat: {ekskul.predicate}</span>
                                        </div>
                                        <p className="text-[10px] text-gray-600 mt-0.5">{ekskul.description}</p>
                                    </div>
                                ))
                            ) : (
                                <p className="text-gray-600 italic text-[11px]">
                                    {report?.extra_curricular_notes || 'Aktif mengikuti kegiatan pengembangan diri sekolah.'}
                                </p>
                            )}
                        </div>
                    </div>
                </div>

                {/* 5. CATATAN WALI KELAS */}
                <div className="mb-6 break-inside-avoid">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-gray-900 mb-2">
                        {selectedFormat === 'sekolah' ? 'E.' : 'D.'} Catatan Wali Kelas
                    </h3>
                    <div className="border border-gray-300 p-3 text-xs text-gray-900 bg-gray-50/40 print:bg-transparent">
                        <p className="leading-relaxed italic font-serif text-[12px]">
                            "{report?.homeroom_notes || 'Tingkatkan terus semangat belajar dan pertahankan akhlak mulia dalam setiap langkah menuntut ilmu.'}"
                        </p>
                    </div>
                </div>

                {/* 6. BLOK TANDA TANGAN 3 KOLOM */}
                <div className="grid grid-cols-3 gap-4 text-center text-xs mt-8 pt-4 break-inside-avoid">
                    {/* Kolom 1: Orang Tua */}
                    <div className="space-y-14">
                        <p>
                            Mengetahui,<br />
                            <strong>Orang Tua / Wali Murid</strong>
                        </p>
                        <p className="border-b border-gray-900 inline-block min-w-[130px] font-bold">
                            ( ......................................... )
                        </p>
                    </div>

                    {/* Kolom 2: Wali Kelas */}
                    <div className="space-y-14">
                        <p>
                            {city}, {signatureDateFormatted}<br />
                            <strong>Wali Kelas</strong>
                        </p>
                        <div>
                            <p className="border-b border-gray-900 inline-block min-w-[150px] font-bold">
                                {schoolClass?.homeroom_teacher?.name || '( Nama Wali Kelas )'}
                            </p>
                            <p className="text-[10px] text-gray-600 mt-0.5">
                                NIP: {schoolClass?.homeroom_teacher?.nip || '-'}
                            </p>
                        </div>
                    </div>

                    {/* Kolom 3: Kepala Sekolah */}
                    <div className="space-y-14">
                        <p>
                            Mengetahui,<br />
                            <strong>Kepala Sekolah</strong>
                        </p>
                        <div>
                            <p className="border-b border-gray-900 inline-block min-w-[150px] font-bold">
                                {principal?.name || settings?.school_identity?.headmaster_name || 'Dr. H. Sulaiman, M.Pd'}
                            </p>
                            <p className="text-[10px] text-gray-600 mt-0.5">
                                NIP: {principal?.nip || settings?.school_identity?.headmaster_nip || '197505122000031002'}
                            </p>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
}
