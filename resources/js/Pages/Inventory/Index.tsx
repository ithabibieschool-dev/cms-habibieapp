import InputLabel from '@/Components/InputLabel';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { PageProps } from '@/types';
import { can } from '@/Utils/authorization';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import React, { useState } from 'react';

interface RoomOption {
    id: number;
    name: string;
    code: string;
    building?: string | null;
}

interface EmployeeOption {
    id: number;
    name: string;
    nip?: string | null;
    type: string;
}

interface StudentOption {
    id: number;
    name: string;
    nis?: string | null;
    nisn?: string | null;
    current_class?: { id: number; name: string } | null;
}

interface InventoryItem {
    id: number;
    code: string;
    name: string;
    category: string;
    category_label: string;
    brand?: string | null;
    room_id?: number | null;
    room?: RoomOption | null;
    total_quantity: number;
    available_quantity: number;
    unit: string;
    condition: 'baik' | 'rusak_ringan' | 'rusak_berat' | 'dalam_perbaikan';
    condition_label: string;
    acquisition_date?: string | null;
    unit_price: number;
    maintenance_interval_days?: number | null;
    last_maintenance_date?: string | null;
    next_maintenance_date?: string | null;
    notes?: string | null;
    is_active: boolean;
}

interface InventoryLoan {
    id: number;
    loan_code: string;
    inventory_item_id: number;
    item?: InventoryItem | null;
    borrower_type: 'pegawai' | 'siswa';
    employee_id?: number | null;
    student_id?: number | null;
    borrower_name: string;
    quantity: number;
    purpose: string;
    loan_date: string;
    due_date: string;
    returned_at?: string | null;
    status: 'dipinjam' | 'dikembalikan' | 'terlambat';
    return_condition?: string | null;
    return_notes?: string | null;
}

interface InventoryMaintenance {
    id: number;
    inventory_item_id: number;
    item?: InventoryItem | null;
    maintenance_date: string;
    maintenance_type: 'rutin' | 'perbaikan' | 'kalibrasi' | 'penggantian_part';
    technician_name?: string | null;
    cost: number;
    condition_after: string;
    description: string;
    next_maintenance_date?: string | null;
    recorded_by?: { id: number; name: string } | null;
}

interface MaintenanceReminder {
    id: number;
    code: string;
    name: string;
    category: string;
    category_label: string;
    room_name: string;
    condition: string;
    condition_label: string;
    last_maintenance_date?: string | null;
    next_maintenance_date?: string | null;
    days_remaining?: number | null;
    urgency: 'overdue' | 'needs_repair' | 'due_soon';
}

interface Props {
    items: InventoryItem[];
    loans: InventoryLoan[];
    maintenances: InventoryMaintenance[];
    reminders: MaintenanceReminder[];
    rooms: RoomOption[];
    employees: EmployeeOption[];
    students: StudentOption[];
    activeTab: 'catalog' | 'loans' | 'maintenances';
    metrics: {
        total_skus: number;
        total_units: number;
        available_units: number;
        borrowed_units: number;
        overdue_loans: number;
        maintenance_alerts: number;
    };
    filters: {
        search: string;
        category: string;
        condition: string;
        room_id: string | number;
    };
}

const CATEGORIES = [
    { value: 'alat_lab', label: 'Alat Laboratorium & Sains' },
    { value: 'elektronik_it', label: 'Elektronik, IT & Multimedia' },
    { value: 'buku_referensi', label: 'Buku Referensi & Modul' },
    { value: 'alat_olahraga', label: 'Alat Olahraga' },
    { value: 'alat_kesenian', label: 'Alat Kesenian & Musik' },
    { value: 'furnitur_sarpras', label: 'Furnitur & Sarpras Ruangan' },
    { value: 'lainnya', label: 'Perlengkapan Lainnya' },
];

