import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { AcademicQuarter, Curriculum, CurriculumCategory, Employee, GradeLevel, PageProps, SchoolBranch, SchoolClass, Semester, Subject, SubjectTypeItem } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import React, { useState } from 'react';
import AcademicYearHeaderBar, { AcademicYearItem } from './Partials/AcademicYearHeaderBar';
import AcademicClassTable, { ClassItem } from './Partials/AcademicClassTable';
import AcademicCurriculumSection from './Partials/AcademicCurriculumSection';
import AcademicTeacherSection from './Partials/AcademicTeacherSection';
import SubjectTypeSection from './Partials/SubjectTypeSection';
import AcademicYearFormModal from './Partials/AcademicYearFormModal';
import QuarterFormModal from './Partials/QuarterFormModal';
import SemesterFormModal from './Partials/SemesterFormModal';
import ClassFormModal from './Partials/ClassFormModal';
import ClassSubjectsModal from './Partials/ClassSubjectsModal';
import GradeLevelModal, { GradeLevelItem } from './Partials/GradeLevelModal';
import CloneClassModal from './Partials/CloneClassModal';
import ClassEnrolledStudentsModal from './Partials/ClassEnrolledStudentsModal';

interface AcademicIndexProps {
    academicYears: AcademicYearItem[];
    selectedYearId: number | null;
    selectedBranchId?: number | null;
    classes: ClassItem[];
    gradeLevels: GradeLevelItem[];
    branches?: SchoolBranch[];
    teachers?: Employee[];
    subjects?: Subject[];
    curriculums?: Curriculum[];
    curriculumCategories?: CurriculumCategory[];
    subjectTypes?: SubjectTypeItem[];
}

