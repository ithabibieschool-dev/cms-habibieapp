import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import {
    AttendanceStats,
    EmployeeAttendanceItem,
    PageProps,
} from '@/types';
import { Head, router, usePage } from '@inertiajs/react';
import React, { useState } from 'react';
import EmployeeAttendanceModal from './Partials/EmployeeAttendanceModal';
import EmployeeAttendanceSummaryBar from './Partials/EmployeeAttendanceSummaryBar';
import EmployeeAttendanceTable from './Partials/EmployeeAttendanceTable';
import EmployeeAttendanceToolbar from './Partials/EmployeeAttendanceToolbar';

interface Props {
    date: string;
    items: EmployeeAttendanceItem[];
    stats: AttendanceStats;
    filters: {
        type: string;
        search: string;
    };
}

export default function EmployeeAttendanceIndex({
    date,
    items,
    stats,
    filters,
}: Props) {
    const { flash, activeTemplate } = usePage<PageProps>().props;
    const isFm27 = activeTemplate?.slug === 'fm27' || activeTemplate?.layout_shell === 'dual-topbar-widescreen';
    const [dismissFlash, setDismissFlash] = useState(false);

    // Filter states
    const [searchQuery, setSearchQuery] = useState(filters.search || '');
    const [activeTab, setActiveTab] = useState(filters.type || '');

    // Modal state for recording/editing attendance
    const [showModal, setShowModal] = useState(false);
    const [selectedEmployee, setSelectedEmployee] = useState<EmployeeAttendanceItem | null>(null);

    // Date manipulation helper
    const handleDateChange = (newDate: string) => {
        router.get(
            route('employee-attendances.index'),
            { date: newDate, type: activeTab || undefined, search: searchQuery || undefined },
            { preserveState: true, preserveScroll: true }
        );
    };

    const handleShiftDate = (days: number) => {
        const current = new Date(date);
        current.setDate(current.getDate() + days);
        const nextDateStr = current.toISOString().split('T')[0];
        handleDateChange(nextDateStr);
    };

    const handleTabChange = (type: string) => {
        setActiveTab(type);
        router.get(
            route('employee-attendances.index'),
            { date, type: type || undefined, search: searchQuery || undefined },
            { preserveState: true, preserveScroll: true }
        );
    };

    const handleSearchChange = (query: string) => {
        setSearchQuery(query);
        router.get(
            route('employee-attendances.index'),
            {
                date,
                type: activeTab || undefined,
                search: query || undefined,
            },
            { preserveState: true, preserveScroll: true }
        );
    };

    const openEditModal = (item: EmployeeAttendanceItem) => {
        setSelectedEmployee(item);
        setShowModal(true);
    };

    const handleMarkAllPresent = () => {
        if (
            confirm(
                `Tandai semua guru dan staf yang belum presensi sebagai "Hadir" (Jam 07:00) untuk tanggal ${date}?`
            )
        ) {
            router.post(
                route('employee-attendances.mark-all-present'),
                { date, check_in: '07:00' },
                { preserveScroll: true }
            );
        }
    };

    // Format Indonesian Date string
    const formattedDate = new Date(date + 'T00:00:00').toLocaleDateString(
        'id-ID',
        {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric',
        }
    );

    return (
        <AuthenticatedLayout
            header={
                isFm27 ? undefined : (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                        <h2 className="text-xl font-bold leading-tight text-slate-900">
                            Presensi Guru & Tenaga Kependidikan
                        </h2>
                        <p className="mt-1 text-xs text-slate-500">
                            Pencatatan kehadiran, keterlambatan, izin, sakit, dan kepulangan pegawai sekolah.
                        </p>
                    </div>
                </div>
                )
            }
        >
            <Head title={`Presensi Pegawai - ${date}`} />

            <div className={isFm27 ? 'flex-1 flex flex-col gap-2 min-h-0 h-full select-none' : 'py-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5'}>
                {/* Flash Notification */}
                {flash?.success && !dismissFlash && (
                    <div className={isFm27
                        ? 'fm-panel px-3 py-1.5 text-xs font-bold text-emerald-800 bg-emerald-100 border-emerald-400 flex items-center justify-between shrink-0'
                        : 'flex items-center justify-between rounded-2xl border border-emerald-200 bg-emerald-50/90 p-4 text-emerald-800 shadow-2xs'
                    }>
                        <div className="flex items-center gap-2">
                            <span className="text-emerald-700 font-bold">✓</span>
                            <p className="text-xs text-emerald-800 font-semibold">{flash.success}</p>
                        </div>
                        <button
                            type="button"
                            onClick={() => setDismissFlash(true)}
                            className="rounded-xl p-1 text-emerald-600 hover:bg-emerald-100 transition font-bold text-xs"
                        >
                            ✕
                        </button>
                    </div>
                )}

                {/* KPI Summary Bar */}
                <div className={isFm27 ? 'shrink-0' : ''}>
                    <EmployeeAttendanceSummaryBar
                        stats={stats}
                        date={date}
                        formattedDate={formattedDate}
                    />
                </div>

                {/* Filter Toolbar & Date Navigation */}
                <div className={isFm27 ? 'shrink-0' : ''}>
                    <EmployeeAttendanceToolbar
                        date={date}
                        activeTab={activeTab}
                        searchQuery={searchQuery}
                        onDateChange={handleDateChange}
                        onShiftDate={handleShiftDate}
                        onTabChange={handleTabChange}
                        onSearchChange={handleSearchChange}
                        onMarkAllPresent={handleMarkAllPresent}
                    />
                </div>

                {/* Attendance Data Table */}
                <div className={isFm27 ? 'flex-1 min-h-0 overflow-y-auto' : ''}>
                    <EmployeeAttendanceTable
                        items={items}
                        onOpenEditModal={openEditModal}
                    />
                </div>
            </div>

            {/* Attendance Edit / Record Modal */}
            <EmployeeAttendanceModal
                show={showModal}
                onClose={() => {
                    setShowModal(false);
                    setSelectedEmployee(null);
                }}
                employee={selectedEmployee}
                date={date}
                formattedDate={formattedDate}
            />
        </AuthenticatedLayout>
    );
}
