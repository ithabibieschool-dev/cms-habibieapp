import PrimaryButton from '@/Components/PrimaryButton';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import {
    GradeLevel,
    PageProps,
    PaginatedData,
    SchoolBranch,
    SchoolClass,
    Student,
    StudentStats,
} from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import React, { useState } from 'react';
import StudentDetailModal from './Partials/StudentDetailModal';
import StudentExcelSyncModal from './Partials/StudentExcelSyncModal';
import StudentFilterToolbar from './Partials/StudentFilterToolbar';
import StudentFormModal from './Partials/StudentFormModal';
import StudentStatsCards from './Partials/StudentStatsCards';
import StudentTable from './Partials/StudentTable';

interface Props {
    students: PaginatedData<Student>;
    stats: StudentStats;
    classes: Array<SchoolClass & { grade_level?: { name: string } }>;
    gradeLevels?: GradeLevel[];
    branches?: SchoolBranch[];
    filters: {
        search: string;
        status: string;
        learning_type: string;
        class_id: string;
        branch_id?: string;
    };
}

export default function StudentIndex({
    students,
    stats,
    classes,
    gradeLevels = [],
    branches = [],
    filters,
}: Props) {
    const { flash, activeTemplate } = usePage<PageProps>().props;
    const isFm27 =
        activeTemplate?.slug === 'fm27' ||
        activeTemplate?.layout_shell === 'dual-topbar-widescreen';
    const [dismissFlash, setDismissFlash] = useState(false);

    // Filters local states
    const [searchQuery, setSearchQuery] = useState(filters.search || '');
    const [selectedStatus, setSelectedStatus] = useState(filters.status || '');
    const [selectedLearningType, setSelectedLearningType] = useState(
        filters.learning_type || ''
    );
    const [selectedClassId, setSelectedClassId] = useState(
        filters.class_id || ''
    );
    const [selectedBranchId, setSelectedBranchId] = useState(
        filters.branch_id || ''
    );

    // Modals
    const [showFormModal, setShowFormModal] = useState(false);
    const [showDetailModal, setShowDetailModal] = useState(false);
    const [showExcelModal, setShowExcelModal] = useState(false);
    const [editingStudent, setEditingStudent] = useState<Student | null>(null);
    const [viewingStudent, setViewingStudent] = useState<Student | null>(null);

    const handleFilterChange = (params: {
        search?: string;
        status?: string;
        learning_type?: string;
        class_id?: string;
        branch_id?: string;
    }) => {
        const nextSearch = params.search !== undefined ? params.search : searchQuery;
        const nextStatus = params.status !== undefined ? params.status : selectedStatus;
        const nextLearningType =
            params.learning_type !== undefined
                ? params.learning_type
                : selectedLearningType;
        const nextClassId =
            params.class_id !== undefined ? params.class_id : selectedClassId;
        const nextBranchId =
            params.branch_id !== undefined ? params.branch_id : selectedBranchId;

        if (params.search !== undefined) setSearchQuery(params.search);
        if (params.status !== undefined) setSelectedStatus(params.status);
        if (params.learning_type !== undefined) setSelectedLearningType(params.learning_type);
        if (params.class_id !== undefined) setSelectedClassId(params.class_id);
        if (params.branch_id !== undefined) setSelectedBranchId(params.branch_id);

        router.get(
            route('students.index'),
            {
                search: nextSearch,
                status: nextStatus,
                learning_type: nextLearningType,
                class_id: nextClassId,
                branch_id: nextBranchId,
            },
            { preserveState: true, preserveScroll: true }
        );
    };

    const handleSearchSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        handleFilterChange({ search: searchQuery });
    };

    const handleResetFilters = () => {
        setSearchQuery('');
        setSelectedStatus('');
        setSelectedLearningType('');
        setSelectedClassId('');
        setSelectedBranchId('');
        router.get(route('students.index'), {}, { preserveState: true, preserveScroll: true });
    };

    const openCreateModal = () => {
        setEditingStudent(null);
        setShowFormModal(true);
    };

    const openEditModal = (student: Student) => {
        setEditingStudent(student);
        setShowFormModal(true);
    };

    const openDetailModal = (student: Student) => {
        setViewingStudent(student);
        setShowDetailModal(true);
    };

    const handleDelete = (student: Student) => {
        if (
            confirm(
                `Apakah Anda yakin ingin menghapus data siswa "${student.name}"? Tindakan ini tidak dapat dibatalkan.`
            )
        ) {
            router.delete(route('students.destroy', student.id), {
                preserveScroll: true,
            });
        }
    };

    return (
        <AuthenticatedLayout
            header={
                isFm27 ? undefined : (
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h2 className="text-xl font-bold leading-tight text-gray-900">
                                Buku Induk Siswa & PPDB
                            </h2>
                            <p className="mt-1 text-xs text-gray-500">
                                Registrasi peserta didik, buku induk digital, dan manajemen jalur reguler & homeschooling.
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            {/* Mutasi Cabang Pintas */}
                            <Link
                                href={route('student-branch-transfers.index')}
                                className="inline-flex items-center px-3 py-2 border border-gray-300 rounded-xl shadow-2xs text-xs font-semibold text-gray-700 bg-white hover:bg-gray-50 transition"
                            >
                                <svg className="w-3.5 h-3.5 mr-1.5 text-brand-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                                </svg>
                                Mutasi Cabang
                            </Link>

                            {/* Kartu Pelajar Pintas */}
                            <Link
                                href={route('student-cards.index')}
                                className="inline-flex items-center px-3 py-2 border border-gray-300 rounded-xl shadow-2xs text-xs font-semibold text-gray-700 bg-white hover:bg-gray-50 transition"
                            >
                                <svg className="w-3.5 h-3.5 mr-1.5 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2" />
                                </svg>
                                Kartu Pelajar
                            </Link>

                            {/* Sync Excel */}
                            <button
                                type="button"
                                onClick={() => setShowExcelModal(true)}
                                className="inline-flex items-center px-3 py-2 border border-emerald-300 rounded-xl shadow-2xs text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 transition"
                            >
                                📊 Sync Excel
                            </button>

                            {/* Tambah Siswa */}
                            <PrimaryButton type="button" onClick={openCreateModal} className="text-xs">
                                + Registrasi Siswa Baru
                            </PrimaryButton>
                        </div>
                    </div>
                )
            }
        >
            <Head title="Buku Induk Siswa (SIS)" />

            {isFm27 ? (
                /* ============================================================= */
                /* FM27 SQUAD LIST VIEW (FULL-HEIGHT HIGH-DENSITY WORKSPACE)     */
                /* ============================================================= */
                <div className="flex-1 flex flex-col gap-2 min-h-0 h-full select-none">
                    {/* Flash Success Notification */}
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

                    {/* 1. TOP 5 SQUAD KPI CARDS */}
                    <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 shrink-0">
                        <div
                            onClick={() => handleResetFilters()}
                            className={`fm-top-card px-3 py-2 flex items-center justify-between cursor-pointer ${
                                !selectedStatus && !selectedLearningType ? 'ring-2 ring-[#1565D8]' : ''
                            }`}
                        >
                            <div className="flex items-center space-x-2.5 min-w-0">
                                <div className="w-7 h-7 rounded-full bg-[#14171D] text-white flex items-center justify-center text-xs shrink-0">
                                    👥
                                </div>
                                <div className="min-w-0">
                                    <div className="font-extrabold text-[11px] text-gray-900 leading-tight truncate">
                                        Total Squad Siswa
                                    </div>
                                    <div className="text-[10.5px] text-gray-600 truncate">
                                        {stats.total} Terdaftar
                                    </div>
                                </div>
                            </div>
                            <span className="text-xs font-black text-[#1565D8]">{stats.total}</span>
                        </div>

                        <div
                            onClick={() => handleFilterChange({ status: selectedStatus === 'aktif' ? '' : 'aktif' })}
                            className={`fm-top-card px-3 py-2 flex items-center justify-between cursor-pointer ${
                                selectedStatus === 'aktif' ? 'ring-2 ring-emerald-600' : ''
                            }`}
                        >
                            <div className="flex items-center space-x-2.5 min-w-0">
                                <div className="w-7 h-7 rounded-full bg-emerald-700 text-white flex items-center justify-center text-xs shrink-0">
                                    ✓
                                </div>
                                <div className="min-w-0">
                                    <div className="font-extrabold text-[11px] text-gray-900 leading-tight truncate">
                                        Siswa Aktif KBM
                                    </div>
                                    <div className="text-[10.5px] text-gray-600 truncate">
                                        Klik untuk filter aktif
                                    </div>
                                </div>
                            </div>
                            <span className="text-xs font-black text-emerald-700">{stats.aktif}</span>
                        </div>

                        <div
                            onClick={() =>
                                handleFilterChange({
                                    learning_type: selectedLearningType === 'reguler' ? '' : 'reguler',
                                })
                            }
                            className={`fm-top-card px-3 py-2 flex items-center justify-between cursor-pointer ${
                                selectedLearningType === 'reguler' ? 'ring-2 ring-blue-600' : ''
                            }`}
                        >
                            <div className="flex items-center space-x-2.5 min-w-0">
                                <div className="w-7 h-7 rounded-full bg-blue-700 text-white flex items-center justify-center text-xs shrink-0">
                                    🏫
                                </div>
                                <div className="min-w-0">
                                    <div className="font-extrabold text-[11px] text-gray-900 leading-tight truncate">
                                        Jalur Reguler
                                    </div>
                                    <div className="text-[10.5px] text-gray-600 truncate">
                                        Pembelajaran klasikal
                                    </div>
                                </div>
                            </div>
                            <span className="text-xs font-black text-blue-700">{stats.reguler}</span>
                        </div>

                        <div
                            onClick={() =>
                                handleFilterChange({
                                    learning_type: selectedLearningType === 'homeschooling' ? '' : 'homeschooling',
                                })
                            }
                            className={`fm-top-card px-3 py-2 flex items-center justify-between cursor-pointer ${
                                selectedLearningType === 'homeschooling' ? 'ring-2 ring-purple-600' : ''
                            }`}
                        >
                            <div className="flex items-center space-x-2.5 min-w-0">
                                <div className="w-7 h-7 rounded-full bg-purple-700 text-white flex items-center justify-center text-xs shrink-0">
                                    ★
                                </div>
                                <div className="min-w-0">
                                    <div className="font-extrabold text-[11px] text-gray-900 leading-tight truncate">
                                        Homeschooling / IEP
                                    </div>
                                    <div className="text-[10.5px] text-gray-600 truncate">
                                        Program mandiri & privat
                                    </div>
                                </div>
                            </div>
                            <span className="text-xs font-black text-purple-700">{stats.homeschooling}</span>
                        </div>

                        <div
                            onClick={() => handleFilterChange({ status: selectedStatus === 'lulus' ? '' : 'lulus' })}
                            className={`fm-top-card px-3 py-2 flex items-center justify-between cursor-pointer col-span-2 sm:col-span-1 ${
                                selectedStatus === 'lulus' ? 'ring-2 ring-gray-700' : ''
                            }`}
                        >
                            <div className="flex items-center space-x-2.5 min-w-0">
                                <div className="w-7 h-7 rounded-full bg-gray-700 text-white flex items-center justify-center text-xs shrink-0">
                                    🎓
                                </div>
                                <div className="min-w-0">
                                    <div className="font-extrabold text-[11px] text-gray-900 leading-tight truncate">
                                        Lulus / Alumni
                                    </div>
                                    <div className="text-[10.5px] text-gray-600 truncate">
                                        Arsip kelulusan siswa
                                    </div>
                                </div>
                            </div>
                            <span className="text-xs font-black text-gray-800">{stats.lulus}</span>
                        </div>
                    </section>

                    {/* 2. TACTICAL FILTER & ACTION BAR */}
                    <div className="fm-panel p-2.5 shrink-0 flex flex-wrap items-center justify-between gap-2">
                        <form onSubmit={handleSearchSubmit} className="flex flex-wrap items-center gap-1.5 flex-1">
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Cari nama, NISN, NIS, wali..."
                                className="bg-white border border-[#B5BDC6] rounded text-[11px] px-2.5 py-1 text-gray-800 focus:outline-none focus:border-blue-600 w-44 sm:w-56"
                            />
                            <select
                                value={selectedClassId}
                                onChange={(e) => handleFilterChange({ class_id: e.target.value })}
                                className="bg-[#E2E6EC] hover:bg-[#D5DBE3] border border-[#B5BDC6] rounded text-[11px] font-semibold px-2 py-1 text-gray-800 focus:outline-none cursor-pointer"
                            >
                                <option value="">Semua Rombel</option>
                                {classes.map((cls) => (
                                    <option key={cls.id} value={cls.id}>
                                        {cls.name} {cls.grade_level ? `(${cls.grade_level.name})` : ''}
                                    </option>
                                ))}
                            </select>
                            <select
                                value={selectedStatus}
                                onChange={(e) => handleFilterChange({ status: e.target.value })}
                                className="bg-[#E2E6EC] hover:bg-[#D5DBE3] border border-[#B5BDC6] rounded text-[11px] font-semibold px-2 py-1 text-gray-800 focus:outline-none cursor-pointer"
                            >
                                <option value="">Semua Status</option>
                                <option value="aktif">Aktif</option>
                                <option value="calon_siswa">Calon Siswa</option>
                                <option value="lulus">Lulus</option>
                                <option value="pindah">Pindah</option>
                                <option value="keluar">Keluar</option>
                            </select>
                            <select
                                value={selectedLearningType}
                                onChange={(e) => handleFilterChange({ learning_type: e.target.value })}
                                className="bg-[#E2E6EC] hover:bg-[#D5DBE3] border border-[#B5BDC6] rounded text-[11px] font-semibold px-2 py-1 text-gray-800 focus:outline-none cursor-pointer"
                            >
                                <option value="">Semua Jalur</option>
                                <option value="reguler">Reguler</option>
                                <option value="homeschooling">Homeschooling</option>
                            </select>
                            {branches.length > 0 && (
                                <select
                                    value={selectedBranchId}
                                    onChange={(e) => handleFilterChange({ branch_id: e.target.value })}
                                    className="bg-[#E2E6EC] hover:bg-[#D5DBE3] border border-[#B5BDC6] rounded text-[11px] font-semibold px-2 py-1 text-gray-800 focus:outline-none cursor-pointer"
                                >
                                    <option value="">Semua Cabang</option>
                                    {branches.map((br) => (
                                        <option key={br.id} value={br.id}>
                                            {br.name}
                                        </option>
                                    ))}
                                </select>
                            )}
                            <button
                                type="submit"
                                className="px-2.5 py-1 rounded bg-[#14171D] hover:bg-black text-white text-[11px] font-bold"
                            >
                                Cari
                            </button>
                            {(searchQuery || selectedStatus || selectedLearningType || selectedClassId || selectedBranchId) && (
                                <button
                                    type="button"
                                    onClick={handleResetFilters}
                                    className="px-2 py-1 rounded bg-white hover:bg-gray-100 border border-[#B5BDC6] text-[11px] font-semibold text-gray-700"
                                >
                                    Reset
                                </button>
                            )}
                        </form>

                        <div className="flex flex-wrap items-center gap-1.5">
                            <Link
                                href={route('student-branch-transfers.index')}
                                className="px-2.5 py-1 rounded bg-[#E2E6EC] hover:bg-[#D5DBE3] border border-[#B5BDC6] text-[11px] font-bold text-gray-800"
                            >
                                ⇄ Mutasi Cabang
                            </Link>
                            <Link
                                href={route('student-cards.index')}
                                className="px-2.5 py-1 rounded bg-white hover:bg-gray-100 border border-[#B5BDC6] text-[11px] font-bold text-gray-800"
                            >
                                🪪 Kartu Pelajar
                            </Link>
                            <button
                                type="button"
                                onClick={openCreateModal}
                                className="px-3 py-1 rounded bg-[#1565D8] hover:bg-[#104FB0] text-white text-[11px] font-extrabold shadow-2xs"
                            >
                                + Registrasi Siswa Baru
                            </button>
                        </div>
                    </div>

                    {/* 3. FULL-HEIGHT SQUAD TABLE PANEL */}
                    <div className="fm-panel p-2.5 flex-1 flex flex-col min-h-0 overflow-hidden">
                        <div className="flex items-center justify-between pb-1.5 mb-1 border-b border-gray-300 shrink-0">
                            <span className="text-[11px] font-extrabold text-blue-700 uppercase">
                                Buku Induk & Daftar Squad Siswa ({students.total} Siswa)
                            </span>
                            <span className="text-[10.5px] text-gray-600">
                                Klik nama siswa untuk membuka Profil Pemain (Detail Siswa FM27)
                            </span>
                        </div>

                        <div className="overflow-auto flex-1 min-h-0">
                            {!students || !students.data || students.data.length === 0 ? (
                                <div className="h-full min-h-[200px] flex flex-col items-center justify-center text-center p-6 bg-white border border-gray-300 rounded">
                                    <div className="text-xs font-extrabold text-gray-800">
                                        Tidak Ada Data Siswa Ditemukan
                                    </div>
                                    <p className="text-[11px] text-gray-500 mt-1">
                                        Sesuaikan filter di atas atau daftarkan peserta didik baru.
                                    </p>
                                    <button
                                        type="button"
                                        onClick={openCreateModal}
                                        className="mt-2.5 px-3 py-1 rounded bg-[#1565D8] text-white text-[11px] font-bold"
                                    >
                                        + Registrasi Siswa Baru
                                    </button>
                                </div>
                            ) : (
                                <table className="w-full text-left fm-table">
                                    <thead className="sticky top-0 bg-[#E2E7ED] z-10">
                                        <tr>
                                            <th>Nama Siswa</th>
                                            <th>NISN / NIS</th>
                                            <th>Jalur</th>
                                            <th>Rombel / Posisi</th>
                                            <th>Wali Kelas</th>
                                            <th>Cabang</th>
                                            <th>Orang Tua & WA</th>
                                            <th className="text-center">Status</th>
                                            <th className="text-right">Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {students.data.map((student) => {
                                            const parentName =
                                                student.father_name ||
                                                student.mother_name ||
                                                student.guardian_name ||
                                                '-';
                                            const parentPhone =
                                                student.father_phone ||
                                                student.mother_phone ||
                                                student.emergency_contact_phone ||
                                                '';
                                            const waClean = parentPhone
                                                ? parentPhone.replace(/\D/g, '').replace(/^0/, '62')
                                                : '';

                                            return (
                                                <tr
                                                    key={student.id}
                                                    onClick={() => router.visit(route('students.show', student.id))}
                                                    className="cursor-pointer"
                                                    title="Klik untuk membuka Profil Detail Siswa FM27"
                                                >
                                                    <td className="font-bold text-gray-900">
                                                        <div className="flex items-center space-x-2">
                                                            <span
                                                                className={`w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-extrabold shrink-0 ${
                                                                    student.gender === 'L'
                                                                        ? 'bg-[#14171D] text-white'
                                                                        : 'bg-rose-700 text-white'
                                                                }`}
                                                            >
                                                                {student.name.charAt(0).toUpperCase()}
                                                            </span>
                                                            <span className="truncate max-w-[160px] text-blue-800 hover:underline">
                                                                {student.name}
                                                            </span>
                                                            <span className="text-[10px] text-gray-500">
                                                                ({student.gender})
                                                            </span>
                                                        </div>
                                                    </td>
                                                    <td className="text-gray-700 whitespace-nowrap">
                                                        {student.nisn || '-'} / {student.nis || '-'}
                                                    </td>
                                                    <td>
                                                        {student.learning_type === 'homeschooling' ? (
                                                            <span className="px-1.5 py-0.5 rounded bg-purple-100 text-purple-800 font-bold text-[10px]">
                                                                ★ Homeschooling
                                                            </span>
                                                        ) : (
                                                            <span className="px-1.5 py-0.5 rounded bg-blue-100 text-blue-800 font-bold text-[10px]">
                                                                Reguler
                                                            </span>
                                                        )}
                                                    </td>
                                                    <td className="font-semibold text-gray-900">
                                                        {student.current_class?.name || (
                                                            <span className="text-amber-700 font-normal">Belum Ada</span>
                                                        )}
                                                    </td>
                                                    <td className="text-gray-600 truncate max-w-[120px]">
                                                        {student.current_class?.homeroom_teacher?.name || '-'}
                                                    </td>
                                                    <td className="text-gray-600">
                                                        {student.branch?.code || 'PST'}
                                                    </td>
                                                    <td onClick={(e) => e.stopPropagation()}>
                                                        <div className="flex items-center space-x-1.5">
                                                            <span className="font-semibold text-gray-800 truncate max-w-[110px]">
                                                                {parentName}
                                                            </span>
                                                            {waClean && (
                                                                <a
                                                                    href={`https://wa.me/${waClean}`}
                                                                    target="_blank"
                                                                    rel="noopener noreferrer"
                                                                    className="px-1.5 py-0.2 rounded bg-emerald-100 text-emerald-800 font-extrabold text-[9.5px] hover:bg-emerald-200"
                                                                >
                                                                    WA
                                                                </a>
                                                            )}
                                                        </div>
                                                    </td>
                                                    <td className="text-center">
                                                        <span
                                                            className={`px-1.5 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                                                                student.status === 'aktif'
                                                                    ? 'bg-emerald-100 text-emerald-800'
                                                                    : student.status === 'calon_siswa'
                                                                    ? 'bg-amber-100 text-amber-800'
                                                                    : student.status === 'lulus'
                                                                    ? 'bg-blue-100 text-blue-800'
                                                                    : 'bg-rose-100 text-rose-800'
                                                            }`}
                                                        >
                                                            {student.status.replace('_', ' ')}
                                                        </span>
                                                    </td>
                                                    <td
                                                        className="text-right whitespace-nowrap"
                                                        onClick={(e) => e.stopPropagation()}
                                                    >
                                                        <div className="inline-flex items-center space-x-1">
                                                            <Link
                                                                href={route('students.show', student.id)}
                                                                className="px-2 py-0.5 rounded bg-[#1565D8] hover:bg-[#104FB0] text-white text-[10px] font-bold"
                                                                title="Buka Profil Lengkap FM27"
                                                            >
                                                                Profil
                                                            </Link>
                                                            <button
                                                                type="button"
                                                                onClick={() => openDetailModal(student)}
                                                                className="px-1.5 py-0.5 rounded bg-[#E2E6EC] hover:bg-[#D5DBE3] border border-[#B5BDC6] text-gray-800 text-[10px] font-bold"
                                                                title="Preview Ringkas"
                                                            >
                                                                👁
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() => openEditModal(student)}
                                                                className="px-1.5 py-0.5 rounded bg-amber-100 hover:bg-amber-200 text-amber-900 text-[10px] font-bold"
                                                                title="Edit Biodata"
                                                            >
                                                                ✎
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() => handleDelete(student)}
                                                                className="px-1.5 py-0.5 rounded bg-rose-100 hover:bg-rose-200 text-rose-800 text-[10px] font-bold"
                                                                title="Hapus Siswa"
                                                            >
                                                                ✕
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            )}
                        </div>

                        {/* Pagination Bar */}
                        {students.links && students.links.length > 3 && (
                            <div className="shrink-0 pt-1.5 mt-1 border-t border-gray-300 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                                <span className="text-gray-600">
                                    Halaman <strong>{students.current_page}</strong> dari{' '}
                                    <strong>{students.last_page}</strong> ({students.total} total siswa)
                                </span>
                                <div className="flex flex-wrap items-center gap-1">
                                    {students.links.map((link, idx) =>
                                        !link.url ? (
                                            <span
                                                key={idx}
                                                className="px-2 py-0.5 rounded border border-gray-300 bg-gray-100 text-gray-400"
                                                dangerouslySetInnerHTML={{ __html: link.label }}
                                            />
                                        ) : (
                                            <Link
                                                key={idx}
                                                href={link.url}
                                                className={`px-2 py-0.5 rounded border font-bold ${
                                                    link.active
                                                        ? 'bg-[#1565D8] text-white border-[#104FB0]'
                                                        : 'bg-white text-gray-700 border-[#B5BDC6] hover:bg-gray-100'
                                                }`}
                                                dangerouslySetInnerHTML={{ __html: link.label }}
                                            />
                                        )
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            ) : (
                <div className="py-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
                    {/* Flash Success Notification */}
                    {flash?.success && !dismissFlash && (
                        <div className="flex items-center justify-between rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-800 shadow-xs">
                            <div className="flex items-center gap-3">
                                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-500 text-white">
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
                                className="rounded-lg p-1.5 text-emerald-600 hover:bg-emerald-100"
                            >
                                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>
                    )}

                    {/* Interactive KPI Statistics Cards */}
                    <StudentStatsCards
                        stats={stats}
                        selectedStatus={selectedStatus}
                        selectedLearningType={selectedLearningType}
                        onSelectFilter={handleFilterChange}
                    />

                    {/* Filter Toolbar */}
                    <StudentFilterToolbar
                        branches={branches}
                        classes={classes}
                        searchQuery={searchQuery}
                        selectedStatus={selectedStatus}
                        selectedLearningType={selectedLearningType}
                        selectedClassId={selectedClassId}
                        selectedBranchId={selectedBranchId}
                        onSearchChange={setSearchQuery}
                        onSearchSubmit={handleSearchSubmit}
                        onFilterChange={handleFilterChange}
                        onResetFilters={handleResetFilters}
                    />

                    {/* Main Students Data Table */}
                    <StudentTable
                        students={students}
                        onOpenDetail={openDetailModal}
                        onOpenEdit={openEditModal}
                        onDelete={handleDelete}
                        onOpenCreate={openCreateModal}
                    />
                </div>
            )}

            {/* Quick Detail Modal */}
            <StudentDetailModal
                student={viewingStudent}
                show={showDetailModal}
                onClose={() => setShowDetailModal(false)}
                onEdit={(student) => {
                    setShowDetailModal(false);
                    openEditModal(student);
                }}
            />

            {/* Registration & Edit Form Modal (4-Step Wizard) */}
            <StudentFormModal
                show={showFormModal}
                student={editingStudent}
                classes={classes}
                gradeLevels={gradeLevels}
                branches={branches}
                onClose={() => {
                    setShowFormModal(false);
                    setEditingStudent(null);
                }}
            />

            {/* Modal Sinkronisasi Excel */}
            <StudentExcelSyncModal
                show={showExcelModal}
                onClose={() => setShowExcelModal(false)}
            />
        </AuthenticatedLayout>
    );
}
