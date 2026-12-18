import DangerButton from '@/Components/DangerButton';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { AcademicYear, PageProps, RoomItem, RoomType, SchoolBranch, TeachingScheduleItem } from '@/types';
import { can, hasRole } from '@/Utils/authorization';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import { FormEventHandler, useMemo, useState } from 'react';

interface Props {
    rooms: RoomItem[];
    academicYears: AcademicYear[];
    activeAcademicYear: AcademicYear | null;
    branches?: SchoolBranch[];
    metrics: {
        total_rooms: number;
        occupied_now: number;
        available_now: number;
        total_classrooms: number;
        total_labs: number;
        total_specialized: number;
        current_day: string;
        current_time: string;
    };
    filters: {
        search?: string;
        type?: string;
        branch_id?: string;
        academic_year_id?: number | null;
    };
}

const POPULAR_FACILITIES = [
    'AC 2 PK',
    'Smart TV 65"',
    'Proyektor HD',
    'Whiteboard Magnetik',
    'WiFi Gigabit',
    'LAN Gigabit',
    'Sound System',
    'CCTV 24 Jam',
    'Stopkontak Tiap Meja',
    'PC Komputer Siswa',
    'Meja Praktik Lab',
    'Sofa Konseling',
    'Peredam Suara',
    'Dispenser Air Minum',
];

const ROOM_TYPES: Array<{ value: RoomType; label: string; color: string; bg: string; border: string }> = [
    { value: 'kelas_teori', label: 'Ruang Kelas Teori', color: 'text-indigo-700', bg: 'bg-indigo-50', border: 'border-indigo-200' },
    { value: 'laboratorium', label: 'Laboratorium', color: 'text-cyan-700', bg: 'bg-cyan-50', border: 'border-cyan-200' },
    { value: 'perpustakaan', label: 'Perpustakaan', color: 'text-emerald-700', bg: 'bg-emerald-50', border: 'border-emerald-200' },
    { value: 'aula', label: 'Aula & Serbaguna', color: 'text-amber-700', bg: 'bg-amber-50', border: 'border-amber-200' },
    { value: 'lapangan', label: 'Lapangan Olahraga', color: 'text-rose-700', bg: 'bg-rose-50', border: 'border-rose-200' },
    { value: 'studio_praktik', label: 'Studio & Seni', color: 'text-purple-700', bg: 'bg-purple-50', border: 'border-purple-200' },
    { value: 'ruang_konseling', label: 'Ruang BK & Konseling', color: 'text-teal-700', bg: 'bg-teal-50', border: 'border-teal-200' },
    { value: 'lainnya', label: 'Fasilitas Lainnya', color: 'text-slate-700', bg: 'bg-slate-50', border: 'border-slate-200' },
];

const DAYS_OF_WEEK = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'] as const;

