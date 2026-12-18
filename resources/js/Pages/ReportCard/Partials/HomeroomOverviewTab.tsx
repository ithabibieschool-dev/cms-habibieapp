import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import {
    ReportCardOverviewData,
    ReportCardOverviewItem,
    ReportCardSettings,
    SchoolClass,
    Semester,
    Subject,
} from '@/types';
import { Link, router } from '@inertiajs/react';
import {
    IconAlertCircle,
    IconCheckCircle,
    IconClock,
    IconEdit,
    IconExternalLink,
    IconFilter,
    IconLock,
    IconPrinter,
    IconSearch,
    IconSparkles,
} from '@/Components/ReportCardIcons';
import React, { useState } from 'react';
import StudentReportDetailModal from './StudentReportDetailModal';

interface Props {
    classes: SchoolClass[];
    semesters: Semester[];
    subjects: Subject[];
    selectedClassId: number;
    selectedSemesterId: number | null;
    overviewData: ReportCardOverviewData | null;
    settings: ReportCardSettings;
}

export default function HomeroomOverviewTab({
    classes,
    semesters,
    subjects,
    selectedClassId,
    selectedSemesterId,
    overviewData,
    settings,
}: Props) {
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft' | 'locked' | 'incomplete'>('all');

    // Modal state for editing student report
    const [selectedStudent, setSelectedStudent] = useState<ReportCardOverviewItem | null>(null);
    const [showEditModal, setShowEditModal] = useState(false);

    // Quick print modal/format state
    const [printFormatStudent, setPrintFormatStudent] = useState<ReportCardOverviewItem | null>(null);

    const handleFilterChange = (classId: number, semesterId: number | null) => {
        router.get(
            route('report-cards.index'),
            {
                class_id: classId,
                semester_id: semesterId ?? undefined,
                tab: 'homeroom',
            },
            {
                preserveState: true,
                preserveScroll: true,
            }
        );
    };

    const students = overviewData?.students || [];

    // Filter students by search and status
    const filteredStudents = students.filter((std) => {
        const matchesSearch =
            std.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            (std.nis && std.nis.includes(searchQuery)) ||
            (std.nisn && std.nisn.includes(searchQuery));

        if (!matchesSearch) return false;

        const isPublished = std.report?.status === 'published';
        const isDraft = std.report?.status === 'draft';
        const isLocked = Boolean(std.report?.is_locked);
        const isIncomplete = (std.filled_subjects_count || 0) < (std.total_subjects_count || 1);

        if (statusFilter === 'published') return isPublished && !isLocked;
        if (statusFilter === 'draft') return isDraft;
        if (statusFilter === 'locked') return isLocked;
        if (statusFilter === 'incomplete') return isIncomplete;

        return true;
    });

    const openEditModal = (item: ReportCardOverviewItem) => {
        setSelectedStudent(item);
        setShowEditModal(true);
    };

    const closeEditModal = () => {
        setShowEditModal(false);
        setSelectedStudent(null);
    };

    const handleQuickPrint = (item: ReportCardOverviewItem, format: 'nasional' | 'sekolah' = 'nasional') => {
        const paper = format === 'sekolah' ? settings.school.default_paper_size : settings.national.default_paper_size;
        const printUrl = route('report-cards.show', {
            student: item.id,
            semester_id: selectedSemesterId,
            format: format,
            paper: paper,
        });
        window.open(printUrl, '_blank');
    };

    const stats = overviewData?.stats;

    return (
        <div className="space-y-6">
            {/* FILTER & SELECTOR */}
            <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-3">
                    <div>
                        <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">
                            Kelas Rombel
                        </label>
                        <select
                            value={selectedClassId}
                            onChange={(e) => handleFilterChange(Number(e.target.value), selectedSemesterId)}
                            className="rounded-xl border-gray-300 text-sm font-semibold focus:border-blue-500 focus:ring-blue-500"
                        >
                            {classes.map((cls) => (
                                <option key={cls.id} value={cls.id}>
                                    {cls.name} ({cls.grade_level?.name || 'Kelas'})
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">
                            Semester
                        </label>
                        <select
                            value={selectedSemesterId || ''}
                            onChange={(e) => handleFilterChange(selectedClassId, Number(e.target.value))}
                            className="rounded-xl border-gray-300 text-sm font-semibold focus:border-blue-500 focus:ring-blue-500"
                        >
                            {semesters.map((sem) => (
                                <option key={sem.id} value={sem.id}>
                                    {sem.name} ({sem.academic_year?.name || ''})
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <div className="relative">
                        <IconSearch className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Cari nama / NIS siswa..."
                            className="pl-9 pr-4 py-2 text-sm rounded-xl border-gray-300 focus:border-blue-500 focus:ring-blue-500 w-56"
                        />
                    </div>
                </div>
            </div>

            {/* STATS STRIP */}
            {stats && (
                <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                    <button
                        type="button"
                        onClick={() => setStatusFilter('all')}
                        className={`p-4 rounded-2xl border text-left transition-all ${
                            statusFilter === 'all'
                                ? 'bg-blue-50 border-blue-600 ring-2 ring-blue-600/20'
                                : 'bg-white border-gray-200 hover:border-gray-300'
                        }`}
                    >
                        <span className="text-xs text-gray-500 font-semibold uppercase block">Total Siswa</span>
                        <span className="text-2xl font-black text-gray-900">{stats.total_students}</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => setStatusFilter('published')}
                        className={`p-4 rounded-2xl border text-left transition-all ${
                            statusFilter === 'published'
                                ? 'bg-emerald-50 border-emerald-600 ring-2 ring-emerald-600/20'
                                : 'bg-white border-gray-200 hover:border-gray-300'
                        }`}
                    >
                        <span className="text-xs text-emerald-700 font-semibold uppercase block">Siap Terbit</span>
                        <span className="text-2xl font-black text-emerald-700">{stats.published}</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => setStatusFilter('draft')}
                        className={`p-4 rounded-2xl border text-left transition-all ${
                            statusFilter === 'draft'
                                ? 'bg-amber-50 border-amber-600 ring-2 ring-amber-600/20'
                                : 'bg-white border-gray-200 hover:border-gray-300'
                        }`}
                    >
                        <span className="text-xs text-amber-700 font-semibold uppercase block">Draf / Menunggu</span>
                        <span className="text-2xl font-black text-amber-700">{stats.draft}</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => setStatusFilter('locked')}
                        className={`p-4 rounded-2xl border text-left transition-all ${
                            statusFilter === 'locked'
                                ? 'bg-purple-50 border-purple-600 ring-2 ring-purple-600/20'
                                : 'bg-white border-gray-200 hover:border-gray-300'
                        }`}
                    >
                        <span className="text-xs text-purple-700 font-semibold uppercase block">Terkunci (Snapshot)</span>
                        <span className="text-2xl font-black text-purple-700">{stats.locked || 0}</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => setStatusFilter('incomplete')}
                        className={`p-4 rounded-2xl border text-left transition-all ${
                            statusFilter === 'incomplete'
                                ? 'bg-rose-50 border-rose-600 ring-2 ring-rose-600/20'
                                : 'bg-white border-gray-200 hover:border-gray-300'
                        }`}
                    >
                        <span className="text-xs text-rose-700 font-semibold uppercase block">Nilai Belum Lengkap</span>
                        <span className="text-2xl font-black text-rose-700">
                            {students.filter((s) => (s.filled_subjects_count || 0) < (s.total_subjects_count || 1)).length}
                        </span>
                    </button>
                </div>
            )}

            {/* STUDENTS MONITORING TABLE */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-50 border-b border-gray-200 text-gray-700 text-xs font-bold uppercase tracking-wider">
                                <th className="py-3.5 px-4 w-12 text-center">No</th>
                                <th className="py-3.5 px-4">Nama Lengkap & NISN</th>
                                <th className="py-3.5 px-4 w-44">Kelengkapan Mapel</th>
                                <th className="py-3.5 px-4 w-40">Catatan Wali Kelas</th>
                                <th className="py-3.5 px-4 w-36">Format Default</th>
                                <th className="py-3.5 px-4 w-32 text-center">Status</th>
                                <th className="py-3.5 px-4 w-48 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 text-sm">
                            {filteredStudents.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="py-12 text-center text-gray-500">
                                        Tidak ada siswa yang sesuai dengan filter.
                                    </td>
                                </tr>
                            ) : (
                                filteredStudents.map((std, idx) => {
                                    const totalSubs = std.total_subjects_count || subjects.length || 1;
                                    const filledSubs = std.filled_subjects_count || 0;
                                    const percent = Math.round((filledSubs / totalSubs) * 100);
                                    const hasNotes = Boolean(std.report?.homeroom_notes);
                                    const isLocked = Boolean(std.report?.is_locked);
                                    const formatType = std.report?.format_type || 'nasional';
                                    const paperSize = std.report?.paper_size || 'A4';
                                    const hasHomeroomChanges = std.subject_grades_map && Object.values(std.subject_grades_map).some((g) => Boolean(g?.updated_by_homeroom));

                                    return (
                                        <tr key={std.id} className="hover:bg-blue-50/20 transition-colors">
                                            <td className="py-3.5 px-4 text-center text-xs font-bold text-gray-500">
                                                {idx + 1}
                                            </td>

                                            <td className="py-3.5 px-4">
                                                <div className="flex items-center gap-2">
                                                    <span className="font-bold text-gray-900">{std.name}</span>
                                                    {hasHomeroomChanges && (
                                                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200" title="Ada nilai atau capaian yang disesuaikan oleh Wali Kelas">
                                                            ✏️ Nilai Disesuaikan
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="flex items-center gap-2 text-xs text-gray-500 mt-0.5">
                                                    <span>NIS: {std.nis || '-'}</span>
                                                    <span>•</span>
                                                    <span>NISN: {std.nisn || '-'}</span>
                                                    <span>•</span>
                                                    <span
                                                        className={`px-1.5 py-0.2 rounded text-[10px] font-bold ${
                                                            std.gender === 'L'
                                                                ? 'bg-blue-100 text-blue-800'
                                                                : 'bg-pink-100 text-pink-800'
                                                        }`}
                                                    >
                                                        {std.gender}
                                                    </span>
                                                </div>
                                            </td>

                                            {/* KELENGKAPAN MAPEL */}
                                            <td className="py-3.5 px-4">
                                                <div className="flex items-center justify-between text-xs mb-1">
                                                    <span className="font-bold text-gray-700">
                                                        {filledSubs}/{totalSubs} Mapel
                                                    </span>
                                                    <span
                                                        className={`font-bold ${
                                                            percent === 100 ? 'text-emerald-600' : 'text-amber-600'
                                                        }`}
                                                    >
                                                        {percent}%
                                                    </span>
                                                </div>
                                                <div className="w-full h-2 rounded-full bg-gray-100 overflow-hidden">
                                                    <div
                                                        className={`h-full transition-all ${
                                                            percent === 100 ? 'bg-emerald-500' : 'bg-amber-500'
                                                        }`}
                                                        style={{ width: `${percent}%` }}
                                                    />
                                                </div>
                                            </td>

                                            {/* CATATAN WALI KELAS */}
                                            <td className="py-3.5 px-4">
                                                {hasNotes ? (
                                                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold">
                                                        <IconCheckCircle className="w-3.5 h-3.5" /> Sudah Diisi
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-gray-100 text-gray-600 text-xs font-semibold">
                                                        <IconClock className="w-3.5 h-3.5" /> Belum Diisi
                                                    </span>
                                                )}
                                            </td>

                                            {/* FORMAT */}
                                            <td className="py-3.5 px-4">
                                                <span
                                                    className={`inline-block px-2.5 py-0.5 rounded-lg text-xs font-bold ${
                                                        formatType === 'sekolah'
                                                            ? 'bg-emerald-100 text-emerald-800'
                                                            : 'bg-blue-100 text-blue-800'
                                                    }`}
                                                >
                                                    {formatType === 'sekolah' ? 'Standar Sekolah' : 'Standar Nasional'}
                                                </span>
                                                <div className="text-[11px] text-gray-500 mt-0.5">Kertas: {paperSize}</div>
                                            </td>

                                            {/* STATUS */}
                                            <td className="py-3.5 px-4 text-center">
                                                {isLocked ? (
                                                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-purple-50 text-purple-700 border border-purple-200 text-xs font-bold">
                                                        <IconLock className="w-3 h-3" /> Terkunci
                                                    </span>
                                                ) : std.report?.status === 'published' ? (
                                                    <span className="inline-block px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">
                                                        Diterbitkan
                                                    </span>
                                                ) : (
                                                    <span className="inline-block px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-xs font-bold">
                                                        Draf
                                                    </span>
                                                )}
                                            </td>

                                            {/* AKSI */}
                                            <td className="py-3.5 px-4 text-right">
                                                <div className="flex items-center justify-end gap-1.5">
                                                    <button
                                                        type="button"
                                                        onClick={() => openEditModal(std)}
                                                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 text-xs font-bold shadow-sm transition-colors"
                                                        title="Tinjau dan sesuaikan nilai / catatan siswa"
                                                    >
                                                        <IconEdit className="w-3.5 h-3.5 text-blue-600" />
                                                        Tinjau
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() => handleQuickPrint(std, formatType)}
                                                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-sm transition-colors"
                                                        title="Buka Laman Cetak Presisi Tinggi"
                                                    >
                                                        <IconPrinter className="w-3.5 h-3.5" />
                                                        Cetak
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* DETAIL / EDIT MODAL */}
            {overviewData?.semester && (
                <StudentReportDetailModal
                    show={showEditModal}
                    onClose={closeEditModal}
                    studentItem={selectedStudent}
                    semester={overviewData.semester}
                    subjects={overviewData?.subjects && overviewData.subjects.length > 0 ? overviewData.subjects : subjects}
                    settings={settings}
                    classId={selectedClassId}
                />
            )}
        </div>
    );
}
