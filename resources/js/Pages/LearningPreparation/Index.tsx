import PrimaryButton from '@/Components/PrimaryButton';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import ClassScheduleTab from '@/Pages/Schedule/Partials/ClassScheduleTab';
import HomeroomAssignModal from '@/Pages/Schedule/Partials/HomeroomAssignModal';
import HomeroomWorkloadTab from '@/Pages/Schedule/Partials/HomeroomWorkloadTab';
import JpSettingsModal from '@/Pages/Schedule/Partials/JpSettingsModal';
import { DEFAULT_JP_SETTINGS, JpSettings } from '@/Pages/Schedule/Partials/jpSlotUtils';
import ScheduleDeleteModal from '@/Pages/Schedule/Partials/ScheduleDeleteModal';
import ScheduleModal from '@/Pages/Schedule/Partials/ScheduleModal';
import TeacherHomeroomModal from '@/Pages/Schedule/Partials/TeacherHomeroomModal';
import TeacherScheduleTab from '@/Pages/Schedule/Partials/TeacherScheduleTab';
import TeacherSubjectsModal from '@/Pages/Schedule/Partials/TeacherSubjectsModal';
import {
    AcademicYear,
    Employee,
    PageProps,
    RoomItem,
    SchoolBranch,
    SchoolClass,
    Subject,
    TeacherWorkloadItem,
    TeachingScheduleItem,
} from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import React, { useMemo, useState } from 'react';
import StudentClassPlacementTab, { PlacementStudentItem } from './Partials/StudentClassPlacementTab';

interface Props {
    schedules: TeachingScheduleItem[];
    workloadSummary: TeacherWorkloadItem[];
    teachers: Employee[];
    classes: SchoolClass[];
    subjects: Subject[];
    students: PlacementStudentItem[];
    academicYears: AcademicYear[];
    activeAcademicYear: AcademicYear | null;
    branches?: SchoolBranch[];
    rooms?: RoomItem[];
    jpSettings?: JpSettings;
    filters: {
        branch_id?: string | null;
        academic_year_id?: string | null;
    };
}

const DAYS_OF_WEEK = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'] as const;

