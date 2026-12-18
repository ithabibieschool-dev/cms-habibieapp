import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { AcademicYear, PageProps, PaginatedData } from '@/types';
import { can, hasRole } from '@/Utils/authorization';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import React, { useState } from 'react';
import BatchAssignModal from './Partials/BatchAssignModal';
import DispensationModal, { ReRegistrationItem } from './Partials/DispensationModal';

interface ClassOption {
    id: number;
    name: string;
    capacity: number;
    enrolled_count: number;
    available_seats: number;
    home_room_teacher?: string | null;
    grade_level?: string | null;
}

interface GradeLevelOption {
    id: number;
    name: string;
    level_number: number;
}

interface ReRegistrationStats {
    total_students: number;
    cleared_count: number;
    pending_count: number;
    dispensation_count: number;
    completed_count: number;
    ready_for_class_count: number;
    total_arrears_amount: number;
}

interface Props extends PageProps {
    academicYears: AcademicYear[];
    selectedFromYearId: number;
    selectedToYearId: number;
    fromClasses: Array<{ id: number; name: string }>;
    toClasses: ClassOption[];
    gradeLevels: GradeLevelOption[];
    reRegistrations: PaginatedData<ReRegistrationItem>;
    stats: ReRegistrationStats;
    filters: {
        from_year_id: number;
        to_year_id: number;
        financial_status: string;
        registration_status: string;
        from_class_id: string;
        search: string;
        per_page?: string | number;
    };
}

