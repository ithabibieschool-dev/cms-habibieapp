import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import Modal from '@/Components/Modal';
import Pagination from '@/Components/Pagination';
import { AdmissionFeeComponent, PageProps, PaginatedData } from '@/types';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import React, { FormEvent, useState } from 'react';

interface Props {
    components: PaginatedData<AdmissionFeeComponent>;
    incomeCategories: Array<{
        id: number;
        code: string;
        name: string;
        type?: string;
    }>;
    cashAccounts: Array<{
        id: number;
        account_number: string;
        name: string;
        bank_name?: string | null;
    }>;
    filters: {
        search?: string;
        fee_type?: string;
        is_active?: string;
    };
    stats: {
        total_components: number;
        active_components: number;
        installment_eligible: number;
    };
}

export default function AdmissionFeeComponentIndex({
    components,
    incomeCategories,
    cashAccounts,
    filters,
    stats,
}: Props) {
    const { activeTemplate } = usePage<PageProps>().props;
    const isFm27 = activeTemplate?.slug === 'fm27' || activeTemplate?.layout_shell === 'dual-topbar-widescreen';
    const [search, setSearch] = useState(filters.search || '');
    const [selectedFeeType, setSelectedFeeType] = useState(filters.fee_type || '');
    const [selectedStatus, setSelectedStatus] = useState(filters.is_active || '');

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingComponent, setEditingComponent] = useState<AdmissionFeeComponent | null>(null);

    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm({
        code: '',
        name: '',
        fee_type: 'general',
        default_amount: 0,
        billing_cycle: 'sekali_bayar',
        installment_eligible: true,
        income_category_id: '' as string | number,
        cash_account_id: '' as string | number,
        description: '',
        is_active: true,
        sort_order: 0,
    });

    const formatCurrency = (val: number) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
        }).format(val || 0);
    };

    const handleFilterChange = (newSearch?: string, newFeeType?: string, newStatus?: string) => {
        router.get(
            route('admission-fee-components.index'),
            {
                search: newSearch !== undefined ? newSearch : search,
                fee_type: newFeeType !== undefined ? newFeeType : selectedFeeType,
                is_active: newStatus !== undefined ? newStatus : selectedStatus,
            },
            { preserveState: true, replace: true }
        );
    };

    const handleResetFilters = () => {
        setSearch('');
        setSelectedFeeType('');
        setSelectedStatus('');
        router.get(route('admission-fee-components.index'), {}, { preserveState: true, replace: true });
    };

    const openCreateModal = () => {
        setEditingComponent(null);
        clearErrors();
        reset();
        setData({
            code: 'CMP-' + Math.floor(1000 + Math.random() * 9000),
            name: '',
            fee_type: 'general',
            default_amount: 0,
            billing_cycle: 'sekali_bayar',
            installment_eligible: true,
            income_category_id: incomeCategories[0]?.id || '',
            cash_account_id: cashAccounts[0]?.id || '',
            description: '',
            is_active: true,
            sort_order: (components.total || 0) + 1,
        });
        setIsModalOpen(true);
    };

    const openEditModal = (comp: AdmissionFeeComponent) => {
        setEditingComponent(comp);
        clearErrors();
        setData({
            code: comp.code,
            name: comp.name,
            fee_type: comp.fee_type,
            default_amount: Number(comp.default_amount) || 0,
            billing_cycle: comp.billing_cycle,
            installment_eligible: comp.installment_eligible,
            income_category_id: comp.income_category_id || '',
            cash_account_id: comp.cash_account_id || '',
            description: comp.description || '',
            is_active: comp.is_active,
            sort_order: comp.sort_order || 0,
        });
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingComponent(null);
        reset();
        clearErrors();
    };

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (editingComponent) {
            put(route('admission-fee-components.update', editingComponent.id), {
                onSuccess: () => closeModal(),
            });
        } else {
            post(route('admission-fee-components.store'), {
                onSuccess: () => closeModal(),
            });
        }
    };

    const handleToggle = (comp: AdmissionFeeComponent) => {
        router.patch(
            route('admission-fee-components.toggle', comp.id),
            {},
            { preserveScroll: true }
        );
    };

    const handleDelete = (comp: AdmissionFeeComponent) => {
        if (confirm(`Apakah Anda yakin ingin menghapus komponen penawaran "${comp.name}"?`)) {
            router.delete(route('admission-fee-components.destroy', comp.id), {
                preserveScroll: true,
            });
        }
    };

    return (
        <AuthenticatedLayout>
            <Head title="Master Komponen Biaya Penawaran" />

            <div className={isFm27 ? 'flex-1 flex flex-col gap-2 min-h-0 h-full overflow-y-auto pr-0.5 select-none' : 'py-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6'}>
                {/* Header */}
                <div className={isFm27
                    ? 'fm-panel p-2 shrink-0 flex flex-wrap items-center justify-between gap-2'
                    : 'flex flex-col md:flex-row md:items-center justify-between gap-4'
                }>
                    {isFm27 ? (
                        <span className="text-[11px] font-extrabold text-blue-700 uppercase">
                            🧾 MASTER KOMPONEN BIAYA PENAWARAN
                        </span>
                    ) : (
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
                            Master Komponen Biaya Penawaran
                        </h1>
                        <p className="text-sm text-slate-500 mt-1">
                            Kelola komponen rincian biaya penawaran siswa (uang pangkal, spp, formulir, modul) beserta pos akun kas penampung dan kategori pemasukan.
                        </p>
                    </div>
                    )}
                    <button
                        type="button"
                        onClick={openCreateModal}
                        className={isFm27
                            ? 'px-2.5 py-1 rounded-sm bg-blue-600 hover:bg-blue-700 text-white font-bold text-[11px] transition'
                            : 'inline-flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-medium text-sm rounded-xl shadow-sm transition'
                        }
                    >
                        {!isFm27 && (
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                            </svg>
                        )}
                        {isFm27 ? '+ Tambah Komponen' : 'Tambah Komponen Baru'}
                    </button>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                            </svg>
                        </div>
                        <div>
                            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Komponen</p>
                            <p className="text-2xl font-bold text-slate-900 mt-0.5">{stats.total_components}</p>
                        </div>
                    </div>

                    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                        <div>
                            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Komponen Aktif</p>
                            <p className="text-2xl font-bold text-emerald-600 mt-0.5">{stats.active_components}</p>
                        </div>
                    </div>

                    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                        </div>
                        <div>
                            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Boleh Dicicil</p>
                            <p className="text-2xl font-bold text-amber-600 mt-0.5">{stats.installment_eligible}</p>
                        </div>
                    </div>
                </div>

                {/* Filter & Search Bar */}
                <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                        <div className="relative">
                            <input
                                type="text"
                                placeholder="Cari nama, kode komponen..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleFilterChange(e.currentTarget.value)}
                                className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                            />
                            <svg className="w-4 h-4 text-slate-400 absolute left-3 top-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            </svg>
                        </div>

                        <div>
                            <select
                                value={selectedFeeType}
                                onChange={(e) => {
                                    setSelectedFeeType(e.target.value);
                                    handleFilterChange(undefined, e.target.value);
                                }}
                                className="w-full py-2 px-3 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                            >
                                <option value="">Semua Tipe Biaya</option>
                                <option value="entrance_fee">Uang Pangkal / Masuk</option>
                                <option value="spp_bulanan">SPP Bulanan</option>
                                <option value="general">Biaya Umum / Lainnya</option>
                            </select>
                        </div>

                        <div>
                            <select
                                value={selectedStatus}
                                onChange={(e) => {
                                    setSelectedStatus(e.target.value);
                                    handleFilterChange(undefined, undefined, e.target.value);
                                }}
                                className="w-full py-2 px-3 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                            >
                                <option value="">Semua Status</option>
                                <option value="true">Hanya Aktif</option>
                                <option value="false">Nonaktif</option>
                            </select>
                        </div>

                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={() => handleFilterChange()}
                                className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white text-sm font-medium rounded-xl transition"
                            >
                                Terapkan
                            </button>
                            {(search || selectedFeeType || selectedStatus) && (
                                <button
                                    type="button"
                                    onClick={handleResetFilters}
                                    className="px-3 py-2 text-slate-600 hover:text-slate-800 text-sm font-medium rounded-xl border border-slate-200 hover:bg-slate-50 transition"
                                >
                                    Reset
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                {/* Table Data */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm text-slate-600">
                            <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-700 uppercase tracking-wider">
                                <tr>
                                    <th className="px-5 py-3.5">Kode & Nama Komponen</th>
                                    <th className="px-5 py-3.5">Tipe & Siklus</th>
                                    <th className="px-5 py-3.5">Nominal Acuan</th>
                                    <th className="px-5 py-3.5">Alokasi Keuangan (Kas & Pos Pemasukan)</th>
                                    <th className="px-5 py-3.5 text-center">Boleh Dicicil?</th>
                                    <th className="px-5 py-3.5 text-center">Status</th>
                                    <th className="px-5 py-3.5 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {components.data.length === 0 ? (
                                    <tr>
                                        <td colSpan={7} className="px-5 py-12 text-center text-slate-400">
                                            Belum ada data komponen biaya penawaran. Klik tombol <strong>Tambah Komponen Baru</strong> di atas untuk membuat.
                                        </td>
                                    </tr>
                                ) : (
                                    components.data.map((comp) => (
                                        <tr key={comp.id} className="hover:bg-slate-50/70 transition">
                                            <td className="px-5 py-4">
                                                <div className="font-semibold text-slate-900">{comp.name}</div>
                                                <div className="text-xs text-indigo-600 font-mono mt-0.5">{comp.code}</div>
                                                {comp.description && (
                                                    <div className="text-xs text-slate-400 mt-1 line-clamp-1">{comp.description}</div>
                                                )}
                                            </td>
                                            <td className="px-5 py-4">
                                                <div className="flex flex-col gap-1 items-start">
                                                    <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${
                                                        comp.fee_type === 'entrance_fee'
                                                            ? 'bg-purple-100 text-purple-700'
                                                            : comp.fee_type === 'spp_bulanan'
                                                            ? 'bg-blue-100 text-blue-700'
                                                            : 'bg-slate-100 text-slate-700'
                                                    }`}>
                                                        {comp.fee_type === 'entrance_fee' ? 'Uang Pangkal' : comp.fee_type === 'spp_bulanan' ? 'SPP Bulanan' : 'Biaya Umum'}
                                                    </span>
                                                    <span className="text-xs text-slate-500 capitalize">
                                                        {comp.billing_cycle.replace('_', ' ')}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-5 py-4 font-semibold text-slate-900">
                                                {formatCurrency(Number(comp.default_amount))}
                                            </td>
                                            <td className="px-5 py-4">
                                                <div className="space-y-1">
                                                    <div className="flex items-center gap-1.5 text-xs text-slate-700">
                                                        <span className="font-medium text-slate-500">Pos:</span>
                                                        <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded-md font-medium">
                                                            {comp.income_category?.name || 'Belum diatur'}
                                                        </span>
                                                    </div>
                                                    <div className="flex items-center gap-1.5 text-xs text-slate-700">
                                                        <span className="font-medium text-slate-500">Kas:</span>
                                                        <span className="px-2 py-0.5 bg-sky-50 text-sky-700 rounded-md font-medium">
                                                            {comp.cash_account?.name || 'Kas Utama'}
                                                        </span>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-5 py-4 text-center">
                                                {comp.installment_eligible ? (
                                                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
                                                        <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                                                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                                        </svg>
                                                        Boleh
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-600">
                                                        Lunas Langsung
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-5 py-4 text-center">
                                                <button
                                                    type="button"
                                                    onClick={() => handleToggle(comp)}
                                                    className={`px-2.5 py-1 text-xs font-semibold rounded-full transition ${
                                                        comp.is_active
                                                            ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'
                                                            : 'bg-rose-100 text-rose-700 hover:bg-rose-200'
                                                    }`}
                                                >
                                                    {comp.is_active ? 'Aktif' : 'Nonaktif'}
                                                </button>
                                            </td>
                                            <td className="px-5 py-4 text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => openEditModal(comp)}
                                                        className="p-1.5 text-indigo-600 hover:text-indigo-800 hover:bg-indigo-50 rounded-lg transition"
                                                        title="Edit Komponen"
                                                    >
                                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                                        </svg>
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleDelete(comp)}
                                                        className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition"
                                                        title="Hapus Komponen"
                                                    >
                                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                        </svg>
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    <Pagination
                        links={components.links}
                        from={components.from}
                        to={components.to}
                        total={components.total}
                        itemLabel="komponen biaya"
                    />
                </div>

                {/* Modal Create / Edit */}
                <Modal show={isModalOpen} onClose={closeModal} maxWidth="2xl">
                    <form onSubmit={handleSubmit} className="p-6 space-y-5">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <h2 className="text-lg font-bold text-slate-900">
                                {editingComponent ? 'Edit Komponen Biaya Penawaran' : 'Tambah Komponen Biaya Penawaran'}
                            </h2>
                            <button
                                type="button"
                                onClick={closeModal}
                                className="text-slate-400 hover:text-slate-600 transition"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">
                                    Kode Komponen <span className="text-rose-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    required
                                    placeholder="Contoh: CMP-PANGKAL-01"
                                    value={data.code}
                                    onChange={(e) => setData('code', e.target.value.toUpperCase())}
                                    className="w-full py-2 px-3 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 uppercase font-mono"
                                />
                                {errors.code && <p className="text-xs text-rose-500 mt-1">{errors.code}</p>}
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">
                                    Nama Komponen <span className="text-rose-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    required
                                    placeholder="Contoh: Uang Pangkal Gedung & Fasilitas"
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                    className="w-full py-2 px-3 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500"
                                />
                                {errors.name && <p className="text-xs text-rose-500 mt-1">{errors.name}</p>}
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">
                                    Tipe Biaya <span className="text-rose-500">*</span>
                                </label>
                                <select
                                    value={data.fee_type}
                                    onChange={(e) => setData('fee_type', e.target.value)}
                                    className="w-full py-2 px-3 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500"
                                >
                                    <option value="entrance_fee">Uang Pangkal / Masuk</option>
                                    <option value="spp_bulanan">SPP Bulanan</option>
                                    <option value="general">Biaya Umum / Penunjang (Seragam, Modul, dll)</option>
                                </select>
                                {errors.fee_type && <p className="text-xs text-rose-500 mt-1">{errors.fee_type}</p>}
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">
                                    Siklus Pembayaran <span className="text-rose-500">*</span>
                                </label>
                                <select
                                    value={data.billing_cycle}
                                    onChange={(e) => setData('billing_cycle', e.target.value)}
                                    className="w-full py-2 px-3 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500"
                                >
                                    <option value="sekali_bayar">Sekali Bayar (Non-Rutin)</option>
                                    <option value="bulanan">Bulanan</option>
                                    <option value="semester">Per Semester</option>
                                    <option value="tahunan">Tahunan</option>
                                </select>
                                {errors.billing_cycle && <p className="text-xs text-rose-500 mt-1">{errors.billing_cycle}</p>}
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">
                                    Nominal Acuan Default (Rp) <span className="text-rose-500">*</span>
                                </label>
                                <input
                                    type="number"
                                    required
                                    min="0"
                                    value={data.default_amount}
                                    onChange={(e) => setData('default_amount', Number(e.target.value))}
                                    className="w-full py-2 px-3 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 font-semibold"
                                />
                                {errors.default_amount && <p className="text-xs text-rose-500 mt-1">{errors.default_amount}</p>}
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">
                                    Pos Kategori Pemasukan
                                </label>
                                <select
                                    value={data.income_category_id}
                                    onChange={(e) => setData('income_category_id', e.target.value)}
                                    className="w-full py-2 px-3 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500"
                                >
                                    <option value="">-- Tanpa Kategori Khusus --</option>
                                    {incomeCategories.map((ic) => (
                                        <option key={ic.id} value={ic.id}>
                                            {ic.name} ({ic.code})
                                        </option>
                                    ))}
                                </select>
                                {errors.income_category_id && <p className="text-xs text-rose-500 mt-1">{errors.income_category_id}</p>}
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">
                                    Rekening Kas / Bank Penampung
                                </label>
                                <select
                                    value={data.cash_account_id}
                                    onChange={(e) => setData('cash_account_id', e.target.value)}
                                    className="w-full py-2 px-3 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500"
                                >
                                    <option value="">-- Ikuti Kas Utama Sekolah --</option>
                                    {cashAccounts.map((ca) => (
                                        <option key={ca.id} value={ca.id}>
                                            {ca.name} {ca.bank_name ? `(${ca.bank_name})` : ''} - {ca.account_number}
                                        </option>
                                    ))}
                                </select>
                                {errors.cash_account_id && <p className="text-xs text-rose-500 mt-1">{errors.cash_account_id}</p>}
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">
                                    Urutan Prioritas / Tampilan
                                </label>
                                <input
                                    type="number"
                                    min="0"
                                    value={data.sort_order}
                                    onChange={(e) => setData('sort_order', Number(e.target.value))}
                                    className="w-full py-2 px-3 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500"
                                />
                                {errors.sort_order && <p className="text-xs text-rose-500 mt-1">{errors.sort_order}</p>}
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                                Catatan / Deskripsi Penjelasan Komponen
                            </label>
                            <textarea
                                rows={2}
                                placeholder="Contoh: Termasuk seragam olahraga 2 set, buku paket tema kurikulum merdeka..."
                                value={data.description}
                                onChange={(e) => setData('description', e.target.value)}
                                className="w-full py-2 px-3 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500"
                            />
                            {errors.description && <p className="text-xs text-rose-500 mt-1">{errors.description}</p>}
                        </div>

                        {/* Checkboxes */}
                        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/80 space-y-3">
                            <label className="flex items-center gap-2.5 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={data.installment_eligible}
                                    onChange={(e) => setData('installment_eligible', e.target.checked)}
                                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 w-4 h-4"
                                />
                                <div>
                                    <span className="text-sm font-semibold text-slate-900">Boleh Dicicil / Masuk Termin</span>
                                    <p className="text-xs text-slate-500">Jika dicentang, komponen ini dapat dinegosiasikan menjadi beberapa termin cicilan saat pendaftaran siswa baru.</p>
                                </div>
                            </label>

                            <label className="flex items-center gap-2.5 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={data.is_active}
                                    onChange={(e) => setData('is_active', e.target.checked)}
                                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 w-4 h-4"
                                />
                                <div>
                                    <span className="text-sm font-semibold text-slate-900">Status Komponen Aktif</span>
                                    <p className="text-xs text-slate-500">Komponen yang aktif akan muncul di daftar pilihan saat pembuatan penawaran biaya Trial Class.</p>
                                </div>
                            </label>
                        </div>

                        <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                            <button
                                type="button"
                                onClick={closeModal}
                                className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition"
                            >
                                Batal
                            </button>
                            <button
                                type="submit"
                                disabled={processing}
                                className="px-5 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 disabled:opacity-50 rounded-xl shadow-xs transition"
                            >
                                {processing ? 'Menyimpan...' : editingComponent ? 'Simpan Perubahan' : 'Tambahkan Komponen'}
                            </button>
                        </div>
                    </form>
                </Modal>
            </div>
        </AuthenticatedLayout>
    );
}

