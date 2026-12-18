import PrimaryButton from '@/Components/PrimaryButton';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import {
    AcademicYear,
    Employee,
    PageProps,
    RoomItem,
    ScheduleWeekOption,
    SchoolBranch,
    SchoolClass,
    Subject,
    SubjectTopicOption,
    TeacherWorkloadItem,
    TeachingScheduleItem,
} from '@/types';
import { Head, router, usePage } from '@inertiajs/react';
import React, { useMemo, useState } from 'react';
import ClassScheduleTab from './Partials/ClassScheduleTab';
import HomeroomAssignModal from './Partials/HomeroomAssignModal';
import HomeroomWorkloadTab from './Partials/HomeroomWorkloadTab';
import JpSettingsModal from './Partials/JpSettingsModal';
import { DEFAULT_JP_SETTINGS, JpSettings } from './Partials/jpSlotUtils';
import RoomOccupancyTab from './Partials/RoomOccupancyTab';
import ScheduleDeleteModal from './Partials/ScheduleDeleteModal';
import ScheduleMetricCards from './Partials/ScheduleMetricCards';
import ScheduleModal from './Partials/ScheduleModal';
import TeacherScheduleTab from './Partials/TeacherScheduleTab';
import TeacherSubjectsModal from './Partials/TeacherSubjectsModal';
import WeeklyTopicModal from './Partials/WeeklyTopicModal';

interface Props {
    schedules: TeachingScheduleItem[];
    workloadSummary: TeacherWorkloadItem[];
    teachers: Employee[];
    classes: SchoolClass[];
    subjects: Subject[];
    subjectTopics?: SubjectTopicOption[];
    weekOptions?: ScheduleWeekOption[];
    academicYears: AcademicYear[];
    activeAcademicYear: AcademicYear | null;
    branches?: SchoolBranch[];
    rooms?: RoomItem[];
    roomOccupancy?: any;
    jpSettings?: JpSettings;
    filters: {
        school_class_id?: string | null;
        employee_id?: string | null;
        room_id?: string | null;
        day_of_week?: string | null;
        branch_id?: string | null;
        academic_year_id?: string | null;
    };
}

const DAYS_OF_WEEK = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'] as const;

