import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import {
    AssessmentItem,
    GradebookData,
    PageProps,
    SchoolClass,
    Semester,
    Subject,
} from '@/types';
import { Head, router, usePage } from '@inertiajs/react';
import React, { useState } from 'react';
import AssessmentFormModal from './Partials/AssessmentFormModal';
import AssessmentGradesModal from './Partials/AssessmentGradesModal';
import GradebookFilterBar from './Partials/GradebookFilterBar';
import GradebookMatrixTable from './Partials/GradebookMatrixTable';
import GradebookMetricCards from './Partials/GradebookMetricCards';

interface Props {
    classes: Array<SchoolClass & { grade_level?: { name: string } }>;
    subjects: Subject[];
    semesters: Semester[];
    teachers: Array<{ id: number; name: string }>;
    selectedClassId: number;
    selectedSubjectId: number;
    selectedSemesterId: number | null;
    gradebookData: GradebookData | null;
}

export default function GradebookIndex({
    classes,
    subjects,
    semesters,
    teachers,
    selectedClassId,
    selectedSubjectId,
    selectedSemesterId,
    gradebookData,
}: Props) {
    const { flash, activeTemplate } = usePage<PageProps>().props;
    const isFm27 =
        activeTemplate?.slug === 'fm27' ||
        activeTemplate?.layout_shell === 'dual-topbar-widescreen';
    const [dismissFlash, setDismissFlash] = useState(false);

    // Modals
    const [showAssessmentModal, setShowAssessmentModal] = useState(false);
    const [editingAssessment, setEditingAssessment] = useState<AssessmentItem | null>(null);

    const [showGradesModal, setShowGradesModal] = useState(false);
    const [activeAssessmentForGrades, setActiveAssessmentForGrades] = useState<AssessmentItem | null>(null);

    const handleNavigate = (params: {
        class_id?: number;
        subject_id?: number;
        semester_id?: number | null;
    }) => {
        router.get(
            route('gradebook.index'),
            {
                class_id: params.class_id !== undefined ? params.class_id : selectedClassId,
                subject_id: params.subject_id !== undefined ? params.subject_id : selectedSubjectId,
                semester_id:
                    params.semester_id !== undefined
                        ? params.semester_id ?? undefined
                        : selectedSemesterId ?? undefined,
            },
            { preserveState: true, preserveScroll: true }
        );
    };

    const openCreateAssessmentModal = () => {
        setEditingAssessment(null);
        setShowAssessmentModal(true);
    };

    const openEditAssessmentModal = (ass: AssessmentItem) => {
        setEditingAssessment(ass);
        setShowAssessmentModal(true);
    };

    const openInputGradesModal = (ass: AssessmentItem) => {
        setActiveAssessmentForGrades(ass);
        setShowGradesModal(true);
    };

    const handleDeleteAssessment = (ass: AssessmentItem) => {
        if (
            confirm(
                `Apakah Anda yakin ingin menghapus komponen asesmen "${ass.title}"? Seluruh nilai siswa pada komponen ini akan ikut terhapus.`
            )
        ) {
            router.delete(route('gradebook.assessments.destroy', ass.id), {
                preserveScroll: true,
            });
        }
    };

    return (
        <AuthenticatedLayout
            header={
                isFm27 ? undefined : (
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                            <h2 className="text-xl font-bold leading-tight text-slate-900">
                                Buku Nilai & Asesmen (Gradebook)
                            </h2>
                            <p className="mt-1 text-xs text-slate-500">
                                Pengelolaan penilaian formatif, sumatif, bobot kompetensi, dan capaian nilai akhir siswa.
                            </p>
                        </div>
                    </div>
                )
            }
        >
            <Head title="Buku Nilai & Asesmen (Gradebook)" />

            {isFm27 ? (
                <div className="flex-1 flex flex-col gap-2 min-h-0 h-full select-none">
                    {flash?.success && !dismissFlash && (
                        <div className="fm-panel px-3 py-1.5 text-xs font-bold text-emerald-800 bg-emerald-100 border-emerald-400 flex items-center justify-between shrink-0">
                            <span>✓ {flash.success}</span>
                            <button
                                type="button"
                                onClick={() => setDismissFlash(true)}
                                className="text-emerald-700 font-bold"
                            >
                                ✕
                            </button>
                        </div>
                    )}

                    {/* FM27 Top Bar & Selection Controls */}
                    <div className="fm-panel p-2.5 shrink-0 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-[11px] font-extrabold text-blue-700 uppercase mr-1">
                                🏆 Buku Nilai & Asesmen:
                            </span>
                            <select
                                value={selectedClassId}
                                onChange={(e) => handleNavigate({ class_id: Number(e.target.value) })}
                                className="bg-[#E2E6EC] border border-[#B5BDC6] rounded text-[11px] font-semibold px-2 py-1 text-gray-800"
                            >
                                {classes.map((c) => (
                                    <option key={c.id} value={c.id}>
                                        {c.name} {c.grade_level ? `(${c.grade_level.name})` : ''}
                                    </option>
                                ))}
                            </select>
                            <select
                                value={selectedSubjectId}
                                onChange={(e) => handleNavigate({ subject_id: Number(e.target.value) })}
                                className="bg-[#E2E6EC] border border-[#B5BDC6] rounded text-[11px] font-semibold px-2 py-1 text-gray-800"
                            >
                                {subjects.map((s) => (
                                    <option key={s.id} value={s.id}>
                                        {s.name}
                                    </option>
                                ))}
                            </select>
                            <select
                                value={selectedSemesterId ?? ''}
                                onChange={(e) =>
                                    handleNavigate({
                                        semester_id: e.target.value ? Number(e.target.value) : null,
                                    })
                                }
                                className="bg-[#E2E6EC] border border-[#B5BDC6] rounded text-[11px] font-semibold px-2 py-1 text-gray-800"
                            >
                                {semesters.map((sem) => (
                                    <option key={sem.id} value={sem.id}>
                                        {sem.name} {sem.is_active ? '(Aktif)' : ''}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <button
                            type="button"
                            onClick={openCreateAssessmentModal}
                            className="px-3 py-1 rounded bg-[#1565D8] hover:bg-[#104FB0] text-white text-[11px] font-extrabold shadow-2xs"
                        >
                            + Tambah Komponen Asesmen
                        </button>
                    </div>

                    {gradebookData && (
                        <div className="shrink-0">
                            <GradebookMetricCards stats={gradebookData.stats} />
                        </div>
                    )}

                    <div className="fm-panel p-2 flex-1 flex flex-col min-h-0 overflow-auto">
                        <GradebookMatrixTable
                            gradebookData={gradebookData}
                            onOpenInputGrades={openInputGradesModal}
                            onOpenEditAssessment={openEditAssessmentModal}
                        />
                    </div>
                </div>
            ) : (
                <div className="py-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
                    {/* Flash Success Notification */}
                    {flash?.success && !dismissFlash && (
                        <div className="flex items-center justify-between rounded-2xl border border-emerald-200 bg-emerald-50/90 p-4 text-emerald-800 shadow-2xs">
                            <div className="flex items-center gap-3">
                                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-500 text-white shadow-2xs font-bold">
                                    ✓
                                </div>
                                <div>
                                    <h4 className="text-xs font-bold text-emerald-900">Sukses</h4>
                                    <p className="text-xs text-emerald-700">{flash.success}</p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setDismissFlash(true)}
                                className="rounded-xl p-1.5 text-emerald-600 hover:bg-emerald-100 transition"
                            >
                                ✕
                            </button>
                        </div>
                    )}

                    {/* Filter & Selection Bar */}
                    <GradebookFilterBar
                        classes={classes}
                        subjects={subjects}
                        semesters={semesters}
                        selectedClassId={selectedClassId}
                        selectedSubjectId={selectedSubjectId}
                        selectedSemesterId={selectedSemesterId}
                        onNavigate={handleNavigate}
                        onOpenCreateModal={openCreateAssessmentModal}
                    />

                    {/* KPI Metrics Cards */}
                    {gradebookData && <GradebookMetricCards stats={gradebookData.stats} />}

                    {/* Matrix Table */}
                    <GradebookMatrixTable
                        gradebookData={gradebookData}
                        onOpenInputGrades={openInputGradesModal}
                        onOpenEditAssessment={openEditAssessmentModal}
                    />
                </div>
            )}

            {/* Assessment Component Form Modal */}
            <AssessmentFormModal
                show={showAssessmentModal}
                onClose={() => {
                    setShowAssessmentModal(false);
                    setEditingAssessment(null);
                }}
                editingAssessment={editingAssessment}
                selectedClassId={selectedClassId}
                selectedSubjectId={selectedSubjectId}
                selectedSemesterId={selectedSemesterId}
                classes={classes}
                semesters={semesters}
                gradebookData={gradebookData}
                onDelete={handleDeleteAssessment}
            />

            {/* Bulk Grades Input Modal */}
            <AssessmentGradesModal
                show={showGradesModal}
                onClose={() => {
                    setShowGradesModal(false);
                    setActiveAssessmentForGrades(null);
                }}
                assessment={activeAssessmentForGrades}
                gradebookData={gradebookData}
            />
        </AuthenticatedLayout>
    );
}
