import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { PageProps } from '@/types';
import { Head, router, usePage } from '@inertiajs/react';
import React, { useEffect, useMemo, useState } from 'react';
import CurriculumAssignmentBuilder, {
    AssignmentItem,
    CurriculumCatalog,
} from './Partials/CurriculumAssignmentBuilder';
import HsActionPanel, { StudentAssignmentWithAction } from './Partials/HsActionPanel';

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
    const [activeDetailTab, setActiveDetailTab] = useState<'curriculum' | 'action'>('curriculum');

    // Draft assignments untuk siswa terpilih
    const [draftAssignments, setDraftAssignments] = useState<AssignmentItem[]>([]);
    const [isSaving, setIsSaving] = useState(false);

    // Modal Default Kelas
    const [showClassDefaultModal, setShowClassDefaultModal] = useState(false);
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

    const handleYearChange = (yearId: number) => {
        router.get(
            route('hs-curriculum.index'),
            { academic_year_id: yearId },
            { preserveState: false }
        );
    };

    const handleClassSelect = (cls: ClassItem) => {
        setSelectedClassId(cls.id);
        setSelectedStudentId(cls.students[0]?.id ?? null);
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
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <div className="flex items-center gap-2">
                            <h2 className="text-xl font-bold text-slate-900">
                                HS Curriculum &amp; Action
                            </h2>
                            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                                {isFullAccess ? 'Akses Penuh TU' : 'Wali Kelas'}
                            </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">
                            Atur default kurikulum kelas lalu sesuaikan pemetaan mapel &amp; topik belajar per siswa.
                        </p>
                    </div>

                    <div className="flex items-center gap-2">
                        <label htmlFor="academic_year_filter" className="text-xs font-semibold text-slate-600">
                            Tahun Ajaran:
                        </label>
                        <select
                            id="academic_year_filter"
                            value={selectedAcademicYearId}
                            onChange={(e) => handleYearChange(Number(e.target.value))}
                            className="rounded-lg border-slate-300 text-xs font-medium text-slate-700 shadow-2xs focus:border-brand-primary focus:ring-brand-primary"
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

            <div className="py-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
                {flash?.success && !dismissFlash && (
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800 flex items-center justify-between">
                        <span>{flash.success}</span>
                        <button
                            type="button"
                            onClick={() => setDismissFlash(true)}
                            className="text-emerald-700 hover:text-emerald-950 font-bold ml-4"
                        >
                            ✕
                        </button>
                    </div>
                )}

                {classes.length === 0 ? (
                    <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center space-y-2 shadow-2xs">
                        <div className="text-3xl">🏫</div>
                        <h3 className="text-base font-bold text-slate-900">
                            Belum Ada Kelas Wali yang Terdaftar
                        </h3>
                        <p className="text-xs text-slate-500 max-w-md mx-auto">
                            {isFullAccess
                                ? 'Belum ada rombongan belajar pada tahun ajaran yang dipilih.'
                                : 'Akun Anda belum ditugaskan sebagai wali kelas pada tahun ajaran yang dipilih. Hubungi Kepala TU / Bagian Akademik untuk penugasan wali kelas.'}
                        </p>
                    </div>
                ) : (
                    <>
                        {/* Pilihan Kelas Wali / Daftar Kelas */}
                        <div className="flex flex-wrap items-center gap-2">
                            {classes.map((cls) => {
                                const isActive = cls.id === selectedClassId;
                                return (
                                    <button
                                        key={cls.id}
                                        type="button"
                                        onClick={() => handleClassSelect(cls)}
                                        className={`px-3.5 py-2 rounded-xl border text-xs font-semibold transition flex items-center gap-2 ${
                                            isActive
                                                ? 'bg-brand-primary text-white border-brand-primary shadow-xs'
                                                : 'bg-white text-slate-700 border-slate-200 hover:border-brand-primary/50 hover:bg-slate-50'
                                        }`}
                                    >
                                        <span>{cls.name}</span>
                                        <span
                                            className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                                                isActive
                                                    ? 'bg-white/20 text-white'
                                                    : 'bg-slate-100 text-slate-600'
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
                            <div className="rounded-2xl border border-indigo-200 bg-indigo-50/60 px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
                                <div className="space-y-0.5">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="text-xs font-bold text-indigo-950">
                                            📘 Default HS Curriculum Kelas {currentClass.name}
                                        </span>
                                        <span
                                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                                currentClass.default_assignments.length > 0
                                                    ? 'bg-indigo-100 text-indigo-800 border border-indigo-200'
                                                    : 'bg-white text-slate-600 border border-slate-200'
                                            }`}
                                        >
                                            {currentClass.default_assignments.length > 0
                                                ? `${currentClass.default_assignments.length} Mapel • ${classDefaultTopicCount} Topik`
                                                : 'Belum diatur'}
                                        </span>
                                    </div>
                                    <p className="text-[11px] text-indigo-900/80">
                                        Atur template mapel &amp; topik default untuk kelas ini agar bisa langsung diterapkan ke siswa, lalu ubah seperlunya per siswa.
                                    </p>
                                </div>

                                <SecondaryButton type="button" onClick={openClassDefaultModal}>
                                    ⚙️ Atur Default Kelas
                                </SecondaryButton>
                            </div>
                        )}

                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                            {/* Panel Kiri: Daftar Siswa */}
                            <div className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white shadow-2xs overflow-hidden">
                                <div className="p-4 border-b border-slate-100 space-y-2.5">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <h3 className="text-sm font-bold text-slate-900">
                                                Daftar Murid — {currentClass?.name}
                                            </h3>
                                            <p className="text-[11px] text-slate-500">
                                                Wali Kelas: {currentClass?.homeroom_teacher_name || '-'}
                                            </p>
                                        </div>
                                        <span className="text-[11px] font-bold text-slate-500">
                                            {filteredStudents.length} murid
                                        </span>
                                    </div>
                                    <input
                                        type="text"
                                        value={studentSearch}
                                        onChange={(e) => setStudentSearch(e.target.value)}
                                        placeholder="Cari nama atau NISN siswa..."
                                        className="w-full rounded-lg border-slate-300 text-xs focus:border-brand-primary focus:ring-brand-primary"
                                    />
                                </div>

                                <div className="divide-y divide-slate-100 max-h-[560px] overflow-y-auto">
                                    {filteredStudents.length === 0 ? (
                                        <div className="p-6 text-center text-xs text-slate-500">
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
                                                    onClick={() => setSelectedStudentId(student.id)}
                                                    className={`w-full text-left px-4 py-3 transition flex items-center justify-between gap-2 ${
                                                        isSelected
                                                            ? 'bg-sky-50/90 border-l-4 border-l-brand-primary'
                                                            : 'hover:bg-slate-50'
                                                    }`}
                                                >
                                                    <div className="min-w-0">
                                                        <p className="text-xs font-bold text-slate-900 truncate">
                                                            {student.name}
                                                        </p>
                                                        <p className="text-[11px] text-slate-500 truncate">
                                                            NISN: {student.nisn || '-'}
                                                            {student.grade_level_name ? ` • ${student.grade_level_name}` : ''}
                                                        </p>
                                                    </div>
                                                    <span
                                                        className={`shrink-0 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                                            totalSubjects > 0
                                                                ? 'bg-emerald-100 text-emerald-800'
                                                                : 'bg-slate-100 text-slate-500'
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
                            <div className="lg:col-span-8 rounded-2xl border border-slate-200 bg-white shadow-2xs overflow-hidden">
                                {!selectedStudent ? (
                                    <div className="p-10 text-center text-xs text-slate-500">
                                        Pilih salah satu murid di sebelah kiri untuk mengatur HS Curriculum &amp; Action.
                                    </div>
                                ) : (
                                    <div className="divide-y divide-slate-100">
                                        <div className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3 bg-slate-50/60">
                                            <div>
                                                <h3 className="text-base font-bold text-slate-900">
                                                    {selectedStudent.name}
                                                </h3>
                                                <p className="text-xs text-slate-500">
                                                    Kelas {currentClass?.name} • NISN: {selectedStudent.nisn || '-'}
                                                </p>
                                            </div>

                                            <div className="flex flex-wrap items-center gap-2">
                                                {currentClass &&
                                                    currentClass.default_assignments.length > 0 &&
                                                    activeDetailTab === 'curriculum' && (
                                                        <button
                                                            type="button"
                                                            onClick={handleCopyFromClassDefault}
                                                            className="px-3 py-1.5 rounded-lg border border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 text-xs font-semibold transition"
                                                        >
                                                            Salin dari Default Kelas
                                                        </button>
                                                    )}

                                                <div className="inline-flex rounded-xl bg-slate-200/70 p-1">
                                                    <button
                                                        type="button"
                                                        onClick={() => setActiveDetailTab('curriculum')}
                                                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                                                            activeDetailTab === 'curriculum'
                                                                ? 'bg-white text-slate-900 shadow-2xs'
                                                                : 'text-slate-600 hover:text-slate-900'
                                                        }`}
                                                    >
                                                        HS Curriculum
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => setActiveDetailTab('action')}
                                                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                                                            activeDetailTab === 'action'
                                                                ? 'bg-white text-slate-900 shadow-2xs'
                                                                : 'text-slate-600 hover:text-slate-900'
                                                        }`}
                                                    >
                                                        HS Action
                                                    </button>
                                                </div>
                                            </div>
                                        </div>

                                        {activeDetailTab === 'action' ? (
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

                                                <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-3">
                                                    <PrimaryButton
                                                        type="button"
                                                        onClick={handleSaveStudentMapping}
                                                        disabled={isSaving}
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
                <div className="p-5 sm:p-6 space-y-5 max-h-[85vh] overflow-y-auto">
                    <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-3">
                        <div>
                            <h3 className="text-base font-bold text-slate-900">
                                Default HS Curriculum — Kelas {currentClass?.name}
                            </h3>
                            <p className="text-xs text-slate-500 mt-0.5">
                                Tentukan pemetaan standar untuk kelas ini. Anda tetap dapat menyesuaikan per siswa setelahnya.
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={() => setShowClassDefaultModal(false)}
                            className="text-slate-400 hover:text-slate-700 font-bold"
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

                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-2">
                        <p className="text-xs font-bold text-slate-800">
                            Penerapan ke Siswa di Kelas {currentClass?.name}:
                        </p>
                        <div className="space-y-1.5 text-xs text-slate-700">
                            <label className="flex items-start gap-2 cursor-pointer">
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
                            <label className="flex items-start gap-2 cursor-pointer">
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
                            <label className="flex items-start gap-2 cursor-pointer text-rose-700">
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

                    <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200">
                        <SecondaryButton type="button" onClick={() => setShowClassDefaultModal(false)}>
                            Batal
                        </SecondaryButton>
                        <PrimaryButton
                            type="button"
                            onClick={handleSaveClassDefault}
                            disabled={isSavingClassDefault}
                        >
                            {isSavingClassDefault ? 'Menyimpan...' : 'Simpan Default Kelas'}
                        </PrimaryButton>
                    </div>
                </div>
            </Modal>
        </AuthenticatedLayout>
    );
}
