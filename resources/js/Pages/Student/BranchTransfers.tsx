import DangerButton from '@/Components/DangerButton';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import Modal from '@/Components/Modal';
import Pagination from '@/Components/Pagination';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import {
    AcademicYear,
    PageProps,
    SchoolBranch,
    SchoolClass,
    Student,
    StudentBranchTransfer,
} from '@/types';
import { can, hasRole } from '@/Utils/authorization';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { FormEventHandler, useMemo, useState } from 'react';

interface Props {
    transfers: {
        data: StudentBranchTransfer[];
        links: any[];
        current_page: number;
        last_page: number;
        total: number;
    };
    metrics: {
        total_transfers: number;
        pending_transfers: number;
        approved_transfers: number;
        rejected_transfers: number;
    };
    branches: SchoolBranch[];
    classes: SchoolClass[];
    academicYears: AcademicYear[];
    filters: {
        status?: string;
        branch_id?: string;
        from_branch_id?: string;
        to_branch_id?: string;
        search?: string;
    };
}

export default function BranchTransfersIndex({
    transfers,
    metrics,
    branches,
    classes,
    academicYears,
    filters,
}: Props) {
    const { auth, flash } = usePage<PageProps>().props;
    const user = auth.user;

    const canManage = can(user, 'students.manage')
        || can(user, 'academic.manage')
        || hasRole(user, 'Superadmin')
        || hasRole(user, 'Admin')
        || hasRole(user, 'Kepala Sekolah')
        || hasRole(user, 'Tata Usaha');

    const [dismissFlash, setDismissFlash] = useState(false);
    const [searchTerm, setSearchTerm] = useState(filters.search || '');
    const [selectedBranchId, setSelectedBranchId] = useState(filters.branch_id || '');
    const [selectedStatus, setSelectedStatus] = useState(filters.status || 'semua');

    // Modal Create Request
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [studentSearchKeyword, setStudentSearchKeyword] = useState('');
    const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
    const [isSearchingStudent, setIsSearchingStudent] = useState(false);
    const [studentSearchResults, setStudentSearchResults] = useState<Student[]>([]);

    const createForm = useForm({
        student_id: '' as number | '',
        to_branch_id: '' as number | '',
        to_class_id: '' as number | '',
        academic_year_id: academicYears[0]?.id || ('' as number | ''),
        effective_date: new Date().toISOString().split('T')[0],
        reason: '',
        supporting_document: null as File | null,
        notes: '',
    });

    // Modal Approval / Action
    const [showActionModal, setShowActionModal] = useState(false);
    const [activeTransfer, setActiveTransfer] = useState<StudentBranchTransfer | null>(null);
    const [actionType, setActionType] = useState<'origin' | 'destination' | 'central' | 'reject' | 'cancel' | 'detail'>('detail');

    const approvalForm = useForm({
        to_class_id: '' as number | '',
        notes: '',
        rejection_reason: '',
    });

    // Search Student for Create Modal
    const handleSearchStudents = async (keyword: string) => {
        setStudentSearchKeyword(keyword);
        if (keyword.trim().length < 2) {
            setStudentSearchResults([]);
            return;
        }

        setIsSearchingStudent(true);
        try {
            const res = await fetch(`/api/students/search?q=${encodeURIComponent(keyword)}`);
            if (res.ok) {
                const data = await res.json();
                setStudentSearchResults(data.students || []);
            }
        } catch (e) {
            // Fallback: bisa cari manual
        } finally {
            setIsSearchingStudent(false);
        }
    };

    const handleSelectStudent = (s: Student) => {
        setSelectedStudent(s);
        createForm.setData('student_id', s.id);
        setStudentSearchResults([]);
        setStudentSearchKeyword(s.name);
    };

    // Filter Navigation
    const applyFilters = (newParams: Record<string, string | undefined>) => {
        router.get(
            route('student-branch-transfers.index'),
            {
                status: selectedStatus !== 'semua' ? selectedStatus : undefined,
                branch_id: selectedBranchId || undefined,
                search: searchTerm || undefined,
                ...newParams,
            },
            {
                preserveState: true,
                preserveScroll: true,
            }
        );
    };

    const handleSearchSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        applyFilters({ search: searchTerm });
    };

    // Submit Create Transfer
    const handleCreateSubmit: FormEventHandler = (e) => {
        e.preventDefault();
        createForm.post(route('student-branch-transfers.store'), {
            preserveScroll: true,
            onSuccess: () => {
                setShowCreateModal(false);
                createForm.reset();
                setSelectedStudent(null);
                setStudentSearchKeyword('');
            },
        });
    };

    // Open Action Modal
    const openActionModal = (transfer: StudentBranchTransfer, type: 'origin' | 'destination' | 'central' | 'reject' | 'cancel' | 'detail') => {
        setActiveTransfer(transfer);
        setActionType(type);
        approvalForm.setData({
            to_class_id: transfer.to_class_id || '',
            notes: '',
            rejection_reason: '',
        });
        approvalForm.clearErrors();
        setShowActionModal(true);
    };

    // Submit Approval / Reject
    const handleActionSubmit: FormEventHandler = (e) => {
        e.preventDefault();
        if (!activeTransfer) return;

        let url = '';
        if (actionType === 'origin') {
            url = route('student-branch-transfers.approve-origin', activeTransfer.id);
        } else if (actionType === 'destination') {
            url = route('student-branch-transfers.approve-destination', activeTransfer.id);
        } else if (actionType === 'central') {
            url = route('student-branch-transfers.approve-central', activeTransfer.id);
        } else if (actionType === 'reject') {
            url = route('student-branch-transfers.reject', activeTransfer.id);
        } else if (actionType === 'cancel') {
            url = route('student-branch-transfers.cancel', activeTransfer.id);
        }

        approvalForm.post(url, {
            preserveScroll: true,
            onSuccess: () => {
                setShowActionModal(false);
                setActiveTransfer(null);
            },
        });
    };

    // Rombel tujuan yang sesuai cabang tujuan
    const targetBranchClasses = useMemo(() => {
        const targetId = createForm.data.to_branch_id;
        if (!targetId) return [];
        return classes.filter((c) => c.school_branch_id === Number(targetId));
    }, [classes, createForm.data.to_branch_id]);

    const activeTransferTargetClasses = useMemo(() => {
        if (!activeTransfer) return [];
        return classes.filter((c) => c.school_branch_id === activeTransfer.to_branch_id);
    }, [classes, activeTransfer]);

    return (
        <AuthenticatedLayout>
            <Head title="Manajemen Mutasi Cabang Siswa" />

            <div className="py-6 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-6">
                {/* Flash Messages */}
                {flash?.success && !dismissFlash && (
                    <div className="flex items-center justify-between p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 shadow-xs animate-fade-in">
                        <div className="flex items-center gap-3">
                            <span className="p-1.5 rounded-full bg-emerald-100 text-emerald-600 font-bold text-sm">
                                ✓
                            </span>
                            <span className="font-medium text-xs sm:text-sm">{flash.success}</span>
                        </div>
                        <button
                            type="button"
                            onClick={() => setDismissFlash(true)}
                            className="text-emerald-500 hover:text-emerald-700 text-lg leading-none"
                        >
                            &times;
                        </button>
                    </div>
                )}

                {/* Header Section */}
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100">
                                Administrasi Kesiswaan & Multi-Kampus
                            </span>
                            <span className="text-xs text-slate-400">
                                Sistem Persetujuan Bertahap (Multi-Tier Approval)
                            </span>
                        </div>
                        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
                            Mutasi & Perpindahan Cabang Siswa
                        </h1>
                        <p className="text-xs text-slate-500 mt-1 max-w-2xl">
                            Kelola perpindahan siswa antar cabang/kampus sekolah atau unit bimbingan belajar dengan alur persetujuan terintegrasi (Verifikasi Asal &rarr; Penempatan Tujuan &rarr; Pengesahan Pusat).
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 shrink-0">
                        {branches.length > 0 && (
                            <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
                                <span className="text-xs font-semibold text-slate-500">Cabang:</span>
                                <select
                                    value={selectedBranchId}
                                    onChange={(e) => {
                                        setSelectedBranchId(e.target.value);
                                        applyFilters({ branch_id: e.target.value });
                                    }}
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

                        {canManage && (
                            <PrimaryButton
                                onClick={() => {
                                    createForm.reset();
                                    setSelectedStudent(null);
                                    setStudentSearchKeyword('');
                                    setShowCreateModal(true);
                                }}
                                className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-xs text-xs font-semibold px-4 py-2.5"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                                </svg>
                                <span>Ajukan Mutasi Siswa</span>
                            </PrimaryButton>
                        )}
                    </div>
                </div>

                {/* Metric Statistics Cards */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-medium text-slate-500">Total Permohonan</span>
                            <span className="p-1.5 rounded-lg bg-indigo-50 text-indigo-600 font-bold text-xs">
                                📋
                            </span>
                        </div>
                        <div className="text-2xl font-bold text-slate-900 mt-2">{metrics.total_transfers}</div>
                        <div className="text-[11px] text-slate-400 mt-0.5">Seluruh riwayat mutasi</div>
                    </div>

                    <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-medium text-slate-500">Menunggu Persetujuan</span>
                            <span className="p-1.5 rounded-lg bg-amber-50 text-amber-600 font-bold text-xs">
                                ⏳
                            </span>
                        </div>
                        <div className="text-2xl font-bold text-amber-600 mt-2">{metrics.pending_transfers}</div>
                        <div className="text-[11px] text-slate-400 mt-0.5">Memerlukan peninjauan</div>
                    </div>

                    <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-medium text-slate-500">Mutasi Disahkan</span>
                            <span className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600 font-bold text-xs">
                                ✓
                            </span>
                        </div>
                        <div className="text-2xl font-bold text-emerald-600 mt-2">{metrics.approved_transfers}</div>
                        <div className="text-[11px] text-slate-400 mt-0.5">Resmi pindah cabang</div>
                    </div>

                    <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-medium text-slate-500">Ditolak / Batal</span>
                            <span className="p-1.5 rounded-lg bg-rose-50 text-rose-600 font-bold text-xs">
                                ✕
                            </span>
                        </div>
                        <div className="text-2xl font-bold text-rose-600 mt-2">{metrics.rejected_transfers}</div>
                        <div className="text-[11px] text-slate-400 mt-0.5">Tidak disetujui</div>
                    </div>
                </div>

                {/* Filter Tabs & Search Bar */}
                <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        {/* Status Filter Buttons */}
                        <div className="flex flex-wrap items-center gap-1.5">
                            {[
                                { key: 'semua', label: 'Semua Status' },
                                { key: 'menunggu_persetujuan_asal', label: 'Verifikasi Asal' },
                                { key: 'menunggu_persetujuan_tujuan', label: 'Persetujuan Tujuan' },
                                { key: 'menunggu_persetujuan_pusat', label: 'Pengesahan Pusat' },
                                { key: 'disetujui', label: 'Disetujui' },
                                { key: 'ditolak', label: 'Ditolak' },
                            ].map((tab) => (
                                <button
                                    key={tab.key}
                                    type="button"
                                    onClick={() => {
                                        setSelectedStatus(tab.key);
                                        applyFilters({ status: tab.key });
                                    }}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                                        selectedStatus === tab.key
                                            ? 'bg-indigo-600 text-white shadow-2xs font-bold'
                                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                    }`}
                                >
                                    {tab.label}
                                </button>
                            ))}
                        </div>

                        {/* Search Input */}
                        <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 sm:w-80">
                            <TextInput
                                type="text"
                                placeholder="Cari nama siswa, NISN, no. mutasi..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full text-xs"
                            />
                            <PrimaryButton type="submit" className="text-xs px-3 py-2 bg-slate-800 hover:bg-slate-900">
                                Cari
                            </PrimaryButton>
                        </form>
                    </div>
                </div>

                {/* Main Table: Transfer Requests */}
                <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs text-slate-600">
                            <thead className="bg-slate-50/80 text-slate-700 font-bold border-b border-slate-200/80 uppercase tracking-wider text-[11px]">
                                <tr>
                                    <th className="py-3.5 px-4">No. Registrasi & Tanggal</th>
                                    <th className="py-3.5 px-4">Nama Siswa</th>
                                    <th className="py-3.5 px-4">Rute Mutasi Cabang</th>
                                    <th className="py-3.5 px-4">Alasan & Dokumen</th>
                                    <th className="py-3.5 px-4">Status Alur Persetujuan</th>
                                    <th className="py-3.5 px-4 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {transfers.data.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className="py-12 text-center text-slate-400">
                                            <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 mx-auto flex items-center justify-center font-bold text-xl mb-2">
                                                🔄
                                            </div>
                                            <p className="font-semibold text-slate-600 text-sm">Tidak ada data permohonan mutasi</p>
                                            <p className="text-xs text-slate-400 mt-0.5">
                                                Belum ada mutasi yang diajukan atau tidak sesuai dengan filter yang dipilih.
                                            </p>
                                        </td>
                                    </tr>
                                ) : (
                                    transfers.data.map((item) => (
                                        <tr key={item.id} className="hover:bg-slate-50/60 transition">
                                            <td className="py-3.5 px-4">
                                                <div className="font-mono font-bold text-indigo-700">
                                                    {item.transfer_number}
                                                </div>
                                                <div className="text-[11px] text-slate-400 mt-0.5">
                                                    Efektif: <strong className="text-slate-600">{item.effective_date}</strong>
                                                </div>
                                            </td>

                                            <td className="py-3.5 px-4">
                                                <div className="font-bold text-slate-900 text-sm">
                                                    {item.student?.name}
                                                </div>
                                                <div className="text-[11px] text-slate-500">
                                                    NISN: {item.student?.nisn || '-'} • Rombel Asal: {item.from_class?.name || '-'}
                                                </div>
                                            </td>

                                            <td className="py-3.5 px-4">
                                                <div className="flex items-center gap-2">
                                                    <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-800 font-semibold border border-slate-200">
                                                        {item.from_branch?.code || 'PST'}
                                                    </span>
                                                    <span className="text-slate-400 font-bold">&rarr;</span>
                                                    <span className="px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 font-bold border border-indigo-200">
                                                        {item.to_branch?.code}
                                                    </span>
                                                </div>
                                                <div className="text-[11px] text-slate-500 mt-1">
                                                    Ke: <strong>{item.to_branch?.name}</strong>
                                                    {item.to_class && (
                                                        <span className="ml-1 text-indigo-600">
                                                            (Kelas {item.to_class.name})
                                                        </span>
                                                    )}
                                                </div>
                                            </td>

                                            <td className="py-3.5 px-4 max-w-xs">
                                                <div className="text-slate-700 truncate font-medium" title={item.reason}>
                                                    {item.reason}
                                                </div>
                                                {item.supporting_document_path && (
                                                    <a
                                                        href={`/storage/${item.supporting_document_path}`}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="inline-flex items-center gap-1 text-[11px] text-indigo-600 hover:underline mt-0.5"
                                                    >
                                                        <span>📎 Dokumen Lampiran</span>
                                                    </a>
                                                )}
                                            </td>

                                            <td className="py-3.5 px-4">
                                                <span
                                                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                                                        item.status === 'disetujui'
                                                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                                            : item.status === 'ditolak'
                                                            ? 'bg-rose-50 text-rose-800 border-rose-200'
                                                            : item.status === 'dibatalkan'
                                                            ? 'bg-slate-100 text-slate-600 border-slate-200'
                                                            : 'bg-amber-50 text-amber-800 border-amber-200'
                                                    }`}
                                                >
                                                    <span
                                                        className={`w-1.5 h-1.5 rounded-full ${
                                                            item.status === 'disetujui'
                                                                ? 'bg-emerald-500'
                                                                : item.status === 'ditolak'
                                                                ? 'bg-rose-500'
                                                                : 'bg-amber-500 animate-pulse'
                                                        }`}
                                                    />
                                                    {item.status_label}
                                                </span>
                                            </td>

                                            <td className="py-3.5 px-4 text-right">
                                                <div className="flex items-center justify-end gap-1.5">
                                                    {/* Tombol Tindakan Berdasarkan Status */}
                                                    {item.status === 'menunggu_persetujuan_asal' && canManage && (
                                                        <PrimaryButton
                                                            onClick={() => openActionModal(item, 'origin')}
                                                            className="!py-1 !px-2.5 text-[11px] bg-amber-600 hover:bg-amber-700"
                                                        >
                                                            Verifikasi Asal
                                                        </PrimaryButton>
                                                    )}

                                                    {item.status === 'menunggu_persetujuan_tujuan' && canManage && (
                                                        <PrimaryButton
                                                            onClick={() => openActionModal(item, 'destination')}
                                                            className="!py-1 !px-2.5 text-[11px] bg-sky-600 hover:bg-sky-700"
                                                        >
                                                            Review Tujuan
                                                        </PrimaryButton>
                                                    )}

                                                    {item.status === 'menunggu_persetujuan_pusat' && canManage && (
                                                        <PrimaryButton
                                                            onClick={() => openActionModal(item, 'central')}
                                                            className="!py-1 !px-2.5 text-[11px] bg-emerald-600 hover:bg-emerald-700"
                                                        >
                                                            Sahkan Mutasi
                                                        </PrimaryButton>
                                                    )}

                                                    {/* Detail Modal */}
                                                    <SecondaryButton
                                                        onClick={() => openActionModal(item, 'detail')}
                                                        className="!py-1 !px-2.5 text-[11px]"
                                                    >
                                                        Detail
                                                    </SecondaryButton>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    <Pagination
                        links={transfers.links}
                        currentPage={transfers.current_page}
                        lastPage={transfers.last_page}
                        total={transfers.total}
                        itemLabel="mutasi"
                    />
                </div>

                {/* MODAL 1: FORM PENGAJUAN MUTASI CABANG */}
                <Modal show={showCreateModal} onClose={() => setShowCreateModal(false)} maxWidth="2xl">
                    <form onSubmit={handleCreateSubmit} className="p-6 space-y-4">
                        <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                            <div>
                                <h2 className="text-lg font-bold text-slate-900">
                                    Formulir Pengajuan Mutasi Siswa Antar Cabang
                                </h2>
                                <p className="text-xs text-slate-500">
                                    Pindahkan siswa ke kampus cabang lain atau unit les dengan pengesahan berjenjang.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setShowCreateModal(false)}
                                className="text-slate-400 hover:text-slate-600 text-lg"
                            >
                                ✕
                            </button>
                        </div>

                        {/* Search & Select Student */}
                        <div className="space-y-1">
                            <InputLabel value="Cari & Pilih Siswa yang Dimutasi *" />
                            <div className="relative">
                                <TextInput
                                    type="text"
                                    placeholder="Ketik minimal 2 huruf nama atau NISN siswa..."
                                    value={studentSearchKeyword}
                                    onChange={(e) => handleSearchStudents(e.target.value)}
                                    className="w-full text-xs"
                                    required={!selectedStudent}
                                />
                                {isSearchingStudent && (
                                    <div className="absolute right-3 top-2.5 text-xs text-slate-400">
                                        Mencari...
                                    </div>
                                )}

                                {/* Search Dropdown Result */}
                                {studentSearchResults.length > 0 && (
                                    <div className="absolute z-50 left-0 right-0 mt-1 bg-white border border-slate-200 rounded-xl shadow-lg max-h-48 overflow-y-auto divide-y divide-slate-100">
                                        {studentSearchResults.map((s) => (
                                            <button
                                                key={s.id}
                                                type="button"
                                                onClick={() => handleSelectStudent(s)}
                                                className="w-full text-left p-2.5 hover:bg-indigo-50 transition flex items-center justify-between text-xs"
                                            >
                                                <div>
                                                    <div className="font-bold text-slate-900">{s.name}</div>
                                                    <div className="text-[11px] text-slate-400">
                                                        NISN: {s.nisn || '-'} • Rombel: {s.current_class?.name || '-'}
                                                    </div>
                                                </div>
                                                <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-semibold">
                                                    {s.branch?.code || 'PST'}
                                                </span>
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                            <InputError message={createForm.errors.student_id} className="mt-1" />

                            {selectedStudent && (
                                <div className="p-3 rounded-xl bg-indigo-50/70 border border-indigo-200/80 flex items-center justify-between mt-2">
                                    <div>
                                        <div className="font-bold text-xs text-indigo-950">
                                            {selectedStudent.name} (NISN: {selectedStudent.nisn || '-'})
                                        </div>
                                        <div className="text-[11px] text-indigo-700">
                                            Cabang Asal:{' '}
                                            <strong>{selectedStudent.branch?.name || 'Cabang Pusat'}</strong> (Kelas:{' '}
                                            {selectedStudent.current_class?.name || 'Belum Ada Rombel'})
                                        </div>
                                    </div>
                                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-600 text-white">
                                        Terpilih
                                    </span>
                                </div>
                            )}
                        </div>

                        {/* Cabang Tujuan & Rombel Tujuan */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <InputLabel htmlFor="to_branch_id" value="Cabang / Kampus Tujuan Mutasi *" />
                                <select
                                    id="to_branch_id"
                                    value={createForm.data.to_branch_id}
                                    onChange={(e) => {
                                        createForm.setData({
                                            ...createForm.data,
                                            to_branch_id: Number(e.target.value),
                                            to_class_id: '',
                                        });
                                    }}
                                    className="mt-1 block w-full rounded-md border-gray-300 text-xs shadow-xs focus:border-indigo-500 focus:ring-indigo-500"
                                    required
                                >
                                    <option value="">-- Pilih Cabang Tujuan --</option>
                                    {branches
                                        .filter((b) => b.id !== selectedStudent?.school_branch_id)
                                        .map((b) => (
                                            <option key={b.id} value={b.id}>
                                                {b.name} ({b.code})
                                            </option>
                                        ))}
                                </select>
                                <InputError message={createForm.errors.to_branch_id} className="mt-1" />
                            </div>

                            <div>
                                <InputLabel htmlFor="to_class_id" value="Rombel Kelas Tujuan (Opsional)" />
                                <select
                                    id="to_class_id"
                                    value={createForm.data.to_class_id}
                                    onChange={(e) => createForm.setData('to_class_id', Number(e.target.value))}
                                    className="mt-1 block w-full rounded-md border-gray-300 text-xs shadow-xs focus:border-indigo-500 focus:ring-indigo-500"
                                >
                                    <option value="">-- Tentukan Nanti oleh Cabang Tujuan --</option>
                                    {targetBranchClasses.map((cls) => (
                                        <option key={cls.id} value={cls.id}>
                                            {cls.name} {cls.grade_level ? `(${cls.grade_level.name})` : ''}
                                        </option>
                                    ))}
                                </select>
                                <InputError message={createForm.errors.to_class_id} className="mt-1" />
                            </div>
                        </div>

                        {/* Tanggal Efektif & Dokumen */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <InputLabel htmlFor="effective_date" value="Tanggal Efektif Mutasi *" />
                                <TextInput
                                    id="effective_date"
                                    type="date"
                                    value={createForm.data.effective_date}
                                    onChange={(e) => createForm.setData('effective_date', e.target.value)}
                                    className="mt-1 block w-full text-xs"
                                    required
                                />
                                <InputError message={createForm.errors.effective_date} className="mt-1" />
                            </div>

                            <div>
                                <InputLabel htmlFor="supporting_document" value="Berkas Surat Permohonan (PDF/JPG)" />
                                <input
                                    id="supporting_document"
                                    type="file"
                                    accept=".pdf,.jpg,.jpeg,.png"
                                    onChange={(e) =>
                                        createForm.setData('supporting_document', e.target.files ? e.target.files[0] : null)
                                    }
                                    className="mt-1 block w-full text-xs text-slate-500 file:mr-2 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                                />
                                <InputError message={createForm.errors.supporting_document} className="mt-1" />
                            </div>
                        </div>

                        {/* Alasan Mutasi */}
                        <div>
                            <InputLabel htmlFor="reason" value="Alasan / Latar Belakang Mutasi Siswa *" />
                            <textarea
                                id="reason"
                                rows={3}
                                placeholder="Jelaskan alasan mutasi (misal: perpindahan domisili keluarga, penyesuaian kurikulum khusus, perpindahan program belajar)..."
                                value={createForm.data.reason}
                                onChange={(e) => createForm.setData('reason', e.target.value)}
                                className="mt-1 block w-full rounded-md border-gray-300 text-xs shadow-xs focus:border-indigo-500 focus:ring-indigo-500"
                                required
                            />
                            <InputError message={createForm.errors.reason} className="mt-1" />
                        </div>

                        <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
                            <SecondaryButton type="button" onClick={() => setShowCreateModal(false)} className="text-xs">
                                Batal
                            </SecondaryButton>
                            <PrimaryButton type="submit" disabled={createForm.processing} className="text-xs bg-indigo-600 hover:bg-indigo-700">
                                Ajukan Permohonan Mutasi
                            </PrimaryButton>
                        </div>
                    </form>
                </Modal>

                {/* MODAL 2: DETAIL & APPROVAL ACTION */}
                <Modal show={showActionModal} onClose={() => setShowActionModal(false)} maxWidth="2xl">
                    {activeTransfer && (
                        <form onSubmit={handleActionSubmit} className="p-6 space-y-4">
                            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                                <div>
                                    <h2 className="text-lg font-bold text-slate-900">
                                        {actionType === 'detail' && 'Detail Permohonan Mutasi Siswa'}
                                        {actionType === 'origin' && 'Verifikasi Permohonan (Cabang Asal)'}
                                        {actionType === 'destination' && 'Persetujuan & Penempatan Rombel (Cabang Tujuan)'}
                                        {actionType === 'central' && 'Pengesahan Pusat & Eksekusi Pindah Siswa'}
                                        {actionType === 'reject' && 'Tolak Permohonan Mutasi'}
                                        {actionType === 'cancel' && 'Batalkan Permohonan Mutasi'}
                                    </h2>
                                    <p className="text-xs text-slate-500 font-mono">
                                        No. Registrasi: {activeTransfer.transfer_number}
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setShowActionModal(false)}
                                    className="text-slate-400 hover:text-slate-600 text-lg"
                                >
                                    ✕
                                </button>
                            </div>

                            {/* Summary Card */}
                            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3 text-xs">
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <span className="text-slate-400 block text-[11px]">Nama Siswa:</span>
                                        <strong className="text-slate-900 text-sm">{activeTransfer.student?.name}</strong>
                                        <span className="text-slate-500 block text-[11px]">
                                            NISN: {activeTransfer.student?.nisn || '-'}
                                        </span>
                                    </div>
                                    <div>
                                        <span className="text-slate-400 block text-[11px]">Rute Perpindahan:</span>
                                        <div className="flex items-center gap-1.5 font-bold text-slate-800">
                                            <span>{activeTransfer.from_branch?.name}</span>
                                            <span className="text-indigo-600">&rarr;</span>
                                            <span className="text-indigo-700">{activeTransfer.to_branch?.name}</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="pt-2 border-t border-slate-200/80">
                                    <span className="text-slate-400 block text-[11px]">Alasan Permohonan:</span>
                                    <p className="text-slate-700 mt-0.5 italic">"{activeTransfer.reason}"</p>
                                </div>
                            </div>

                            {/* Workflow Approval Timeline */}
                            <div className="p-3.5 rounded-xl bg-indigo-50/50 border border-indigo-100 space-y-2">
                                <div className="text-[11px] uppercase font-bold text-indigo-900 tracking-wider">
                                    Status Alur Persetujuan Bertahap:
                                </div>
                                <div className="grid grid-cols-3 gap-2 text-center text-xs">
                                    {/* Tahap 1: Asal */}
                                    <div
                                        className={`p-2 rounded-lg border ${
                                            activeTransfer.origin_approved_at
                                                ? 'bg-emerald-100/70 border-emerald-300 text-emerald-900 font-bold'
                                                : activeTransfer.status === 'menunggu_persetujuan_asal'
                                                ? 'bg-amber-100/70 border-amber-300 text-amber-900 font-bold animate-pulse'
                                                : 'bg-white border-slate-200 text-slate-400'
                                        }`}
                                    >
                                        <div className="text-[10px]">1. Verifikasi Asal</div>
                                        <div>{activeTransfer.origin_approved_at ? '✓ Disetujui' : 'Menunggu'}</div>
                                    </div>

                                    {/* Tahap 2: Tujuan */}
                                    <div
                                        className={`p-2 rounded-lg border ${
                                            activeTransfer.destination_approved_at
                                                ? 'bg-emerald-100/70 border-emerald-300 text-emerald-900 font-bold'
                                                : activeTransfer.status === 'menunggu_persetujuan_tujuan'
                                                ? 'bg-sky-100/70 border-sky-300 text-sky-900 font-bold animate-pulse'
                                                : 'bg-white border-slate-200 text-slate-400'
                                        }`}
                                    >
                                        <div className="text-[10px]">2. Review Tujuan</div>
                                        <div>{activeTransfer.destination_approved_at ? '✓ Disetujui' : 'Menunggu'}</div>
                                    </div>

                                    {/* Tahap 3: Pusat */}
                                    <div
                                        className={`p-2 rounded-lg border ${
                                            activeTransfer.status === 'disetujui'
                                                ? 'bg-emerald-100/70 border-emerald-300 text-emerald-900 font-bold'
                                                : activeTransfer.status === 'menunggu_persetujuan_pusat'
                                                ? 'bg-indigo-100/70 border-indigo-300 text-indigo-900 font-bold animate-pulse'
                                                : 'bg-white border-slate-200 text-slate-400'
                                        }`}
                                    >
                                        <div className="text-[10px]">3. Pengesahan Pusat</div>
                                        <div>{activeTransfer.status === 'disetujui' ? '✓ Sah / Pindah' : 'Menunggu'}</div>
                                    </div>
                                </div>
                            </div>

                            {/* Additional Input for Destination Approval: Choice of class */}
                            {(actionType === 'destination' || actionType === 'central') && (
                                <div>
                                    <InputLabel htmlFor="appr_to_class" value="Tetapkan Rombel Kelas Baru di Cabang Tujuan" />
                                    <select
                                        id="appr_to_class"
                                        value={approvalForm.data.to_class_id}
                                        onChange={(e) => approvalForm.setData('to_class_id', Number(e.target.value))}
                                        className="mt-1 block w-full rounded-md border-gray-300 text-xs shadow-xs focus:border-indigo-500 focus:ring-indigo-500"
                                    >
                                        <option value="">-- Pilih Rombel di {activeTransfer.to_branch?.name} --</option>
                                        {activeTransferTargetClasses.map((cls) => (
                                            <option key={cls.id} value={cls.id}>
                                                {cls.name} {cls.grade_level ? `(${cls.grade_level.name})` : ''} - Kapasitas: {cls.capacity} siswa
                                            </option>
                                        ))}
                                    </select>
                                    <p className="text-[11px] text-slate-400 mt-1">
                                        Saat mutasi disahkan, siswa otomatis didaftarkan ke rombel kelas ini.
                                    </p>
                                </div>
                            )}

                            {/* Rejection Reason if reject */}
                            {actionType === 'reject' && (
                                <div>
                                    <InputLabel htmlFor="rejection_reason" value="Alasan Penolakan Mutasi *" />
                                    <textarea
                                        id="rejection_reason"
                                        rows={3}
                                        placeholder="Berikan alasan mengapa permohonan mutasi ini tidak dapat disetujui..."
                                        value={approvalForm.data.rejection_reason}
                                        onChange={(e) => approvalForm.setData('rejection_reason', e.target.value)}
                                        className="mt-1 block w-full rounded-md border-rose-300 text-xs shadow-xs focus:border-rose-500 focus:ring-rose-500"
                                        required
                                    />
                                    <InputError message={approvalForm.errors.rejection_reason} className="mt-1" />
                                </div>
                            )}

                            {/* Approval Notes */}
                            {['origin', 'destination', 'central'].includes(actionType) && (
                                <div>
                                    <InputLabel htmlFor="appr_notes" value="Catatan Evaluasi / Rekomendasi (Opsional)" />
                                    <textarea
                                        id="appr_notes"
                                        rows={2}
                                        placeholder="Catatan dari pemeriksa..."
                                        value={approvalForm.data.notes}
                                        onChange={(e) => approvalForm.setData('notes', e.target.value)}
                                        className="mt-1 block w-full rounded-md border-gray-300 text-xs shadow-xs focus:border-indigo-500 focus:ring-indigo-500"
                                    />
                                </div>
                            )}

                            {/* Footer Buttons */}
                            <div className="flex items-center justify-between pt-3 border-t border-slate-200">
                                <div>
                                    {['origin', 'destination', 'central'].includes(actionType) && (
                                        <button
                                            type="button"
                                            onClick={() => setActionType('reject')}
                                            className="text-xs text-rose-600 hover:text-rose-800 font-semibold"
                                        >
                                            ✕ Tolak Permohonan Ini
                                        </button>
                                    )}
                                </div>

                                <div className="flex items-center gap-2">
                                    <SecondaryButton onClick={() => setShowActionModal(false)} className="text-xs">
                                        Tutup
                                    </SecondaryButton>

                                    {actionType === 'origin' && (
                                        <PrimaryButton type="submit" disabled={approvalForm.processing} className="text-xs bg-amber-600 hover:bg-amber-700">
                                            Verifikasi & Teruskan ke Tujuan
                                        </PrimaryButton>
                                    )}

                                    {actionType === 'destination' && (
                                        <PrimaryButton type="submit" disabled={approvalForm.processing} className="text-xs bg-sky-600 hover:bg-sky-700">
                                            Setujui & Teruskan ke Pusat
                                        </PrimaryButton>
                                    )}

                                    {actionType === 'central' && (
                                        <PrimaryButton type="submit" disabled={approvalForm.processing} className="text-xs bg-emerald-600 hover:bg-emerald-700">
                                            Sahkan & Pindahkan Siswa
                                        </PrimaryButton>
                                    )}

                                    {actionType === 'reject' && (
                                        <DangerButton type="submit" disabled={approvalForm.processing} className="text-xs">
                                            Konfirmasi Tolak Mutasi
                                        </DangerButton>
                                    )}
                                </div>
                            </div>
                        </form>
                    )}
                </Modal>
            </div>
        </AuthenticatedLayout>
    );
}