export default function ReRegistrationIndex({
    academicYears,
    selectedFromYearId,
    selectedToYearId,
    fromClasses,
    toClasses,
    gradeLevels,
    reRegistrations,
    stats,
    filters,
}: Props) {
    const { auth, activeTemplate } = usePage<PageProps>().props;
    const isFm27 = activeTemplate?.slug === 'fm27' || activeTemplate?.layout_shell === 'dual-topbar-widescreen';

    const initialTab = filters.registration_status === 'ready_for_class'
        ? 'assignment'
        : filters.financial_status === 'dispensation'
        ? 'dispensations'
        : 'clearance';

    const [activeTab, setActiveTab] = useState<'clearance' | 'assignment' | 'dispensations'>(initialTab);
    const [selectedItems, setSelectedItems] = useState<ReRegistrationItem[]>([]);
    const [dispensationItem, setDispensationItem] = useState<ReRegistrationItem | null>(null);
    const [showDispensationModal, setShowDispensationModal] = useState(false);
    const [showBatchModal, setShowBatchModal] = useState(false);
    const [searchQuery, setSearchQuery] = useState(filters.search || '');

    const initiateForm = useForm({
        from_academic_year_id: selectedFromYearId,
        to_academic_year_id: selectedToYearId,
        grade_level_id: '',
        from_class_id: '',
    });

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            maximumFractionDigits: 0,
        }).format(amount);
    };

    const handleFilterChange = (key: string, value: any) => {
        const newFilters: Record<string, any> = {
            ...filters,
            [key]: value,
            page: 1,
        };
        router.get(route('student-re-registrations.index'), newFilters, { preserveState: true });
    };

    const handleTabChange = (tab: 'clearance' | 'assignment' | 'dispensations') => {
        setActiveTab(tab);
        if (tab === 'clearance') {
            router.get(
                route('student-re-registrations.index'),
                {
                    ...filters,
                    financial_status: 'all',
                    registration_status: 'all',
                    page: 1,
                },
                { preserveState: true }
            );
        } else if (tab === 'assignment') {
            router.get(
                route('student-re-registrations.index'),
                {
                    ...filters,
                    registration_status: 'ready_for_class',
                    financial_status: 'all',
                    page: 1,
                },
                { preserveState: true }
            );
        } else if (tab === 'dispensations') {
            router.get(
                route('student-re-registrations.index'),
                {
                    ...filters,
                    financial_status: 'dispensation',
                    registration_status: 'all',
                    page: 1,
                },
                { preserveState: true }
            );
        }
    };

    const handleResetAllFilters = () => {
        setSearchQuery('');
        router.get(
            route('student-re-registrations.index'),
            {
                from_year_id: selectedFromYearId,
                to_year_id: selectedToYearId,
                financial_status: 'all',
                registration_status: 'all',
                from_class_id: '',
                search: '',
                per_page: filters.per_page || '50',
                page: 1,
            },
            { preserveState: true }
        );
    };

    const handleInitiate = (e: React.FormEvent) => {
        e.preventDefault();
        initiateForm.post(route('student-re-registrations.initiate'), {
            preserveScroll: true,
        });
    };

    const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.checked) {
            // Hanya siswa yang ready_for_class
            const assignable = reRegistrations.data.filter((r) => r.registration_status === 'ready_for_class');
            setSelectedItems(assignable);
        } else {
            setSelectedItems([]);
        }
    };

    const handleSelectItem = (item: ReRegistrationItem) => {
        if (selectedItems.some((s) => s.id === item.id)) {
            setSelectedItems(selectedItems.filter((s) => s.id !== item.id));
        } else {
            setSelectedItems([...selectedItems, item]);
        }
    };

    const handleApproveDispensation = (item: ReRegistrationItem) => {
        if (confirm(`Setujui dispensasi pendaftaran ulang untuk ${item.student?.name}?`)) {
            router.patch(route('student-re-registrations.approve-dispensation', item.id), {}, {
                preserveScroll: true,
            });
        }
    };

    const handleResetClass = (item: ReRegistrationItem) => {
        if (confirm(`Batalkan penempatan kelas ${item.to_class || ''} untuk ${item.student?.name}?`)) {
            router.delete(route('student-re-registrations.reset-class', item.id), {
                preserveScroll: true,
            });
        }
    };

    const fromYearName = academicYears.find((y) => y.id === selectedFromYearId)?.name || 'Tahun Asal';
    const toYearName = academicYears.find((y) => y.id === selectedToYearId)?.name || 'Tahun Baru';

    const canManage = can(auth.user, 're_registration.manage') || hasRole(auth.user, 'Admin') || hasRole(auth.user, 'Superadmin');
    const canApprove = can(auth.user, 'finance.approve') || hasRole(auth.user, 'Admin') || hasRole(auth.user, 'Superadmin');

    return (
        <AuthenticatedLayout
            header={
                isFm27 ? undefined : (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-xl font-bold text-gray-900 tracking-tight">
                            🎒 Daftar Ulang & Kenaikan Kelas Siswa
                        </h1>
                        <p className="text-xs text-gray-500 mt-0.5">
                            Audit kelayakan tunggakan SPP, persetujuan dispensasi bersyarat, dan penempatan rombel tahun ajaran baru.
                        </p>
                    </div>

                    <div className="flex items-center gap-2">
                        <form onSubmit={handleInitiate} className="flex items-center gap-2">
                            <button
                                type="submit"
                                disabled={initiateForm.processing}
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-brand-primary text-white shadow-xs hover:bg-brand-dark transition disabled:opacity-60"
                            >
                                <span>🔄</span>
                                {initiateForm.processing ? 'Menyinkronkan...' : 'Sinkronisasi & Audit Siswa'}
                            </button>
                        </form>
                    </div>
                </div>
                )
            }
        >
            <Head title="Daftar Ulang & Kenaikan Kelas" />

            <div className={isFm27 ? 'flex-1 flex flex-col gap-2 min-h-0 h-full overflow-y-auto pr-0.5 select-none' : 'py-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6'}>
                {isFm27 && (
                    <div className="fm-panel p-2 shrink-0 flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] font-extrabold text-blue-700 uppercase">
                            🎒 DAFTAR ULANG &amp; KENAIKAN KELAS SISWA
                        </span>
                        <form onSubmit={handleInitiate}>
                            <button type="submit" disabled={initiateForm.processing} className="px-2.5 py-1 text-[11px] font-bold rounded-sm bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-60">
                                🔄 {initiateForm.processing ? 'Menyinkronkan...' : 'Sinkronisasi & Audit'}
                            </button>
                        </form>
                    </div>
                )}
                {/* Selector Transisi Tahun Ajaran */}
                <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex flex-wrap items-center gap-3">
                        <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold text-gray-700">Tahun Asal:</span>
                            <select
                                value={selectedFromYearId}
                                onChange={(e) => handleFilterChange('from_year_id', Number(e.target.value))}
                                className="rounded-xl border-gray-200 text-xs py-1.5 px-3 font-medium text-gray-800 shadow-xs focus:border-brand-primary focus:ring-brand-light"
                            >
                                {academicYears.map((y) => (
                                    <option key={y.id} value={y.id}>
                                        {y.name} {y.is_active ? '(Aktif)' : ''}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <span className="text-gray-400 font-bold">➔</span>

                        <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold text-gray-700">Tahun Tujuan:</span>
                            <select
                                value={selectedToYearId}
                                onChange={(e) => handleFilterChange('to_year_id', Number(e.target.value))}
                                className="rounded-xl border-gray-200 text-xs py-1.5 px-3 font-semibold text-brand-primary bg-brand-light shadow-xs focus:border-brand-primary focus:ring-brand-light"
                            >
                                {academicYears.map((y) => (
                                    <option key={y.id} value={y.id}>
                                        {y.name} {y.is_active ? '(Aktif)' : ''}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <span className="text-xs text-gray-500">
                        Transisi Pendaftaran: <span className="font-semibold text-gray-800">{fromYearName}</span> menuju <span className="font-semibold text-brand-primary">{toYearName}</span>
                    </span>
                </div>

                {/* 5 Kartu Statistik KPI */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                    <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-xs">
                        <span className="text-[11px] font-medium text-gray-500">Total Siswa Terdata</span>
                        <h3 className="mt-1 text-lg font-bold text-gray-900">{stats.total_students}</h3>
                        <p className="mt-0.5 text-[11px] text-gray-400">Dari {fromYearName}</p>
                    </div>

                    <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-xs">
                        <span className="text-[11px] font-medium text-emerald-600">🟢 Lolos (Lunas Bebas Hutang)</span>
                        <h3 className="mt-1 text-lg font-bold text-emerald-700">{stats.cleared_count}</h3>
                        <p className="mt-0.5 text-[11px] text-gray-400">Siap masuk kelas</p>
                    </div>

                    <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-xs">
                        <span className="text-[11px] font-medium text-amber-600">🟡 Jalur Dispensasi</span>
                        <h3 className="mt-1 text-lg font-bold text-amber-700">{stats.dispensation_count}</h3>
                        <p className="mt-0.5 text-[11px] text-gray-400">Disetujui bersyarat</p>
                    </div>

                    <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-xs">
                        <span className="text-[11px] font-medium text-rose-600">🔴 Tertahan Keuangan</span>
                        <h3 className="mt-1 text-lg font-bold text-rose-700">{stats.pending_count}</h3>
                        <p className="mt-0.5 text-[11px] text-rose-500 font-semibold">{formatCurrency(stats.total_arrears_amount)}</p>
                    </div>

                    <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-xs col-span-2 sm:col-span-1">
                        <span className="text-[11px] font-medium text-brand-primary">🔵 Selesai di Kelas Baru</span>
                        <h3 className="mt-1 text-lg font-bold text-brand-primary">{stats.completed_count}</h3>
                        <p className="mt-0.5 text-[11px] text-gray-400">{toYearName}</p>
                    </div>
                </div>

                {/* Tab Navigasi & Filter List */}
                <div className="rounded-2xl border border-gray-100 bg-white shadow-xs overflow-hidden">
                    <div className="border-b border-gray-100 p-4 space-y-3">
                        {/* Baris Atas: Tab Navigasi & Batch Action */}
                        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                            <div className="flex flex-wrap items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => handleTabChange('clearance')}
                                    className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition ${
                                        activeTab === 'clearance'
                                            ? 'bg-brand-primary text-white shadow-xs'
                                            : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'
                                    }`}
                                >
                                    🔍 1. Verifikasi Kelayakan ({stats.total_students})
                                </button>
                                <button
                                    type="button"
                                    onClick={() => handleTabChange('assignment')}
                                    className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition ${
                                        activeTab === 'assignment'
                                            ? 'bg-brand-primary text-white shadow-xs'
                                            : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'
                                    }`}
                                >
                                    🏫 2. Penempatan Kelas ({stats.ready_for_class_count} Siap)
                                </button>
                                <button
                                    type="button"
                                    onClick={() => handleTabChange('dispensations')}
                                    className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition ${
                                        activeTab === 'dispensations'
                                            ? 'bg-brand-primary text-white shadow-xs'
                                            : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'
                                    }`}
                                >
                                    📄 3. Berkas Dispensasi ({stats.dispensation_count})
                                </button>
                            </div>

                            {activeTab === 'assignment' && selectedItems.length > 0 && (
                                <button
                                    type="button"
                                    onClick={() => setShowBatchModal(true)}
                                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-emerald-600 text-white font-semibold text-xs rounded-lg shadow-xs hover:bg-emerald-700 transition"
                                >
                                    <span>✨</span>
                                    <span>Tempatkan {selectedItems.length} Siswa Terpilih ke Kelas Baru</span>
                                </button>
                            )}
                        </div>

                        {/* Baris Bawah: Filter Lengkap & Kontrol Per Halaman */}
                        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-gray-100">
                            {/* Filter Kelas Asal */}
                            <select
                                value={filters.from_class_id}
                                onChange={(e) => handleFilterChange('from_class_id', e.target.value)}
                                className="rounded-lg border-gray-200 text-xs py-1.5 px-3 shadow-xs bg-white text-gray-700"
                            >
                                <option value="">Semua Kelas Asal</option>
                                {fromClasses.map((c) => (
                                    <option key={c.id} value={c.id}>{c.name}</option>
                                ))}
                            </select>

                            {/* Filter Status Keuangan */}
                            <select
                                value={filters.financial_status || 'all'}
                                onChange={(e) => handleFilterChange('financial_status', e.target.value)}
                                className="rounded-lg border-gray-200 text-xs py-1.5 px-3 shadow-xs bg-white text-gray-700"
                            >
                                <option value="all">Semua Status Keuangan</option>
                                <option value="cleared">🟢 Bebas Tunggakan (Lolos)</option>
                                <option value="pending">🔴 Tertahan Tunggakan</option>
                                <option value="dispensation">🟡 Jalur Dispensasi</option>
                            </select>

                            {/* Filter Status Registrasi */}
                            <select
                                value={filters.registration_status || 'all'}
                                onChange={(e) => handleFilterChange('registration_status', e.target.value)}
                                className="rounded-lg border-gray-200 text-xs py-1.5 px-3 shadow-xs bg-white text-gray-700"
                            >
                                <option value="all">Semua Status Daftar</option>
                                <option value="ready_for_class">🟢 Siap Masuk Kelas</option>
                                <option value="completed">🔵 Selesai di Kelas Baru</option>
                                <option value="draft">⚪ Belum Ditentukan</option>
                            </select>

                            {/* Pilihan Tampilkan per Halaman */}
                            <div className="flex items-center gap-1.5 text-xs text-gray-500">
                                <span>Tampil:</span>
                                <select
                                    value={filters.per_page || '50'}
                                    onChange={(e) => handleFilterChange('per_page', e.target.value)}
                                    className="rounded-lg border-gray-200 text-xs py-1.5 px-2.5 shadow-xs bg-white font-medium text-gray-800"
                                >
                                    <option value="15">15 siswa</option>
                                    <option value="25">25 siswa</option>
                                    <option value="50">50 siswa</option>
                                    <option value="100">100 siswa</option>
                                    <option value="all">Semua ({stats.total_students})</option>
                                </select>
                            </div>

                            {/* Pencarian */}
                            <div className="flex items-center gap-1.5">
                                <input
                                    type="text"
                                    placeholder="Cari nama / NIS siswa..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && handleFilterChange('search', searchQuery)}
                                    className="rounded-lg border-gray-200 text-xs py-1.5 px-3 shadow-xs w-44"
                                />
                                <button
                                    type="button"
                                    onClick={() => handleFilterChange('search', searchQuery)}
                                    className="px-2.5 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-xs font-semibold transition"
                                >
                                    Cari
                                </button>
                            </div>

                            {/* Tombol Reset jika filter aktif */}
                            {(filters.from_class_id || (filters.financial_status && filters.financial_status !== 'all') || (filters.registration_status && filters.registration_status !== 'all') || filters.search) && (
                                <button
                                    type="button"
                                    onClick={handleResetAllFilters}
                                    className="text-xs text-rose-600 hover:text-rose-800 font-semibold hover:underline ml-auto"
                                >
                                    ✕ Reset Filter
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Tabel Data Siswa */}
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs text-gray-600">
                            <thead className="bg-gray-50/80 text-[11px] uppercase tracking-wider text-gray-500 font-semibold border-b border-gray-100">
                                <tr>
                                    {activeTab === 'assignment' && (
                                        <th className="py-3 px-4 w-10 text-center">
                                            <input
                                                type="checkbox"
                                                onChange={handleSelectAll}
                                                checked={
                                                    selectedItems.length > 0 &&
                                                    selectedItems.length ===
                                                        reRegistrations.data.filter((r) => r.registration_status === 'ready_for_class').length
                                                }
                                                className="rounded border-gray-300 text-brand-primary focus:ring-brand-light"
                                            />
                                        </th>
                                    )}
                                    <th className="py-3 px-4">Identitas Siswa</th>
                                    <th className="py-3 px-4">Kelas Asal</th>
                                    <th className="py-3 px-4">Status Keuangan (Clearance)</th>
                                    <th className="py-3 px-4">Keputusan Akademik</th>
                                    <th className="py-3 px-4">Kelas Baru ({toYearName})</th>
                                    <th className="py-3 px-4 text-center">Status Daftar</th>
                                    <th className="py-3 px-4 text-center">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {reRegistrations.data.length === 0 ? (
                                    <tr>
                                        <td colSpan={8} className="py-12 text-center text-gray-400">
                                            Belum ada data siswa untuk transisi tahun ajaran ini. Klik tombol{' '}
                                            <span className="font-semibold text-brand-primary">"Sinkronisasi & Audit Siswa"</span> di atas untuk memuat data.
                                        </td>
                                    </tr>
                                ) : (
                                    reRegistrations.data.map((item) => (
                                        <tr key={item.id} className="hover:bg-gray-50/60 transition">
                                            {activeTab === 'assignment' && (
                                                <td className="py-3.5 px-4 text-center">
                                                    {item.registration_status === 'ready_for_class' ? (
                                                        <input
                                                            type="checkbox"
                                                            checked={selectedItems.some((s) => s.id === item.id)}
                                                            onChange={() => handleSelectItem(item)}
                                                            className="rounded border-gray-300 text-brand-primary focus:ring-brand-light"
                                                        />
                                                    ) : (
                                                        <span className="text-gray-300">-</span>
                                                    )}
                                                </td>
                                            )}

                                            <td className="py-3.5 px-4 font-medium text-gray-900">
                                                <div className="flex items-center gap-2.5">
                                                    <div className="h-8 w-8 rounded-full bg-brand-light text-brand-primary flex items-center justify-center font-bold text-xs uppercase shrink-0">
                                                        {item.student?.name.charAt(0)}
                                                    </div>
                                                    <div>
                                                        <div className="font-semibold text-gray-900">{item.student?.name}</div>
                                                        <div className="text-[11px] text-gray-400">
                                                            NIS: {item.student?.nis} • NISN: {item.student?.nisn || '-'}
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>

                                            <td className="py-3.5 px-4 text-gray-700 font-medium">
                                                {item.from_class || <span className="text-gray-400 italic">Belum ada</span>}
                                            </td>

                                            <td className="py-3.5 px-4">
                                                {item.financial_status === 'cleared' && (
                                                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-100">
                                                        <span>🟢</span> Lolos (Lunas)
                                                    </span>
                                                )}
                                                {item.financial_status === 'dispensation' && (
                                                    <div className="flex flex-col gap-0.5">
                                                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                                                            <span>🟡</span> Dispensasi Disetujui
                                                        </span>
                                                        <span className="text-[10px] text-amber-800">
                                                            Janji: {item.dispensation_target_date || '-'} ({formatCurrency(item.total_arrears_amount)})
                                                        </span>
                                                    </div>
                                                )}
                                                {item.financial_status === 'pending' && (
                                                    <div className="flex flex-col gap-0.5">
                                                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-rose-50 text-rose-700 border border-rose-200">
                                                            <span>🔴</span> Tertahan Tunggakan
                                                        </span>
                                                        <span className="text-[11px] font-bold text-rose-600">
                                                            {formatCurrency(item.total_arrears_amount)} ({item.unpaid_invoices_count} inv)
                                                        </span>
                                                    </div>
                                                )}
                                            </td>

                                            <td className="py-3.5 px-4 capitalize font-medium text-gray-700">
                                                {item.academic_status ? item.academic_status.replace('_', ' ') : '-'}
                                            </td>

                                            <td className="py-3.5 px-4 font-semibold text-gray-900">
                                                {item.to_class ? (
                                                    <span className="text-brand-primary bg-brand-light px-2 py-0.5 rounded-lg border border-brand-sky">
                                                        {item.to_class}
                                                    </span>
                                                ) : (
                                                    <span className="text-gray-400 italic">Belum dialokasikan</span>
                                                )}
                                            </td>

                                            <td className="py-3.5 px-4 text-center">
                                                {item.registration_status === 'draft' && (
                                                    <span className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-gray-100 text-gray-600">
                                                        Tertahan
                                                    </span>
                                                )}
                                                {item.registration_status === 'ready_for_class' && (
                                                    <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-100">
                                                        Siap Kelas
                                                    </span>
                                                )}
                                                {item.registration_status === 'completed' && (
                                                    <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-brand-light text-brand-primary border border-brand-sky">
                                                        Selesai
                                                    </span>
                                                )}
                                                {item.registration_status === 'cancelled' && (
                                                    <span className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-rose-50 text-rose-700">
                                                        Batal / Keluar
                                                    </span>
                                                )}
                                            </td>

                                            <td className="py-3.5 px-4 text-center">
                                                <div className="flex items-center justify-center gap-1.5">
                                                    {/* Tombol Dispensasi */}
                                                    {item.financial_status === 'pending' && (
                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                setDispensationItem(item);
                                                                setShowDispensationModal(true);
                                                            }}
                                                            className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100 transition"
                                                        >
                                                            📝 Ajukan Dispensasi
                                                        </button>
                                                    )}

                                                    {/* Tombol Approval Kepsek untuk yang sudah punya berkas tapi belum approve */}
                                                    {item.financial_status === 'pending' && item.dispensation_reason && canApprove && (
                                                        <button
                                                            type="button"
                                                            onClick={() => handleApproveDispensation(item)}
                                                            className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 transition"
                                                        >
                                                            ✓ Approve
                                                        </button>
                                                    )}

                                                    {/* Tombol Tempatkan Kelas Satuan */}
                                                    {item.registration_status === 'ready_for_class' && (
                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                setSelectedItems([item]);
                                                                setShowBatchModal(true);
                                                            }}
                                                            className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-brand-primary text-white hover:bg-brand-dark transition"
                                                        >
                                                            Pilih Kelas
                                                        </button>
                                                    )}

                                                    {/* Tombol Reset jika sudah selesai */}
                                                    {item.registration_status === 'completed' && canManage && (
                                                        <button
                                                            type="button"
                                                            onClick={() => handleResetClass(item)}
                                                            className="px-2 py-1 text-xs text-rose-600 hover:text-rose-800 font-medium hover:underline"
                                                        >
                                                            Batalkan Kelas
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination Footer */}
                    <div className="flex flex-col sm:flex-row items-center justify-between border-t border-gray-100 bg-gray-50/60 px-4 py-3 gap-3">
                        <div className="text-xs text-gray-500">
                            Menampilkan <span className="font-semibold text-gray-800">{reRegistrations.from || 0}</span> - <span className="font-semibold text-gray-800">{reRegistrations.to || 0}</span> dari{' '}
                            <span className="font-bold text-gray-900">{reRegistrations.total}</span> siswa terdata
                        </div>

                        {reRegistrations.links && reRegistrations.links.length > 3 && (
                            <div className="flex flex-wrap items-center gap-1">
                                {reRegistrations.links.map((link, idx) => (
                                    <Link
                                        key={idx}
                                        href={link.url || '#'}
                                        preserveScroll
                                        preserveState
                                        dangerouslySetInnerHTML={{ __html: link.label }}
                                        className={`rounded-lg px-2.5 py-1 text-xs transition ${
                                            link.active
                                                ? 'bg-brand-primary text-white font-bold shadow-xs'
                                                : link.url
                                                ? 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
                                                : 'text-gray-400 cursor-not-allowed border border-transparent'
                                        }`}
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Modal Dialogs */}
            <DispensationModal
                show={showDispensationModal}
                onClose={() => {
                    setShowDispensationModal(false);
                    setDispensationItem(null);
                }}
                reRegistration={dispensationItem}
            />

            <BatchAssignModal
                show={showBatchModal}
                onClose={() => {
                    setShowBatchModal(false);
                    setSelectedItems([]);
                }}
                selectedItems={selectedItems}
                classes={toClasses}
            />
        </AuthenticatedLayout>
    );
}