export default function ScheduleIndex({
    schedules,
    workloadSummary,
    teachers,
    classes,
    subjects,
    subjectTopics = [],
    weekOptions = [],
    academicYears,
    activeAcademicYear,
    branches = [],
    rooms = [],
    roomOccupancy,
    jpSettings = DEFAULT_JP_SETTINGS,
    filters,
}: Props) {
    const { flash, activeTemplate } = usePage<PageProps>().props;
    const isFm27 =
        activeTemplate?.slug === 'fm27' ||
        activeTemplate?.layout_shell === 'dual-topbar-widescreen';
    const [dismissFlash, setDismissFlash] = useState(false);

    // Active Tab
    const [activeTab, setActiveTab] = useState<'class' | 'teacher' | 'homeroom_workload' | 'room_occupancy'>(
        filters.employee_id ? 'teacher' : filters.room_id ? 'room_occupancy' : 'class'
    );

    // Filter selections
    const [selectedBranchId, setSelectedBranchId] = useState<string>(filters.branch_id || '');
    const [selectedClassId, setSelectedClassId] = useState<number | ''>(
        filters.school_class_id ? Number(filters.school_class_id) : classes[0]?.id ?? ''
    );
    const [selectedTeacherId, setSelectedTeacherId] = useState<number | ''>(
        filters.employee_id ? Number(filters.employee_id) : teachers[0]?.id ?? ''
    );
    const [selectedRoomId, setSelectedRoomId] = useState<number | ''>(
        filters.room_id ? Number(filters.room_id) : rooms[0]?.id ?? ''
    );
    const [selectedDay, setSelectedDay] = useState<string>(filters.day_of_week || 'semua');
    const [selectedYearId, setSelectedYearId] = useState<number>(
        filters.academic_year_id
            ? Number(filters.academic_year_id)
            : activeAcademicYear?.id || academicYears[0]?.id || 0
    );

    // Modals
    const [showScheduleModal, setShowScheduleModal] = useState(false);
    const [editingSchedule, setEditingSchedule] = useState<TeachingScheduleItem | null>(null);
    const [modalDefaultClassId, setModalDefaultClassId] = useState<number | ''>('');
    const [modalDefaultDay, setModalDefaultDay] = useState<string>('Senin');

    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [scheduleToDelete, setScheduleToDelete] = useState<TeachingScheduleItem | null>(null);

    const [showHomeroomModal, setShowHomeroomModal] = useState(false);
    const [selectedClassForHomeroom, setSelectedClassForHomeroom] = useState<SchoolClass | null>(null);

    const [showSubjectsModal, setShowSubjectsModal] = useState(false);
    const [teacherForSubjects, setTeacherForSubjects] = useState<Employee | null>(null);

    const [showJpSettingsModal, setShowJpSettingsModal] = useState(false);

    const [showWeeklyTopicModal, setShowWeeklyTopicModal] = useState(false);
    const [scheduleForWeeklyTopic, setScheduleForWeeklyTopic] = useState<TeachingScheduleItem | null>(null);
    const currentWeekStart = weekOptions[0]?.week_start_date || '';

    const openWeeklyTopicModal = (item: TeachingScheduleItem) => {
        setScheduleForWeeklyTopic(item);
        setShowWeeklyTopicModal(true);
    };

    // Handle branch change
    const handleBranchChange = (branchId: string) => {
        setSelectedBranchId(branchId);
        router.get(
            route('schedules.index'),
            {
                academic_year_id: selectedYearId,
                branch_id: branchId || undefined,
            },
            { preserveState: true, preserveScroll: true }
        );
    };

    // Handle academic year change
    const handleYearChange = (yearId: number) => {
        setSelectedYearId(yearId);
        router.get(
            route('schedules.index'),
            {
                academic_year_id: yearId,
                branch_id: selectedBranchId || undefined,
            },
            { preserveState: true, preserveScroll: true }
        );
    };

    // Open Add Schedule Modal
    const openAddScheduleModal = (defaultClassId?: number, defaultDay?: string) => {
        setEditingSchedule(null);
        setModalDefaultClassId(defaultClassId || selectedClassId || classes[0]?.id || '');
        setModalDefaultDay(defaultDay || 'Senin');
        setShowScheduleModal(true);
    };

    // Open Edit Schedule Modal
    const openEditScheduleModal = (item: TeachingScheduleItem) => {
        setEditingSchedule(item);
        setShowScheduleModal(true);
    };

    // Current Class, Teacher, Room details
    const currentClass = useMemo(() => {
        return classes.find((c) => c.id === Number(selectedClassId)) || classes[0] || null;
    }, [classes, selectedClassId]);

    const currentTeacher = useMemo(() => {
        return teachers.find((t) => t.id === Number(selectedTeacherId)) || teachers[0] || null;
    }, [teachers, selectedTeacherId]);

    const currentTeacherWorkload = useMemo(() => {
        if (!currentTeacher) return null;
        return workloadSummary.find((w) => w.employee_id === currentTeacher.id) || null;
    }, [workloadSummary, currentTeacher]);

    const activeSelectedRoom = useMemo(() => {
        return rooms.find((r) => r.id === Number(selectedRoomId)) || rooms[0] || null;
    }, [rooms, selectedRoomId]);

    // Filter schedules for Class tab
    const classSchedulesByDay = useMemo(() => {
        const targetClassId = currentClass?.id;
        const filtered = schedules.filter((s) => s.school_class_id === targetClassId);
        const map: Record<string, TeachingScheduleItem[]> = {};
        DAYS_OF_WEEK.forEach((day) => {
            map[day] = filtered
                .filter((s) => s.day_of_week === day)
                .sort((a, b) => a.start_time.localeCompare(b.start_time));
        });
        return map;
    }, [schedules, currentClass]);

    // Filter schedules for Teacher tab
    const teacherSchedulesByDay = useMemo(() => {
        const targetTeacherId = currentTeacher?.id;
        const filtered = schedules.filter((s) => s.employee_id === targetTeacherId);
        const map: Record<string, TeachingScheduleItem[]> = {};
        DAYS_OF_WEEK.forEach((day) => {
            map[day] = filtered
                .filter((s) => s.day_of_week === day)
                .sort((a, b) => a.start_time.localeCompare(b.start_time));
        });
        return map;
    }, [schedules, currentTeacher]);

    // Filter schedules for Room Occupancy tab
    const roomSchedulesByDay = useMemo(() => {
        const targetRoomId = activeSelectedRoom?.id;
        const filtered = schedules.filter((s) => s.room_id === targetRoomId);
        const map: Record<string, TeachingScheduleItem[]> = {};
        DAYS_OF_WEEK.forEach((day) => {
            map[day] = filtered
                .filter((s) => s.day_of_week === day)
                .sort((a, b) => a.start_time.localeCompare(b.start_time));
        });
        return map;
    }, [schedules, activeSelectedRoom]);

    // Metrics
    const totalSchedulesCount = schedules.length;
    const teachersWithScheduleCount = new Set(schedules.map((s) => s.employee_id)).size;
    const classesWithScheduleCount = new Set(schedules.map((s) => s.school_class_id)).size;
    const fulfilled24JpCount = workloadSummary.filter((w) => w.target_fulfilled).length;

    return (
        <AuthenticatedLayout>
            <Head title="Jadwal & Penugasan Mengajar Guru" />

            <div
                className={
                    isFm27
                        ? 'flex-1 flex flex-col gap-2 min-h-0 h-full select-none'
                        : 'py-6 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-6'
                }
            >
                {/* Flash Messages */}
                {flash?.success && !dismissFlash && (
                    <div
                        className={
                            isFm27
                                ? 'fm-panel px-3 py-1.5 text-xs font-bold text-emerald-800 bg-emerald-100 border-emerald-400 flex items-center justify-between shrink-0'
                                : 'flex items-center justify-between p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 shadow-2xs'
                        }
                    >
                        <div className="flex items-center gap-2">
                            <span className="font-bold">✓</span>
                            <span className="font-semibold text-xs">{flash.success}</span>
                        </div>
                        <button
                            type="button"
                            onClick={() => setDismissFlash(true)}
                            className="text-emerald-700 hover:text-emerald-950 font-bold"
                        >
                            &times;
                        </button>
                    </div>
                )}

                {flash?.error && !dismissFlash && (
                    <div
                        className={
                            isFm27
                                ? 'fm-panel px-3 py-1.5 text-xs font-bold text-rose-800 bg-rose-100 border-rose-400 flex items-center justify-between shrink-0'
                                : 'flex items-center justify-between p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 shadow-2xs'
                        }
                    >
                        <div className="flex items-center gap-2">
                            <span className="font-bold">!</span>
                            <span className="font-semibold text-xs">{flash.error}</span>
                        </div>
                        <button
                            type="button"
                            onClick={() => setDismissFlash(true)}
                            className="text-rose-700 hover:text-rose-950 font-bold"
                        >
                            &times;
                        </button>
                    </div>
                )}

                {isFm27 ? (
                    <>
                        {/* FM27 Top 4 Schedule KPI Cards */}
                        <section className="grid grid-cols-2 lg:grid-cols-4 gap-2 shrink-0">
                            <div className="fm-top-card px-3 py-2 flex items-center justify-between">
                                <div className="flex items-center space-x-2.5 min-w-0">
                                    <div className="w-7 h-7 rounded-full bg-[#14171D] text-white flex items-center justify-center text-xs shrink-0">
                                        🗓
                                    </div>
                                    <div className="min-w-0">
                                        <div className="font-extrabold text-[11px] text-gray-900 leading-tight truncate">
                                            Total Jadwal KBM
                                        </div>
                                        <div className="text-[10.5px] text-gray-600 truncate">
                                            T.A {activeAcademicYear?.name || 'Aktif'}
                                        </div>
                                    </div>
                                </div>
                                <span className="text-xs font-black text-[#1565D8]">{totalSchedulesCount}</span>
                            </div>

                            <div className="fm-top-card px-3 py-2 flex items-center justify-between">
                                <div className="flex items-center space-x-2.5 min-w-0">
                                    <div className="w-7 h-7 rounded-full bg-blue-700 text-white flex items-center justify-center text-xs shrink-0">
                                        👨‍🏫
                                    </div>
                                    <div className="min-w-0">
                                        <div className="font-extrabold text-[11px] text-gray-900 leading-tight truncate">
                                            Guru Terjadwal
                                        </div>
                                        <div className="text-[10.5px] text-gray-600 truncate">
                                            Dari {teachers.length} guru aktif
                                        </div>
                                    </div>
                                </div>
                                <span className="text-xs font-black text-blue-700">{teachersWithScheduleCount}</span>
                            </div>

                            <div className="fm-top-card px-3 py-2 flex items-center justify-between">
                                <div className="flex items-center space-x-2.5 min-w-0">
                                    <div className="w-7 h-7 rounded-full bg-emerald-700 text-white flex items-center justify-center text-xs shrink-0">
                                        🏫
                                    </div>
                                    <div className="min-w-0">
                                        <div className="font-extrabold text-[11px] text-gray-900 leading-tight truncate">
                                            Rombel Terjadwal
                                        </div>
                                        <div className="text-[10.5px] text-gray-600 truncate">
                                            Dari {classes.length} rombel
                                        </div>
                                    </div>
                                </div>
                                <span className="text-xs font-black text-emerald-700">{classesWithScheduleCount}</span>
                            </div>

                            <div className="fm-top-card px-3 py-2 flex items-center justify-between">
                                <div className="flex items-center space-x-2.5 min-w-0">
                                    <div className="w-7 h-7 rounded-full bg-purple-700 text-white flex items-center justify-center text-xs shrink-0">
                                        📊
                                    </div>
                                    <div className="min-w-0">
                                        <div className="font-extrabold text-[11px] text-gray-900 leading-tight truncate">
                                            Target 24 JP Penuh
                                        </div>
                                        <div className="text-[10.5px] text-gray-600 truncate">
                                            Dari {workloadSummary.length} beban guru
                                        </div>
                                    </div>
                                </div>
                                <span className="text-xs font-black text-purple-700">{fulfilled24JpCount}</span>
                            </div>
                        </section>

                        {/* FM27 Tactical Tabs & Controls Bar */}
                        <div className="fm-panel p-2.5 shrink-0 flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-1.5">
                                {[
                                    { key: 'class', label: '🏫 Per Rombel/Kelas' },
                                    { key: 'teacher', label: '👤 Per Guru' },
                                    { key: 'homeroom_workload', label: '📊 Beban 24 JP & Wali Kelas' },
                                    { key: 'room_occupancy', label: '📍 Utilisasi Ruangan' },
                                ].map((tab) => (
                                    <button
                                        key={tab.key}
                                        type="button"
                                        onClick={() => setActiveTab(tab.key as any)}
                                        className={`px-2.5 py-1 rounded text-[11px] border transition ${
                                            activeTab === tab.key
                                                ? 'bg-[#14171D] text-white border-black font-extrabold'
                                                : 'bg-[#E2E6EC] text-gray-800 border-[#B5BDC6] font-semibold hover:bg-[#D5DBE3]'
                                        }`}
                                    >
                                        {tab.label}
                                    </button>
                                ))}
                            </div>

                            <div className="flex flex-wrap items-center gap-1.5">
                                {branches.length > 1 && (
                                    <select
                                        value={selectedBranchId}
                                        onChange={(e) => handleBranchChange(e.target.value)}
                                        className="bg-[#E2E6EC] border border-[#B5BDC6] rounded text-[11px] font-semibold px-2 py-1 text-gray-800"
                                    >
                                        <option value="">Semua Cabang</option>
                                        {branches.map((b) => (
                                            <option key={b.id} value={b.id}>
                                                {b.name} ({b.code})
                                            </option>
                                        ))}
                                    </select>
                                )}

                                {academicYears.length > 1 && (
                                    <select
                                        value={selectedYearId}
                                        onChange={(e) => handleYearChange(Number(e.target.value))}
                                        className="bg-[#E2E6EC] border border-[#B5BDC6] rounded text-[11px] font-semibold px-2 py-1 text-gray-800"
                                    >
                                        {academicYears.map((ay) => (
                                            <option key={ay.id} value={ay.id}>
                                                {ay.name} {ay.is_active ? '(Aktif)' : ''}
                                            </option>
                                        ))}
                                    </select>
                                )}

                                <button
                                    type="button"
                                    onClick={() => setShowJpSettingsModal(true)}
                                    className="px-3 py-1 rounded border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-[11px] font-bold shadow-2xs"
                                >
                                    Pengaturan JP ({jpSettings.jp_duration_minutes}m)
                                </button>
                                <button
                                    type="button"
                                    onClick={() => openAddScheduleModal()}
                                    className="px-3 py-1 rounded bg-[#1565D8] hover:bg-[#104FB0] text-white text-[11px] font-extrabold shadow-2xs"
                                >
                                    + Tambah Jadwal KBM
                                </button>
                            </div>
                        </div>
                    </>
                ) : (
                    <>
                        {/* Header Section */}
                        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-2xs">
                            <div>
                                <div className="flex items-center gap-2 mb-1">
                                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-100">
                                        Kurikulum & Penjadwalan KBM
                                    </span>
                                    <span className="text-xs text-slate-500">
                                        T.A: <strong>{activeAcademicYear?.name || 'Aktif'}</strong>
                                    </span>
                                </div>
                                <h1 className="text-xl font-bold text-slate-900 tracking-tight">
                                    Jadwal Pelajaran & Matriks KBM Guru
                                </h1>
                                <p className="text-xs text-slate-500 mt-0.5">
                                    Atur distribusi jam mengajar mingguan, penugasan wali kelas, pencegahan bentrok ruang, dan monitoring target 24 JP sertifikasi.
                                </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                                {branches.length > 1 && (
                                    <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5">
                                        <span className="text-xs font-semibold text-slate-500">Cabang:</span>
                                        <select
                                            value={selectedBranchId}
                                            onChange={(e) => handleBranchChange(e.target.value)}
                                            className="text-xs border-0 bg-transparent font-bold text-slate-800 p-0 pr-6 focus:ring-0 cursor-pointer"
                                        >
                                            <option value="">Semua Cabang</option>
                                            {branches.map((b) => (
                                                <option key={b.id} value={b.id}>
                                                    {b.name} ({b.code})
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                )}

                                {academicYears.length > 1 && (
                                    <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5">
                                        <span className="text-xs font-semibold text-slate-500">T.A:</span>
                                        <select
                                            value={selectedYearId}
                                            onChange={(e) => handleYearChange(Number(e.target.value))}
                                            className="text-xs border-0 bg-transparent font-bold text-slate-800 p-0 pr-6 focus:ring-0 cursor-pointer"
                                        >
                                            {academicYears.map((ay) => (
                                                <option key={ay.id} value={ay.id}>
                                                    {ay.name} {ay.is_active ? '(Aktif)' : ''}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                )}

                                <button
                                    type="button"
                                    onClick={() => setShowJpSettingsModal(true)}
                                    className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 shadow-2xs transition"
                                >
                                    Pengaturan JP ({jpSettings.jp_duration_minutes}m)
                                </button>
                                <PrimaryButton
                                    onClick={() => openAddScheduleModal()}
                                    className="text-xs py-2 px-3.5 flex items-center gap-1.5 shadow-xs"
                                >
                                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                                    </svg>
                                    <span>+ Tambah Jadwal KBM</span>
                                </PrimaryButton>
                            </div>
                        </div>

                        {/* Quick Summary Metric Cards */}
                        <ScheduleMetricCards
                            totalSchedulesCount={totalSchedulesCount}
                            teachersWithScheduleCount={teachersWithScheduleCount}
                            totalTeachers={teachers.length}
                            classesWithScheduleCount={classesWithScheduleCount}
                            totalClasses={classes.length}
                            fulfilled24JpCount={fulfilled24JpCount}
                            totalWorkload={workloadSummary.length}
                            targetJpPerWeek={jpSettings.target_jp_per_week}
                        />

                        {/* Tab Navigation */}
                        <div className="border-b border-slate-200">
                            <nav className="flex space-x-6">
                                <button
                                    type="button"
                                    onClick={() => setActiveTab('class')}
                                    className={`pb-3 font-bold text-xs flex items-center gap-2 border-b-2 transition ${
                                        activeTab === 'class'
                                            ? 'border-indigo-600 text-indigo-600'
                                            : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
                                    }`}
                                >
                                    <span>🏫</span>
                                    <span>Jadwal Per Rombel/Kelas</span>
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setActiveTab('teacher')}
                                    className={`pb-3 font-bold text-xs flex items-center gap-2 border-b-2 transition ${
                                        activeTab === 'teacher'
                                            ? 'border-indigo-600 text-indigo-600'
                                            : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
                                    }`}
                                >
                                    <span>👤</span>
                                    <span>Jadwal Per Guru</span>
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setActiveTab('homeroom_workload')}
                                    className={`pb-3 font-bold text-xs flex items-center gap-2 border-b-2 transition ${
                                        activeTab === 'homeroom_workload'
                                            ? 'border-indigo-600 text-indigo-600'
                                            : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
                                    }`}
                                >
                                    <span>📊</span>
                                    <span>Beban 24 JP & Wali Kelas</span>
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setActiveTab('room_occupancy')}
                                    className={`pb-3 font-bold text-xs flex items-center gap-2 border-b-2 transition ${
                                        activeTab === 'room_occupancy'
                                            ? 'border-indigo-600 text-indigo-600'
                                            : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
                                    }`}
                                >
                                    <span>📍</span>
                                    <span>Utilisasi Ruangan & Fasilitas</span>
                                </button>
                            </nav>
                        </div>
                    </>
                )}

                {/* TAB 1: Jadwal Per Kelas */}
                {activeTab === 'class' && (
                    <ClassScheduleTab
                        classes={classes}
                        branches={branches}
                        selectedClassId={selectedClassId}
                        selectedDay={selectedDay}
                        daysOfWeek={DAYS_OF_WEEK}
                        schedulesByDay={classSchedulesByDay}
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
                        onOpenWeeklyTopicModal={openWeeklyTopicModal}
                        currentWeekStart={currentWeekStart}
                    />
                )}

                {/* TAB 2: Jadwal Per Guru */}
                {activeTab === 'teacher' && (
                    <TeacherScheduleTab
                        teachers={teachers}
                        selectedTeacherId={selectedTeacherId}
                        selectedDay={selectedDay}
                        daysOfWeek={DAYS_OF_WEEK}
                        schedulesByDay={teacherSchedulesByDay}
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
                        onOpenWeeklyTopicModal={openWeeklyTopicModal}
                        currentWeekStart={currentWeekStart}
                    />
                )}

                {/* TAB 3: Distribusi Wali Kelas & Beban 24 JP */}
                {activeTab === 'homeroom_workload' && (
                    <HomeroomWorkloadTab
                        teachers={teachers}
                        classes={classes}
                        workloadSummary={workloadSummary}
                        targetJpPerWeek={jpSettings.target_jp_per_week}
                        onOpenHomeroomModal={(cls) => {
                            setSelectedClassForHomeroom(cls);
                            setShowHomeroomModal(true);
                        }}
                        onOpenSubjectsModal={(teacher) => {
                            setTeacherForSubjects(teacher);
                            setShowSubjectsModal(true);
                        }}
                    />
                )}

                {/* TAB 4: Keterisian & Utilisasi Ruangan */}
                {activeTab === 'room_occupancy' && (
                    <RoomOccupancyTab
                        rooms={rooms}
                        selectedRoomId={selectedRoomId}
                        daysOfWeek={DAYS_OF_WEEK}
                        schedulesByDay={roomSchedulesByDay}
                        activeRoom={activeSelectedRoom}
                        roomOccupancy={roomOccupancy}
                        onSelectRoom={setSelectedRoomId}
                        onOpenEditModal={openEditScheduleModal}
                        onOpenDeleteModal={(schedule) => {
                            setScheduleToDelete(schedule);
                            setShowDeleteModal(true);
                        }}
                    />
                )}
            </div>

            {/* Modal Tambah / Edit Jadwal */}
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

            {/* Modal Konfirmasi Hapus Jadwal */}
            <ScheduleDeleteModal
                show={showDeleteModal}
                schedule={scheduleToDelete}
                onClose={() => {
                    setShowDeleteModal(false);
                    setScheduleToDelete(null);
                }}
            />

            {/* Modal Penetapan Wali Kelas */}
            <HomeroomAssignModal
                show={showHomeroomModal}
                schoolClass={selectedClassForHomeroom}
                teachers={teachers}
                onClose={() => {
                    setShowHomeroomModal(false);
                    setSelectedClassForHomeroom(null);
                }}
            />

            {/* Modal Pengaturan Mapel Binaan Guru */}
            <TeacherSubjectsModal
                show={showSubjectsModal}
                teacher={teacherForSubjects}
                subjects={subjects}
                onClose={() => {
                    setShowSubjectsModal(false);
                    setTeacherForSubjects(null);
                }}
            />

            {/* Modal Pengaturan JP & Pola Slot Jadwal */}
            <JpSettingsModal
                show={showJpSettingsModal}
                jpSettings={jpSettings}
                onClose={() => setShowJpSettingsModal(false)}
            />

            {/* Modal Pengaturan Topik Pembelajaran Mingguan */}
            <WeeklyTopicModal
                show={showWeeklyTopicModal}
                schedule={scheduleForWeeklyTopic}
                weekOptions={weekOptions}
                subjectTopics={subjectTopics}
                onClose={() => {
                    setShowWeeklyTopicModal(false);
                    setScheduleForWeeklyTopic(null);
                }}
            />
        </AuthenticatedLayout>
    );
}