export default function RoomIndex({
    rooms,
    academicYears,
    activeAcademicYear,
    branches = [],
    metrics,
    filters,
}: Props) {
    const { auth, flash, activeTemplate } = usePage<PageProps>().props;
    const isFm27 = activeTemplate?.slug === 'fm27' || activeTemplate?.layout_shell === 'dual-topbar-widescreen';
    const user = auth.user;
    const canManage = can(user, 'rooms.manage')
        || can(user, 'academic.manage')
        || hasRole(user, 'Superadmin')
        || hasRole(user, 'Admin')
        || hasRole(user, 'Kepala Sekolah')
        || hasRole(user, 'Wakil Kurikulum')
        || hasRole(user, 'Kepala Jurusan')
        || (Array.isArray(user.roles) && user.roles.some((r: any) => {
            const roleName = typeof r === 'string' ? r : (r?.name || '');
            return ['Superadmin', 'Admin', 'Wakil Kurikulum', 'Kepala Jurusan', 'Kepala Sekolah', 'Tata Usaha'].includes(roleName);
        }));

    const [dismissFlash, setDismissFlash] = useState(false);
    const [viewMode, setViewMode] = useState<'grid' | 'timetable' | 'table'>('grid');
    const [searchTerm, setSearchTerm] = useState(filters.search || '');
    const [selectedType, setSelectedType] = useState<string>(filters.type || 'semua');
    const [selectedBranchId, setSelectedBranchId] = useState<string>(filters.branch_id || '');
    const [selectedStatus, setSelectedStatus] = useState<'semua' | 'occupied' | 'available'>('semua');
    const [selectedYearId, setSelectedYearId] = useState<number>(
        filters.academic_year_id || activeAcademicYear?.id || academicYears[0]?.id || 0
    );

    // Selected room for timetable modal or timetable tab
    const [activeRoomForTimetable, setActiveRoomForTimetable] = useState<RoomItem | null>(rooms[0] || null);
    const [showTimetableModal, setShowTimetableModal] = useState(false);

    // Modal Create / Edit
    const [showRoomModal, setShowRoomModal] = useState(false);
    const [editingRoom, setEditingRoom] = useState<RoomItem | null>(null);

    // Modal Delete
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [roomToDelete, setRoomToDelete] = useState<RoomItem | null>(null);

    const roomForm = useForm<{
        school_branch_id: number | null;
        name: string;
        code: string;
        type: RoomType;
        building: string;
        capacity: number;
        facilities: string;
        description: string;
        is_active: boolean;
    }>({
        school_branch_id: branches[0]?.id || null,
        name: '',
        code: '',
        type: 'kelas_teori',
        building: 'Gedung A Lantai 1',
        capacity: 36,
        facilities: '',
        description: '',
        is_active: true,
    });

    const openCreateModal = () => {
        setEditingRoom(null);
        roomForm.reset();
        const defaultBranchId = selectedBranchId && selectedBranchId !== 'semua'
            ? Number(selectedBranchId)
            : (branches[0]?.id || null);

        roomForm.setData({
            school_branch_id: defaultBranchId,
            name: '',
            code: '',
            type: 'kelas_teori',
            building: 'Gedung A Lantai 1',
            capacity: 36,
            facilities: 'AC, Smart TV / Proyektor, Whiteboard Magnetik',
            description: '',
            is_active: true,
        });
        roomForm.clearErrors();
        setShowRoomModal(true);
    };

    const openEditModal = (room: RoomItem) => {
        setEditingRoom(room);
        roomForm.setData({
            school_branch_id: room.school_branch_id || null,
            name: room.name,
            code: room.code,
            type: room.type,
            building: room.building || '',
            capacity: room.capacity,
            facilities: Array.isArray(room.facilities) ? room.facilities.join(', ') : '',
            description: room.description || '',
            is_active: room.is_active,
        });
        roomForm.clearErrors();
        setShowRoomModal(true);
    };

    const handleRoomSubmit: FormEventHandler = (e) => {
        e.preventDefault();
        if (editingRoom) {
            roomForm.put(route('rooms.update', editingRoom.id), {
                preserveScroll: true,
                onSuccess: () => {
                    setShowRoomModal(false);
                    setEditingRoom(null);
                },
            });
        } else {
            roomForm.post(route('rooms.store'), {
                preserveScroll: true,
                onSuccess: () => {
                    setShowRoomModal(false);
                    roomForm.reset();
                },
            });
        }
    };

    const parsedFacilities = useMemo(() => {
        if (!roomForm.data.facilities) return [];
        return roomForm.data.facilities
            .split(',')
            .map((f) => f.trim())
            .filter((f) => f.length > 0);
    }, [roomForm.data.facilities]);

    const toggleFacilityTag = (tag: string) => {
        const current = parsedFacilities;
        const exists = current.some((f) => f.toLowerCase() === tag.toLowerCase());
        let updated: string[];
        if (exists) {
            updated = current.filter((f) => f.toLowerCase() !== tag.toLowerCase());
        } else {
            updated = [...current, tag];
        }
        roomForm.setData('facilities', updated.join(', '));
    };

    const removeFacilityTag = (tagToRemove: string) => {
        const updated = parsedFacilities.filter((f) => f.toLowerCase() !== tagToRemove.toLowerCase());
        roomForm.setData('facilities', updated.join(', '));
    };

    const confirmDelete = (room: RoomItem) => {
        setRoomToDelete(room);
        setShowDeleteModal(true);
    };

    const handleDelete = () => {
        if (!roomToDelete) return;
        router.delete(route('rooms.destroy', roomToDelete.id), {
            preserveScroll: true,
            onSuccess: () => {
                setShowDeleteModal(false);
                setRoomToDelete(null);
            },
        });
    };

    // Client-side filtering
    const filteredRooms = useMemo(() => {
        return rooms.filter((room) => {
            // Search
            if (searchTerm.trim()) {
                const term = searchTerm.toLowerCase();
                const matchName = room.name.toLowerCase().includes(term);
                const matchCode = room.code.toLowerCase().includes(term);
                const matchBuilding = (room.building || '').toLowerCase().includes(term);
                if (!matchName && !matchCode && !matchBuilding) return false;
            }

            // Branch
            if (selectedBranchId && room.school_branch_id && String(room.school_branch_id) !== selectedBranchId) {
                return false;
            }

            // Type
            if (selectedType !== 'semua' && room.type !== selectedType) {
                return false;
            }

            // Status
            if (selectedStatus === 'occupied' && !room.is_occupied_now) {
                return false;
            }
            if (selectedStatus === 'available' && room.is_occupied_now) {
                return false;
            }

            return true;
        });
    }, [rooms, searchTerm, selectedType, selectedStatus]);

    const getTypeMeta = (type: RoomType) => {
        return (
            ROOM_TYPES.find((t) => t.value === type) || {
                value: type,
                label: type,
                color: 'text-slate-700',
                bg: 'bg-slate-50',
                border: 'border-slate-200',
            }
        );
    };

    // Group schedules of active room by day
    const schedulesByDay = useMemo(() => {
        if (!activeRoomForTimetable) return {};
        const map: Record<string, TeachingScheduleItem[]> = {};
        DAYS_OF_WEEK.forEach((d) => (map[d] = []));

        (activeRoomForTimetable.schedules || []).forEach((item) => {
            if (map[item.day_of_week]) {
                map[item.day_of_week].push(item);
            }
        });

        // Sort by start_time
        Object.keys(map).forEach((d) => {
            map[d].sort((a, b) => a.start_time.localeCompare(b.start_time));
        });

        return map;
    }, [activeRoomForTimetable]);

    return (
        <AuthenticatedLayout>
            <Head title="Manajemen Ruang & Fasilitas Kelas" />

            <div className={isFm27 ? 'flex-1 flex flex-col gap-2 min-h-0 h-full overflow-y-auto pr-0.5 select-none' : 'py-6 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-6'}>
                {/* Alert Flash Message */}
                {flash?.success && !dismissFlash && (
                    <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center justify-between shadow-xs">
                        <div className="flex items-center gap-3">
                            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100 text-emerald-600 font-bold">
                                ✓
                            </span>
                            <span className="text-sm font-medium">{flash.success}</span>
                        </div>
                        <button
                            onClick={() => setDismissFlash(true)}
                            className="text-emerald-500 hover:text-emerald-700 text-sm font-semibold"
                        >
                            ✕
                        </button>
                    </div>
                )}

                {flash?.error && !dismissFlash && (
                    <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 flex items-center justify-between shadow-xs">
                        <div className="flex items-center gap-3">
                            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-100 text-rose-600 font-bold">
                                ⚠
                            </span>
                            <span className="text-sm font-medium">{flash.error}</span>
                        </div>
                        <button
                            onClick={() => setDismissFlash(true)}
                            className="text-rose-500 hover:text-rose-700 text-sm font-semibold"
                        >
                            ✕
                        </button>
                    </div>
                )}

                {/* Header Section */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-slate-200">
                    <div>
                        <div className="flex items-center gap-2">
                            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
                                Ruang Kelas & Fasilitas Sarpras
                            </h1>
                            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-100 text-indigo-700">
                                {metrics.total_rooms} Ruangan Terdaftar
                            </span>
                        </div>
                        <p className="text-sm text-slate-500 mt-1">
                            Manajemen inventaris ruang belajar teori, laboratorium, sarana olahraga, dan monitoring pemakaian KBM secara real-time.
                        </p>
                    </div>

                    <div className="flex items-center gap-2.5 flex-wrap">
                        {/* Selector Tahun Ajaran */}
                        <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-700 shadow-2xs">
                            <span className="text-slate-400 font-medium">Tahun Ajaran:</span>
                            <select
                                value={selectedYearId}
                                onChange={(e) => {
                                    const val = Number(e.target.value);
                                    setSelectedYearId(val);
                                    router.get(
                                        route('rooms.index'),
                                        { academic_year_id: val, branch_id: selectedBranchId },
                                        { preserveState: true, replace: true }
                                    );
                                }}
                                className="border-0 bg-transparent py-0 pl-1 pr-6 text-xs font-semibold text-slate-800 focus:ring-0 cursor-pointer"
                            >
                                {academicYears.map((ay) => (
                                    <option key={ay.id} value={ay.id}>
                                        {ay.name} {ay.is_active ? '(Aktif)' : ''}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Selector Cabang / Kampus */}
                        {branches.length > 1 && (
                            <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-700 shadow-2xs">
                                <span className="text-slate-400 font-medium">Cabang:</span>
                                <select
                                    value={selectedBranchId}
                                    onChange={(e) => {
                                        const val = e.target.value;
                                        setSelectedBranchId(val);
                                        router.get(
                                            route('rooms.index'),
                                            {
                                                academic_year_id: selectedYearId,
                                                branch_id: val,
                                                search: searchTerm,
                                                type: selectedType,
                                            },
                                            { preserveState: true, replace: true }
                                        );
                                    }}
                                    className="border-0 bg-transparent py-0 pl-1 pr-6 text-xs font-semibold text-slate-800 focus:ring-0 cursor-pointer"
                                >
                                    <option value="">-- Semua Cabang --</option>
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
                                onClick={openCreateModal}
                                className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-xs text-xs font-semibold px-4 py-2"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                                </svg>
                                Tambah Ruangan
                            </PrimaryButton>
                        )}
                    </div>
                </div>

                {/* 4 Metric Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {/* Card 1: Total Ruangan */}
                    <div className="p-4 bg-white rounded-2xl border border-slate-200/80 shadow-2xs flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                            </svg>
                        </div>
                        <div>
                            <div className="text-2xl font-bold text-slate-900">{metrics.total_rooms}</div>
                            <div className="text-xs font-medium text-slate-500">Total Ruang & Fasilitas</div>
                            <div className="text-[11px] text-slate-400 mt-0.5">
                                {metrics.total_classrooms} Teori • {metrics.total_labs} Lab • {metrics.total_specialized} Khusus
                            </div>
                        </div>
                    </div>

                    {/* Card 2: Status Live Pemakaian */}
                    <div className="p-4 bg-white rounded-2xl border border-slate-200/80 shadow-2xs flex items-center gap-4">
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
                            metrics.occupied_now > 0 ? 'bg-amber-50 border border-amber-200 text-amber-600' : 'bg-emerald-50 border border-emerald-200 text-emerald-600'
                        }`}>
                            <div className="relative flex items-center justify-center">
                                <span className={`absolute w-3 h-3 rounded-full animate-ping ${
                                    metrics.occupied_now > 0 ? 'bg-amber-400 opacity-75' : 'bg-emerald-400 opacity-75'
                                }`} />
                                <span className={`relative w-2.5 h-2.5 rounded-full ${
                                    metrics.occupied_now > 0 ? 'bg-amber-500' : 'bg-emerald-500'
                                }`} />
                            </div>
                        </div>
                        <div>
                            <div className="flex items-center gap-2">
                                <span className="text-2xl font-bold text-slate-900">{metrics.occupied_now}</span>
                                <span className="text-xs text-amber-600 font-semibold bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                                    Dipakai
                                </span>
                            </div>
                            <div className="text-xs font-medium text-slate-500">
                                Status Saat Ini ({metrics.current_day}, {metrics.current_time})
                            </div>
                            <div className="text-[11px] text-emerald-600 font-medium mt-0.5">
                                {metrics.available_now} Ruangan Tersedia / Bebas
                            </div>
                        </div>
                    </div>

                    {/* Card 3: Total Sesi Jadwal KBM */}
                    <div className="p-4 bg-white rounded-2xl border border-slate-200/80 shadow-2xs flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-cyan-50 border border-cyan-100 text-cyan-600 flex items-center justify-center shrink-0">
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                        </div>
                        <div>
                            <div className="text-2xl font-bold text-slate-900">
                                {rooms.reduce((acc, r) => acc + (r.total_sessions || 0), 0)}
                            </div>
                            <div className="text-xs font-medium text-slate-500">Alokasi Sesi Mengajar</div>
                            <div className="text-[11px] text-slate-400 mt-0.5">
                                Terjadwal aktif di semester berjalan
                            </div>
                        </div>
                    </div>

                    {/* Card 4: Laboratorium & Fasilitas Khusus */}
                    <div className="p-4 bg-white rounded-2xl border border-slate-200/80 shadow-2xs flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-purple-50 border border-purple-100 text-purple-600 flex items-center justify-center shrink-0">
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                            </svg>
                        </div>
                        <div>
                            <div className="text-2xl font-bold text-slate-900">
                                {metrics.total_labs + metrics.total_specialized}
                            </div>
                            <div className="text-xs font-medium text-slate-500">Lab & Sarpras Khusus</div>
                            <div className="text-[11px] text-slate-400 mt-0.5">
                                Komputer, Sains, GOR, Seni & BK
                            </div>
                        </div>
                    </div>
                </div>

                {/* Filter Bar & View Mode Switcher */}
                <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-2xs space-y-3">
                    <div className="flex flex-col md:flex-row items-center justify-between gap-3">
                        {/* Search Input */}
                        <div className="relative w-full md:w-80">
                            <svg className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            </svg>
                            <input
                                type="text"
                                placeholder="Cari nama, kode, atau gedung..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                            />
                        </div>

                        {/* Status Filter & View Switcher */}
                        <div className="flex items-center gap-2 w-full md:w-auto justify-between md:justify-end flex-wrap">
                            {/* Filter Status Live */}
                            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs">
                                <button
                                    type="button"
                                    onClick={() => setSelectedStatus('semua')}
                                    className={`px-3 py-1 rounded-lg font-medium transition ${
                                        selectedStatus === 'semua'
                                            ? 'bg-white text-slate-800 shadow-xs'
                                            : 'text-slate-500 hover:text-slate-800'
                                    }`}
                                >
                                    Semua Status
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setSelectedStatus('occupied')}
                                    className={`px-3 py-1 rounded-lg font-medium transition flex items-center gap-1.5 ${
                                        selectedStatus === 'occupied'
                                            ? 'bg-amber-500 text-white shadow-xs'
                                            : 'text-amber-700 hover:bg-amber-50'
                                    }`}
                                >
                                    <span className="w-1.5 h-1.5 rounded-full bg-current" />
                                    Sedang Dipakai
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setSelectedStatus('available')}
                                    className={`px-3 py-1 rounded-lg font-medium transition flex items-center gap-1.5 ${
                                        selectedStatus === 'available'
                                            ? 'bg-emerald-600 text-white shadow-xs'
                                            : 'text-emerald-700 hover:bg-emerald-50'
                                    }`}
                                >
                                    <span className="w-1.5 h-1.5 rounded-full bg-current" />
                                    Tersedia
                                </button>
                            </div>

                            {/* View Switcher */}
                            <div className="flex items-center bg-slate-100 p-1 rounded-xl text-xs">
                                <button
                                    type="button"
                                    onClick={() => setViewMode('grid')}
                                    className={`p-1.5 rounded-lg transition ${
                                        viewMode === 'grid'
                                            ? 'bg-white text-indigo-600 shadow-xs'
                                            : 'text-slate-500 hover:text-slate-800'
                                    }`}
                                    title="Tampilan Kartu"
                                >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                                    </svg>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setViewMode('timetable')}
                                    className={`p-1.5 rounded-lg transition ${
                                        viewMode === 'timetable'
                                            ? 'bg-white text-indigo-600 shadow-xs'
                                            : 'text-slate-500 hover:text-slate-800'
                                    }`}
                                    title="Tampilan Jadwal Mingguan"
                                >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                    </svg>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setViewMode('table')}
                                    className={`p-1.5 rounded-lg transition ${
                                        viewMode === 'table'
                                            ? 'bg-white text-indigo-600 shadow-xs'
                                            : 'text-slate-500 hover:text-slate-800'
                                    }`}
                                    title="Tampilan Tabel Data"
                                >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                                    </svg>
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Category Filter Pills */}
                    <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs pt-1 border-t border-slate-100">
                        <button
                            type="button"
                            onClick={() => setSelectedType('semua')}
                            className={`px-3 py-1.5 rounded-xl font-medium whitespace-nowrap transition ${
                                selectedType === 'semua'
                                    ? 'bg-indigo-600 text-white shadow-xs'
                                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                            }`}
                        >
                            Semua Kategori ({rooms.length})
                        </button>
                        {ROOM_TYPES.map((type) => {
                            const count = rooms.filter((r) => r.type === type.value).length;
                            if (count === 0) return null;
                            const isSelected = selectedType === type.value;
                            return (
                                <button
                                    key={type.value}
                                    type="button"
                                    onClick={() => setSelectedType(type.value)}
                                    className={`px-3 py-1.5 rounded-xl font-medium whitespace-nowrap transition flex items-center gap-1.5 ${
                                        isSelected
                                            ? 'bg-slate-900 text-white shadow-xs'
                                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                    }`}
                                >
                                    <span>{type.label}</span>
                                    <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                                        isSelected ? 'bg-slate-700 text-white' : 'bg-slate-200 text-slate-700'
                                    }`}>
                                        {count}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* VIEW 1: GRID CARDS */}
                {viewMode === 'grid' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {filteredRooms.map((room) => {
                            const typeMeta = getTypeMeta(room.type);
                            return (
                                <div
                                    key={room.id}
                                    className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between overflow-hidden group"
                                >
                                    <div className="p-5 space-y-3.5">
                                        {/* Card Top: Code & Type Label */}
                                        <div className="flex items-start justify-between gap-2">
                                            <div>
                                                <div className="flex items-center gap-1.5 flex-wrap">
                                                    <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-lg bg-slate-100 text-slate-700 border border-slate-200">
                                                        {room.code}
                                                    </span>
                                                    {room.branch && (
                                                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200" title={room.branch.name}>
                                                            {room.branch.code}
                                                        </span>
                                                    )}
                                                </div>
                                                <h3 className="text-base font-bold text-slate-900 mt-1.5 group-hover:text-indigo-600 transition">
                                                    {room.name}
                                                </h3>
                                                <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                                                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                                    </svg>
                                                    {room.building || 'Gedung Sekolah'}
                                                </p>
                                            </div>

                                            <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-xl border ${typeMeta.bg} ${typeMeta.color} ${typeMeta.border} shrink-0`}>
                                                {typeMeta.label}
                                            </span>
                                        </div>

                                        {/* Live Occupancy Banner */}
                                        <div className={`p-3 rounded-xl border text-xs ${
                                            room.is_occupied_now
                                                ? 'bg-amber-50/70 border-amber-200 text-amber-900'
                                                : 'bg-emerald-50/60 border-emerald-200/80 text-emerald-900'
                                        }`}>
                                            <div className="flex items-center justify-between font-semibold mb-1">
                                                <div className="flex items-center gap-1.5">
                                                    <span className={`w-2 h-2 rounded-full ${room.is_occupied_now ? 'bg-amber-500 animate-pulse' : 'bg-emerald-500'}`} />
                                                    <span>{room.is_occupied_now ? 'Sedang Digunakan' : 'Tersedia / Kosong'}</span>
                                                </div>
                                                {room.is_occupied_now && room.current_occupancy && (
                                                    <span className="text-[10px] bg-amber-200/80 text-amber-800 px-1.5 py-0.5 rounded font-mono font-bold">
                                                        {room.current_occupancy.time_slot}
                                                    </span>
                                                )}
                                            </div>

                                            {room.is_occupied_now && room.current_occupancy ? (
                                                <div className="space-y-0.5 text-[11px] text-amber-800">
                                                    <div>
                                                        <strong className="text-amber-950">{room.current_occupancy.class_name}</strong> • {room.current_occupancy.subject_name}
                                                    </div>
                                                    <div className="text-amber-700">
                                                        Guru: {room.current_occupancy.teacher_name}
                                                    </div>
                                                </div>
                                            ) : room.next_schedule ? (
                                                <div className="text-[11px] text-emerald-700">
                                                    Jadwal berikut hari ini: <span className="font-semibold">{room.next_schedule.start_time}</span> ({room.next_schedule.class_name} - {room.next_schedule.subject_name})
                                                </div>
                                            ) : (
                                                <div className="text-[11px] text-emerald-600">
                                                    Tidak ada KBM lain yang dijadwalkan hari ini.
                                                </div>
                                            )}
                                        </div>

                                        {/* Capacity & Sessions Stats */}
                                        <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-100 text-xs">
                                            <div className="flex items-center gap-2 text-slate-600">
                                                <div className="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500">
                                                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                                                    </svg>
                                                </div>
                                                <div>
                                                    <div className="text-[10px] text-slate-400">Kapasitas</div>
                                                    <div className="font-bold text-slate-800">{room.capacity} Siswa</div>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-2 text-slate-600">
                                                <div className="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500">
                                                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                    </svg>
                                                </div>
                                                <div>
                                                    <div className="text-[10px] text-slate-400">Utilisasi KBM</div>
                                                    <div className="font-bold text-slate-800">
                                                        {room.total_sessions || 0} Sesi <span className="text-[10px] text-slate-400 font-normal">({room.total_jp || 0} JP)</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Facilities Tags */}
                                        {room.facilities && room.facilities.length > 0 && (
                                            <div className="pt-2">
                                                <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1.5">
                                                    Fasilitas Tersedia:
                                                </div>
                                                <div className="flex flex-wrap gap-1">
                                                    {room.facilities.slice(0, 3).map((f, i) => (
                                                        <span key={i} className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md">
                                                            {f}
                                                        </span>
                                                    ))}
                                                    {room.facilities.length > 3 && (
                                                        <span className="text-[10px] bg-indigo-50 text-indigo-600 px-1.5 py-0.5 rounded-md font-semibold">
                                                            +{room.facilities.length - 3} lainnya
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    {/* Card Footer Actions */}
                                    <div className="px-5 py-3 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between text-xs">
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setActiveRoomForTimetable(room);
                                                setShowTimetableModal(true);
                                            }}
                                            className="inline-flex items-center gap-1.5 text-indigo-600 hover:text-indigo-800 font-semibold transition"
                                        >
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                            </svg>
                                            Jadwal Ruangan
                                        </button>

                                        {canManage && (
                                            <div className="flex items-center gap-1">
                                                <button
                                                    type="button"
                                                    onClick={() => openEditModal(room)}
                                                    className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition"
                                                    title="Edit Data Ruangan"
                                                >
                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                                    </svg>
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => confirmDelete(room)}
                                                    className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                                                    title="Hapus Ruangan"
                                                >
                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                    </svg>
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}

                        {filteredRooms.length === 0 && (
                            <div className="col-span-full bg-white rounded-2xl border border-slate-200 p-12 text-center">
                                <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 mx-auto flex items-center justify-center mb-3">
                                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                                    </svg>
                                </div>
                                <h4 className="text-sm font-semibold text-slate-800">Tidak ada ruangan ditemukan</h4>
                                <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                                    Tidak ada ruangan yang cocok dengan filter pencarian atau status yang dipilih.
                                </p>
                            </div>
                        )}
                    </div>
                )}

                {/* VIEW 2: TIMETABLE VIEW */}
                {viewMode === 'timetable' && (
                    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-6 space-y-6">
                        {/* Selector Ruangan untuk Timetable */}
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
                                    🏛
                                </div>
                                <div>
                                    <div className="text-xs text-slate-400 font-medium">Pilih Ruangan untuk Melihat Jadwal:</div>
                                    <select
                                        value={activeRoomForTimetable?.id || ''}
                                        onChange={(e) => {
                                            const id = Number(e.target.value);
                                            const found = rooms.find((r) => r.id === id);
                                            if (found) setActiveRoomForTimetable(found);
                                        }}
                                        className="mt-0.5 border-slate-200 rounded-xl text-sm font-bold text-slate-900 focus:ring-indigo-500 focus:border-indigo-500 cursor-pointer min-w-[280px]"
                                    >
                                        {rooms.map((r) => (
                                            <option key={r.id} value={r.id}>
                                                [{r.code}] {r.name} - {r.type_label} ({r.total_sessions || 0} sesi)
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            {activeRoomForTimetable && (
                                <div className="flex items-center gap-2">
                                    <span className={`text-xs px-3 py-1.5 rounded-xl font-semibold border ${
                                        activeRoomForTimetable.is_occupied_now
                                            ? 'bg-amber-50 text-amber-800 border-amber-200'
                                            : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                    }`}>
                                        {activeRoomForTimetable.is_occupied_now
                                            ? `🔴 Sedang Dipakai: ${activeRoomForTimetable.current_occupancy?.class_name}`
                                            : '🟢 Tersedia Sekarang'}
                                    </span>
                                    <span className="text-xs bg-slate-100 text-slate-700 px-3 py-1.5 rounded-xl font-medium">
                                        Kapasitas: {activeRoomForTimetable.capacity} Siswa
                                    </span>
                                </div>
                            )}
                        </div>

                        {/* Weekly Schedule Grid for the selected room */}
                        {activeRoomForTimetable && (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {DAYS_OF_WEEK.map((day) => {
                                    const daySchedules = schedulesByDay[day] || [];
                                    const isCurrentDay = metrics.current_day === day;

                                    return (
                                        <div
                                            key={day}
                                            className={`rounded-2xl border p-4 space-y-3 ${
                                                isCurrentDay
                                                    ? 'bg-indigo-50/30 border-indigo-200 ring-1 ring-indigo-200'
                                                    : 'bg-slate-50/50 border-slate-200/80'
                                            }`}
                                        >
                                            <div className="flex items-center justify-between pb-2 border-b border-slate-200/60">
                                                <div className="flex items-center gap-2">
                                                    <span className="font-bold text-sm text-slate-800">{day}</span>
                                                    {isCurrentDay && (
                                                        <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-indigo-600 text-white">
                                                            Hari Ini
                                                        </span>
                                                    )}
                                                </div>
                                                <span className="text-xs font-semibold text-slate-500">
                                                    {daySchedules.length} Sesi
                                                </span>
                                            </div>

                                            {daySchedules.length === 0 ? (
                                                <div className="py-6 text-center text-xs text-slate-400">
                                                    Tidak ada jadwal KBM pada hari {day}.
                                                    <div className="text-[11px] text-emerald-600 font-medium mt-1">
                                                        Ruangan Bebas Digunakan
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="space-y-2.5">
                                                    {daySchedules.map((s) => {
                                                        const isNow =
                                                            isCurrentDay &&
                                                            s.start_time <= metrics.current_time &&
                                                            s.end_time >= metrics.current_time;

                                                        return (
                                                            <div
                                                                key={s.id}
                                                                className={`p-3 rounded-xl border text-xs transition ${
                                                                    isNow
                                                                        ? 'bg-amber-50 border-amber-300 ring-1 ring-amber-300 text-amber-950 shadow-xs'
                                                                        : 'bg-white border-slate-200 text-slate-800 shadow-2xs'
                                                                }`}
                                                            >
                                                                <div className="flex items-center justify-between mb-1">
                                                                    <span className="font-mono font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded">
                                                                        {s.start_time} - {s.end_time}
                                                                    </span>
                                                                    {isNow && (
                                                                        <span className="text-[10px] font-bold text-amber-700 bg-amber-100 px-1.5 py-0.5 rounded animate-pulse">
                                                                            BERLANGSUNG
                                                                        </span>
                                                                    )}
                                                                    <span className="font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded">
                                                                        {s.school_class?.name}
                                                                    </span>
                                                                </div>

                                                                <div className="font-semibold text-slate-900 mt-1">
                                                                    {s.subject?.name}
                                                                </div>
                                                                <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                                                                    <span>Guru:</span>
                                                                    <span className="font-medium text-slate-700">
                                                                        {s.employee?.name}
                                                                    </span>
                                                                </div>
                                                                {s.topic && (
                                                                    <div className="text-[10px] text-slate-400 italic mt-1 truncate">
                                                                        Materi: {s.topic}
                                                                    </div>
                                                                )}
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                )}

                {/* VIEW 3: TABLE VIEW */}
                {viewMode === 'table' && (
                    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs text-slate-600">
                                <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                                    <tr>
                                        <th className="px-4 py-3">Kode & Ruangan</th>
                                        <th className="px-4 py-3">Kategori</th>
                                        <th className="px-4 py-3">Lokasi / Gedung</th>
                                        <th className="px-4 py-3 text-center">Kapasitas</th>
                                        <th className="px-4 py-3">Fasilitas Utama</th>
                                        <th className="px-4 py-3 text-center">Total KBM</th>
                                        <th className="px-4 py-3 text-center">Status Saat Ini</th>
                                        <th className="px-4 py-3 text-right">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {filteredRooms.map((room) => {
                                        const typeMeta = getTypeMeta(room.type);
                                        return (
                                            <tr key={room.id} className="hover:bg-slate-50/70 transition">
                                                <td className="px-4 py-3">
                                                    <div className="flex items-center gap-1.5 flex-wrap">
                                                        <span className="font-mono text-xs font-bold text-slate-700">
                                                            {room.code}
                                                        </span>
                                                        {room.branch && (
                                                            <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-emerald-50 text-emerald-700 border border-emerald-200" title={room.branch.name}>
                                                                {room.branch.code}
                                                            </span>
                                                        )}
                                                    </div>
                                                    <div className="font-semibold text-slate-900">
                                                        {room.name}
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3">
                                                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-lg border ${typeMeta.bg} ${typeMeta.color} ${typeMeta.border}`}>
                                                        {typeMeta.label}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3 text-slate-600">
                                                    {room.building || '-'}
                                                </td>
                                                <td className="px-4 py-3 text-center font-bold text-slate-800">
                                                    {room.capacity} Siswa
                                                </td>
                                                <td className="px-4 py-3">
                                                    <div className="flex flex-wrap gap-1 max-w-xs">
                                                        {room.facilities?.slice(0, 2).map((f, i) => (
                                                            <span key={i} className="text-[10px] bg-slate-100 px-1.5 py-0.5 rounded text-slate-600">
                                                                {f}
                                                            </span>
                                                        ))}
                                                        {(room.facilities?.length || 0) > 2 && (
                                                            <span className="text-[10px] text-indigo-600 font-semibold">
                                                                +{(room.facilities?.length || 0) - 2}
                                                            </span>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3 text-center">
                                                    <span className="font-bold text-slate-800">
                                                        {room.total_sessions || 0} Sesi
                                                    </span>
                                                    <div className="text-[10px] text-slate-400">
                                                        {room.total_jp || 0} JP
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3 text-center">
                                                    {room.is_occupied_now ? (
                                                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                                                            <span className="w-1.5 h-1.5 rounded-full bg-amber-600 animate-pulse" />
                                                            Dipakai ({room.current_occupancy?.class_name})
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                                                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                                                            Tersedia
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="px-4 py-3 text-right">
                                                    <div className="flex items-center justify-end gap-1">
                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                setActiveRoomForTimetable(room);
                                                                setShowTimetableModal(true);
                                                            }}
                                                            className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg transition"
                                                            title="Jadwal Ruangan"
                                                        >
                                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                                            </svg>
                                                        </button>
                                                        {canManage && (
                                                            <>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => openEditModal(room)}
                                                                    className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition"
                                                                    title="Edit"
                                                                >
                                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                                                    </svg>
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => confirmDelete(room)}
                                                                    className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                                                                    title="Hapus"
                                                                >
                                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                                    </svg>
                                                                </button>
                                                            </>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* MODAL 1: ADD / EDIT ROOM */}
                <Modal show={showRoomModal} onClose={() => setShowRoomModal(false)} maxWidth="2xl">
                    <form onSubmit={handleRoomSubmit} className="p-6 space-y-4">
                        <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                            <h2 className="text-lg font-bold text-slate-900">
                                {editingRoom ? 'Edit Data Ruang / Fasilitas' : 'Tambah Ruang & Fasilitas Baru'}
                            </h2>
                            <button
                                type="button"
                                onClick={() => setShowRoomModal(false)}
                                className="text-slate-400 hover:text-slate-600 text-lg"
                            >
                                ✕
                            </button>
                        </div>

                        {branches.length > 0 && (
                            <div className="bg-indigo-50/70 border border-indigo-100 rounded-lg p-3">
                                <InputLabel htmlFor="room_branch" value="Lokasi Kampus / Cabang Sekolah *" />
                                <select
                                    id="room_branch"
                                    value={roomForm.data.school_branch_id || ''}
                                    onChange={(e) => roomForm.setData('school_branch_id', e.target.value ? Number(e.target.value) : null)}
                                    className="mt-1 block w-full rounded-md border-indigo-200 bg-white shadow-xs focus:border-indigo-500 focus:ring-indigo-500 text-xs font-medium text-slate-800"
                                    required
                                >
                                    {branches.map((b) => (
                                        <option key={b.id} value={b.id}>
                                            {b.name} ({b.code}) — {b.type === 'pusat' ? 'Kampus Pusat' : b.type === 'tempat_les' ? 'Unit Les / Bimbingan' : 'Cabang'}
                                        </option>
                                    ))}
                                </select>
                                <p className="text-[11px] text-indigo-600/80 mt-1">
                                    Ruangan ini hanya akan dapat dipilih dan digunakan pada jadwal KBM cabang/kampus yang bersangkutan.
                                </p>
                                <InputError message={roomForm.errors.school_branch_id} className="mt-1" />
                            </div>
                        )}

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {/* Kode Ruangan */}
                            <div>
                                <InputLabel htmlFor="room_code" value="Kode Ruangan / Sarpras *" />
                                <TextInput
                                    id="room_code"
                                    type="text"
                                    placeholder="Contoh: RK-10A, LAB-KOM-1"
                                    value={roomForm.data.code}
                                    onChange={(e) => roomForm.setData('code', e.target.value.toUpperCase())}
                                    className="mt-1 block w-full text-xs font-mono uppercase"
                                    required
                                />
                                <InputError message={roomForm.errors.code} className="mt-1" />
                            </div>

                            {/* Nama Ruangan */}
                            <div>
                                <InputLabel htmlFor="room_name" value="Nama Ruangan Lengkap *" />
                                <TextInput
                                    id="room_name"
                                    type="text"
                                    placeholder="Contoh: Ruang Kelas 10-A, Lab Komputer 1"
                                    value={roomForm.data.name}
                                    onChange={(e) => roomForm.setData('name', e.target.value)}
                                    className="mt-1 block w-full text-xs"
                                    required
                                />
                                <InputError message={roomForm.errors.name} className="mt-1" />
                            </div>

                            {/* Jenis / Kategori Ruangan */}
                            <div>
                                <InputLabel htmlFor="room_type" value="Kategori Ruangan *" />
                                <select
                                    id="room_type"
                                    value={roomForm.data.type}
                                    onChange={(e) => roomForm.setData('type', e.target.value as RoomType)}
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-xs focus:border-indigo-500 focus:ring-indigo-500 text-xs"
                                    required
                                >
                                    {ROOM_TYPES.map((t) => (
                                        <option key={t.value} value={t.value}>
                                            {t.label}
                                        </option>
                                    ))}
                                </select>
                                <InputError message={roomForm.errors.type} className="mt-1" />
                            </div>

                            {/* Gedung / Lantai */}
                            <div>
                                <InputLabel htmlFor="room_building" value="Gedung / Lokasi / Lantai" />
                                <TextInput
                                    id="room_building"
                                    type="text"
                                    placeholder="Contoh: Gedung A Lantai 1, Gedung Sains Lt. 2"
                                    value={roomForm.data.building}
                                    onChange={(e) => roomForm.setData('building', e.target.value)}
                                    className="mt-1 block w-full text-xs"
                                />
                                <InputError message={roomForm.errors.building} className="mt-1" />
                            </div>

                            {/* Kapasitas Siswa */}
                            <div>
                                <InputLabel htmlFor="room_capacity" value="Kapasitas Siswa (Orang) *" />
                                <TextInput
                                    id="room_capacity"
                                    type="number"
                                    min="1"
                                    max="1000"
                                    value={roomForm.data.capacity}
                                    onChange={(e) => roomForm.setData('capacity', Number(e.target.value))}
                                    className="mt-1 block w-full text-xs"
                                    required
                                />
                                <InputError message={roomForm.errors.capacity} className="mt-1" />
                            </div>

                            {/* Status Aktif */}
                            <div className="flex items-center gap-2 pt-6">
                                <input
                                    type="checkbox"
                                    id="room_is_active"
                                    checked={roomForm.data.is_active}
                                    onChange={(e) => roomForm.setData('is_active', e.target.checked)}
                                    className="rounded border-gray-300 text-indigo-600 shadow-xs focus:ring-indigo-500"
                                />
                                <label htmlFor="room_is_active" className="text-xs text-slate-700 font-medium">
                                    Ruangan Aktif & Siap Digunakan untuk KBM
                                </label>
                            </div>
                        </div>

                        {/* Manajemen Fasilitas & Sarpras */}
                        <div className="space-y-2 bg-slate-50/70 p-3.5 rounded-xl border border-slate-200/80">
                            <div className="flex items-center justify-between">
                                <InputLabel htmlFor="room_facilities" value="Daftar Sarana & Fasilitas Ruangan" />
                                <span className="text-[11px] text-slate-500 font-medium">
                                    {parsedFacilities.length} Fasilitas Tercatat
                                </span>
                            </div>

                            {/* Active Facility Chips */}
                            {parsedFacilities.length > 0 && (
                                <div className="flex flex-wrap gap-1.5 pt-1">
                                    {parsedFacilities.map((f, idx) => (
                                        <span
                                            key={idx}
                                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-indigo-100 text-indigo-800 border border-indigo-200 shadow-2xs animate-fade-in"
                                        >
                                            <span>✓ {f}</span>
                                            <button
                                                type="button"
                                                onClick={() => removeFacilityTag(f)}
                                                className="hover:bg-indigo-200/80 rounded-full w-4 h-4 inline-flex items-center justify-center text-[10px] text-indigo-900 transition"
                                                title={`Hapus ${f}`}
                                            >
                                                ✕
                                            </button>
                                        </span>
                                    ))}
                                </div>
                            )}

                            {/* Text Input */}
                            <TextInput
                                id="room_facilities"
                                type="text"
                                placeholder="Ketik fasilitas manual (pisahkan dengan koma), contoh: AC 2 PK, Smart TV 65, Dispenser Air"
                                value={roomForm.data.facilities}
                                onChange={(e) => roomForm.setData('facilities', e.target.value)}
                                className="mt-1 block w-full text-xs bg-white"
                            />

                            {/* Quick Presets */}
                            <div className="space-y-1.5 pt-1">
                                <span className="text-[11px] text-slate-500 font-semibold block">
                                    Pilih Cepat Fasilitas Standar (Klik untuk Tambah/Hapus):
                                </span>
                                <div className="flex flex-wrap gap-1.5">
                                    {POPULAR_FACILITIES.map((preset) => {
                                        const isSelected = parsedFacilities.some(
                                            (f) => f.toLowerCase() === preset.toLowerCase()
                                        );
                                        return (
                                            <button
                                                key={preset}
                                                type="button"
                                                onClick={() => toggleFacilityTag(preset)}
                                                className={`px-2 py-0.5 rounded-md text-[11px] font-medium transition border ${
                                                    isSelected
                                                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-2xs'
                                                        : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/50'
                                                }`}
                                            >
                                                {isSelected ? '✓ ' : '+ '}
                                                {preset}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                            <InputError message={roomForm.errors.facilities} className="mt-1" />
                        </div>

                        {/* Deskripsi */}
                        <div>
                            <InputLabel htmlFor="room_desc" value="Deskripsi / Catatan Khusus" />
                            <textarea
                                id="room_desc"
                                rows={2}
                                placeholder="Keterangan tambahan mengenai aturan pakai ruangan atau spesifikasi perangkat..."
                                value={roomForm.data.description}
                                onChange={(e) => roomForm.setData('description', e.target.value)}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-xs focus:border-indigo-500 focus:ring-indigo-500 text-xs"
                            />
                            <InputError message={roomForm.errors.description} className="mt-1" />
                        </div>

                        <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
                            <SecondaryButton type="button" onClick={() => setShowRoomModal(false)} className="text-xs">
                                Batal
                            </SecondaryButton>
                            <PrimaryButton type="submit" disabled={roomForm.processing} className="text-xs bg-indigo-600 hover:bg-indigo-700">
                                {editingRoom ? 'Simpan Perubahan' : 'Tambah Ruangan'}
                            </PrimaryButton>
                        </div>
                    </form>
                </Modal>

                {/* MODAL 2: DELETE ROOM CONFIRMATION */}
                <Modal show={showDeleteModal} onClose={() => setShowDeleteModal(false)} maxWidth="sm">
                    <div className="p-6 space-y-4">
                        <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 mx-auto flex items-center justify-center font-bold text-xl">
                            ⚠
                        </div>
                        <div className="text-center space-y-1">
                            <h3 className="text-base font-bold text-slate-900">
                                Hapus Ruangan {roomToDelete?.name}?
                            </h3>
                            <p className="text-xs text-slate-500">
                                Tindakan ini akan menghapus data ruangan secara permanen. Pastikan ruangan ini tidak lagi memiliki jadwal KBM aktif.
                            </p>
                        </div>
                        <div className="flex items-center justify-center gap-2 pt-2">
                            <SecondaryButton onClick={() => setShowDeleteModal(false)} className="text-xs">
                                Batal
                            </SecondaryButton>
                            <DangerButton onClick={handleDelete} className="text-xs">
                                Ya, Hapus Ruangan
                            </DangerButton>
                        </div>
                    </div>
                </Modal>

                {/* MODAL 3: ROOM TIMETABLE MODAL */}
                <Modal show={showTimetableModal} onClose={() => setShowTimetableModal(false)} maxWidth="2xl">
                    <div className="p-6 space-y-4">
                        <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                            <div>
                                <div className="flex items-center gap-2">
                                    <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-800 border">
                                        {activeRoomForTimetable?.code}
                                    </span>
                                    <h2 className="text-lg font-bold text-slate-900">
                                        Jadwal Pemakaian: {activeRoomForTimetable?.name}
                                    </h2>
                                </div>
                                <p className="text-xs text-slate-500 mt-0.5">
                                    {activeRoomForTimetable?.building} • Kapasitas {activeRoomForTimetable?.capacity} Siswa • {activeRoomForTimetable?.total_sessions || 0} Sesi KBM
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setShowTimetableModal(false)}
                                className="text-slate-400 hover:text-slate-600 text-lg"
                            >
                                ✕
                            </button>
                        </div>

                        {/* Weekly Schedule Grid inside modal */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 max-h-[65vh] overflow-y-auto p-1">
                            {DAYS_OF_WEEK.map((day) => {
                                const daySchedules = schedulesByDay[day] || [];
                                const isCurrentDay = metrics.current_day === day;

                                return (
                                    <div
                                        key={day}
                                        className={`rounded-xl border p-3 space-y-2 text-xs ${
                                            isCurrentDay
                                                ? 'bg-indigo-50/40 border-indigo-200'
                                                : 'bg-slate-50/60 border-slate-200'
                                        }`}
                                    >
                                        <div className="flex items-center justify-between font-bold text-slate-800 pb-1.5 border-b border-slate-200/60">
                                            <span>{day}</span>
                                            <span className="text-[11px] font-normal text-slate-500">
                                                {daySchedules.length} Sesi
                                            </span>
                                        </div>

                                        {daySchedules.length === 0 ? (
                                            <div className="py-4 text-center text-slate-400 text-[11px]">
                                                Kosong / Bebas
                                            </div>
                                        ) : (
                                            <div className="space-y-1.5">
                                                {daySchedules.map((s) => (
                                                    <div
                                                        key={s.id}
                                                        className="p-2 rounded-lg bg-white border border-slate-200 shadow-2xs space-y-0.5"
                                                    >
                                                        <div className="flex items-center justify-between font-mono font-bold text-indigo-700 text-[11px]">
                                                            <span>{s.start_time} - {s.end_time}</span>
                                                            <span className="text-slate-800 bg-slate-100 px-1 rounded">
                                                                {s.school_class?.name}
                                                            </span>
                                                        </div>
                                                        <div className="font-semibold text-slate-900 text-xs">
                                                            {s.subject?.name}
                                                        </div>
                                                        <div className="text-[10px] text-slate-500">
                                                            {s.employee?.name}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>

                        <div className="flex items-center justify-between pt-3 border-t border-slate-200 text-xs">
                            <span className="text-slate-400">
                                Data disinkronkan dengan Modul Jadwal Pelajaran KBM.
                            </span>
                            <SecondaryButton onClick={() => setShowTimetableModal(false)} className="text-xs">
                                Tutup
                            </SecondaryButton>
                        </div>
                    </div>
                </Modal>
            </div>
        </AuthenticatedLayout>
    );
}