export default function AcademicIndex({
    academicYears,
    selectedYearId,
    selectedBranchId = null,
    classes,
    gradeLevels,
    branches = [],
    teachers = [],
    subjects = [],
    curriculums = [],
    curriculumCategories = [],
    subjectTypes = [],
}: AcademicIndexProps) {
    const { flash, activeTemplate } = usePage<PageProps>().props;
    const isFm27 = activeTemplate?.slug === 'fm27' || activeTemplate?.layout_shell === 'dual-topbar-widescreen';
    const [dismissFlash, setDismissFlash] = useState(false);

    // Modal states
    const [showYearModal, setShowYearModal] = useState(false);
    const [editingYear, setEditingYear] = useState<AcademicYearItem | null>(null);

    const [showSemesterModal, setShowSemesterModal] = useState(false);
    const [editingSemester, setEditingSemester] = useState<Semester | null>(null);
    const [showQuarterModal, setShowQuarterModal] = useState(false);
    const [editingQuarter, setEditingQuarter] = useState<AcademicQuarter | null>(null);

    const [showClassModal, setShowClassModal] = useState(false);
    const [editingClass, setEditingClass] = useState<SchoolClass | null>(null);
    const [subjectsModalClass, setSubjectsModalClass] = useState<SchoolClass | null>(null);

    const [viewingClass, setViewingClass] = useState<ClassItem | null>(null);

    const [showGradeLevelModal, setShowGradeLevelModal] = useState(false);
    const [showCloneClassModal, setShowCloneClassModal] = useState(false);

    // Active selected year object
    const currentYear =
        academicYears.find((y) => y.id === selectedYearId) ||
        academicYears.find((y) => y.is_active) ||
        academicYears[0];

    // Available source years for cloning
    const availableSourceYears = academicYears.filter(
        (y) => y.id !== currentYear?.id && ((y.school_classes_count ?? 0) > 0 || (y.school_classes?.length ?? 0) > 0)
    );

    const handleSelectYear = (yearId: number) => {
        router.get(
            route('academic.index'),
            { academic_year_id: yearId },
            { preserveState: true, preserveScroll: true }
        );
    };

    const handleSetActiveYear = (year: AcademicYearItem) => {
        if (confirm(`Aktifkan tahun ajaran ${year.name} sebagai tahun ajaran utama sistem?`)) {
            router.patch(
                route('academic.years.set-active', year.id),
                {},
                { preserveScroll: true }
            );
        }
    };

    const handleSetActiveSemester = (semesterId: number, semesterName: string) => {
        if (confirm(`Jadikan ${semesterName} sebagai semester aktif saat ini?`)) {
            router.patch(
                route('academic.semesters.set-active', semesterId),
                {},
                { preserveScroll: true }
            );
        }
    };

    const handleSetActiveQuarter = (quarterId: number, quarterLabel: string) => {
        if (confirm(`Jadikan ${quarterLabel} sebagai quarter aktif saat ini?`)) {
            router.patch(
                route('academic.quarters.set-active', quarterId),
                {},
                { preserveScroll: true }
            );
        }
    };

    const handleDeleteYear = (year: AcademicYearItem) => {
        if (year.is_active) {
            alert('Tahun ajaran aktif tidak dapat dihapus. Silakan aktifkan tahun ajaran lain terlebih dahulu.');
            return;
        }

        if (year.school_classes_count && year.school_classes_count > 0) {
            alert('Tahun ajaran ini tidak dapat dihapus karena masih memiliki data rombel/kelas.');
            return;
        }

        if (confirm(`Apakah Anda yakin ingin menghapus Tahun Ajaran "${year.name}"? Data semester terkait juga akan dihapus permanen.`)) {
            setDismissFlash(false);
            router.delete(route('academic.years.destroy', year.id), {
                preserveScroll: true,
            });
        }
    };

    const handleSelectBranch = (branchId: number | null) => {
        router.get(
            route('academic.index'),
            {
                academic_year_id: currentYear?.id,
                ...(branchId ? { branch_id: branchId } : {}),
            },
            { preserveState: true, preserveScroll: true }
        );
    };

    const handleDeleteClass = (cls: SchoolClass) => {
        if (confirm(`Yakin ingin menghapus rombel/kelas "${cls.name}"?`)) {
            router.delete(route('academic.classes.destroy', cls.id), {
                preserveScroll: true,
            });
        }
    };

    const handleDeleteGradeLevel = (gl: GradeLevelItem) => {
        if (gl.school_classes_count && gl.school_classes_count > 0) {
            alert(`Jenjang "${gl.name}" tidak dapat dihapus karena masih digunakan oleh ${gl.school_classes_count} rombel/kelas.`);
            return;
        }

        if (confirm(`Yakin ingin menghapus jenjang/tingkat "${gl.name}"?`)) {
            router.delete(route('academic.grade-levels.destroy', gl.id), {
                preserveScroll: true,
            });
        }
    };

    return (
        <AuthenticatedLayout
            header={
                isFm27 ? undefined : (
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h2 className="text-xl font-bold leading-tight text-gray-900">
                            Struktur Akademik & Rombel
                        </h2>
                        <p className="mt-1 text-xs text-gray-500">
                            Kelola tahun ajaran, semester aktif, rombongan belajar (kelas), serta jenjang pendidikan sekolah.
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2.5">
                        <Link
                            href={route('curriculum.index')}
                            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-brand-primary bg-brand-light border border-brand-sky rounded-lg hover:bg-brand-light transition shadow-xs"
                        >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                            </svg>
                            Kurikulum & Mapel
                        </Link>
                        <SecondaryButton
                            type="button"
                            onClick={() => setShowGradeLevelModal(true)}
                            className="inline-flex items-center gap-1.5"
                        >
                            <svg className="w-4 h-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                            </svg>
                            Kelola Jenjang / Tingkat
                        </SecondaryButton>
                        <SecondaryButton
                            type="button"
                            onClick={() => {
                                setEditingYear(null);
                                setShowYearModal(true);
                            }}
                        >
                            + Tahun Ajaran Baru
                        </SecondaryButton>
                        <PrimaryButton
                            type="button"
                            onClick={() => {
                                setEditingClass(null);
                                setShowClassModal(true);
                            }}
                            disabled={!currentYear}
                        >
                            + Tambah Rombel / Kelas
                        </PrimaryButton>
                    </div>
                </div>
                )
            }
        >
            <Head title="Struktur Akademik" />

            <div className={isFm27 ? 'flex-1 flex flex-col gap-2 min-h-0 h-full overflow-y-auto pr-0.5 select-none' : 'py-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6'}>
                {isFm27 && (
                    <div className="fm-panel p-2 shrink-0 flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] font-extrabold text-blue-700 uppercase">
                            🏫 STRUKTUR AKADEMIK &amp; ROMBEL
                        </span>
                        <div className="flex flex-wrap items-center gap-1.5">
                            <Link href={route('curriculum.index')} className="px-2 py-1 text-[11px] font-bold bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 rounded-sm">
                                📚 Kurikulum
                            </Link>
                            <button type="button" onClick={() => setShowGradeLevelModal(true)} className="px-2 py-1 text-[11px] font-bold bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 rounded-sm">
                                Jenjang
                            </button>
                            <button type="button" onClick={() => { setEditingYear(null); setShowYearModal(true); }} className="px-2 py-1 text-[11px] font-bold bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 rounded-sm">
                                + Tahun Ajaran
                            </button>
                            <button type="button" onClick={() => { setEditingClass(null); setShowClassModal(true); }} disabled={!currentYear} className="px-2.5 py-1 text-[11px] font-bold bg-blue-600 text-white hover:bg-blue-700 rounded-sm disabled:opacity-50">
                                + Tambah Rombel
                            </button>
                        </div>
                    </div>
                )}
                {/* Flash Messages */}
                {flash?.success && !dismissFlash && (
                    <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-800 shadow-sm">
                        <div className="flex items-center gap-3">
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-500 text-white">
                                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                                </svg>
                            </div>
                            <div>
                                <h4 className="text-sm font-semibold text-emerald-900">Berhasil</h4>
                                <p className="text-xs text-emerald-700">{flash.success}</p>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={() => setDismissFlash(true)}
                            className="rounded-lg p-1.5 text-emerald-600 hover:bg-emerald-100 cursor-pointer"
                        >
                            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>
                )}

                {flash?.error && !dismissFlash && (
                    <div className="flex items-center justify-between rounded-xl border border-rose-200 bg-rose-50 p-4 text-rose-800 shadow-sm">
                        <div className="flex items-center gap-3">
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-rose-500 text-white">
                                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                                </svg>
                            </div>
                            <div>
                                <h4 className="text-sm font-semibold text-rose-900">Pemberitahuan</h4>
                                <p className="text-xs text-rose-700">{flash.error}</p>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={() => setDismissFlash(true)}
                            className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-100 cursor-pointer"
                        >
                            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>
                )}

                {/* Section 1: Academic Year Selector & Active Semester Status */}
                <AcademicYearHeaderBar
                    academicYears={academicYears}
                    currentYear={currentYear}
                    onSelectYear={handleSelectYear}
                    onSetActiveYear={handleSetActiveYear}
                    onOpenAddYearModal={() => {
                        setEditingYear(null);
                        setShowYearModal(true);
                    }}
                    onOpenEditYearModal={(year) => {
                        setEditingYear(year);
                        setShowYearModal(true);
                    }}
                    onDeleteYear={handleDeleteYear}
                    onOpenEditSemesterModal={(sem) => {
                        setEditingSemester(sem);
                        setShowSemesterModal(true);
                    }}
                    onSetActiveSemester={handleSetActiveSemester}
                    onOpenEditQuarterModal={(q) => {
                        setEditingQuarter(q);
                        setShowQuarterModal(true);
                    }}
                    onSetActiveQuarter={handleSetActiveQuarter}
                />

                {/* Section 2: Tingkatan Kelas */}
                <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-gray-100 pb-4">
                        <div>
                            <h3 className="text-base font-semibold text-gray-900">
                                Tingkatan Kelas
                            </h3>
                            <p className="text-xs text-gray-500">
                                Daftar jenjang/tingkatan kelas yang digunakan pada rombongan belajar.
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={() => setShowGradeLevelModal(true)}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 transition shrink-0"
                        >
                            <span>+ Kelola Tingkatan</span>
                        </button>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                        {gradeLevels.filter((g) => !selectedBranchId || !g.school_branch_id || g.school_branch_id === selectedBranchId).length === 0 ? (
                            <div className="col-span-full text-center py-8 text-xs text-gray-400">
                                Belum ada tingkatan kelas yang diatur.
                            </div>
                        ) : (
                            gradeLevels
                                .filter((g) => !selectedBranchId || !g.school_branch_id || g.school_branch_id === selectedBranchId)
                                .map((gl) => (
                                    <div key={gl.id} className="rounded-xl border border-gray-200 bg-gray-50/50 p-3.5 text-center">
                                        <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider">Level #{gl.level_number}</span>
                                        <h4 className="mt-1 text-sm font-bold text-gray-900">{gl.name}</h4>
                                    </div>
                                ))
                        )}
                    </div>
                </div>

                {/* Section 3: School Classes Management */}
                <AcademicClassTable
                    classes={classes}
                    currentYear={currentYear}
                    branches={branches}
                    selectedBranchId={selectedBranchId}
                    availableSourceYearsCount={availableSourceYears.length}
                    onSelectBranch={handleSelectBranch}
                    onOpenCloneModal={() => setShowCloneClassModal(true)}
                    onOpenCreateClassModal={() => {
                        setEditingClass(null);
                        setShowClassModal(true);
                    }}
                    onOpenEditClassModal={(cls) => {
                        setEditingClass(cls);
                        setShowClassModal(true);
                    }}
                    onOpenClassSubjectsModal={(cls) => setSubjectsModalClass(cls)}
                    onDeleteClass={handleDeleteClass}
                    onViewStudents={(cls) => setViewingClass(cls)}
                />

                {/* Section 3: Kurikulum & Mata Pelajaran */}
                <AcademicCurriculumSection
                    curriculums={curriculums}
                    curriculumCategories={curriculumCategories}
                    subjects={subjects}
                    classes={classes}
                    selectedBranchId={selectedBranchId}
                />

                {/* Pengaturan Tipe Mata Pelajaran */}
                <SubjectTypeSection subjectTypes={subjectTypes} />

                {/* Section 4: Guru & Kompetensi Mengajar */}
                <AcademicTeacherSection
                    teachers={teachers}
                    subjects={subjects}
                    selectedBranchId={selectedBranchId}
                />
            </div>

            {/* Modal Tambah / Edit Tahun Ajaran */}
            <ClassSubjectsModal
                show={Boolean(subjectsModalClass)}
                onClose={() => setSubjectsModalClass(null)}
                schoolClass={subjectsModalClass}
                subjects={subjects}
            />

            <AcademicYearFormModal
                show={showYearModal}
                onClose={() => {
                    setShowYearModal(false);
                    setEditingYear(null);
                }}
                editingYear={editingYear}
            />

            {/* Modal Edit Semester */}
            <SemesterFormModal
                show={showSemesterModal}
                onClose={() => {
                    setShowSemesterModal(false);
                    setEditingSemester(null);
                }}
                editingSemester={editingSemester}
            />

            {/* Modal Edit Quarter */}
            <QuarterFormModal
                show={showQuarterModal}
                onClose={() => {
                    setShowQuarterModal(false);
                    setEditingQuarter(null);
                }}
                editingQuarter={editingQuarter}
            />

            {/* Modal Tambah / Edit Rombel Kelas */}
            <ClassFormModal
                show={showClassModal}
                onClose={() => {
                    setShowClassModal(false);
                    setEditingClass(null);
                }}
                editingClass={editingClass}
                academicYearId={currentYear?.id || 0}
                branches={branches}
                gradeLevels={gradeLevels}
                teachers={teachers}
                defaultBranchId={selectedBranchId}
            />

            {/* Modal Daftar Anggota Siswa di Rombel */}
            <ClassEnrolledStudentsModal
                show={viewingClass !== null}
                onClose={() => setViewingClass(null)}
                viewingClass={viewingClass}
            />

            {/* Modal Kelola Jenjang / Tingkat Kelas */}
            <GradeLevelModal
                show={showGradeLevelModal}
                onClose={() => setShowGradeLevelModal(false)}
                gradeLevels={gradeLevels}
                onDeleteGradeLevel={handleDeleteGradeLevel}
            />

            {/* Modal Salin Rombel dari Tahun Lain */}
            <CloneClassModal
                show={showCloneClassModal}
                onClose={() => setShowCloneClassModal(false)}
                currentYear={currentYear}
                availableSourceYears={availableSourceYears}
            />
        </AuthenticatedLayout>
    );
}