export default function LearningPreparationIndex({
    schedules,
    workloadSummary,
    teachers,
    classes,
    subjects,
    students,
    academicYears,
    activeAcademicYear,
    branches = [],
    rooms = [],
    jpSettings = DEFAULT_JP_SETTINGS,
    filters,
}: Props) {
    const { flash } = usePage<PageProps>().props;
    const [dismissFlash, setDismissFlash] = useState(false);

    const [activeTab, setActiveTab] = useState<'teachers' | 'teacher_schedule' | 'class_schedule' | 'students'>('teachers');

    const [selectedBranchId, setSelectedBranchId] = useState<string>(filters.branch_id || '');
    const [selectedYearId, setSelectedYearId] = useState<number>(
        filters.academic_year_id
            ? Number(filters.academic_year_id)
            : activeAcademicYear?.id || academicYears[0]?.id || 0
    );
    const [selectedClassId, setSelectedClassId] = useState<number | ''>(classes[0]?.id ?? '');
    const [selectedTeacherId, setSelectedTeacherId] = useState<number | ''>(teachers[0]?.id ?? '');
    const [selectedDay, setSelectedDay] = useState<string>('semua');

    // Modals
    const [showScheduleModal, setShowScheduleModal] = useState(false);
    const [editingSchedule, setEditingSchedule] = useState<TeachingScheduleItem | null>(null);
    const [modalDefaultClassId, setModalDefaultClassId] = useState<number | ''>('');
    const [modalDefaultDay, setModalDefaultDay] = useState<string>('Senin');

    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [scheduleToDelete, setScheduleToDelete] = useState<TeachingScheduleItem | null>(null);

    const [showHomeroomModal, setShowHomeroomModal] = useState(false);
    const [selectedClassForHomeroom, setSelectedClassForHomeroom] = useState<SchoolClass | null>(null);

    const [showTeacherHomeroomModal, setShowTeacherHomeroomModal] = useState(false);
    const [teacherForHomeroom, setTeacherForHomeroom] = useState<Employee | null>(null);

    const [showSubjectsModal, setShowSubjectsModal] = useState(false);
    const [teacherForSubjects, setTeacherForSubjects] = useState<Employee | null>(null);

    const [showJpSettingsModal, setShowJpSettingsModal] = useState(false);

    const handleFilterReload = (nextYearId: number, nextBranchId: string) => {
        router.get(
            route('learning-preparation.index'),
            {
                academic_year_id: nextYearId,
                branch_id: nextBranchId || undefined,
            },
            { preserveState: true, preserveScroll: true }
        );
    };

    const openAddScheduleModal = (defaultClassId?: number, defaultDay?: string) => {
        setEditingSchedule(null);
        setModalDefaultClassId(defaultClassId || selectedClassId || classes[0]?.id || '');
        setModalDefaultDay(defaultDay || 'Senin');
        setShowScheduleModal(true);
    };

    const openEditScheduleModal = (item: TeachingScheduleItem) => {
        setEditingSchedule(item);
        setShowScheduleModal(true);
    };

    const currentClass = useMemo(
        () => classes.find((c) => c.id === Number(selectedClassId)) || classes[0] || null,
        [classes, selectedClassId]
    );

    const currentTeacher = useMemo(
        () => teachers.find((t) => t.id === Number(selectedTeacherId)) || teachers[0] || null,
        [teachers, selectedTeacherId]
    );

    const currentTeacherWorkload = useMemo(() => {
        if (!currentTeacher) return null;
        return workloadSummary.find((w) => w.employee_id === currentTeacher.id) || null;
    }, [workloadSummary, currentTeacher]);

    const classSchedulesByDay = useMemo(() => {
        const grouped: Record<string, TeachingScheduleItem[]> = {};
        DAYS_OF_WEEK.forEach((d) => (grouped[d] = []));
        if (!currentClass) return grouped;
        schedules.forEach((s) => {
            if (s.school_class_id !== currentClass.id) return;
            if (selectedDay !== 'semua' && s.day_of_week !== selectedDay) return;
            if (!grouped[s.day_of_week]) grouped[s.day_of_week] = [];
            grouped[s.day_of_week].push(s);
        });
        return grouped;
    }, [schedules, currentClass, selectedDay]);

    const teacherSchedulesByDay = useMemo(() => {
        const grouped: Record<string, TeachingScheduleItem[]> = {};
        DAYS_OF_WEEK.forEach((d) => (grouped[d] = []));
        if (!currentTeacher) return grouped;
        schedules.forEach((s) => {
            if (s.employee_id !== currentTeacher.id) return;
            if (selectedDay !== 'semua' && s.day_of_week !== selectedDay) return;
            if (!grouped[s.day_of_week]) grouped[s.day_of_week] = [];
            grouped[s.day_of_week].push(s);
        });
        return grouped;
    }, [schedules, currentTeacher, selectedDay]);

    const unassignedStudentsCount = useMemo(
        () => students.filter((s) => !s.current_class_id).length,
        [students]
    );

    const homeroomAssignedCount = useMemo(
        () => classes.filter((c) => Boolean(c.homeroom_teacher_id)).length,
        [classes]
    );

    return (
        <AuthenticatedLayout>
            <Head title="Persiapan Pembelajaran" />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
                {/* Flash Message */}
                {(flash?.success || flash?.error) && !dismissFlash && (
                    <div
                        className={`rounded-2xl border p-4 flex items-center justify-between text-xs shadow-2xs ${
                            flash.success
                                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                                : 'bg-rose-50 border-rose-200 text-rose-800'
                        }`}
                    >
                        <span className="font-semibold">{flash.success || flash.error}</span>
                        <button
                            type="button"
                            onClick={() => setDismissFlash(true)}
                            className="text-slate-400 hover:text-slate-600 font-bold"
                        >
                            &times;
                        </button>
                    </div>
                )}

                {/* Header */}
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
                    <div>
                        <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
                            <Link href={route('dashboard')} className="hover:text-indigo-600 font-semibold">
                                Dashboard
                            </Link>
                            <span>/</span>
                            <span className="text-slate-700 font-semibold">Persiapan Pembelajaran</span>
                        </div>
                        <h1 className="text-xl font-extrabold text-slate-900">
                            Persiapan Pembelajaran &amp; Penataan Kelas
                        </h1>
                        <p className="text-xs text-slate-500 mt-0.5">
                            Atur kompetensi mengajar guru, penugasan wali kelas, jadwal mengajar, dan penempatan kelas murid dalam satu halaman.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <select
                            value={selectedYearId}
                            onChange={(e) => {
                                const nextId = Number(e.target.value);
                                setSelectedYearId(nextId);
                                handleFilterReload(nextId, selectedBranchId);
                            }}
                            className="rounded-xl border-slate-300 text-xs py-2"
                        >
                            {academicYears.map((ay) => (
                                <option key={ay.id} value={ay.id}>
                                    TA {ay.name} {ay.is_active ? '(Aktif)' : ''}
                                </option>
                            ))}
                        </select>

                        {branches.length > 0 && (
                            <select
                                value={selectedBranchId}
                                onChange={(e) => {
                                    setSelectedBranchId(e.target.value);
                                    handleFilterReload(selectedYearId, e.target.value);
                                }}
                                className="rounded-xl border-slate-300 text-xs py-2"
                            >
                                <option value="">Semua Cabang</option>
                                {branches.map((b) => (
                                    <option key={b.id} value={String(b.id)}>
                                        {b.name}
                                    </option>
                                ))}
                            </select>
                        )}

                        <button
                            type="button"
                            onClick={() => setShowJpSettingsModal(true)}
                            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 shadow-2xs transition"
                        >
                            Pengaturan JP ({jpSettings.jp_duration_minutes}m)
                        </button>

                        <PrimaryButton
                            type="button"
                            onClick={() => openAddScheduleModal()}
                            className="text-xs py-2 px-3.5"
                        >
                            + Tambah Jadwal
                        </PrimaryButton>
                    </div>
                </div>

                {/* Quick Summary Cards */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
                        <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Guru Aktif</div>
                        <div className="text-2xl font-extrabold text-slate-900 mt-1">{teachers.length}</div>
                        <div className="text-[11px] text-slate-400 mt-0.5">Siap dijadwalkan &amp; dipetakan</div>
                    </div>
                    <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
                        <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Wali Kelas</div>
                        <div className="text-2xl font-extrabold text-slate-900 mt-1">
                            {homeroomAssignedCount} <span className="text-xs font-normal text-slate-400">/ {classes.length} kelas</span>
                        </div>
                        <div className="text-[11px] text-emerald-700 mt-0.5 font-medium">Rombel memiliki wali kelas</div>
                    </div>
                    <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
                        <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Jadwal KBM</div>
                        <div className="text-2xl font-extrabold text-slate-900 mt-1">{schedules.length}</div>
                        <div className="text-[11px] text-indigo-700 mt-0.5 font-medium">Sesi terjadwal minggu ini</div>
                    </div>
                    <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
                        <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Penempatan Murid</div>
                        <div className="text-2xl font-extrabold text-slate-900 mt-1">
                            {students.length - unassignedStudentsCount} <span className="text-xs font-normal text-slate-400">/ {students.length} murid</span>
                        </div>
                        <div className={`text-[11px] mt-0.5 font-medium ${unassignedStudentsCount > 0 ? 'text-amber-700' : 'text-emerald-700'}`}>
                            {unassignedStudentsCount > 0 ? `${unassignedStudentsCount} belum masuk kelas` : 'Semua murid sudah punya kelas'}
                        </div>
                    </div>
                </div>

                {/* Tab Navigation */}
                <div className="border-b border-slate-200 overflow-x-auto">
                    <nav className="flex space-x-6 min-w-max">
                        <button
                            type="button"
                            onClick={() => setActiveTab('teachers')}
                            className={`pb-3 font-bold text-xs flex items-center gap-2 border-b-2 transition ${
                                activeTab === 'teachers'
                                    ? 'border-indigo-600 text-indigo-600'
                                    : 'border-transparent text-slate-500 hover:text-slate-700'
                            }`}
                        >
                            <span>👩‍🏫</span>
                            <span>Guru, Wali Kelas &amp; Mapel Binaan</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => setActiveTab('teacher_schedule')}
                            className={`pb-3 font-bold text-xs flex items-center gap-2 border-b-2 transition ${
                                activeTab === 'teacher_schedule'
                                    ? 'border-indigo-600 text-indigo-600'
                                    : 'border-transparent text-slate-500 hover:text-slate-700'
                            }`}
                        >
                            <span>🗓️</span>
                            <span>Jadwal &amp; Ubah Jadwal Guru</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => setActiveTab('class_schedule')}
                            className={`pb-3 font-bold text-xs flex items-center gap-2 border-b-2 transition ${
                                activeTab === 'class_schedule'
                                    ? 'border-indigo-600 text-indigo-600'
                                    : 'border-transparent text-slate-500 hover:text-slate-700'
                            }`}
                        >
                            <span>🏫</span>
                            <span>Jadwal Per Kelas</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => setActiveTab('students')}
                            className={`pb-3 font-bold text-xs flex items-center gap-2 border-b-2 transition ${
                                activeTab === 'students'
                                    ? 'border-indigo-600 text-indigo-600'
                                    : 'border-transparent text-slate-500 hover:text-slate-700'
                            }`}
                        >
                            <span>🎒</span>
                            <span>Pengaturan Kelas Murid</span>
                            {unassignedStudentsCount > 0 && (
                                <span className="rounded-full bg-amber-100 text-amber-800 px-2 py-0.5 text-[10px] font-bold">
                                    {unassignedStudentsCount}
                                </span>
                            )}
                        </button>
                    </nav>
                </div>

                {/* Tab Contents */}
                {activeTab === 'teachers' && (
                    <HomeroomWorkloadTab
                        teachers={teachers}
                        classes={classes}
                        workloadSummary={workloadSummary}
                        targetJpPerWeek={jpSettings.target_jp_per_week}
                        onOpenHomeroomModal={(cls) => {
                            setSelectedClassForHomeroom(cls);
                            setShowHomeroomModal(true);
                        }}
                        onOpenTeacherHomeroomModal={(teacher) => {
                            setTeacherForHomeroom(teacher);
                            setShowTeacherHomeroomModal(true);
                        }}
                        onOpenSubjectsModal={(teacher) => {
                            setTeacherForSubjects(teacher);
                            setShowSubjectsModal(true);
                        }}
                    />
                )}

                {activeTab === 'teacher_schedule' && (
                    <TeacherScheduleTab
                        teachers={teachers}
                        daysOfWeek={DAYS_OF_WEEK}
                        schedulesByDay={teacherSchedulesByDay}
                        selectedTeacherId={selectedTeacherId}
                        selectedDay={selectedDay}
                        currentTeacher={currentTeacher}
                        currentTeacherWorkload={currentTeacherWorkload}
                        onSelectTeacher={setSelectedTeacherId}
                        onSelectDay={setSelectedDay}
                        onOpenAddModal={openAddScheduleModal}
                        onOpenEditModal={openEditScheduleModal}
                        onOpenDeleteModal={(schedule) => {
                            setScheduleToDelete(schedule);
                            setShowDeleteModal(true);
                        }}
                        onOpenSubjectsModal={(teacher) => {
                            setTeacherForSubjects(teacher);
                            setShowSubjectsModal(true);
                        }}
                    />
                )}

                {activeTab === 'class_schedule' && (
                    <ClassScheduleTab
                        classes={classes}
                        branches={branches}
                        daysOfWeek={DAYS_OF_WEEK}
                        schedulesByDay={classSchedulesByDay}
                        selectedClassId={selectedClassId}
                        selectedDay={selectedDay}
                        currentClass={currentClass}
                        onSelectClass={setSelectedClassId}
                        onSelectDay={setSelectedDay}
                        onOpenAddModal={openAddScheduleModal}
                        onOpenEditModal={openEditScheduleModal}
                        onOpenDeleteModal={(schedule) => {
                            setScheduleToDelete(schedule);
                            setShowDeleteModal(true);
                        }}
                        onOpenHomeroomModal={(cls) => {
                            setSelectedClassForHomeroom(cls);
                            setShowHomeroomModal(true);
                        }}
                    />
                )}

                {activeTab === 'students' && (
                    <StudentClassPlacementTab students={students} classes={classes} />
                )}
            </div>

            {/* Modals */}
            <ScheduleModal
                show={showScheduleModal}
                editingSchedule={editingSchedule}
                schedules={schedules}
                classes={classes}
                teachers={teachers}
                subjects={subjects}
                rooms={rooms}
                academicYears={academicYears}
                defaultYearId={selectedYearId}
                defaultClassId={modalDefaultClassId}
                defaultDay={modalDefaultDay}
                jpSettings={jpSettings}
                onClose={() => {
                    setShowScheduleModal(false);
                    setEditingSchedule(null);
                }}
            />

            <ScheduleDeleteModal
                show={showDeleteModal}
                schedule={scheduleToDelete}
                onClose={() => {
                    setShowDeleteModal(false);
                    setScheduleToDelete(null);
                }}
            />

            <HomeroomAssignModal
                show={showHomeroomModal}
                schoolClass={selectedClassForHomeroom}
                teachers={teachers}
                onClose={() => {
                    setShowHomeroomModal(false);
                    setSelectedClassForHomeroom(null);
                }}
            />

            <TeacherHomeroomModal
                show={showTeacherHomeroomModal}
                teacher={teacherForHomeroom}
                classes={classes}
                onClose={() => {
                    setShowTeacherHomeroomModal(false);
                    setTeacherForHomeroom(null);
                }}
            />

            <TeacherSubjectsModal
                show={showSubjectsModal}
                teacher={teacherForSubjects}
                subjects={subjects}
                onClose={() => {
                    setShowSubjectsModal(false);
                    setTeacherForSubjects(null);
                }}
            />

            <JpSettingsModal
                show={showJpSettingsModal}
                jpSettings={jpSettings}
                onClose={() => setShowJpSettingsModal(false)}
            />
        </AuthenticatedLayout>
    );
}