export default function InventoryIndex({
    items,
    loans,
    maintenances,
    reminders,
    rooms,
    employees,
    students,
    activeTab: initialTab,
    metrics,
    filters,
}: Props) {
    const { auth, flash, activeTemplate } = usePage<PageProps>().props;
    const isFm27 = activeTemplate?.slug === 'fm27' || activeTemplate?.layout_shell === 'dual-topbar-widescreen';
    const canManage = can(auth.user, 'rooms.manage');

    const [tab, setTab] = useState<'catalog' | 'loans' | 'maintenances'>(initialTab || 'catalog');
    const [search, setSearch] = useState(filters.search || '');
    const [categoryFilter, setCategoryFilter] = useState(filters.category || 'semua');
    const [conditionFilter, setConditionFilter] = useState(filters.condition || 'semua');
    const [roomFilter, setRoomFilter] = useState(String(filters.room_id || 'semua'));

    // Modal States
    const [showItemModal, setShowItemModal] = useState(false);
    const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);

    const [showLoanModal, setShowLoanModal] = useState(false);
    const [showReturnModal, setShowReturnModal] = useState(false);
    const [returningLoan, setReturningLoan] = useState<InventoryLoan | null>(null);

    const [showMaintenanceModal, setShowMaintenanceModal] = useState(false);

    // 1. Form Tambah / Edit Barang Inventaris
    const itemForm = useForm({
        code: '',
        name: '',
        category: 'alat_lab',
        brand: '',
        room_id: '' as string | number,
        total_quantity: 1,
        unit: 'Unit',
        condition: 'baik',
        acquisition_date: '',
        unit_price: 0,
        maintenance_interval_days: '' as string | number,
        next_maintenance_date: '',
        notes: '',
    });

    // 2. Form Peminjaman Barang
    const todayStr = new Date().toISOString().split('T')[0];
    const next3DaysStr = new Date(Date.now() + 3 * 86400000).toISOString().split('T')[0];

    const loanForm = useForm({
        inventory_item_id: '' as string | number,
        borrower_type: 'pegawai' as 'pegawai' | 'siswa',
        employee_id: '' as string | number,
        student_id: '' as string | number,
        quantity: 1,
        purpose: '',
        loan_date: todayStr,
        due_date: next3DaysStr,
    });

    // 3. Form Pengembalian Barang
    const returnForm = useForm({
        return_condition: 'baik',
        return_notes: '',
    });

    // 4. Form Pemeliharaan Berkala
    const maintenanceForm = useForm({
        inventory_item_id: '' as string | number,
        maintenance_date: todayStr,
        maintenance_type: 'rutin',
        technician_name: '',
        cost: 0,
        condition_after: 'baik',
        description: '',
        next_maintenance_date: '',
    });

    const applyFilters = (nextParams?: Partial<{ search: string; category: string; condition: string; room_id: string }>) => {
        router.get(
            route('inventories.index'),
            {
                tab,
                search: nextParams?.search !== undefined ? nextParams.search : search,
                category: nextParams?.category !== undefined ? nextParams.category : categoryFilter,
                condition: nextParams?.condition !== undefined ? nextParams.condition : conditionFilter,
                room_id: nextParams?.room_id !== undefined ? nextParams.room_id : roomFilter,
            },
            { preserveState: true, preserveScroll: true }
        );
    };

    const openCreateItemModal = () => {
        setEditingItem(null);
        itemForm.setData({
            code: `INV-${Math.floor(100 + Math.random() * 900)}`,
            name: '',
            category: 'alat_lab',
            brand: '',
            room_id: rooms[0]?.id || '',
            total_quantity: 1,
            unit: 'Unit',
            condition: 'baik',
            acquisition_date: todayStr,
            unit_price: 0,
            maintenance_interval_days: 90,
            next_maintenance_date: '',
            notes: '',
        });
        setShowItemModal(true);
    };

    const openEditItemModal = (item: InventoryItem) => {
        setEditingItem(item);
        itemForm.setData({
            code: item.code,
            name: item.name,
            category: item.category,
            brand: item.brand || '',
            room_id: item.room_id || '',
            total_quantity: item.total_quantity,
            unit: item.unit,
            condition: item.condition,
            acquisition_date: item.acquisition_date || '',
            unit_price: item.unit_price || 0,
            maintenance_interval_days: item.maintenance_interval_days || '',
            next_maintenance_date: item.next_maintenance_date || '',
            notes: item.notes || '',
        });
        setShowItemModal(true);
    };

    const handleSubmitItem = (e: React.FormEvent) => {
        e.preventDefault();
        if (editingItem) {
            itemForm.put(route('inventories.update', editingItem.id), {
                onSuccess: () => setShowItemModal(false),
            });
        } else {
            itemForm.post(route('inventories.store'), {
                onSuccess: () => setShowItemModal(false),
            });
        }
    };

    const handleDeleteItem = (item: InventoryItem) => {
        if (confirm(`Hapus aset '${item.name}' (${item.code}) dari katalog inventaris?`)) {
            router.delete(route('inventories.destroy', item.id), { preserveScroll: true });
        }
    };

    const openBorrowModal = (preselectedItemId?: number) => {
        loanForm.setData({
            inventory_item_id: preselectedItemId || items.find((i) => i.available_quantity > 0)?.id || '',
            borrower_type: 'pegawai',
            employee_id: employees[0]?.id || '',
            student_id: students[0]?.id || '',
            quantity: 1,
            purpose: '',
            loan_date: todayStr,
            due_date: next3DaysStr,
        });
        setShowLoanModal(true);
    };

    const handleSubmitLoan = (e: React.FormEvent) => {
        e.preventDefault();
        loanForm.post(route('inventories.loans.store'), {
            onSuccess: () => {
                setShowLoanModal(false);
                setTab('loans');
            },
        });
    };

    const openReturnModal = (loan: InventoryLoan) => {
        setReturningLoan(loan);
        returnForm.setData({
            return_condition: 'baik',
            return_notes: '',
        });
        setShowReturnModal(true);
    };

    const handleSubmitReturn = (e: React.FormEvent) => {
        e.preventDefault();
        if (!returningLoan) return;
        returnForm.patch(route('inventories.loans.return', returningLoan.id), {
            onSuccess: () => setShowReturnModal(false),
        });
    };

    const openMaintenanceModal = (preselectedItemId?: number) => {
        maintenanceForm.setData({
            inventory_item_id: preselectedItemId || items[0]?.id || '',
            maintenance_date: todayStr,
            maintenance_type: 'rutin',
            technician_name: '',
            cost: 0,
            condition_after: 'baik',
            description: '',
            next_maintenance_date: '',
        });
        setShowMaintenanceModal(true);
    };

    const handleSubmitMaintenance = (e: React.FormEvent) => {
        e.preventDefault();
        maintenanceForm.post(route('inventories.maintenances.store'), {
            onSuccess: () => {
                setShowMaintenanceModal(false);
                setTab('maintenances');
            },
        });
    };

    const formatRupiah = (amount: number) =>
        new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(amount);

    const conditionBadge = (cond: string) => {
        switch (cond) {
            case 'baik':
                return 'bg-emerald-50 text-emerald-700 border-emerald-200';
            case 'rusak_ringan':
                return 'bg-amber-50 text-amber-700 border-amber-200';
            case 'rusak_berat':
                return 'bg-rose-50 text-rose-700 border-rose-200';
            case 'dalam_perbaikan':
                return 'bg-sky-50 text-sky-700 border-sky-200';
            default:
                return 'bg-gray-50 text-gray-700 border-gray-200';
        }
    };

    return (
        <AuthenticatedLayout
            header={
                isFm27 ? undefined : (
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h2 className="text-xl font-bold text-gray-900">
                            Inventaris & Aset Fasilitas Sekolah
                        </h2>
                        <p className="mt-1 text-xs text-gray-500">
                            Katalog perlengkapan belajar, transaksi peminjaman mandiri, dan pengingat pemeliharaan berkala sarana prasarana.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <button
                            type="button"
                            onClick={() => openBorrowModal()}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm hover:bg-emerald-700 transition"
                        >
                            <span>🔄 Pinjam Barang</span>
                        </button>
                        {canManage && (
                            <>
                                <button
                                    type="button"
                                    onClick={() => openMaintenanceModal()}
                                    className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-bold text-amber-800 shadow-xs hover:bg-amber-100 transition"
                                >
                                    <span>🛠️ Catat Pemeliharaan</span>
                                </button>
                                <PrimaryButton onClick={openCreateItemModal} className="text-xs">
                                    + Tambah Aset Baru
                                </PrimaryButton>
                            </>
                        )}
                    </div>
                </div>
                )
            }
        >
            <Head title="Inventaris & Aset Fasilitas" />

            <div className={isFm27 ? 'flex-1 flex flex-col gap-2 min-h-0 h-full overflow-y-auto pr-0.5 select-none' : 'py-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6'}>
                {isFm27 && (
                    <div className="fm-panel p-2 shrink-0 flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] font-extrabold text-blue-700 uppercase">
                            📦 INVENTARIS &amp; ASET FASILITAS SEKOLAH
                        </span>
                        <div className="flex flex-wrap items-center gap-1.5">
                            <button type="button" onClick={() => openBorrowModal()} className="px-2.5 py-1 text-[11px] font-bold rounded-sm bg-emerald-600 text-white hover:bg-emerald-700">
                                🔄 Pinjam Barang
                            </button>
                            {canManage && (
                                <>
                                    <button type="button" onClick={() => openMaintenanceModal()} className="px-2.5 py-1 text-[11px] font-bold rounded-sm bg-amber-500 text-white hover:bg-amber-600">
                                        🛠️ Pemeliharaan
                                    </button>
                                    <button type="button" onClick={openCreateItemModal} className="px-2.5 py-1 text-[11px] font-bold rounded-sm bg-blue-600 text-white hover:bg-blue-700">
                                        + Tambah Aset
                                    </button>
                                </>
                            )}
                        </div>
                    </div>
                )}
                {/* Flash Messages */}
                {flash?.success && (
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-semibold text-emerald-800 shadow-xs">
                        ✓ {flash.success}
                    </div>
                )}
                {flash?.error && (
                    <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs font-semibold text-rose-800 shadow-xs">
                        ⚠️ {flash.error}
                    </div>
                )}

                {/* KPI Metrics Row */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-xs">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Total Katalog Aset</p>
                        <p className="mt-1 text-2xl font-extrabold text-gray-900">{metrics.total_skus}</p>
                        <p className="text-[11px] text-gray-500 mt-0.5">{metrics.total_units} Total Unit Fisik</p>
                    </div>

                    <div className="rounded-xl border border-emerald-100 bg-emerald-50/40 p-4 shadow-xs">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">Stok Tersedia</p>
                        <p className="mt-1 text-2xl font-extrabold text-emerald-600">{metrics.available_units}</p>
                        <p className="text-[11px] text-emerald-700/80 mt-0.5">Siap digunakan / dipinjam</p>
                    </div>

                    <div className="rounded-xl border border-indigo-100 bg-indigo-50/40 p-4 shadow-xs">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-indigo-700">Sedang Dipinjam</p>
                        <p className="mt-1 text-2xl font-extrabold text-indigo-600">{metrics.borrowed_units}</p>
                        <p className="text-[11px] text-indigo-700/80 mt-0.5">Unit di tangan peminjam</p>
                    </div>

                    <div className="rounded-xl border border-rose-100 bg-rose-50/40 p-4 shadow-xs">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-rose-700">Pinjaman Terlambat</p>
                        <p className="mt-1 text-2xl font-extrabold text-rose-600">{metrics.overdue_loans}</p>
                        <p className="text-[11px] text-rose-700/80 mt-0.5">Melewati tenggat kembali</p>
                    </div>

                    <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-4 shadow-xs sm:col-span-2">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-[10px] font-bold uppercase tracking-wider text-amber-800">
                                    Pengingat Pemeliharaan Berkala
                                </p>
                                <p className="mt-1 text-2xl font-extrabold text-amber-600">
                                    {metrics.maintenance_alerts} Aset
                                </p>
                                <p className="text-[11px] text-amber-800/80 mt-0.5">
                                    Jatuh tempo servis H-14 atau perlu perbaikan
                                </p>
                            </div>
                            {metrics.maintenance_alerts > 0 && (
                                <button
                                    type="button"
                                    onClick={() => setTab('maintenances')}
                                    className="rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-amber-700"
                                >
                                    Cek Jadwal →
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                {/* Maintenance Alert Banner (if any overdue/due soon) */}
                {reminders.length > 0 && (
                    <div className="rounded-2xl border border-amber-200 bg-gradient-to-r from-amber-50 via-white to-orange-50 p-4 shadow-xs">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                            <div className="flex items-start gap-3">
                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-500 text-white font-bold">
                                    🔔
                                </div>
                                <div>
                                    <h4 className="text-xs font-bold text-amber-900 uppercase tracking-wide">
                                        Notifikasi Pengingat Pemeliharaan & Perbaikan Sarpras ({reminders.length} Item)
                                    </h4>
                                    <div className="mt-1.5 flex flex-wrap gap-2">
                                        {reminders.slice(0, 4).map((rem) => (
                                            <span
                                                key={rem.id}
                                                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${
                                                    rem.urgency === 'overdue'
                                                        ? 'border-rose-200 bg-rose-50 text-rose-800'
                                                        : rem.urgency === 'needs_repair'
                                                        ? 'border-amber-200 bg-amber-100/70 text-amber-900'
                                                        : 'border-indigo-200 bg-indigo-50 text-indigo-800'
                                                }`}
                                            >
                                                <strong>[{rem.code}] {rem.name}</strong>
                                                <span className="text-[10px] opacity-80">
                                                    ({rem.room_name} • {rem.next_maintenance_date ? `Jadwal: ${rem.next_maintenance_date}` : rem.condition_label})
                                                </span>
                                                {canManage && (
                                                    <button
                                                        type="button"
                                                        onClick={() => openMaintenanceModal(rem.id)}
                                                        className="ml-1 underline font-bold hover:opacity-80"
                                                    >
                                                        Servis
                                                    </button>
                                                )}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Navigation Tabs */}
                <div className="flex flex-wrap items-center gap-2 border-b border-gray-200 pb-3">
                    <button
                        type="button"
                        onClick={() => setTab('catalog')}
                        className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                            tab === 'catalog'
                                ? 'bg-indigo-600 text-white shadow-sm'
                                : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
                        }`}
                    >
                        📦 Katalog Perlengkapan & Aset ({items.length})
                    </button>
                    <button
                        type="button"
                        onClick={() => setTab('loans')}
                        className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                            tab === 'loans'
                                ? 'bg-indigo-600 text-white shadow-sm'
                                : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
                        }`}
                    >
                        🔄 Peminjaman & Pengembalian ({loans.length})
                    </button>
                    <button
                        type="button"
                        onClick={() => setTab('maintenances')}
                        className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                            tab === 'maintenances'
                                ? 'bg-indigo-600 text-white shadow-sm'
                                : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
                        }`}
                    >
                        🛠️ Pemeliharaan Berkala & Riwayat Servis ({maintenances.length})
                    </button>
                </div>

                {/* TAB 1: CATALOG */}
                {tab === 'catalog' && (
                    <div className="space-y-4">
                        {/* Filter Bar */}
                        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                            <div>
                                <InputLabel value="Cari Nama / Kode / Merk" />
                                <TextInput
                                    type="text"
                                    value={search}
                                    onChange={(e) => {
                                        setSearch(e.target.value);
                                        applyFilters({ search: e.target.value });
                                    }}
                                    placeholder="Ketik nama alat, proyektor, buku..."
                                    className="mt-1 w-full text-xs"
                                />
                            </div>

                            <div>
                                <InputLabel value="Kategori Inventaris" />
                                <select
                                    value={categoryFilter}
                                    onChange={(e) => {
                                        setCategoryFilter(e.target.value);
                                        applyFilters({ category: e.target.value });
                                    }}
                                    className="mt-1 block w-full rounded-md border-gray-300 text-xs shadow-xs focus:border-indigo-500 focus:ring-indigo-500"
                                >
                                    <option value="semua">Semua Kategori</option>
                                    {CATEGORIES.map((c) => (
                                        <option key={c.value} value={c.value}>
                                            {c.label}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <InputLabel value="Lokasi Ruangan (Room)" />
                                <select
                                    value={roomFilter}
                                    onChange={(e) => {
                                        setRoomFilter(e.target.value);
                                        applyFilters({ room_id: e.target.value });
                                    }}
                                    className="mt-1 block w-full rounded-md border-gray-300 text-xs shadow-xs focus:border-indigo-500 focus:ring-indigo-500"
                                >
                                    <option value="semua">Semua Ruangan</option>
                                    {rooms.map((r) => (
                                        <option key={r.id} value={r.id}>
                                            [{r.code}] {r.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <InputLabel value="Kondisi Fisik" />
                                <select
                                    value={conditionFilter}
                                    onChange={(e) => {
                                        setConditionFilter(e.target.value);
                                        applyFilters({ condition: e.target.value });
                                    }}
                                    className="mt-1 block w-full rounded-md border-gray-300 text-xs shadow-xs focus:border-indigo-500 focus:ring-indigo-500"
                                >
                                    <option value="semua">Semua Kondisi</option>
                                    <option value="baik">Baik / Layak Pakai</option>
                                    <option value="rusak_ringan">Rusak Ringan</option>
                                    <option value="rusak_berat">Rusak Berat</option>
                                    <option value="dalam_perbaikan">Dalam Perbaikan</option>
                                </select>
                            </div>
                        </div>

                        {/* Items Table */}
                        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xs">
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-xs">
                                    <thead className="border-b border-gray-200 bg-gray-50 text-gray-600 font-bold uppercase tracking-wider">
                                        <tr>
                                            <th className="py-3.5 px-4">Kode & Nama Aset</th>
                                            <th className="py-3.5 px-3">Kategori</th>
                                            <th className="py-3.5 px-3">Lokasi Ruangan</th>
                                            <th className="py-3.5 px-3 text-center">Ketersediaan Stok</th>
                                            <th className="py-3.5 px-3 text-center">Kondisi</th>
                                            <th className="py-3.5 px-3">Jadwal Servis</th>
                                            <th className="py-3.5 px-4 text-right">Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100">
                                        {items.length === 0 ? (
                                            <tr>
                                                <td colSpan={7} className="py-12 text-center text-gray-400">
                                                    Belum ada barang inventaris yang sesuai filter.
                                                </td>
                                            </tr>
                                        ) : (
                                            items.map((item) => (
                                                <tr key={item.id} className="hover:bg-gray-50/70 transition">
                                                    <td className="py-3 px-4">
                                                        <div className="flex items-center gap-2">
                                                            <span className="rounded bg-indigo-50 px-2 py-0.5 font-mono text-[10px] font-bold text-indigo-700 border border-indigo-200">
                                                                {item.code}
                                                            </span>
                                                            <span className="font-bold text-gray-900">{item.name}</span>
                                                        </div>
                                                        <p className="text-[11px] text-gray-500 mt-0.5">
                                                            {item.brand ? `Merk: ${item.brand} • ` : ''}
                                                            Harga Satuan: {formatRupiah(item.unit_price || 0)}
                                                        </p>
                                                    </td>
                                                    <td className="py-3 px-3 font-medium text-gray-700">
                                                        {item.category_label}
                                                    </td>
                                                    <td className="py-3 px-3">
                                                        {item.room ? (
                                                            <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                                                                🏛️ {item.room.name}
                                                            </span>
                                                        ) : (
                                                            <span className="text-gray-400">Gudang Umum</span>
                                                        )}
                                                    </td>
                                                    <td className="py-3 px-3 text-center">
                                                        <span className="font-extrabold text-sm text-gray-900">
                                                            {item.available_quantity}
                                                        </span>
                                                        <span className="text-gray-400"> / {item.total_quantity} {item.unit}</span>
                                                    </td>
                                                    <td className="py-3 px-3 text-center">
                                                        <span className={`inline-block rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${conditionBadge(item.condition)}`}>
                                                            {item.condition_label}
                                                        </span>
                                                    </td>
                                                    <td className="py-3 px-3">
                                                        {item.next_maintenance_date ? (
                                                            <div>
                                                                <span className="font-mono font-semibold text-gray-800">
                                                                    {item.next_maintenance_date}
                                                                </span>
                                                                {item.maintenance_interval_days && (
                                                                    <p className="text-[10px] text-gray-400">
                                                                        Tiap {item.maintenance_interval_days} hari
                                                                    </p>
                                                                )}
                                                            </div>
                                                        ) : (
                                                            <span className="text-gray-400">-</span>
                                                        )}
                                                    </td>
                                                    <td className="py-3 px-4 text-right space-x-1.5">
                                                        {item.available_quantity > 0 && item.condition === 'baik' && (
                                                            <button
                                                                type="button"
                                                                onClick={() => openBorrowModal(item.id)}
                                                                className="rounded-lg bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-[11px] font-bold text-emerald-700 hover:bg-emerald-100"
                                                            >
                                                                Pinjam
                                                            </button>
                                                        )}
                                                        {canManage && (
                                                            <>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => openMaintenanceModal(item.id)}
                                                                    className="rounded-lg bg-amber-50 border border-amber-200 px-2 py-1 text-[11px] font-bold text-amber-800 hover:bg-amber-100"
                                                                >
                                                                    Servis
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => openEditItemModal(item)}
                                                                    className="rounded-lg bg-gray-100 px-2 py-1 text-[11px] font-semibold text-gray-700 hover:bg-gray-200"
                                                                >
                                                                    Edit
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => handleDeleteItem(item)}
                                                                    className="rounded-lg bg-rose-50 px-2 py-1 text-[11px] font-semibold text-rose-600 hover:bg-rose-100"
                                                                >
                                                                    Hapus
                                                                </button>
                                                            </>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}

                {/* TAB 2: LOANS */}
                {tab === 'loans' && (
                    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xs">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs">
                                <thead className="border-b border-gray-200 bg-gray-50 text-gray-600 font-bold uppercase tracking-wider">
                                    <tr>
                                        <th className="py-3.5 px-4">Kode Pinjam</th>
                                        <th className="py-3.5 px-3">Barang Inventaris</th>
                                        <th className="py-3.5 px-3">Peminjam</th>
                                        <th className="py-3.5 px-3 text-center">Jumlah</th>
                                        <th className="py-3.5 px-3">Keperluan</th>
                                        <th className="py-3.5 px-3">Tgl Pinjam & Jatuh Tempo</th>
                                        <th className="py-3.5 px-3 text-center">Status</th>
                                        <th className="py-3.5 px-4 text-right">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {loans.length === 0 ? (
                                        <tr>
                                            <td colSpan={8} className="py-12 text-center text-gray-400">
                                                Belum ada riwayat transaksi peminjaman barang.
                                            </td>
                                        </tr>
                                    ) : (
                                        loans.map((loan) => (
                                            <tr key={loan.id} className="hover:bg-gray-50/70 transition">
                                                <td className="py-3 px-4 font-mono font-bold text-indigo-700">
                                                    {loan.loan_code}
                                                </td>
                                                <td className="py-3 px-3">
                                                    <p className="font-bold text-gray-900">{loan.item?.name || '-'}</p>
                                                    <p className="text-[10px] text-gray-400 font-mono">{loan.item?.code}</p>
                                                </td>
                                                <td className="py-3 px-3">
                                                    <span className="font-bold text-gray-900">{loan.borrower_name}</span>
                                                    <span
                                                        className={`ml-1.5 rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                                                            loan.borrower_type === 'pegawai'
                                                                ? 'bg-indigo-50 text-indigo-700'
                                                                : 'bg-sky-50 text-sky-700'
                                                        }`}
                                                    >
                                                        {loan.borrower_type}
                                                    </span>
                                                </td>
                                                <td className="py-3 px-3 text-center font-bold text-gray-900">
                                                    {loan.quantity} {loan.item?.unit || 'Unit'}
                                                </td>
                                                <td className="py-3 px-3 text-gray-600">{loan.purpose}</td>
                                                <td className="py-3 px-3 font-mono text-[11px]">
                                                    <div>Pinjam: {loan.loan_date}</div>
                                                    <div className="text-amber-700 font-semibold">Batas: {loan.due_date}</div>
                                                </td>
                                                <td className="py-3 px-3 text-center">
                                                    <span
                                                        className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase ${
                                                            loan.status === 'dikembalikan'
                                                                ? 'bg-emerald-100 text-emerald-800'
                                                                : loan.status === 'terlambat'
                                                                ? 'bg-rose-100 text-rose-800'
                                                                : 'bg-amber-100 text-amber-800'
                                                        }`}
                                                    >
                                                        {loan.status}
                                                    </span>
                                                </td>
                                                <td className="py-3 px-4 text-right">
                                                    {loan.status !== 'dikembalikan' ? (
                                                        <button
                                                            type="button"
                                                            onClick={() => openReturnModal(loan)}
                                                            className="rounded-lg bg-indigo-600 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-indigo-700"
                                                        >
                                                            ✓ Kembalikan Barang
                                                        </button>
                                                    ) : (
                                                        <span className="text-[11px] text-gray-400">
                                                            Selesai ({loan.return_condition})
                                                        </span>
                                                    )}
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* TAB 3: MAINTENANCES */}
                {tab === 'maintenances' && (
                    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xs">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs">
                                <thead className="border-b border-gray-200 bg-gray-50 text-gray-600 font-bold uppercase tracking-wider">
                                    <tr>
                                        <th className="py-3.5 px-4">Tanggal Servis</th>
                                        <th className="py-3.5 px-3">Aset / Perlengkapan</th>
                                        <th className="py-3.5 px-3">Jenis Pemeliharaan</th>
                                        <th className="py-3.5 px-3">Teknisi / Vendor</th>
                                        <th className="py-3.5 px-3">Rincian Tindakan</th>
                                        <th className="py-3.5 px-3 text-right">Biaya Servis</th>
                                        <th className="py-3.5 px-4">Servis Berikutnya</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {maintenances.length === 0 ? (
                                        <tr>
                                            <td colSpan={7} className="py-12 text-center text-gray-400">
                                                Belum ada catatan pemeliharaan berkala.
                                            </td>
                                        </tr>
                                    ) : (
                                        maintenances.map((m) => (
                                            <tr key={m.id} className="hover:bg-gray-50/70 transition">
                                                <td className="py-3 px-4 font-mono font-bold text-gray-800">
                                                    {m.maintenance_date}
                                                </td>
                                                <td className="py-3 px-3">
                                                    <p className="font-bold text-gray-900">{m.item?.name || '-'}</p>
                                                    <p className="text-[10px] font-mono text-gray-400">{m.item?.code}</p>
                                                </td>
                                                <td className="py-3 px-3 uppercase font-bold text-[10px] text-indigo-700">
                                                    {m.maintenance_type.replace('_', ' ')}
                                                </td>
                                                <td className="py-3 px-3 text-gray-700">
                                                    {m.technician_name || '-'}
                                                </td>
                                                <td className="py-3 px-3 text-gray-600">{m.description}</td>
                                                <td className="py-3 px-3 text-right font-mono font-bold text-gray-900">
                                                    {formatRupiah(m.cost || 0)}
                                                </td>
                                                <td className="py-3 px-4 font-mono text-emerald-700 font-semibold">
                                                    {m.next_maintenance_date || '-'}
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>

            {/* MODAL 1: CREATE / EDIT INVENTORY ITEM */}
            <Modal show={showItemModal} onClose={() => setShowItemModal(false)} maxWidth="2xl">
                <form onSubmit={handleSubmitItem} className="p-6 space-y-4">
                    <h3 className="text-lg font-bold text-gray-900">
                        {editingItem ? `Edit Aset: ${editingItem.name}` : 'Tambah Aset & Inventaris Baru'}
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <InputLabel value="Kode Inventaris *" />
                            <TextInput
                                value={itemForm.data.code}
                                onChange={(e) => itemForm.setData('code', e.target.value)}
                                className="mt-1 w-full text-xs font-mono"
                                required
                            />
                        </div>
                        <div>
                            <InputLabel value="Nama Perlengkapan / Aset *" />
                            <TextInput
                                value={itemForm.data.name}
                                onChange={(e) => itemForm.setData('name', e.target.value)}
                                className="mt-1 w-full text-xs"
                                required
                            />
                        </div>
                        <div>
                            <InputLabel value="Kategori *" />
                            <select
                                value={itemForm.data.category}
                                onChange={(e) => itemForm.setData('category', e.target.value)}
                                className="mt-1 w-full rounded-md border-gray-300 text-xs"
                            >
                                {CATEGORIES.map((c) => (
                                    <option key={c.value} value={c.value}>
                                        {c.label}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <InputLabel value="Merk / Brand" />
                            <TextInput
                                value={itemForm.data.brand}
                                onChange={(e) => itemForm.setData('brand', e.target.value)}
                                className="mt-1 w-full text-xs"
                            />
                        </div>
                        <div>
                            <InputLabel value="Lokasi Penempatan Ruangan" />
                            <select
                                value={itemForm.data.room_id}
                                onChange={(e) => itemForm.setData('room_id', e.target.value)}
                                className="mt-1 w-full rounded-md border-gray-300 text-xs"
                            >
                                <option value="">-- Gudang Umum --</option>
                                {rooms.map((r) => (
                                    <option key={r.id} value={r.id}>
                                        [{r.code}] {r.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                            <div>
                                <InputLabel value="Total Kuantitas *" />
                                <TextInput
                                    type="number"
                                    min={1}
                                    value={itemForm.data.total_quantity}
                                    onChange={(e) => itemForm.setData('total_quantity', parseInt(e.target.value, 10) || 1)}
                                    className="mt-1 w-full text-xs"
                                    required
                                />
                            </div>
                            <div>
                                <InputLabel value="Satuan *" />
                                <TextInput
                                    value={itemForm.data.unit}
                                    onChange={(e) => itemForm.setData('unit', e.target.value)}
                                    className="mt-1 w-full text-xs"
                                    required
                                />
                            </div>
                        </div>
                        <div>
                            <InputLabel value="Kondisi Fisik Saat Ini *" />
                            <select
                                value={itemForm.data.condition}
                                onChange={(e) => itemForm.setData('condition', e.target.value)}
                                className="mt-1 w-full rounded-md border-gray-300 text-xs"
                            >
                                <option value="baik">Baik / Layak Pakai</option>
                                <option value="rusak_ringan">Rusak Ringan</option>
                                <option value="rusak_berat">Rusak Berat</option>
                                <option value="dalam_perbaikan">Dalam Perbaikan</option>
                            </select>
                        </div>
                        <div>
                            <InputLabel value="Harga Perolehan per Unit (Rp)" />
                            <TextInput
                                type="number"
                                min={0}
                                value={itemForm.data.unit_price}
                                onChange={(e) => itemForm.setData('unit_price', parseFloat(e.target.value) || 0)}
                                className="mt-1 w-full text-xs"
                            />
                        </div>
                        <div>
                            <InputLabel value="Interval Pemeliharaan Berkala (Hari)" />
                            <TextInput
                                type="number"
                                min={1}
                                placeholder="Misal: 90 atau 180 hari"
                                value={itemForm.data.maintenance_interval_days}
                                onChange={(e) => itemForm.setData('maintenance_interval_days', e.target.value)}
                                className="mt-1 w-full text-xs"
                            />
                        </div>
                        <div>
                            <InputLabel value="Jadwal Pemeliharaan Berikutnya" />
                            <TextInput
                                type="date"
                                value={itemForm.data.next_maintenance_date}
                                onChange={(e) => itemForm.setData('next_maintenance_date', e.target.value)}
                                className="mt-1 w-full text-xs"
                            />
                        </div>
                    </div>

                    <div className="flex justify-end gap-2 pt-4 border-t border-gray-100">
                        <SecondaryButton type="button" onClick={() => setShowItemModal(false)}>
                            Batal
                        </SecondaryButton>
                        <PrimaryButton type="submit" disabled={itemForm.processing}>
                            Simpan Aset
                        </PrimaryButton>
                    </div>
                </form>
            </Modal>

            {/* MODAL 2: BORROW ITEM */}
            <Modal show={showLoanModal} onClose={() => setShowLoanModal(false)} maxWidth="lg">
                <form onSubmit={handleSubmitLoan} className="p-6 space-y-4">
                    <h3 className="text-lg font-bold text-gray-900">Catat Peminjaman Barang Inventaris</h3>

                    <div>
                        <InputLabel value="Pilih Barang Inventaris *" />
                        <select
                            value={loanForm.data.inventory_item_id}
                            onChange={(e) => loanForm.setData('inventory_item_id', e.target.value)}
                            className="mt-1 w-full rounded-md border-gray-300 text-xs"
                            required
                        >
                            <option value="">-- Pilih Barang --</option>
                            {items
                                .filter((i) => i.available_quantity > 0 && i.condition === 'baik')
                                .map((i) => (
                                    <option key={i.id} value={i.id}>
                                        [{i.code}] {i.name} (Tersedia: {i.available_quantity} {i.unit})
                                    </option>
                                ))}
                        </select>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <InputLabel value="Kategori Peminjam *" />
                            <select
                                value={loanForm.data.borrower_type}
                                onChange={(e) => loanForm.setData('borrower_type', e.target.value as 'pegawai' | 'siswa')}
                                className="mt-1 w-full rounded-md border-gray-300 text-xs"
                            >
                                <option value="pegawai">Guru / Staf Pegawai</option>
                                <option value="siswa">Siswa Aktif</option>
                            </select>
                        </div>

                        <div>
                            <InputLabel value="Jumlah Pinjam *" />
                            <TextInput
                                type="number"
                                min={1}
                                value={loanForm.data.quantity}
                                onChange={(e) => loanForm.setData('quantity', parseInt(e.target.value, 10) || 1)}
                                className="mt-1 w-full text-xs"
                                required
                            />
                        </div>
                    </div>

                    {loanForm.data.borrower_type === 'pegawai' ? (
                        <div>
                            <InputLabel value="Pilih Guru / Staf *" />
                            <select
                                value={loanForm.data.employee_id}
                                onChange={(e) => loanForm.setData('employee_id', e.target.value)}
                                className="mt-1 w-full rounded-md border-gray-300 text-xs"
                                required
                            >
                                <option value="">-- Pilih Guru / Staf --</option>
                                {employees.map((emp) => (
                                    <option key={emp.id} value={emp.id}>
                                        {emp.name} {emp.nip ? `(${emp.nip})` : ''}
                                    </option>
                                ))}
                            </select>
                        </div>
                    ) : (
                        <div>
                            <InputLabel value="Pilih Siswa Peminjam *" />
                            <select
                                value={loanForm.data.student_id}
                                onChange={(e) => loanForm.setData('student_id', e.target.value)}
                                className="mt-1 w-full rounded-md border-gray-300 text-xs"
                                required
                            >
                                <option value="">-- Pilih Siswa --</option>
                                {students.map((std) => (
                                    <option key={std.id} value={std.id}>
                                        {std.name} {std.current_class ? `(${std.current_class.name})` : ''}
                                    </option>
                                ))}
                            </select>
                        </div>
                    )}

                    <div>
                        <InputLabel value="Keperluan Peminjaman *" />
                        <TextInput
                            value={loanForm.data.purpose}
                            onChange={(e) => loanForm.setData('purpose', e.target.value)}
                            placeholder="Contoh: Praktikum Fisika Kelas 11 / Kegiatan Ekstrakurikuler"
                            className="mt-1 w-full text-xs"
                            required
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <InputLabel value="Tanggal Pinjam *" />
                            <TextInput
                                type="date"
                                value={loanForm.data.loan_date}
                                onChange={(e) => loanForm.setData('loan_date', e.target.value)}
                                className="mt-1 w-full text-xs"
                                required
                            />
                        </div>
                        <div>
                            <InputLabel value="Batas Tanggal Kembali *" />
                            <TextInput
                                type="date"
                                value={loanForm.data.due_date}
                                onChange={(e) => loanForm.setData('due_date', e.target.value)}
                                className="mt-1 w-full text-xs"
                                required
                            />
                        </div>
                    </div>

                    <div className="flex justify-end gap-2 pt-4 border-t border-gray-100">
                        <SecondaryButton type="button" onClick={() => setShowLoanModal(false)}>
                            Batal
                        </SecondaryButton>
                        <PrimaryButton type="submit" disabled={loanForm.processing}>
                            Simpan Peminjaman
                        </PrimaryButton>
                    </div>
                </form>
            </Modal>

            {/* MODAL 3: RETURN LOAN */}
            <Modal show={showReturnModal} onClose={() => setShowReturnModal(false)} maxWidth="md">
                <form onSubmit={handleSubmitReturn} className="p-6 space-y-4">
                    <h3 className="text-lg font-bold text-gray-900">
                        Konfirmasi Pengembalian Barang ({returningLoan?.loan_code})
                    </h3>
                    <p className="text-xs text-gray-600">
                        Peminjam: <strong>{returningLoan?.borrower_name}</strong> • Barang: <strong>{returningLoan?.item?.name}</strong> ({returningLoan?.quantity} unit)
                    </p>

                    <div>
                        <InputLabel value="Kondisi Barang Saat Dikembalikan *" />
                        <select
                            value={returnForm.data.return_condition}
                            onChange={(e) => returnForm.setData('return_condition', e.target.value)}
                            className="mt-1 w-full rounded-md border-gray-300 text-xs"
                        >
                            <option value="baik">Baik / Lengkap</option>
                            <option value="rusak_ringan">Rusak Ringan</option>
                            <option value="rusak_berat">Rusak Berat</option>
                        </select>
                    </div>

                    <div>
                        <InputLabel value="Catatan Pengembalian (Opsional)" />
                        <TextInput
                            value={returnForm.data.return_notes}
                            onChange={(e) => returnForm.setData('return_notes', e.target.value)}
                            placeholder="Keterangan kondisi barang saat diterima kembali..."
                            className="mt-1 w-full text-xs"
                        />
                    </div>

                    <div className="flex justify-end gap-2 pt-4 border-t border-gray-100">
                        <SecondaryButton type="button" onClick={() => setShowReturnModal(false)}>
                            Batal
                        </SecondaryButton>
                        <PrimaryButton type="submit" disabled={returnForm.processing}>
                            Konfirmasi Kembali
                        </PrimaryButton>
                    </div>
                </form>
            </Modal>

            {/* MODAL 4: RECORD MAINTENANCE */}
            <Modal show={showMaintenanceModal} onClose={() => setShowMaintenanceModal(false)} maxWidth="lg">
                <form onSubmit={handleSubmitMaintenance} className="p-6 space-y-4">
                    <h3 className="text-lg font-bold text-gray-900">Catat Pemeliharaan & Servis Berkala</h3>

                    <div>
                        <InputLabel value="Pilih Aset / Inventaris *" />
                        <select
                            value={maintenanceForm.data.inventory_item_id}
                            onChange={(e) => maintenanceForm.setData('inventory_item_id', e.target.value)}
                            className="mt-1 w-full rounded-md border-gray-300 text-xs"
                            required
                        >
                            <option value="">-- Pilih Aset --</option>
                            {items.map((i) => (
                                <option key={i.id} value={i.id}>
                                    [{i.code}] {i.name} ({i.condition_label})
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <InputLabel value="Tanggal Servis *" />
                            <TextInput
                                type="date"
                                value={maintenanceForm.data.maintenance_date}
                                onChange={(e) => maintenanceForm.setData('maintenance_date', e.target.value)}
                                className="mt-1 w-full text-xs"
                                required
                            />
                        </div>
                        <div>
                            <InputLabel value="Jenis Pemeliharaan *" />
                            <select
                                value={maintenanceForm.data.maintenance_type}
                                onChange={(e) => maintenanceForm.setData('maintenance_type', e.target.value)}
                                className="mt-1 w-full rounded-md border-gray-300 text-xs"
                            >
                                <option value="rutin">Pemeliharaan Rutin Berkala</option>
                                <option value="perbaikan">Perbaikan Kerusakan</option>
                                <option value="kalibrasi">Kalibrasi Alat Lab</option>
                                <option value="penggantian_part">Penggantian Suku Cadang</option>
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <InputLabel value="Nama Teknisi / Vendor" />
                            <TextInput
                                value={maintenanceForm.data.technician_name}
                                onChange={(e) => maintenanceForm.setData('technician_name', e.target.value)}
                                placeholder="Nama teknisi atau vendor servis"
                                className="mt-1 w-full text-xs"
                            />
                        </div>
                        <div>
                            <InputLabel value="Biaya Pemeliharaan (Rp)" />
                            <TextInput
                                type="number"
                                min={0}
                                value={maintenanceForm.data.cost}
                                onChange={(e) => maintenanceForm.setData('cost', parseFloat(e.target.value) || 0)}
                                className="mt-1 w-full text-xs"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <InputLabel value="Kondisi Aset Setelah Servis *" />
                            <select
                                value={maintenanceForm.data.condition_after}
                                onChange={(e) => maintenanceForm.setData('condition_after', e.target.value)}
                                className="mt-1 w-full rounded-md border-gray-300 text-xs"
                            >
                                <option value="baik">Baik / Layak Pakai</option>
                                <option value="rusak_ringan">Masih Rusak Ringan</option>
                                <option value="rusak_berat">Rusak Berat</option>
                                <option value="dalam_perbaikan">Masih Dalam Perbaikan Lanjutan</option>
                            </select>
                        </div>
                        <div>
                            <InputLabel value="Jadwal Servis Berikutnya (Opsional)" />
                            <TextInput
                                type="date"
                                value={maintenanceForm.data.next_maintenance_date}
                                onChange={(e) => maintenanceForm.setData('next_maintenance_date', e.target.value)}
                                className="mt-1 w-full text-xs"
                            />
                        </div>
                    </div>

                    <div>
                        <InputLabel value="Rincian Pekerjaan / Tindakan Pemeliharaan *" />
                        <TextInput
                            value={maintenanceForm.data.description}
                            onChange={(e) => maintenanceForm.setData('description', e.target.value)}
                            placeholder="Contoh: Pembersihan lensa optik, penggantian lampu proyektor, servis berkala..."
                            className="mt-1 w-full text-xs"
                            required
                        />
                    </div>

                    <div className="flex justify-end gap-2 pt-4 border-t border-gray-100">
                        <SecondaryButton type="button" onClick={() => setShowMaintenanceModal(false)}>
                            Batal
                        </SecondaryButton>
                        <PrimaryButton type="submit" disabled={maintenanceForm.processing}>
                            Simpan Catatan Servis
                        </PrimaryButton>
                    </div>
                </form>
            </Modal>
        </AuthenticatedLayout>
    );
}

