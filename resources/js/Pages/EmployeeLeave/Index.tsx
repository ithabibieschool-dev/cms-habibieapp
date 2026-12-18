import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { PageProps } from '@/types';
import { Head, router, usePage } from '@inertiajs/react';
import React, { useState } from 'react';
import LeaveCreateModal from './Partials/LeaveCreateModal';
import LeaveDetailModal from './Partials/LeaveDetailModal';
import LeaveFilterToolbar from './Partials/LeaveFilterToolbar';
import LeaveRejectModal from './Partials/LeaveRejectModal';
import LeaveStatsCards from './Partials/LeaveStatsCards';
import LeaveTable, { EmployeeLeaveItem } from './Partials/LeaveTable';

interface EmployeeItem {
    id: number;
    name: string;
    nip: string | null;
    type: string;
}

interface Stats {
    pending_count: number;
    approved_month_count: number;
    on_leave_today_count: number;
    total_year: number;
}

interface Props {
    leaves: {
        data: EmployeeLeaveItem[];
        current_page: number;
        last_page: number;
        total: number;
        links: Array<{ url: string | null; label: string; active: boolean }>;
    };
    stats: Stats;
    filters: {
        status: string;
        leave_type: string;
        year: number | string;
        search: string;
        employee_id: string;
    };
    canManage: boolean;
    currentEmployee: EmployeeItem | null;
    activeEmployees: EmployeeItem[];
    leaveTypes: Record<string, string>;
    statuses: Record<string, string>;
}

