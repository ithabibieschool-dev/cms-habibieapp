import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import {
    AttendanceStatus,
    ClassAttendanceSheet,
    PageProps,
    SchoolClass,
    Subject,
} from '@/types';
import { Head, router, usePage } from '@inertiajs/react';
import React, { useEffect, useState } from 'react';
import AttendanceFilterBar from './Partials/AttendanceFilterBar';
import AttendanceScannerModal from './Partials/AttendanceScannerModal';
import AttendanceSheetTable, { StudentAttendanceRow } from './Partials/AttendanceSheetTable';
import AttendanceSummaryBar from './Partials/AttendanceSummaryBar';

interface Props {
    classes: Array<SchoolClass & { grade_level?: { name: string }; homeroom_teacher?: { name: string } }>;
    subjects: Subject[];
    selectedClassId: number;
    selectedSubjectId: number | null;
    attendanceType: 'harian' | 'mapel';
    date: string;
    sheetData: ClassAttendanceSheet | null;
}

export default function StudentAttendanceIndex({
    classes,
    subjects,
    selectedClassId,
    selectedSubjectId,
    attendanceType,
    date,
    sheetData,
}: Props) {
    const { flash, activeTemplate } = usePage<PageProps>().props;
    const isFm27 = activeTemplate?.slug === 'fm27' || activeTemplate?.layout_shell === 'dual-topbar-widescreen';
    const [dismissFlash, setDismissFlash] = useState(false);

    // Local state for editable attendance rows
    const [rows, setRows] = useState<Record<number, StudentAttendanceRow>>({});
    const [submitting, setSubmitting] = useState(false);
    const [showScannerModal, setShowScannerModal] = useState(false);

    // Sync rows when sheetData changes
    useEffect(() => {
        if (sheetData?.students) {
            const initialRows: Record<number, StudentAttendanceRow> = {};
            sheetData.students.forEach((std) => {
                initialRows[std.id] = {
                    student_id: std.id,
                    status: std.attendance?.status || null,
                    check_in: std.attendance?.check_in || (attendanceType === 'harian' ? '07:00' : ''),
                    notes: std.attendance?.notes || '',
                };
            });
            setRows(initialRows);
        }
    }, [sheetData, attendanceType]);

    // Handle filter/parameter navigation
    const navigateSheet = (params: {
        class_id?: number;
        subject_id?: number | null;
        attendance_type?: 'harian' | 'mapel';
        date?: string;
    }) => {
        router.get(
            route('student-attendances.index'),
            {
                class_id: params.class_id !== undefined ? params.class_id : selectedClassId,
                subject_id:
                    params.subject_id !== undefined
                        ? params.subject_id ?? undefined
                        : selectedSubjectId ?? undefined,
                attendance_type:
                    params.attendance_type !== undefined
                        ? params.attendance_type
                        : attendanceType,
                date: params.date !== undefined ? params.date : date,
            },
            { preserveState: true, preserveScroll: true }
        );
    };

    const handleShiftDate = (days: number) => {
        const current = new Date(date);
        current.setDate(current.getDate() + days);
        const nextDateStr = current.toISOString().split('T')[0];
        navigateSheet({ date: nextDateStr });
    };

    const updateRowStatus = (studentId: number, status: AttendanceStatus) => {
        setRows((prev) => ({
            ...prev,
            [studentId]: {
                ...prev[studentId],
                status: status,
            },
        }));
    };

    const updateRowCheckIn = (studentId: number, checkIn: string) => {
        setRows((prev) => ({
            ...prev,
            [studentId]: {
                ...prev[studentId],
                check_in: checkIn,
            },
        }));
    };

    const updateRowNotes = (studentId: number, notes: string) => {
        setRows((prev) => ({
            ...prev,
            [studentId]: {
                ...prev[studentId],
                notes: notes,
            },
        }));
    };

    // Set all students locally to 'hadir' (07:00)
    const handleSetAllHadirLocally = () => {
        setRows((prev) => {
            const next = { ...prev };
            Object.keys(next).forEach((key) => {
                const id = Number(key);
                next[id] = {
                    ...next[id],
                    status: 'hadir',
                    check_in: attendanceType === 'harian' ? '07:00' : '',
                };
            });
            return next;
        });
    };

    // Bulk submit form
    const handleSubmitSheet = (e: React.FormEvent) => {
        e.preventDefault();
        const attendancesArray = Object.values(rows).filter((r) => Boolean(r.status));
        if (attendancesArray.length === 0) return;

        setSubmitting(true);
        setDismissFlash(false);

        router.post(
            route('student-attendances.bulk'),
            {
                school_class_id: selectedClassId,
                date: date,
                attendance_type: attendanceType,
                subject_id: attendanceType === 'mapel' ? selectedSubjectId : null,
                session_name: attendanceType === 'harian' ? 'Harian' : 'Sesi Mapel',
                attendances: attendancesArray,
            },
            {
                preserveScroll: true,
                onFinish: () => setSubmitting(false),
            }
        );
    };

    // Server-side mark all present
    const handleQuickMarkAllPresent = () => {
        if (
            confirm(
                `Tandai semua siswa yang belum memiliki catatan presensi di kelas ini sebagai Hadir untuk tanggal ${date}?`
            )
        ) {
            router.post(
                route('student-attendances.mark-all-present'),
                {
                    school_class_id: selectedClassId,
                    date: date,
                    attendance_type: attendanceType,
                    subject_id: attendanceType === 'mapel' ? selectedSubjectId : null,
                },
                { preserveScroll: true }
            );
        }
    };

    // Format Indonesian Date string
    const formattedDate = new Date(date + 'T00:00:00').toLocaleDateString('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    });

    const activeClass = classes.find((c) => c.id === selectedClassId);

    return (
        <AuthenticatedLayout
            header={
                isFm27 ? undefined : (
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                        <h2 className="text-xl font-bold leading-tight text-gray-900">
                            Presensi Siswa: Harian & Sesi Mapel
                        </h2>
                        <p className="mt-1 text-xs text-gray-500">
                            Pencatatan absensi peserta didik per rombongan belajar (wali kelas) atau sesi mata pelajaran.
                        </p>
                    </div>

                    {/* Date Navigation & Scanner Action Bar */}
                    <div className="flex flex-wrap items-center gap-2">
                        {/* Day Shift Navigation */}
                        <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-gray-200 shadow-2xs">
                            <button
                                type="button"
                                onClick={() => handleShiftDate(-1)}
                                className="rounded-lg p-1.5 text-gray-600 hover:bg-gray-100 transition"
                                title="Hari Sebelumnya"
                            >
                                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
                                </svg>
                            </button>

                            <input
                                type="date"
                                value={date}
                                onChange={(e) => navigateSheet({ date: e.target.value })}
                                className="border-0 p-0 text-xs font-semibold text-gray-800 focus:ring-0 cursor-pointer"
                            />

                            <button
                                type="button"
                                onClick={() => handleShiftDate(1)}
                                className="rounded-lg p-1.5 text-gray-600 hover:bg-gray-100 transition"
                                title="Hari Berikutnya"
                            >
                                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                                </svg>
                            </button>
                        </div>

                        <SecondaryButton
                            type="button"
                            onClick={() =>
                                navigateSheet({
                                    date: new Date().toISOString().split('T')[0],
                                })
                            }
                            className="text-xs py-2"
                        >
                            Hari Ini
                        </SecondaryButton>

                        {/* Scanner Kiosk Button */}
                        <button
                            type="button"
                            onClick={() => setShowScannerModal(true)}
                            className="inline-flex items-center gap-2 rounded-xl bg-indigo-900 px-3.5 py-2 text-xs font-bold text-white shadow-xs hover:bg-indigo-950 transition"
                        >
                            <svg className="h-4 w-4 text-indigo-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z"
                                />
                            </svg>
                            <span>Pemindai QR Kiosk</span>
                        </button>
                    </div>
                </div>
                )
            }
        >
            <Head title={`Presensi Siswa - ${formattedDate}`} />

            <div className={isFm27 ? 'flex-1 flex flex-col gap-2 min-h-0 h-full select-none' : 'py-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5'}>
                {isFm27 && (
                    <div className="fm-panel p-2 shrink-0 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                            <span className="text-[11px] font-extrabold text-blue-700 uppercase">
                                ✅ PRESENSI SISWA:
                            </span>
                            <span className="text-[11px] font-semibold text-slate-600">{formattedDate}</span>
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5">
                            <div className="flex items-center gap-1 bg-white px-1.5 py-0.5 rounded-sm border border-slate-300">
                                <button
                                    type="button"
                                    onClick={() => handleShiftDate(-1)}
                                    className="px-1 text-slate-600 hover:text-slate-900 font-bold text-xs"
                                    title="Hari Sebelumnya"
                                >
                                    ‹
                                </button>
                                <input
                                    type="date"
                                    value={date}
                                    onChange={(e) => navigateSheet({ date: e.target.value })}
                                    className="border-0 p-0 text-[11px] font-semibold text-slate-800 focus:ring-0 cursor-pointer"
                                />
                                <button
                                    type="button"
                                    onClick={() => handleShiftDate(1)}
                                    className="px-1 text-slate-600 hover:text-slate-900 font-bold text-xs"
                                    title="Hari Berikutnya"
                                >
                                    ›
                                </button>
                            </div>
                            <button
                                type="button"
                                onClick={() => navigateSheet({ date: new Date().toISOString().split('T')[0] })}
                                className="px-2 py-1 text-[11px] font-bold bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 rounded-sm"
                            >
                                Hari Ini
                            </button>
                            <button
                                type="button"
                                onClick={() => setShowScannerModal(true)}
                                className="px-2.5 py-1 text-[11px] font-bold bg-slate-800 text-white hover:bg-slate-900 rounded-sm"
                            >
                                📷 QR Kiosk
                            </button>
                        </div>
                    </div>
                )}

                {/* Flash Success Notification */}
                {flash?.success && !dismissFlash && (
                    <div className={isFm27
                        ? 'fm-panel px-3 py-1.5 text-xs font-bold text-emerald-800 bg-emerald-100 border-emerald-400 flex items-center justify-between shrink-0'
                        : 'flex items-center justify-between rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-800 shadow-xs'
                    }>
                        <div className="flex items-center gap-2">
                            <span className="text-emerald-700 font-bold">✓</span>
                            <p className="text-xs text-emerald-800 font-semibold">{flash.success}</p>
                        </div>
                        <button
                            type="button"
                            onClick={() => setDismissFlash(true)}
                            className="text-emerald-700 font-bold text-xs"
                        >
                            ✕
                        </button>
                    </div>
                )}

                {/* Filter Toolbar & Class/Subject Selector */}
                <div className={isFm27 ? 'shrink-0' : ''}>
                    <AttendanceFilterBar
                        classes={classes}
                        subjects={subjects}
                        selectedClassId={selectedClassId}
                        selectedSubjectId={selectedSubjectId}
                        attendanceType={attendanceType}
                        formattedDate={formattedDate}
                        onNavigate={navigateSheet}
                    />
                </div>

                {/* Compact KPI Summary Bar (Replaces old massive 7 cards) */}
                {sheetData && (
                    <div className={isFm27 ? 'shrink-0' : ''}>
                        <AttendanceSummaryBar stats={sheetData.stats} />
                    </div>
                )}

                {/* Main Attendance Table */}
                <div className={isFm27 ? 'flex-1 min-h-0 overflow-y-auto' : ''}>
                    <AttendanceSheetTable
                        sheetData={sheetData}
                        attendanceType={attendanceType}
                        rows={rows}
                        submitting={submitting}
                        date={date}
                        onUpdateRowStatus={updateRowStatus}
                        onUpdateRowCheckIn={updateRowCheckIn}
                        onUpdateRowNotes={updateRowNotes}
                        onSetAllHadirLocally={handleSetAllHadirLocally}
                        onQuickMarkAllPresent={handleQuickMarkAllPresent}
                        onSubmitSheet={handleSubmitSheet}
                    />
                </div>
            </div>

            {/* Dedicated Kiosk QR/Barcode Scanner Modal */}
            <AttendanceScannerModal
                show={showScannerModal}
                onClose={() => setShowScannerModal(false)}
                date={date}
                attendanceType={attendanceType}
                selectedClassId={selectedClassId}
                selectedSubjectId={selectedSubjectId}
                activeClassName={activeClass?.name}
                studentsSample={sheetData?.students || []}
                onSuccessfulScan={() => router.reload({ only: ['sheetData'] })}
            />
        </AuthenticatedLayout>
    );
}
