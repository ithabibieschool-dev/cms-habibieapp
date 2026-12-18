import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import {
    ReportCardCharacterAspect,
    ReportCardOverviewItem,
    ReportCardSettings,
    ReportCardSubjectGradeItem,
    Semester,
    Subject,
} from '@/types';
import { router } from '@inertiajs/react';
import {
    IconAlertCircle,
    IconAward,
    IconBook,
    IconCheckCircle,
    IconExternalLink,
    IconFileText,
    IconLock,
    IconPrinter,
    IconSave,
    IconUser,
    IconX,
} from '@/Components/ReportCardIcons';
import React, { useEffect, useState } from 'react';

interface Props {
    show: boolean;
    onClose: () => void;
    studentItem: ReportCardOverviewItem | null;
    semester: Semester;
    subjects: Subject[];
    settings: ReportCardSettings;
    classId: number;
}

export default function StudentReportDetailModal({
    show,
    onClose,
    studentItem,
    semester,
    subjects,
    settings,
    classId,
}: Props) {
    if (!studentItem) return null;

    const report = studentItem.report;
    const isLocked = Boolean(report?.is_locked);

    // Active sub-tab in modal: 'notes' | 'subjects' | 'character' | 'attendance'
    const [activeSubTab, setActiveSubTab] = useState<'notes' | 'subjects' | 'character' | 'attendance'>('subjects');

    // Form state
    const [formatType, setFormatType] = useState<'nasional' | 'sekolah'>(
        report?.format_type || 'nasional'
    );
    const [paperSize, setPaperSize] = useState<'A4' | 'F4'>(
        report?.paper_size || (formatType === 'sekolah' ? settings.school.default_paper_size : settings.national.default_paper_size)
    );
    const [status, setStatus] = useState<'draft' | 'published'>(report?.status || 'published');
    const [issuedDate, setIssuedDate] = useState<string>(
        report?.issued_date || settings.school_identity?.signature_date || new Date().toISOString().split('T')[0]
    );
    const [homeroomNotes, setHomeroomNotes] = useState<string>(report?.homeroom_notes || '');
    const [characterNotes, setCharacterNotes] = useState<string>(report?.character_notes || '');
    const [extraCurricularNotes, setExtraCurricularNotes] = useState<string>(report?.extra_curricular_notes || '');

    // School custom data (Tahfidz, character aspects)
    const [characterAspectsScores, setCharacterAspectsScores] = useState<Record<string, string>>({});
    const [tahfidzNote, setTahfidzNote] = useState<string>('');

    // Attendance data
    const [attendanceData, setAttendanceData] = useState({
        hadir: report?.attendance_data?.hadir ?? 0,
        sakit: report?.attendance_data?.sakit ?? 0,
        izin: report?.attendance_data?.izin ?? 0,
        alpa: report?.attendance_data?.alpa ?? 0,
    });

    // Subject grades editable by homeroom
    const [subjectGrades, setSubjectGrades] = useState<
        Array<{
            subject_id: number;
            subject_name: string;
            subject_code: string;
            final_score: number | null;
            teacher_score?: number | null;
            predicate: string;
            competence_achieved: string;
            competence_improved: string;
            notes: string;
            updated_by_homeroom?: boolean;
            homeroom_change_reason?: string;
        }>
    >([]);

    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        if (studentItem) {
            setFormatType(report?.format_type || 'nasional');
            setPaperSize(report?.paper_size || (report?.format_type === 'sekolah' ? settings.school.default_paper_size : settings.national.default_paper_size));
            setStatus(report?.status || 'published');
            setIssuedDate(report?.issued_date || new Date().toISOString().split('T')[0]);
            setHomeroomNotes(report?.homeroom_notes || '');
            setCharacterNotes(report?.character_notes || '');
            setExtraCurricularNotes(report?.extra_curricular_notes || '');

            // Attendance
            setAttendanceData({
                hadir: report?.attendance_data?.hadir ?? 0,
                sakit: report?.attendance_data?.sakit ?? 0,
                izin: report?.attendance_data?.izin ?? 0,
                alpa: report?.attendance_data?.alpa ?? 0,
            });

            // Character scores & tahfidz
            const custom = report?.school_custom_data || {};
            setTahfidzNote(custom.tahfidz || '');
            const aspectMap: Record<string, string> = {};
            if (Array.isArray(custom.character_aspects)) {
                custom.character_aspects.forEach((item: any) => {
                    if (item.id) aspectMap[item.id] = item.score;
                });
            }
            setCharacterAspectsScores(aspectMap);

            // Populate subject grades map
            const gradesList = subjects.map((sub) => {
                const g = studentItem.subject_grades_map?.[sub.id];
                const finalScore = g?.final_score !== undefined ? g.final_score : null;
                const teacherScore = g?.teacher_score !== undefined && g?.teacher_score !== null ? g.teacher_score : finalScore;

                return {
                    subject_id: sub.id,
                    subject_name: sub.name,
                    subject_code: sub.code,
                    final_score: finalScore,
                    teacher_score: teacherScore,
                    predicate: g?.predicate || (finalScore !== null && finalScore !== undefined ? (finalScore >= 90 ? 'A' : finalScore >= 80 ? 'B' : finalScore >= 75 ? 'C' : 'D') : '-'),
                    competence_achieved: g?.competence_achieved || '',
                    competence_improved: g?.competence_improved || '',
                    notes: g?.notes || '',
                    updated_by_homeroom: Boolean(g?.updated_by_homeroom),
                    homeroom_change_reason: g?.homeroom_change_reason || '',
                };
            });
            setSubjectGrades(gradesList);
        }
    }, [studentItem]);

    const handleSubjectScoreChange = (idx: number, val: string) => {
        const updated = [...subjectGrades];
        const numVal = val === '' ? null : Math.min(100, Math.max(0, parseFloat(val) || 0));
        const item = updated[idx];
        const origTeacherScore = item.teacher_score ?? item.final_score;

        item.final_score = numVal;
        if (numVal !== null) {
            if (numVal >= 90) item.predicate = 'A';
            else if (numVal >= 80) item.predicate = 'B';
            else if (numVal >= 75) item.predicate = 'C';
            else item.predicate = 'D';
        } else {
            item.predicate = '-';
        }

        // Check if modified compared to teacher's original score
        if (origTeacherScore !== null && origTeacherScore !== undefined && numVal !== origTeacherScore) {
            item.updated_by_homeroom = true;
            item.teacher_score = origTeacherScore;
            if (!item.homeroom_change_reason) {
                item.homeroom_change_reason = `Nilai disesuaikan Wali Kelas (${origTeacherScore} → ${numVal})`;
            }
        }

        setSubjectGrades(updated);
    };

    const handleSubjectReasonChange = (idx: number, val: string) => {
        const updated = [...subjectGrades];
        updated[idx].homeroom_change_reason = val;
        setSubjectGrades(updated);
    };

    const handleResetToTeacherScore = (idx: number) => {
        const updated = [...subjectGrades];
        const item = updated[idx];
        const origScore = item.teacher_score ?? null;
        item.final_score = origScore;
        item.updated_by_homeroom = false;
        item.homeroom_change_reason = '';
        if (origScore !== null) {
            if (origScore >= 90) item.predicate = 'A';
            else if (origScore >= 80) item.predicate = 'B';
            else if (origScore >= 75) item.predicate = 'C';
            else item.predicate = 'D';
        } else {
            item.predicate = '-';
        }
        setSubjectGrades(updated);
    };

    const handleSubjectFieldChange = (idx: number, field: 'competence_achieved' | 'competence_improved', val: string) => {
        const updated = [...subjectGrades];
        updated[idx][field] = val;
        setSubjectGrades(updated);
    };

    const handleSaveReport = (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);

        const characterAspectsPayload = settings.school.character_aspects.map((asp) => ({
            id: asp.id,
            aspect: asp.name,
            score: characterAspectsScores[asp.id] || 'Baik',
        }));

        router.post(
            route('report-cards.save-notes'),
            {
                student_id: studentItem.id,
                semester_id: semester.id,
                homeroom_notes: homeroomNotes,
                character_notes: characterNotes,
                extra_curricular_notes: extraCurricularNotes,
                status: status,
                format_type: formatType,
                paper_size: paperSize,
                issued_date: issuedDate,
                attendance_data: attendanceData,
                school_custom_data: {
                    tahfidz: tahfidzNote,
                    character_aspects: characterAspectsPayload,
                },
                subject_grades: subjectGrades.map((sg) => ({
                    subject_id: sg.subject_id,
                    final_score: sg.final_score,
                    teacher_score: sg.teacher_score,
                    predicate: sg.predicate,
                    competence_achieved: sg.competence_achieved,
                    competence_improved: sg.competence_improved,
                    notes: sg.notes,
                    homeroom_change_reason: sg.homeroom_change_reason,
                })),
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setIsSaving(false);
                    onClose();
                },
                onError: () => {
                    setIsSaving(false);
                },
            }
        );
    };

    const handleOpenPrintView = () => {
        const printUrl = route('report-cards.show', {
            student: studentItem.id,
            semester_id: semester.id,
            format: formatType,
            paper: paperSize,
        });
        window.open(printUrl, '_blank');
    };

    return (
        <Modal show={show} onClose={onClose} maxWidth="4xl">
            <div className="flex flex-col max-h-[90vh] bg-white rounded-2xl overflow-hidden">
                {/* MODAL HEADER */}
                <div className="p-5 border-b border-gray-100 bg-gradient-to-r from-blue-900 to-indigo-900 text-white flex items-center justify-between flex-shrink-0">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center font-bold text-lg">
                            {studentItem.name.charAt(0)}
                        </div>
                        <div>
                            <div className="flex items-center gap-2">
                                <h3 className="text-base font-bold leading-tight">{studentItem.name}</h3>
                                {isLocked && (
                                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-[11px] font-bold flex items-center gap-1">
                                        <IconLock className="w-3 h-3" /> Snapshot Terkunci
                                    </span>
                                )}
                            </div>
                            <p className="text-xs text-blue-200">
                                NIS: {studentItem.nis || '-'} • NISN: {studentItem.nisn || '-'} • {semester.name}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={handleOpenPrintView}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/20 hover:bg-white/30 text-white text-xs font-bold transition-colors"
                        >
                            <IconPrinter className="w-4 h-4" /> Cetak / Preview
                        </button>
                        <button
                            type="button"
                            onClick={onClose}
                            className="p-2 text-white/70 hover:text-white rounded-lg hover:bg-white/10 transition-colors"
                        >
                            <IconX className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                {/* MODAL TABS NAVIGATION */}
                <div className="flex border-b border-gray-200 bg-gray-50 px-5 flex-shrink-0">
                    <button
                        type="button"
                        onClick={() => setActiveSubTab('subjects')}
                        className={`py-3 px-4 text-xs font-bold uppercase tracking-wider border-b-2 transition-all flex items-center gap-2 ${
                            activeSubTab === 'subjects'
                                ? 'border-blue-600 text-blue-600 bg-white'
                                : 'border-transparent text-gray-500 hover:text-gray-800'
                        }`}
                    >
                        <IconBook className="w-4 h-4" /> Nilai Mata Pelajaran ({subjectGrades.length})
                    </button>

                    <button
                        type="button"
                        onClick={() => setActiveSubTab('notes')}
                        className={`py-3 px-4 text-xs font-bold uppercase tracking-wider border-b-2 transition-all flex items-center gap-2 ${
                            activeSubTab === 'notes'
                                ? 'border-blue-600 text-blue-600 bg-white'
                                : 'border-transparent text-gray-500 hover:text-gray-800'
                        }`}
                    >
                        <IconFileText className="w-4 h-4" /> Catatan Wali Kelas & Format
                    </button>

                    <button
                        type="button"
                        onClick={() => setActiveSubTab('character')}
                        className={`py-3 px-4 text-xs font-bold uppercase tracking-wider border-b-2 transition-all flex items-center gap-2 ${
                            activeSubTab === 'character'
                                ? 'border-blue-600 text-blue-600 bg-white'
                                : 'border-transparent text-gray-500 hover:text-gray-800'
                        }`}
                    >
                        <IconAward className="w-4 h-4" /> Karakter & Tahfidz (Standar Sekolah)
                    </button>

                    <button
                        type="button"
                        onClick={() => setActiveSubTab('attendance')}
                        className={`py-3 px-4 text-xs font-bold uppercase tracking-wider border-b-2 transition-all flex items-center gap-2 ${
                            activeSubTab === 'attendance'
                                ? 'border-blue-600 text-blue-600 bg-white'
                                : 'border-transparent text-gray-500 hover:text-gray-800'
                        }`}
                    >
                        <IconUser className="w-4 h-4" /> Presensi & Ekskul
                    </button>
                </div>

                {/* MODAL BODY (SCROLLABLE) */}
                <form onSubmit={handleSaveReport} className="flex-1 overflow-y-auto p-6 space-y-6">
                    {/* TAB CONTENT: SUBJECTS */}
                    {activeSubTab === 'subjects' && (
                        <div className="space-y-4">
                            <div className="p-3.5 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-800 flex items-start gap-2.5">
                                <IconAlertCircle className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
                                <div>
                                    <span className="font-bold">Penyesuaian Nilai oleh Wali Kelas:</span> Wali kelas dapat menyesuaikan nilai akhir atau narasi capaian yang diinput oleh guru mapel jika diperlukan evaluasi lanjutan.
                                </div>
                            </div>

                            <div className="border border-gray-200 rounded-xl overflow-hidden">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-gray-50 text-gray-700 text-xs font-bold uppercase">
                                        <tr className="border-b border-gray-200">
                                            <th className="py-2.5 px-3 w-10 text-center">No</th>
                                            <th className="py-2.5 px-3 w-52">Mata Pelajaran & Info</th>
                                            <th className="py-2.5 px-2 w-24 text-center">Nilai</th>
                                            <th className="py-2.5 px-3">Capaian Kompetensi Tertinggi</th>
                                            <th className="py-2.5 px-3">Capaian yang Perlu Ditingkatkan</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100">
                                        {subjectGrades.map((sg, idx) => {
                                            const hasScore = sg.final_score !== null && sg.final_score !== undefined;
                                            const hasOrigTeacherScore = sg.teacher_score !== null && sg.teacher_score !== undefined;
                                            const isChanged = Boolean(sg.updated_by_homeroom);

                                            return (
                                                <tr key={sg.subject_id} className="hover:bg-gray-50/70 align-top">
                                                    <td className="py-2.5 px-3 text-center text-xs font-bold text-gray-500">
                                                        {idx + 1}
                                                    </td>
                                                    <td className="py-2.5 px-3">
                                                        <div className="font-bold text-gray-900">{sg.subject_name}</div>
                                                        <div className="text-[11px] text-gray-500 mb-1.5">Kode: {sg.subject_code}</div>

                                                        {/* Status & Keterangan Perubahan Nilai */}
                                                        {isChanged ? (
                                                            <div className="space-y-1">
                                                                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                                                                    ✏️ Diubah Wali Kelas
                                                                </span>
                                                                {hasOrigTeacherScore && (
                                                                    <div className="text-[11px] text-gray-600">
                                                                        Nilai Asli Guru: <span className="font-bold text-gray-800">{sg.teacher_score}</span>
                                                                    </div>
                                                                )}
                                                                <input
                                                                    type="text"
                                                                    disabled={isLocked}
                                                                    value={sg.homeroom_change_reason || ''}
                                                                    onChange={(e) => handleSubjectReasonChange(idx, e.target.value)}
                                                                    placeholder="Alasan perubahan nilai..."
                                                                    className="w-full text-[11px] px-2 py-1 rounded border border-amber-300 bg-amber-50/50 text-amber-900 focus:border-amber-500 focus:ring-amber-500 placeholder-amber-400"
                                                                    title="Keterangan / alasan perubahan nilai oleh wali kelas"
                                                                />
                                                                {hasOrigTeacherScore && !isLocked && (
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => handleResetToTeacherScore(idx)}
                                                                        className="text-[10px] text-blue-600 hover:text-blue-800 hover:underline block pt-0.5"
                                                                    >
                                                                        ↺ Kembalikan ke nilai asli ({sg.teacher_score})
                                                                    </button>
                                                                )}
                                                            </div>
                                                        ) : hasScore ? (
                                                            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                                                                ✓ Nilai dari Guru Mapel
                                                            </span>
                                                        ) : (
                                                            <span className="inline-block px-1.5 py-0.5 rounded text-[10px] text-gray-400 bg-gray-100">
                                                                Belum diinput guru mapel
                                                            </span>
                                                        )}
                                                    </td>
                                                    <td className="py-2.5 px-2 text-center">
                                                        <input
                                                            type="number"
                                                            min="0"
                                                            max="100"
                                                            step="0.1"
                                                            disabled={isLocked}
                                                            value={sg.final_score ?? ''}
                                                            onChange={(e) => handleSubjectScoreChange(idx, e.target.value)}
                                                            placeholder="-"
                                                            className="w-16 text-center font-bold text-sm rounded-lg border-gray-300 focus:border-blue-500 focus:ring-blue-500 disabled:bg-gray-100"
                                                        />
                                                        {sg.predicate && sg.predicate !== '-' && (
                                                            <div className="text-[10px] font-bold text-gray-500 mt-1">
                                                                Predikat: {sg.predicate}
                                                            </div>
                                                        )}
                                                    </td>
                                                    <td className="py-2.5 px-3">
                                                        <textarea
                                                            rows={3}
                                                            disabled={isLocked}
                                                            value={sg.competence_achieved || ''}
                                                            onChange={(e) =>
                                                                handleSubjectFieldChange(idx, 'competence_achieved', e.target.value)
                                                            }
                                                            placeholder="Capaian tertinggi..."
                                                            className="w-full text-xs rounded-lg border-gray-300 focus:border-blue-500 focus:ring-blue-500 placeholder-gray-400 disabled:bg-gray-100"
                                                        />
                                                    </td>
                                                    <td className="py-2.5 px-3">
                                                        <textarea
                                                            rows={3}
                                                            disabled={isLocked}
                                                            value={sg.competence_improved || ''}
                                                            onChange={(e) =>
                                                                handleSubjectFieldChange(idx, 'competence_improved', e.target.value)
                                                            }
                                                            placeholder="Perlu bimbingan/peningkatan..."
                                                            className="w-full text-xs rounded-lg border-gray-300 focus:border-blue-500 focus:ring-blue-500 placeholder-gray-400 disabled:bg-gray-100"
                                                        />
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {/* TAB CONTENT: NOTES & FORMAT */}
                    {activeSubTab === 'notes' && (
                        <div className="space-y-5">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                                        Format Lembar Rapor
                                    </label>
                                    <div className="grid grid-cols-2 gap-3">
                                        <label
                                            className={`p-3 rounded-xl border cursor-pointer flex items-center gap-2 ${
                                                formatType === 'nasional'
                                                    ? 'border-blue-600 bg-blue-50/50 text-blue-900 ring-2 ring-blue-600/20'
                                                    : 'border-gray-200'
                                            }`}
                                        >
                                            <input
                                                type="radio"
                                                name="m_format"
                                                value="nasional"
                                                checked={formatType === 'nasional'}
                                                onChange={() => setFormatType('nasional')}
                                                className="text-blue-600"
                                            />
                                            <div className="text-xs font-bold">Standar Nasional</div>
                                        </label>

                                        <label
                                            className={`p-3 rounded-xl border cursor-pointer flex items-center gap-2 ${
                                                formatType === 'sekolah'
                                                    ? 'border-emerald-600 bg-emerald-50/50 text-emerald-900 ring-2 ring-emerald-600/20'
                                                    : 'border-gray-200'
                                            }`}
                                        >
                                            <input
                                                type="radio"
                                                name="m_format"
                                                value="sekolah"
                                                checked={formatType === 'sekolah'}
                                                onChange={() => setFormatType('sekolah')}
                                                className="text-emerald-600"
                                            />
                                            <div className="text-xs font-bold">Standar Sekolah</div>
                                        </label>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                                        Ukuran Kertas Cetak
                                    </label>
                                    <div className="grid grid-cols-2 gap-3">
                                        <label
                                            className={`p-3 rounded-xl border cursor-pointer flex items-center gap-2 ${
                                                paperSize === 'A4'
                                                    ? 'border-blue-600 bg-blue-50/50 text-blue-900 ring-2 ring-blue-600/20'
                                                    : 'border-gray-200'
                                            }`}
                                        >
                                            <input
                                                type="radio"
                                                name="m_paper"
                                                value="A4"
                                                checked={paperSize === 'A4'}
                                                onChange={() => setPaperSize('A4')}
                                                className="text-blue-600"
                                            />
                                            <div className="text-xs font-bold">A4 (210×297 mm)</div>
                                        </label>

                                        <label
                                            className={`p-3 rounded-xl border cursor-pointer flex items-center gap-2 ${
                                                paperSize === 'F4'
                                                    ? 'border-blue-600 bg-blue-50/50 text-blue-900 ring-2 ring-blue-600/20'
                                                    : 'border-gray-200'
                                            }`}
                                        >
                                            <input
                                                type="radio"
                                                name="m_paper"
                                                value="F4"
                                                checked={paperSize === 'F4'}
                                                onChange={() => setPaperSize('F4')}
                                                className="text-blue-600"
                                            />
                                            <div className="text-xs font-bold">F4 / Folio (215×330 mm)</div>
                                        </label>
                                    </div>
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                                    Catatan Wali Kelas
                                </label>
                                <textarea
                                    rows={4}
                                    disabled={isLocked}
                                    value={homeroomNotes}
                                    onChange={(e) => setHomeroomNotes(e.target.value)}
                                    placeholder="Tuliskan motivasi, perkembangan karakter, atau apresiasi belajar untuk ananda..."
                                    className="w-full text-sm rounded-xl border-gray-300 focus:border-blue-500 focus:ring-blue-500 disabled:bg-gray-100"
                                />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                                        Tanggal Terbit Rapor
                                    </label>
                                    <input
                                        type="date"
                                        disabled={isLocked}
                                        value={issuedDate}
                                        onChange={(e) => setIssuedDate(e.target.value)}
                                        className="w-full rounded-xl border-gray-300 text-sm focus:border-blue-500 focus:ring-blue-500 disabled:bg-gray-100"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                                        Status Publikasi
                                    </label>
                                    <select
                                        disabled={isLocked}
                                        value={status}
                                        onChange={(e) => setStatus(e.target.value as 'draft' | 'published')}
                                        className="w-full rounded-xl border-gray-300 text-sm focus:border-blue-500 focus:ring-blue-500 font-semibold disabled:bg-gray-100"
                                    >
                                        <option value="published">Diterbitkan (Published / Siap Cetak)</option>
                                        <option value="draft">Draf (Sedang Ditinjau)</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* TAB CONTENT: CHARACTER & TAHFIDZ */}
                    {activeSubTab === 'character' && (
                        <div className="space-y-5">
                            <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800">
                                Nilai aspek karakter ini akan tercetak pada <strong>Rapor Standar Sekolah (Habibie School)</strong>.
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                                    Capaian Tahfidz & Al-Qur'an
                                </label>
                                <input
                                    type="text"
                                    disabled={isLocked}
                                    value={tahfidzNote}
                                    onChange={(e) => setTahfidzNote(e.target.value)}
                                    placeholder="Contoh: Juz 30 (Surah An-Naba s.d An-Nas) predikat Mutqin"
                                    className="w-full rounded-xl border-gray-300 text-sm focus:border-emerald-500 focus:ring-emerald-500 disabled:bg-gray-100"
                                />
                            </div>

                            <div className="space-y-3">
                                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                                    Skor Aspek Karakter & Kepribadian
                                </label>
                                {settings.school.character_aspects.map((asp) => (
                                    <div
                                        key={asp.id}
                                        className="flex items-center justify-between p-3.5 bg-gray-50 rounded-xl border border-gray-200 gap-4"
                                    >
                                        <div>
                                            <div className="font-bold text-sm text-gray-900">{asp.name}</div>
                                            {asp.description && (
                                                <div className="text-xs text-gray-500">{asp.description}</div>
                                            )}
                                        </div>

                                        <select
                                            disabled={isLocked}
                                            value={characterAspectsScores[asp.id] || 'Baik'}
                                            onChange={(e) =>
                                                setCharacterAspectsScores({
                                                    ...characterAspectsScores,
                                                    [asp.id]: e.target.value,
                                                })
                                            }
                                            className="rounded-xl border-gray-300 text-sm font-semibold text-gray-800 focus:border-emerald-500 focus:ring-emerald-500"
                                        >
                                            {settings.school.scale_options.map((opt) => (
                                                <option key={opt} value={opt}>
                                                    {opt}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* TAB CONTENT: ATTENDANCE & EXTRACURRICULAR */}
                    {activeSubTab === 'attendance' && (
                        <div className="space-y-5">
                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-3">
                                    Rekapitulasi Kehadiran (Semester Ini)
                                </label>
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                    <div className="p-4 rounded-xl border border-gray-200 bg-gray-50">
                                        <span className="text-xs text-gray-500 block font-semibold">Hadir (Hari)</span>
                                        <input
                                            type="number"
                                            min="0"
                                            disabled={isLocked}
                                            value={attendanceData.hadir}
                                            onChange={(e) =>
                                                setAttendanceData({
                                                    ...attendanceData,
                                                    hadir: Number(e.target.value) || 0,
                                                })
                                            }
                                            className="w-full mt-1 rounded-xl border-gray-300 text-base font-bold text-center"
                                        />
                                    </div>

                                    <div className="p-4 rounded-xl border border-gray-200 bg-gray-50">
                                        <span className="text-xs text-amber-700 block font-semibold">Sakit (Hari)</span>
                                        <input
                                            type="number"
                                            min="0"
                                            disabled={isLocked}
                                            value={attendanceData.sakit}
                                            onChange={(e) =>
                                                setAttendanceData({
                                                    ...attendanceData,
                                                    sakit: Number(e.target.value) || 0,
                                                })
                                            }
                                            className="w-full mt-1 rounded-xl border-gray-300 text-base font-bold text-center"
                                        />
                                    </div>

                                    <div className="p-4 rounded-xl border border-gray-200 bg-gray-50">
                                        <span className="text-xs text-blue-700 block font-semibold">Izin (Hari)</span>
                                        <input
                                            type="number"
                                            min="0"
                                            disabled={isLocked}
                                            value={attendanceData.izin}
                                            onChange={(e) =>
                                                setAttendanceData({
                                                    ...attendanceData,
                                                    izin: Number(e.target.value) || 0,
                                                })
                                            }
                                            className="w-full mt-1 rounded-xl border-gray-300 text-base font-bold text-center"
                                        />
                                    </div>

                                    <div className="p-4 rounded-xl border border-gray-200 bg-gray-50">
                                        <span className="text-xs text-red-700 block font-semibold">Tanpa Ket. / Alpa</span>
                                        <input
                                            type="number"
                                            min="0"
                                            disabled={isLocked}
                                            value={attendanceData.alpa}
                                            onChange={(e) =>
                                                setAttendanceData({
                                                    ...attendanceData,
                                                    alpa: Number(e.target.value) || 0,
                                                })
                                            }
                                            className="w-full mt-1 rounded-xl border-gray-300 text-base font-bold text-center"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                                    Catatan Tambahan Ekstrakurikuler
                                </label>
                                <textarea
                                    rows={3}
                                    disabled={isLocked}
                                    value={extraCurricularNotes}
                                    onChange={(e) => setExtraCurricularNotes(e.target.value)}
                                    placeholder="Catatan prestasi ekstrakurikuler jika ada..."
                                    className="w-full text-sm rounded-xl border-gray-300 focus:border-blue-500 focus:ring-blue-500 disabled:bg-gray-100"
                                />
                            </div>
                        </div>
                    )}

                    {/* MODAL FOOTER */}
                    <div className="pt-4 border-t border-gray-200 flex items-center justify-between">
                        <SecondaryButton type="button" onClick={onClose}>
                            Tutup
                        </SecondaryButton>

                        <div className="flex items-center gap-3">
                            <button
                                type="button"
                                onClick={handleOpenPrintView}
                                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-gray-300 bg-white hover:bg-gray-50 text-gray-700 text-sm font-semibold shadow-sm transition-colors"
                            >
                                <IconExternalLink className="w-4 h-4" /> Buka Laman Cetak
                            </button>

                            {!isLocked && (
                                <PrimaryButton
                                    type="submit"
                                    disabled={isSaving}
                                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#005A9C] hover:bg-[#00487c] text-white rounded-xl text-sm font-bold shadow-md shadow-blue-900/10"
                                >
                                    <IconSave className="w-4 h-4" />
                                    {isSaving ? 'Menyimpan...' : 'Simpan Rapor Siswa'}
                                </PrimaryButton>
                            )}
                        </div>
                    </div>
                </form>
            </div>
        </Modal>
    );
}