export default function EmployeeLeaveIndex({
    leaves,
    stats,
    filters,
    canManage,
    currentEmployee,
    activeEmployees,
    leaveTypes,
    statuses,
}: Props) {
    const { flash, activeTemplate } = usePage<PageProps>().props;
    const isFm27 = activeTemplate?.slug === 'fm27' || activeTemplate?.layout_shell === 'dual-topbar-widescreen';
    const [dismissFlash, setDismissFlash] = useState(false);

    // Filter states
    const [statusFilter, setStatusFilter] = useState(filters.status || 'all');
    const [typeFilter, setTypeFilter] = useState(filters.leave_type || 'all');
    const [yearFilter, setYearFilter] = useState(filters.year || new Date().getFullYear());
    const [searchQuery, setSearchQuery] = useState(filters.search || '');

    // Modals
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showDetailModal, setShowDetailModal] = useState(false);
    const [showRejectModal, setShowRejectModal] = useState(false);
    const [selectedLeave, setSelectedLeave] = useState<EmployeeLeaveItem | null>(null);

    // Filter dispatcher
    const applyFilters = (
        newStatus = statusFilter,
        newType = typeFilter,
        newYear = yearFilter,
        newSearch = searchQuery
    ) => {
        router.get(
            route('employee-leaves.index'),
            {
                status: newStatus === 'all' ? undefined : newStatus,
                leave_type: newType === 'all' ? undefined : newType,
                year: newYear,
                search: newSearch || undefined,
            },
            { preserveState: true, preserveScroll: true }
        );
    };

    const handleStatusChange = (status: string) => {
        setStatusFilter(status);
        applyFilters(status, typeFilter, yearFilter, searchQuery);
    };

    const handleTypeChange = (type: string) => {
        setTypeFilter(type);
        applyFilters(statusFilter, type, yearFilter, searchQuery);
    };

    const handleYearChange = (year: string) => {
        setYearFilter(year);
        applyFilters(statusFilter, typeFilter, year, searchQuery);
    };

    const handleSearchChange = (query: string) => {
        setSearchQuery(query);
        applyFilters(statusFilter, typeFilter, yearFilter, query);
    };

    // Actions
    const handleApprove = (leaveId: number) => {
        if (
            confirm(
                'Konfirmasi menyetujui permohonan cuti ini? Sistem akan otomatis mencatat presensi izin/sakit pada rentang tanggal terkait.'
            )
        ) {
            router.patch(
                route('employee-leaves.approve', leaveId),
                {},
                {
                    preserveScroll: true,
                    onSuccess: () => {
                        setShowDetailModal(false);
                        setSelectedLeave(null);
                    },
                }
            );
        }
    };

    const handleCancel = (leaveId: number) => {
        if (confirm('Yakin ingin membatalkan permohonan cuti ini?')) {
            router.patch(
                route('employee-leaves.cancel', leaveId),
                {},
                {
                    preserveScroll: true,
                    onSuccess: () => {
                        setShowDetailModal(false);
                        setSelectedLeave(null);
                    },
                }
            );
        }
    };

    const openDetailModal = (item: EmployeeLeaveItem) => {
        setSelectedLeave(item);
        setShowDetailModal(true);
    };

    const openRejectModal = (item: EmployeeLeaveItem) => {
        setSelectedLeave(item);
        setShowRejectModal(true);
    };

    return (
        <AuthenticatedLayout
            header={
                isFm27 ? undefined : (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                        <h2 className="text-xl font-bold leading-tight text-slate-900">
                            Pengajuan Cuti & Izin Pegawai
                        </h2>
                        <p className="mt-1 text-xs text-slate-500">
                            Alur permohonan izin dinas, cuti tahunan, sakit dokter, serta persetujuan kepala sekolah.
                        </p>
                    </div>
                </div>
                )
            }
        >
            <Head title="Pengajuan Cuti & Izin Pegawai" />

            <div className={isFm27 ? 'flex-1 flex flex-col gap-2 min-h-0 h-full overflow-y-auto pr-0.5 select-none' : 'py-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5'}>
                {isFm27 && (
                    <div className="fm-panel p-2 shrink-0 flex items-center justify-between">
                        <span className="text-[11px] font-extrabold text-blue-700 uppercase">
                            📋 PENGAJUAN CUTI &amp; IZIN PEGAWAI
                        </span>
                    </div>
                )}
                {/* Flash Alert */}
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

                {/* KPI Stats Cards */}
                <LeaveStatsCards
                    stats={stats}
                    currentStatusFilter={statusFilter}
                    onSelectStatus={handleStatusChange}
                />

                {/* Filter & Search Toolbar */}
                <LeaveFilterToolbar
                    statusFilter={statusFilter}
                    typeFilter={typeFilter}
                    searchQuery={searchQuery}
                    year={yearFilter}
                    leaveTypes={leaveTypes}
                    statuses={statuses}
                    onStatusChange={handleStatusChange}
                    onTypeChange={handleTypeChange}
                    onYearChange={handleYearChange}
                    onSearchChange={handleSearchChange}
                    onOpenCreateModal={() => setShowCreateModal(true)}
                />

                {/* Leave Records Table */}
                <LeaveTable
                    leaves={leaves}
                    canManage={canManage}
                    onOpenDetail={openDetailModal}
                    onApprove={handleApprove}
                    onOpenReject={openRejectModal}
                />
            </div>

            {/* Create Leave Modal */}
            <LeaveCreateModal
                show={showCreateModal}
                onClose={() => setShowCreateModal(false)}
                canManage={canManage}
                currentEmployee={currentEmployee}
                activeEmployees={activeEmployees}
                leaveTypes={leaveTypes}
            />

            {/* Detail Leave Modal */}
            <LeaveDetailModal
                show={showDetailModal}
                onClose={() => {
                    setShowDetailModal(false);
                    setSelectedLeave(null);
                }}
                leave={selectedLeave}
                canManage={canManage}
                currentEmployeeId={currentEmployee?.id}
                onApprove={handleApprove}
                onOpenReject={openRejectModal}
                onCancel={handleCancel}
            />

            {/* Reject Reason Modal */}
            <LeaveRejectModal
                show={showRejectModal}
                onClose={() => {
                    setShowRejectModal(false);
                }}
                leave={selectedLeave}
                onSuccess={() => {
                    setShowRejectModal(false);
                    setShowDetailModal(false);
                    setSelectedLeave(null);
                }}
            />
        </AuthenticatedLayout>
    );
}
