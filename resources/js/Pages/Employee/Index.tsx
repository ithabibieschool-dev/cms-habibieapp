import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Employee, GradeLevel, PageProps, Subject } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import React, { useState } from 'react';
import EmployeeExcelSyncModal from './Partials/EmployeeExcelSyncModal';
import EmployeeFilterToolbar from './Partials/EmployeeFilterToolbar';
import EmployeeFormModal from './Partials/EmployeeFormModal';
import EmployeeStatsCards from './Partials/EmployeeStatsCards';
import EmployeeTable from './Partials/EmployeeTable';
import TeacherCompetencyModal from './Partials/TeacherCompetencyModal';

interface EmployeeIndexProps {
    employees: Employee[];
    subjects: Subject[];
    gradeLevels?: GradeLevel[];
    allSubjectsWithTopics?: Subject[];
    filters: {
        type?: string;
        search?: string;
    };
}

export default function EmployeeIndex({
    employees,
    subjects,
    gradeLevels = [],
    allSubjectsWithTopics = [],
    filters,
}: EmployeeIndexProps) {
    const { flash, activeTemplate } = usePage<PageProps>().props;
    const isFm27 =
        activeTemplate?.slug === 'fm27' ||
        activeTemplate?.layout_shell === 'dual-topbar-widescreen';
    const [dismissFlash, setDismissFlash] = useState(false);

    // Filter states
    const [searchQuery, setSearchQuery] = useState(filters.search || '');
    const [activeFilter, setActiveFilter] = useState(filters.type || 'semua');

    // Modals
    const [showFormModal, setShowFormModal] = useState(false);
    const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);

    const [showCompetencyModal, setShowCompetencyModal] = useState(false);
    const [competencyEmployee, setCompetencyEmployee] = useState<Employee | null>(null);
    const [showExcelSyncModal, setShowExcelSyncModal] = useState(false);

    // KPI Counters
    const totalEmployees = employees.length;
    const totalTeachers = employees.filter((e) => e.type === 'guru').length;
    const totalStaff = employees.filter((e) => e.type === 'staf' || e.type === 'kepala_sekolah').length;
    const totalPermanent = employees.filter((e) => e.employment_status === 'tetap').length;

    const handleFilterType = (type: string) => {
        setActiveFilter(type);
        router.get(
            route('employees.index'),
            {
                type: type === 'semua' ? undefined : type,
                search: searchQuery || undefined,
            },
            { preserveState: true, preserveScroll: true }
        );
    };

    const handleSearchChange = (query: string) => {
        setSearchQuery(query);
        router.get(
            route('employees.index'),
            {
                type: activeFilter === 'semua' ? undefined : activeFilter,
                search: query || undefined,
            },
            { preserveState: true, preserveScroll: true }
        );
    };

    const openCreateModal = () => {
        setEditingEmployee(null);
        setShowFormModal(true);
    };

    const openEditModal = (emp: Employee) => {
        setEditingEmployee(emp);
        setShowFormModal(true);
    };

    const openCompetencyModal = (emp: Employee) => {
        setCompetencyEmployee(emp);
        setShowCompetencyModal(true);
    };

    const handleDelete = (emp: Employee) => {
        if (confirm(`Yakin ingin menghapus pegawai "${emp.name}"? Akun akses sistem terkait juga akan dihapus.`)) {
            router.delete(route('employees.destroy', emp.id), {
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
                                Direktori Pegawai & Tenaga Kependidikan
                            </h2>
                            <p className="mt-1 text-xs text-slate-500">
                                Kelola data biodata pendidik, staf TU, status kepegawaian, dan hak akses login sistem.
                            </p>
                        </div>
                    </div>
                )
            }
        >
            <Head title="Direktori Pegawai & Pendidik" />

            {isFm27 ? (
                /* ============================================================= */
                /* FM27 STAFF DIRECTORY VIEW (FULL-HEIGHT HIGH-DENSITY)          */
                /* ============================================================= */
                <div className="flex-1 flex flex-col gap-2 min-h-0 h-full select-none">
                    {/* Flash Notification */}
                    {flash?.success && !dismissFlash && (
                        <div className="fm-panel px-3 py-1.5 text-xs font-bold text-emerald-800 bg-emerald-100 border-emerald-400 flex items-center justify-between shrink-0">
                            <span>✓ {flash.success}</span>
                            <button
                                type="button"
                                onClick={() => setDismissFlash(true)}
                                className="text-emerald-700 hover:text-emerald-950 font-bold"
                            >
                                ✕
                            </button>
                        </div>
                    )}

                    {/* 1. TOP 4 STAFF KPI CARDS */}
                    <section className="grid grid-cols-2 lg:grid-cols-4 gap-2 shrink-0">
                        <div
                            onClick={() => handleFilterType('semua')}
                            className={`fm-top-card px-3 py-2 flex items-center justify-between cursor-pointer ${
                                activeFilter === 'semua' ? 'ring-2 ring-[#1565D8]' : ''
                            }`}
                        >
                            <div className="flex items-center space-x-2.5 min-w-0">
                                <div className="w-7 h-7 rounded-full bg-[#14171D] text-white flex items-center justify-center text-xs shrink-0">
                                    👥
                                </div>
                                <div className="min-w-0">
                                    <div className="font-extrabold text-[11px] text-gray-900 leading-tight truncate">
                                        Semua Pegawai & Staf
                                    </div>
                                    <div className="text-[10.5px] text-gray-600 truncate">
                                        Total SDM terdaftar
                                    </div>
                                </div>
                            </div>
                            <span className="text-xs font-black text-[#1565D8]">{totalEmployees}</span>
                        </div>

                        <div
                            onClick={() => handleFilterType(activeFilter === 'guru' ? 'semua' : 'guru')}
                            className={`fm-top-card px-3 py-2 flex items-center justify-between cursor-pointer ${
                                activeFilter === 'guru' ? 'ring-2 ring-blue-600' : ''
                            }`}
                        >
                            <div className="flex items-center space-x-2.5 min-w-0">
                                <div className="w-7 h-7 rounded-full bg-blue-700 text-white flex items-center justify-center text-xs shrink-0">
                                    👨‍🏫
                                </div>
                                <div className="min-w-0">
                                    <div className="font-extrabold text-[11px] text-gray-900 leading-tight truncate">
                                        Tutor & Pendidik
                                    </div>
                                    <div className="text-[10.5px] text-gray-600 truncate">
                                        Klik untuk filter guru
                                    </div>
                                </div>
                            </div>
                            <span className="text-xs font-black text-blue-700">{totalTeachers}</span>
                        </div>

                        <div
                            onClick={() => handleFilterType(activeFilter === 'staf' ? 'semua' : 'staf')}
                            className={`fm-top-card px-3 py-2 flex items-center justify-between cursor-pointer ${
                                activeFilter === 'staf' ? 'ring-2 ring-amber-600' : ''
                            }`}
                        >
                            <div className="flex items-center space-x-2.5 min-w-0">
                                <div className="w-7 h-7 rounded-full bg-amber-600 text-white flex items-center justify-center text-xs shrink-0">
                                    💼
                                </div>
                                <div className="min-w-0">
                                    <div className="font-extrabold text-[11px] text-gray-900 leading-tight truncate">
                                        Manajemen & Staf TU
                                    </div>
                                    <div className="text-[10.5px] text-gray-600 truncate">
                                        Operasional & tata usaha
                                    </div>
                                </div>
                            </div>
                            <span className="text-xs font-black text-amber-700">{totalStaff}</span>
                        </div>

                        <div className="fm-top-card px-3 py-2 flex items-center justify-between">
                            <div className="flex items-center space-x-2.5 min-w-0">
                                <div className="w-7 h-7 rounded-full bg-emerald-700 text-white flex items-center justify-center text-xs shrink-0">
                                    ✓
                                </div>
                                <div className="min-w-0">
                                    <div className="font-extrabold text-[11px] text-gray-900 leading-tight truncate">
                                        Pegawai Tetap
                                    </div>
                                    <div className="text-[10.5px] text-gray-600 truncate">
                                        Status kontrak permanen
                                    </div>
                                </div>
                            </div>
                            <span className="text-xs font-black text-emerald-700">{totalPermanent}</span>
                        </div>
                    </section>

                    {/* 2. TACTICAL FILTER & ACTION BAR */}
                    <div className="fm-panel p-2.5 shrink-0 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5 flex-1">
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => handleSearchChange(e.target.value)}
                                placeholder="Cari nama, NIP, email, atau nomor HP..."
                                className="bg-white border border-[#B5BDC6] rounded text-[11px] px-2.5 py-1 text-gray-800 focus:outline-none focus:border-blue-600 w-52 sm:w-64"
                            />
                            <select
                                value={activeFilter}
                                onChange={(e) => handleFilterType(e.target.value)}
                                className="bg-[#E2E6EC] hover:bg-[#D5DBE3] border border-[#B5BDC6] rounded text-[11px] font-semibold px-2 py-1 text-gray-800 focus:outline-none cursor-pointer"
                            >
                                <option value="semua">Semua Kategori ({totalEmployees})</option>
                                <option value="guru">Guru & Tutor ({totalTeachers})</option>
                                <option value="staf">Staf & Manajemen ({totalStaff})</option>
                                <option value="kepala_sekolah">Kepala Sekolah</option>
                                <option value="konselor_bk">Konselor BK</option>
                            </select>
                            {(searchQuery || activeFilter !== 'semua') && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSearchQuery('');
                                        setActiveFilter('semua');
                                        router.get(route('employees.index'), {}, { preserveState: true });
                                    }}
                                    className="px-2 py-1 rounded bg-white hover:bg-gray-100 border border-[#B5BDC6] text-[11px] font-semibold text-gray-700"
                                >
                                    Reset
                                </button>
                            )}
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                            <button
                                type="button"
                                onClick={() => setShowExcelSyncModal(true)}
                                className="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold shadow-2xs"
                            >
                                📊 Sinkron Excel
                            </button>
                            <Link
                                href={route('employee-attendances.index')}
                                className="px-2.5 py-1 rounded bg-[#E2E6EC] hover:bg-[#D5DBE3] border border-[#B5BDC6] text-[11px] font-bold text-gray-800"
                            >
                                🕒 Presensi Pegawai
                            </Link>
                            <button
                                type="button"
                                onClick={openCreateModal}
                                className="px-3 py-1 rounded bg-[#1565D8] hover:bg-[#104FB0] text-white text-[11px] font-extrabold shadow-2xs"
                            >
                                + Tambah Pegawai Baru
                            </button>
                        </div>
                    </div>

                    {/* 3. FULL-HEIGHT STAFF TABLE PANEL */}
                    <div className="fm-panel p-2.5 flex-1 flex flex-col min-h-0 overflow-hidden">
                        <div className="flex items-center justify-between pb-1.5 mb-1 border-b border-gray-300 shrink-0">
                            <span className="text-[11px] font-extrabold text-blue-700 uppercase">
                                Direktori Staf, Tutor & Coaching Staff ({employees.length} Pegawai)
                            </span>
                            <span className="text-[10.5px] text-gray-600">
                                Klik baris pegawai untuk membuka Profil Coaching & Kompetensi FM27
                            </span>
                        </div>

                        <div className="overflow-auto flex-1 min-h-0">
                            {employees.length === 0 ? (
                                <div className="h-full min-h-[200px] flex flex-col items-center justify-center text-center p-6 bg-white border border-gray-300 rounded">
                                    <div className="text-xs font-extrabold text-gray-800">
                                        Tidak Ada Pegawai Ditemukan
                                    </div>
                                    <p className="text-[11px] text-gray-500 mt-1">
                                        Coba sesuaikan kata kunci pencarian atau ganti filter kategori pegawai.
                                    </p>
                                </div>
                            ) : (
                                <table className="w-full text-left fm-table">
                                    <thead className="sticky top-0 bg-[#E2E7ED] z-10">
                                        <tr>
                                            <th>Nama Pegawai</th>
                                            <th>NIP</th>
                                            <th>Peran / Tipe</th>
                                            <th>Status Kerja</th>
                                            <th>Mapel Diampu</th>
                                            <th>Kapasitas</th>
                                            <th>Kontak & Akun</th>
                                            <th className="text-center">Status</th>
                                            <th className="text-right">Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {employees.map((emp) => (
                                            <tr
                                                key={emp.id}
                                                onClick={() => router.visit(route('employees.show', emp.id))}
                                                className="cursor-pointer"
                                                title="Klik untuk membuka Profil Coaching & Kompetensi Pegawai"
                                            >
                                                <td className="font-bold text-gray-900">
                                                    <div className="flex items-center space-x-2">
                                                        <span className="w-5 h-5 rounded-full bg-[#14171D] text-white flex items-center justify-center text-[9px] font-extrabold shrink-0">
                                                            {emp.name.charAt(0).toUpperCase()}
                                                        </span>
                                                        <span className="truncate max-w-[160px] text-blue-800 hover:underline">
                                                            {emp.name}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="text-gray-600 whitespace-nowrap">
                                                    {emp.nip || `EMP-${emp.id}`}
                                                </td>
                                                <td>
                                                    <span
                                                        className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                                                            emp.type === 'guru'
                                                                ? 'bg-blue-100 text-blue-800'
                                                                : emp.type === 'kepala_sekolah'
                                                                ? 'bg-purple-100 text-purple-800'
                                                                : emp.type === 'konselor_bk'
                                                                ? 'bg-emerald-100 text-emerald-800'
                                                                : 'bg-amber-100 text-amber-800'
                                                        }`}
                                                    >
                                                        {emp.type === 'guru'
                                                            ? 'Guru / Tutor'
                                                            : emp.type === 'kepala_sekolah'
                                                            ? 'Kepala Sekolah'
                                                            : emp.type === 'konselor_bk'
                                                            ? 'Konselor BK'
                                                            : 'Staf Karyawan'}
                                                    </span>
                                                </td>
                                                <td className="capitalize text-gray-700 font-semibold">
                                                    {emp.employment_status}
                                                </td>
                                                <td className="text-gray-700 truncate max-w-[170px]">
                                                    {emp.subjects && emp.subjects.length > 0
                                                        ? emp.subjects.map((s) => s.name).join(', ')
                                                        : '-'}
                                                </td>
                                                <td className="text-gray-700 whitespace-nowrap">
                                                    {emp.max_student_capacity ? `${emp.max_student_capacity} Siswa` : '-'}
                                                </td>
                                                <td className="text-gray-600 truncate max-w-[150px]">
                                                    {emp.phone || emp.email || '-'}
                                                </td>
                                                <td className="text-center">
                                                    <span
                                                        className={`px-1.5 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                                                            emp.is_active
                                                                ? 'bg-emerald-100 text-emerald-800'
                                                                : 'bg-rose-100 text-rose-800'
                                                        }`}
                                                    >
                                                        {emp.is_active ? 'Aktif' : 'Nonaktif'}
                                                    </span>
                                                </td>
                                                <td
                                                    className="text-right whitespace-nowrap"
                                                    onClick={(e) => e.stopPropagation()}
                                                >
                                                    <div className="inline-flex items-center space-x-1">
                                                        <Link
                                                            href={route('employees.show', emp.id)}
                                                            className="px-2 py-0.5 rounded bg-[#1565D8] hover:bg-[#104FB0] text-white text-[10px] font-bold"
                                                        >
                                                            Profil
                                                        </Link>
                                                        {emp.type === 'guru' && (
                                                            <button
                                                                type="button"
                                                                onClick={() => openCompetencyModal(emp)}
                                                                className="px-1.5 py-0.5 rounded bg-emerald-100 hover:bg-emerald-200 text-emerald-800 text-[10px] font-bold"
                                                                title="Atur Keahlian Layer 2"
                                                            >
                                                                🎯
                                                            </button>
                                                        )}
                                                        <button
                                                            type="button"
                                                            onClick={() => openEditModal(emp)}
                                                            className="px-1.5 py-0.5 rounded bg-amber-100 hover:bg-amber-200 text-amber-900 text-[10px] font-bold"
                                                            title="Edit Pegawai"
                                                        >
                                                            ✎
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => handleDelete(emp)}
                                                            className="px-1.5 py-0.5 rounded bg-rose-100 hover:bg-rose-200 text-rose-800 text-[10px] font-bold"
                                                            title="Hapus Pegawai"
                                                        >
                                                            ✕
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    </div>
                </div>
            ) : (
                <div className="py-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
                    {/* Flash Notification */}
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

                    {/* KPI Metric Cards */}
                    <EmployeeStatsCards
                        totalEmployees={totalEmployees}
                        totalTeachers={totalTeachers}
                        totalStaff={totalStaff}
                        totalPermanent={totalPermanent}
                        activeFilter={activeFilter}
                        onSelectFilter={handleFilterType}
                    />

                    {/* Filter & Search Toolbar */}
                    <EmployeeFilterToolbar
                        activeFilter={activeFilter}
                        searchQuery={searchQuery}
                        onFilterChange={handleFilterType}
                        onSearchChange={handleSearchChange}
                        onOpenCreateModal={openCreateModal}
                        onOpenExcelSyncModal={() => setShowExcelSyncModal(true)}
                    />

                    {/* Employee Table */}
                    <EmployeeTable
                        employees={employees}
                        onOpenEditModal={openEditModal}
                        onOpenCompetencyModal={openCompetencyModal}
                        onDelete={handleDelete}
                    />
                </div>
            )}

            {/* Form Modal (Create / Edit) */}
            <EmployeeFormModal
                show={showFormModal}
                onClose={() => {
                    setShowFormModal(false);
                    setEditingEmployee(null);
                }}
                editingEmployee={editingEmployee}
                subjects={subjects}
            />

            {/* Teacher Competency Modal */}
            <TeacherCompetencyModal
                show={showCompetencyModal}
                onClose={() => {
                    setShowCompetencyModal(false);
                    setCompetencyEmployee(null);
                }}
                employee={competencyEmployee}
                allSubjects={allSubjectsWithTopics.length > 0 ? allSubjectsWithTopics : subjects}
                allGradeLevels={gradeLevels}
            />

            {/* Excel Sync Modal */}
            <EmployeeExcelSyncModal
                show={showExcelSyncModal}
                onClose={() => setShowExcelSyncModal(false)}
            />
        </AuthenticatedLayout>
    );
}
