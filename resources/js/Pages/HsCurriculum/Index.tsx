import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { PageProps } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import CurriculumAssignmentBuilder, {
    AssignmentItem,
    CurriculumCatalog,
} from './Partials/CurriculumAssignmentBuilder';
import HsActionPanel, { StudentAssignmentWithAction } from './Partials/HsActionPanel';
import HsCurriculumPreviewPanel from './Partials/HsCurriculumPreviewPanel';
import HsMindMapModal from './Partials/HsMindMapModal';

interface StudentItem {
    id: number;
    nisn?: string | null;
    name: string;
    gender?: string | null;
    learning_type?: string | null;
    grade_level_name?: string | null;
    assignments: StudentAssignmentWithAction[];
}

interface ClassItem {
    id: number;
    name: string;
    branch_name?: string | null;
    grade_level_name?: string | null;
    homeroom_teacher_name?: string | null;
    default_assignments: AssignmentItem[];
    students: StudentItem[];
}

interface AcademicYearOption {
    id: number;
    name: string;
    is_active: boolean;
}

interface Props {
    classes: ClassItem[];
    academicYears: AcademicYearOption[];
    selectedAcademicYearId: number;
    isFullAccess: boolean;
    catalog: CurriculumCatalog;
}

export default function HsCurriculumIndex({
    classes,
    academicYears,
    selectedAcademicYearId,
    isFullAccess,
    catalog,
}: Props) {
    const { flash } = usePage<PageProps>().props;
    const [dismissFlash, setDismissFlash] = useState(false);

    const [selectedClassId, setSelectedClassId] = useState<number | ''>(classes[0]?.id ?? '');
    const [studentSearch, setStudentSearch] = useState('');
    const [selectedStudentId, setSelectedStudentId] = useState<number | null>(
        classes[0]?.students[0]?.id ?? null
    );
    const [activeDetailTab, setActiveDetailTab] = useState<'curriculum' | 'action' | 'preview'>('curriculum');

    // Draft assignments untuk siswa terpilih
    const [draftAssignments, setDraftAssignments] = useState<AssignmentItem[]>([]);
    const [isSaving, setIsSaving] = useState(false);
    const [mobileStudentListOpen, setMobileStudentListOpen] = useState(false);
    const detailPanelRef = useRef<HTMLDivElement | null>(null);

    // Modal Default Kelas
    const [showClassDefaultModal, setShowClassDefaultModal] = useState(false);
    const [showMindMapModal, setShowMindMapModal] = useState(false);
    const [classDefaultDraft, setClassDefaultDraft] = useState<AssignmentItem[]>([]);
    const [classApplyMode, setClassApplyMode] = useState<'missing_only' | 'none' | 'overwrite'>('missing_only');
    const [isSavingClassDefault, setIsSavingClassDefault] = useState(false);

    useEffect(() => {
        if (!classes.some((c) => c.id === selectedClassId)) {
            const firstClass = classes[0];
            setSelectedClassId(firstClass?.id ?? '');
            setSelectedStudentId(firstClass?.students[0]?.id ?? null);
        }
    }, [classes, selectedClassId]);

    const currentClass = useMemo(
        () => classes.find((c) => c.id === selectedClassId) ?? null,
        [classes, selectedClassId]
    );

    const filteredStudents = useMemo(() => {
        if (!currentClass) return [];
        const q = studentSearch.trim().toLowerCase();
        if (!q) return currentClass.students;
        return currentClass.students.filter(
            (s) =>
                s.name.toLowerCase().includes(q) ||
                (s.nisn && s.nisn.toLowerCase().includes(q))
        );
    }, [currentClass, studentSearch]);

    const selectedStudent = useMemo(() => {
        if (!currentClass) return null;
        return currentClass.students.find((s) => s.id === selectedStudentId) ?? null;
    }, [currentClass, selectedStudentId]);

    useEffect(() => {
        if (selectedStudent) {
            setDraftAssignments(
                selectedStudent.assignments.map((a) => ({
                    ...a,
                    topic_ids: [...a.topic_ids],
                }))
            );
        } else {
            setDraftAssignments([]);
        }
    }, [selectedStudent]);

    const serializeAssignments = (items: AssignmentItem[]) =>
        JSON.stringify(
            items.map((a) => ({
                subject_id: a.subject_id,
                notes: a.notes || '',
                topic_ids: [...a.topic_ids].sort((x, y) => x - y),
            }))
        );

    const hasUnsavedChanges = useMemo(() => {
        if (!selectedStudent) return false;
        return serializeAssignments(draftAssignments) !== serializeAssignments(selectedStudent.assignments);
    }, [draftAssignments, selectedStudent]);

    const handleYearChange = (yearId: number) => {
        router.get(
            route('hs-curriculum.index'),
            { academic_year_id: yearId },
            { preserveState: false }
        );
    };

    const handleClassSelect = (cls: ClassItem) => {
        if (
            hasUnsavedChanges &&
            !confirm('Ada perubahan pemetaan yang belum disimpan. Pindah ke kelas lain tanpa menyimpan?')
        ) {
            return;
        }
        setSelectedClassId(cls.id);
        setSelectedStudentId(cls.students[0]?.id ?? null);
        setMobileStudentListOpen(false);
    };

    const handleStudentSelect = (studentId: number) => {
        if (studentId === selectedStudentId) {
            setMobileStudentListOpen(false);
            return;
        }
        if (
            hasUnsavedChanges &&
            !confirm('Ada perubahan pemetaan yang belum disimpan untuk murid ini. Pindah murid tanpa menyimpan?')
        ) {
            return;
        }
        setSelectedStudentId(studentId);
        setMobileStudentListOpen(false);
        if (typeof window !== 'undefined' && window.innerWidth < 1024) {
            setTimeout(() => {
                detailPanelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 60);
        }
    };

    const openClassDefaultModal = () => {
        if (!currentClass) return;
        setClassDefaultDraft(
            (currentClass.default_assignments || []).map((a) => ({
                ...a,
                topic_ids: [...a.topic_ids],
            }))
        );
        setClassApplyMode('missing_only');
        setShowClassDefaultModal(true);
    };

    const handleSaveClassDefault = () => {
        if (!currentClass || !selectedAcademicYearId) return;
        setIsSavingClassDefault(true);
        setDismissFlash(false);

        router.put(
            route('hs-curriculum.classes.default.sync', currentClass.id),
            {
                academic_year_id: selectedAcademicYearId,
                apply_mode: classApplyMode,
                assignments: classDefaultDraft.map((a) => ({
                    curriculum_id: a.curriculum_id,
                    curriculum_category_id: a.curriculum_category_id,
                    subject_category_id: a.subject_category_id,
                    subject_id: a.subject_id,
                    notes: a.notes || null,
                    topic_ids: a.topic_ids,
                })),
            },
            {
                preserveScroll: true,
                onSuccess: () => setShowClassDefaultModal(false),
                onFinish: () => setIsSavingClassDefault(false),
            }
        );
    };

    const handleCopyFromClassDefault = () => {
        if (!currentClass || !currentClass.default_assignments.length) return;
        setDraftAssignments(
            currentClass.default_assignments.map((a) => ({
                ...a,
                id: undefined,
                topic_ids: [...a.topic_ids],
            }))
        );
    };

    const handleSaveStudentMapping = () => {
        if (!selectedStudent || !selectedAcademicYearId) return;
        setIsSaving(true);
        setDismissFlash(false);

        router.put(
            route('hs-curriculum.students.sync', selectedStudent.id),
            {
                academic_year_id: selectedAcademicYearId,
                assignments: draftAssignments.map((a) => ({
                    curriculum_id: a.curriculum_id,
                    curriculum_category_id: a.curriculum_category_id,
                    subject_category_id: a.subject_category_id,
                    subject_id: a.subject_id,
                    notes: a.notes || null,
                    topic_ids: a.topic_ids,
                })),
            },
            {
                preserveScroll: true,
                onFinish: () => setIsSaving(false),
            }
        );
    };

    const classDefaultTopicCount = useMemo(() => {
        if (!currentClass) return 0;
        return currentClass.default_assignments.reduce((acc, a) => acc + a.topic_ids.length, 0);
    }, [currentClass]);

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-start sm:items-center gap-3">
                        <Link
                            href={route('dashboard')}
                            className="inline-flex items-center justify-center gap-1 rounded-xl border border-line-subtle bg-white px-3 py-2 min-h-[44px] sm:min-h-[38px] text-xs font-semibold text-ink-main hover:bg-brand-light hover:text-brand-primary transition shrink-0"
                        >
                            &larr; <span className="hidden sm:inline">Kembali</span>
                        </Link>
                        <div>
                            <div className="flex flex-wrap items-center gap-2">
                                <h2 className="text-lg sm:text-xl font-bold text-ink-main">
                                    HS Curriculum &amp; Action
                                </h2>
                                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                                    {isFullAccess ? 'Akses Penuh TU' : 'Wali Kelas'}
                                </span>
                            </div>
                            <p className="text-xs text-ink-muted mt-0.5">
                                Atur default kurikulum kelas lalu sesuaikan pemetaan mapel &amp; topik belajar per siswa.
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-2">
                        <label htmlFor="academic_year_filter" className="text-xs font-semibold text-ink-muted shrink-0">
                            Tahun Ajaran:
                        </label>
                        <select
                            id="academic_year_filter"
                            value={selectedAcademicYearId}
                            onChange={(e) => handleYearChange(Number(e.target.value))}
                            className="w-full sm:w-auto rounded-xl border-slate-300 text-base sm:text-xs min-h-[44px] sm:min-h-[38px] font-medium text-ink-main shadow-2xs focus:border-brand-primary focus:ring-brand-primary"
                        >
                            {academicYears.map((ay) => (
                                <option key={ay.id} value={ay.id}>
                                    {ay.name} {ay.is_active ? '(Aktif)' : ''}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>
            }
        >
            <Head title="HS Curriculum & Action" />

            <div className="py-4 sm:py-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4 sm:space-y-5">
                {flash?.success && !dismissFlash && (
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800 flex items-center justify-between">
                        <span>{flash.success}</span>
                        <button
                            type="button"
                            onClick={() => setDismissFlash(true)}
                            className="text-emerald-700 hover:text-emerald-950 font-bold ml-4 p-1"
                        >
                            ✕
                        </button>
                    </div>
                )}

                {classes.length === 0 ? (
                    <div className="rounded-2xl border border-line-subtle bg-white p-8 sm:p-10 text-center space-y-3 shadow-2xs">
                        <div className="mx-auto w-12 h-12 rounded-2xl bg-brand-light text-brand-primary flex items-center justify-center">
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                            </svg>
                        </div>
                        <h3 className="text-base font-bold text-ink-main">
                            Belum Ada Kelas Wali yang Terdaftar
                        </h3>
                        <p className="text-xs text-ink-muted max-w-md mx-auto">
                            {isFullAccess
                                ? 'Belum ada rombongan belajar pada tahun ajaran yang dipilih.'
                                : 'Akun Anda belum ditugaskan sebagai wali kelas pada tahun ajaran yang dipilih. Hubungi Kepala TU / Bagian Akademik untuk penugasan wali kelas.'}
                        </p>
                    </div>
                ) : (
                    <>
                        {/* Pilihan Kelas Wali / Daftar Kelas */}
                        <div className="flex items-center gap-2 overflow-x-auto pb-1">
                            {classes.map((cls) => {
                                const isActive = cls.id === selectedClassId;
                                return (
                                    <button
                                        key={cls.id}
                                        type="button"
                                        onClick={() => handleClassSelect(cls)}
                                        className={`shrink-0 px-3.5 py-2 min-h-[44px] sm:min-h-[38px] rounded-xl border text-xs font-semibold transition flex items-center gap-2 ${
                                            isActive
                                                ? 'bg-brand-primary text-white border-brand-primary shadow-xs'
                                                : 'bg-white text-ink-main border-line-subtle hover:border-brand-primary/50 hover:bg-slate-50'
                                        }`}
                                    >
                                        <span>{cls.name}</span>
                                        <span
                                            className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                                                isActive
                                                    ? 'bg-white/20 text-white'
                                                    : 'bg-slate-100 text-ink-muted'
                                            }`}
                                        >
                                            {cls.students.length} Siswa
                                        </span>
                                    </button>
                                );
                            })}
                        </div>

                        {/* Banner Default HS Curriculum Kelas */}
                        {currentClass && (
                            <div className="rounded-2xl border border-brand-sky bg-brand-light/50 px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                <div className="flex items-start gap-3">
                                    <span className="hidden sm:flex p-2.5 rounded-xl bg-white text-brand-primary border border-brand-sky shrink-0">
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                                        </svg>
                                    </span>
                                    <div className="space-y-0.5">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span className="text-xs font-bold text-ink-main">
                                                Default HS Curriculum Kelas {currentClass.name}
                                            </span>
                                            <span
                                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                                    currentClass.default_assignments.length > 0
                                                        ? 'bg-brand-light text-brand-primary border border-brand-sky'
                                                        : 'bg-white text-ink-muted border border-line-subtle'
                                                }`}
                                            >
                                                {currentClass.default_assignments.length > 0
                                                    ? `${currentClass.default_assignments.length} Mapel • ${classDefaultTopicCount} Topik`
                                                    : 'Belum diatur'}
                                            </span>
                                        </div>
                                        <p className="text-[11px] text-ink-muted">
                                            Atur template mapel &amp; topik default untuk kelas ini agar bisa langsung diterapkan ke siswa.
                                        </p>
                                    </div>
                                </div>

                                <SecondaryButton
                                    type="button"
                                    onClick={openClassDefaultModal}
                                    className="w-full sm:w-auto justify-center min-h-[44px] sm:min-h-[38px] text-xs shrink-0"
                                >
                                    Atur Default Kelas
                                </SecondaryButton>
                            </div>
                        )}

                        {/* Mobile Quick Student Bar (< lg) */}
                        {currentClass && (
                            <div className="lg:hidden rounded-2xl border border-line-subtle bg-white p-3.5 shadow-2xs flex items-center justify-between gap-3">
                                <div className="min-w-0">
                                    <div className="text-[10px] font-bold uppercase tracking-wider text-ink-muted">
                                        Murid Aktif ({currentClass.students.length} siswa)
                                    </div>
                                    <div className="text-sm font-bold text-ink-main truncate">
                                        {selectedStudent ? selectedStudent.name : 'Pilih murid...'}
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setMobileStudentListOpen((v) => !v)}
                                    className="shrink-0 px-3.5 py-2 min-h-[42px] rounded-xl bg-brand-light text-brand-primary border border-brand-sky text-xs font-bold hover:bg-brand-sky/40 transition"
                                >
                                    {mobileStudentListOpen ? 'Tutup Daftar' : 'Ganti Murid'}
                                </button>
                            </div>
                        )}

                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-start">
                            {/* Panel Kiri: Daftar Siswa (Collapsible di mobile, selalu tampil di desktop) */}
                            <div className={`${mobileStudentListOpen ? 'block' : 'hidden'} lg:block lg:col-span-4 rounded-2xl border border-line-subtle bg-white shadow-2xs overflow-hidden`}>
                                <div className="p-4 border-b border-line-subtle space-y-2.5">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <h3 className="text-sm font-bold text-ink-main">
                                                Daftar Murid &mdash; {currentClass?.name}
                                            </h3>
                                            <p className="text-[11px] text-ink-muted">
                                                Wali Kelas: {currentClass?.homeroom_teacher_name || '-'}
                                            </p>
                                        </div>
                                        <span className="text-[11px] font-bold text-ink-muted">
                                            {filteredStudents.length} murid
                                        </span>
                                    </div>
                                    <input
                                        type="text"
                                        value={studentSearch}
                                        onChange={(e) => setStudentSearch(e.target.value)}
                                        placeholder="Cari nama atau NISN siswa..."
                                        className="w-full rounded-xl border-slate-300 text-base sm:text-xs min-h-[44px] sm:min-h-[38px] focus:border-brand-primary focus:ring-brand-primary"
                                    />
                                </div>

                                <div className="divide-y divide-line-subtle max-h-[60vh] lg:max-h-[560px] overflow-y-auto">
                                    {filteredStudents.length === 0 ? (
                                        <div className="p-6 text-center text-xs text-ink-muted">
                                            Tidak ada siswa yang sesuai pencarian.
                                        </div>
                                    ) : (
                                        filteredStudents.map((student) => {
                                            const isSelected = student.id === selectedStudentId;
                                            const totalSubjects = student.assignments.length;
                                            const totalTopics = student.assignments.reduce(
                                                (acc, a) => acc + a.topic_ids.length,
                                                0
                                            );
                                            const totalActionModules = student.assignments.reduce(
                                                (acc, a) => acc + (a.action_modules?.length ?? 0),
                                                0
                                            );
                                            return (
                                                <button
                                                    key={student.id}
                                                    type="button"
                                                    onClick={() => handleStudentSelect(student.id)}
                                                    className={`w-full text-left px-4 py-3 min-h-[56px] transition flex items-center justify-between gap-2 ${
                                                        isSelected
                                                            ? 'bg-brand-light/80 border-l-4 border-l-brand-primary'
                                                            : 'hover:bg-slate-50'
                                                    }`}
                                                >
                                                    <div className="min-w-0">
                                                        <p className="text-xs font-bold text-ink-main truncate">
                                                            {student.name}
                                                        </p>
                                                        <p className="text-[11px] text-ink-muted truncate">
                                                            NISN: {student.nisn || '-'}
                                                            {student.grade_level_name ? ` • ${student.grade_level_name}` : ''}
                                                        </p>
                                                    </div>
                                                    <span
                                                        className={`shrink-0 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                                            totalSubjects > 0
                                                                ? 'bg-emerald-100 text-emerald-800'
                                                                : 'bg-slate-100 text-ink-muted'
                                                        }`}
                                                    >
                                                        {totalSubjects > 0
                                                            ? `${totalSubjects} Mapel • ${totalTopics} Topik${totalActionModules > 0 ? ` • ${totalActionModules} Modul` : ''}`
                                                            : 'Belum diatur'}
                                                    </span>
                                                </button>
                                            );
                                        })
                                    )}
                                </div>
                            </div>

                            {/* Panel Kanan: Pengaturan HS Curriculum & Action */}
                            <div
                                ref={detailPanelRef}
                                className="lg:col-span-8 rounded-2xl border border-line-subtle bg-white shadow-2xs overflow-hidden"
                            >
                                {!selectedStudent ? (
                                    <div className="p-10 text-center text-xs text-ink-muted">
                                        Pilih salah satu murid untuk mengatur HS Curriculum &amp; Action.
                                    </div>
                                ) : (
                                    <div className="divide-y divide-line-subtle">
                                        <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/60">
                                            <div>
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <h3 className="text-base font-bold text-ink-main">
                                                        {selectedStudent.name}
                                                    </h3>
                                                    {hasUnsavedChanges && activeDetailTab === 'curriculum' && (
                                                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                                                            Perubahan belum disimpan
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="text-xs text-ink-muted">
                                                    Kelas {currentClass?.name} &bull; NISN: {selectedStudent.nisn || '-'}
                                                </p>
                                            </div>

                                            <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                                                {selectedStudent.assignments.length > 0 && (
                                                    <button
                                                        type="button"
                                                        onClick={() => setShowMindMapModal(true)}
                                                        className="w-full sm:w-auto justify-center inline-flex items-center gap-1.5 px-3 py-2 sm:py-1.5 min-h-[42px] sm:min-h-0 rounded-xl sm:rounded-lg border border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 text-xs font-bold transition"
                                                    >
                                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
                                                        </svg>
                                                        <span>Generate Mind Map</span>
                                                    </button>
                                                )}
                                                {currentClass &&
                                                    currentClass.default_assignments.length > 0 &&
                                                    activeDetailTab === 'curriculum' && (
                                                        <button
                                                            type="button"
                                                            onClick={handleCopyFromClassDefault}
                                                            className="w-full sm:w-auto justify-center inline-flex items-center px-3 py-2 sm:py-1.5 min-h-[42px] sm:min-h-0 rounded-xl sm:rounded-lg border border-brand-sky bg-brand-light text-brand-primary hover:bg-brand-sky/50 text-xs font-semibold transition"
                                                        >
                                                            Salin dari Default Kelas
                                                        </button>
                                                    )}

                                                <div className="w-full sm:w-auto grid grid-cols-3 sm:inline-flex rounded-xl bg-slate-200/70 p-1">
                                                    <button
                                                        type="button"
                                                        onClick={() => setActiveDetailTab('curriculum')}
                                                        className={`px-2.5 sm:px-3 py-2 sm:py-1.5 min-h-[40px] sm:min-h-0 rounded-lg text-[11px] sm:text-xs font-bold transition ${
                                                            activeDetailTab === 'curriculum'
                                                                ? 'bg-white text-ink-main shadow-2xs'
                                                                : 'text-ink-muted hover:text-ink-main'
                                                        }`}
                                                    >
                                                        HS Curriculum
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => setActiveDetailTab('action')}
                                                        className={`px-2.5 sm:px-3 py-2 sm:py-1.5 min-h-[40px] sm:min-h-0 rounded-lg text-[11px] sm:text-xs font-bold transition ${
                                                            activeDetailTab === 'action'
                                                                ? 'bg-white text-ink-main shadow-2xs'
                                                                : 'text-ink-muted hover:text-ink-main'
                                                        }`}
                                                    >
                                                        HS Action
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => setActiveDetailTab('preview')}
                                                        className={`px-2.5 sm:px-3 py-2 sm:py-1.5 min-h-[40px] sm:min-h-0 rounded-lg text-[11px] sm:text-xs font-bold transition ${
                                                            activeDetailTab === 'preview'
                                                                ? 'bg-white text-ink-main shadow-2xs'
                                                                : 'text-ink-muted hover:text-ink-main'
                                                        }`}
                                                    >
                                                        Preview
                                                    </button>
                                                </div>
                                            </div>
                                        </div>

                                        {activeDetailTab === 'preview' ? (
                                            <HsCurriculumPreviewPanel
                                                studentName={selectedStudent.name}
                                                className={currentClass?.name}
                                                assignments={selectedStudent.assignments}
                                                catalog={catalog}
                                                hasUnsavedChanges={hasUnsavedChanges}
                                                onGoToCurriculum={() => setActiveDetailTab('curriculum')}
                                                onGoToAction={() => setActiveDetailTab('action')}
                                            />
                                        ) : activeDetailTab === 'action' ? (
                                            <HsActionPanel
                                                studentId={selectedStudent.id}
                                                studentName={selectedStudent.name}
                                                academicYearId={selectedAcademicYearId}
                                                assignments={selectedStudent.assignments}
                                                onGoToCurriculum={() => setActiveDetailTab('curriculum')}
                                                onBeforeSave={() => setDismissFlash(false)}
                                            />
                                        ) : (
                                            <div className="p-4 sm:p-5 space-y-5">
                                                <CurriculumAssignmentBuilder
                                                    catalog={catalog}
                                                    assignments={draftAssignments}
                                                    onChange={setDraftAssignments}
                                                    listTitle="Daftar Materi Belajar Siswa"
                                                    emptyText={`Belum ada mata pelajaran yang dipetakan untuk ${selectedStudent.name}. Gunakan form di atas atau klik "Salin dari Default Kelas".`}
                                                />

                                                <div className="pt-3 border-t border-line-subtle flex items-center justify-end gap-3">
                                                    <PrimaryButton
                                                        type="button"
                                                        onClick={handleSaveStudentMapping}
                                                        disabled={isSaving}
                                                        className="w-full sm:w-auto justify-center min-h-[44px] sm:min-h-[38px]"
                                                    >
                                                        {isSaving
                                                            ? 'Menyimpan...'
                                                            : 'Simpan Pemetaan HS Curriculum'}
                                                    </PrimaryButton>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    </>
                )}
            </div>

            {/* Modal Pengaturan Default Kelas */}
            <Modal show={showClassDefaultModal} onClose={() => setShowClassDefaultModal(false)} maxWidth="2xl">
                <div className="p-4 sm:p-6 space-y-5 max-h-[85vh] overflow-y-auto">
                    <div className="flex items-start justify-between gap-3 border-b border-line-subtle pb-3">
                        <div>
                            <h3 className="text-base font-bold text-ink-main">
                                Default HS Curriculum &mdash; Kelas {currentClass?.name}
                            </h3>
                            <p className="text-xs text-ink-muted mt-0.5">
                                Tentukan pemetaan standar untuk kelas ini. Anda tetap dapat menyesuaikan per siswa setelahnya.
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={() => setShowClassDefaultModal(false)}
                            className="text-ink-muted hover:text-ink-main font-bold p-1"
                        >
                            ✕
                        </button>
                    </div>

                    <CurriculumAssignmentBuilder
                        catalog={catalog}
                        assignments={classDefaultDraft}
                        onChange={setClassDefaultDraft}
                        listTitle="Daftar Default Mapel & Topik Kelas"
                        emptyText="Belum ada mapel default untuk kelas ini. Tambahkan melalui form di atas."
                    />

                    <div className="rounded-xl border border-line-subtle bg-slate-50 p-3.5 space-y-2">
                        <p className="text-xs font-bold text-ink-main">
                            Penerapan ke Siswa di Kelas {currentClass?.name}:
                        </p>
                        <div className="space-y-2 text-xs text-slate-700">
                            <label className="flex items-start gap-2.5 cursor-pointer py-0.5">
                                <input
                                    type="radio"
                                    name="apply_mode"
                                    checked={classApplyMode === 'missing_only'}
                                    onChange={() => setClassApplyMode('missing_only')}
                                    className="mt-0.5 text-brand-primary focus:ring-brand-primary"
                                />
                                <span>
                                    <strong>Terapkan ke siswa yang belum diatur</strong> (aman — siswa yang sudah punya pemetaan khusus tidak berubah)
                                </span>
                            </label>
                            <label className="flex items-start gap-2.5 cursor-pointer py-0.5">
                                <input
                                    type="radio"
                                    name="apply_mode"
                                    checked={classApplyMode === 'none'}
                                    onChange={() => setClassApplyMode('none')}
                                    className="mt-0.5 text-brand-primary focus:ring-brand-primary"
                                />
                                <span>
                                    <strong>Simpan sebagai template kelas saja</strong> (tidak mengubah data siswa saat ini)
                                </span>
                            </label>
                            <label className="flex items-start gap-2.5 cursor-pointer text-rose-700 py-0.5">
                                <input
                                    type="radio"
                                    name="apply_mode"
                                    checked={classApplyMode === 'overwrite'}
                                    onChange={() => setClassApplyMode('overwrite')}
                                    className="mt-0.5 text-rose-600 focus:ring-rose-500"
                                />
                                <span>
                                    <strong>Timpa seluruh siswa di kelas ini</strong> (mengganti semua pemetaan siswa di kelas dengan default ini)
                                </span>
                            </label>
                        </div>
                    </div>

                    <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2 pt-2 border-t border-line-subtle">
                        <SecondaryButton
                            type="button"
                            onClick={() => setShowClassDefaultModal(false)}
                            className="w-full sm:w-auto justify-center min-h-[44px] sm:min-h-0"
                        >
                            Batal
                        </SecondaryButton>
                        <PrimaryButton
                            type="button"
                            onClick={handleSaveClassDefault}
                            disabled={isSavingClassDefault}
                            className="w-full sm:w-auto justify-center min-h-[44px] sm:min-h-0"
                        >
                            {isSavingClassDefault ? 'Menyimpan...' : 'Simpan Default Kelas'}
                        </PrimaryButton>
                    </div>
                </div>
            </Modal>

            {/* Modal Generator Mind Map HS Curriculum (Versi 1) */}
            {selectedStudent && (
                <HsMindMapModal
                    show={showMindMapModal}
                    onClose={() => setShowMindMapModal(false)}
                    studentName={selectedStudent.name}
                    className={currentClass?.name}
                    homeroomTeacherName={currentClass?.homeroom_teacher_name}
                    academicYearName={
                        academicYears.find((ay) => ay.id === selectedAcademicYearId)?.name
                    }
                    assignments={selectedStudent.assignments}
                    catalog={catalog}
                />
            )}
        </AuthenticatedLayout>
    );
}
