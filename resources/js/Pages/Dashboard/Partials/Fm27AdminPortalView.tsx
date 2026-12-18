import { can, canAny } from '@/Utils/authorization';
import { Link } from '@inertiajs/react';
import React, { useMemo, useState } from 'react';
import { AdminStats } from './AdminDashboardView';

export interface FmStaffItem {
    id: number;
    name: string;
    nip?: string | null;
    type: string;
    unit: string;
    role: string;
    employment_status: string;
    phone?: string | null;
    email?: string | null;
    join_date?: string;
    max_student_capacity?: number;
    subjects_count?: number;
}

export interface FmFacilityItem {
    id: number;
    name: string;
    code?: string;
    type?: string;
    building?: string | null;
    capacity?: number;
    is_active?: boolean;
}

interface Fm27AdminPortalViewProps {
    user: any;
    adminData: AdminStats & {
        graduated_students?: number;
        total_cash_balance?: number;
        pending_requests_count?: number;
        active_academic_year?: string;
        active_semester?: string;
        staff_list?: FmStaffItem[];
        facilities?: FmFacilityItem[];
    };
    schoolName: string;
    schoolNpsn: string;
    schoolAddress: string;
    schoolLogoUrl?: string | null;
    featureLms: boolean;
    featureHomeschooling: boolean;
    featureCbt: boolean;
    formatCurrency: (amount: number) => string;
}

export default function Fm27AdminPortalView({
    user,
    adminData,
    schoolName,
    schoolNpsn,
    schoolAddress,
    schoolLogoUrl,
    featureLms,
    featureHomeschooling,
    featureCbt,
    formatCurrency,
}: Fm27AdminPortalViewProps) {
    const [visionTab, setVisionTab] = useState<'feedback' | 'target' | 'budaya'>('feedback');
    const [staffFilter, setStaffFilter] = useState<string>('ALL');
    const [staffSearch, setStaffSearch] = useState<string>('');
    const [selectedStaff, setSelectedStaff] = useState<FmStaffItem | null>(null);
    const [activeModal, setActiveModal] = useState<'advice' | 'board' | 'tutor' | null>(null);

    const staffList: FmStaffItem[] = useMemo(() => {
        if (adminData.staff_list && adminData.staff_list.length > 0) {
            return adminData.staff_list;
        }
        return [
            {
                id: 1,
                name: user?.name || 'Kepala Sekolah',
                nip: '19800101',
                type: 'guru',
                unit: 'MANAJEMEN',
                role: 'Kepala Sekolah & Pembina',
                employment_status: 'Full Time',
                join_date: '01/07/2024',
                max_student_capacity: 25,
                subjects_count: 2,
            },
        ];
    }, [adminData.staff_list, user]);

    const filteredStaff = useMemo(() => {
        return staffList.filter((s) => {
            const matchUnit = staffFilter === 'ALL' || s.unit === staffFilter;
            const term = staffSearch.trim().toLowerCase();
            const matchSearch =
                !term ||
                s.name.toLowerCase().includes(term) ||
                s.role.toLowerCase().includes(term) ||
                (s.nip && s.nip.toLowerCase().includes(term));
            return matchUnit && matchSearch;
        });
    }, [staffList, staffFilter, staffSearch]);

    const facilitiesList: FmFacilityItem[] = useMemo(() => {
        if (adminData.facilities && adminData.facilities.length > 0) {
            return adminData.facilities.slice(0, 4);
        }
        return [
            { id: 1, name: 'Gedung Utama', type: 'classroom', capacity: 30, is_active: true },
            { id: 2, name: 'Lab Coding & CBT', type: 'lab', capacity: 25, is_active: true },
            { id: 3, name: 'Studio Kreatif & Vokasi', type: 'studio', capacity: 20, is_active: true },
            { id: 4, name: 'Ruang Konseling & Guru', type: 'office', capacity: 15, is_active: true },
        ];
    }, [adminData.facilities]);

    const totalCash = adminData.total_cash_balance || 0;
    const totalUnpaid = adminData.total_unpaid_amount || 0;
    const pendingRequests = adminData.pending_requests_count || 0;
    const totalEmployees = adminData.total_teachers + adminData.total_staff;
    const insightsCount =
        (adminData.overdue_invoices_count > 0 ? 1 : 0) +
        (adminData.candidate_students > 0 ? 1 : 0) +
        (pendingRequests > 0 ? 1 : 0) +
        2;

    const getDeterministicScore = (seed: number, offset: number) => {
        return 14 + ((seed * 7 + offset * 3) % 6); // Generates 14..19
    };

    const renderCrest = (sizeClass = 'w-7 h-7') => {
        if (schoolLogoUrl) {
            return (
                <img
                    src={schoolLogoUrl}
                    alt={schoolName}
                    className={`${sizeClass} rounded object-contain bg-white p-0.5 border border-gray-300 shrink-0`}
                />
            );
        }
        return (
            <svg className={`${sizeClass} shrink-0`} viewBox="0 0 36 36" fill="none">
                <path d="M6 4H30V18C30 26.5 18 32 18 32C18 32 6 26.5 6 18V4Z" fill="#14171D" />
                <path d="M12 6H15V26L12 23V6Z" fill="#FFFFFF" />
                <path d="M21 6H24V23L21 26V6Z" fill="#FFFFFF" />
            </svg>
        );
    };

    return (
        <div className="flex-1 flex flex-col gap-2 min-h-0 h-full select-none">
            {/* ============================================================== */}
            {/* 1. TOP 5 QUICK-ACTION CARDS (Exact match to FM27 top row)      */}
            {/* ============================================================== */}
            <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 shrink-0">
                {/* Top Card 1: Advice & Insights */}
                <div
                    onClick={() => setActiveModal('advice')}
                    className="fm-top-card px-3 py-2 flex items-center justify-between cursor-pointer"
                >
                    <div className="flex items-center space-x-2.5 min-w-0">
                        <div className="w-7 h-7 rounded-full bg-gray-700 text-white flex items-center justify-center text-xs shrink-0 font-bold">
                            💡
                        </div>
                        <div className="min-w-0">
                            <div className="font-extrabold text-[11px] text-gray-900 leading-tight truncate">
                                Advice & Insights
                            </div>
                            <div className="text-[10.5px] text-gray-600 truncate">
                                Rekomendasi ({insightsCount})
                            </div>
                        </div>
                    </div>
                    <span className="text-[9px] text-gray-500 ml-1">▼</span>
                </div>

                {/* Top Card 2: Permintaan Yayasan / Pengajuan */}
                <div
                    onClick={() => setActiveModal('board')}
                    className="fm-top-card px-3 py-2 flex items-center justify-between cursor-pointer"
                >
                    <div className="flex items-center space-x-2.5 min-w-0">
                        <div className="w-7 h-7 rounded-full bg-gray-700 text-white flex items-center justify-center text-xs shrink-0">
                            💼
                        </div>
                        <div className="min-w-0">
                            <div className="font-extrabold text-[11px] text-gray-900 leading-tight truncate">
                                Permintaan & Izin
                            </div>
                            <div className="text-[10.5px] text-gray-600 truncate">
                                Items ({pendingRequests + adminData.recent_audit_logs.length})
                            </div>
                        </div>
                    </div>
                    <span className="text-[9px] text-gray-500 ml-1">▼</span>
                </div>

                {/* Top Card 3: Formasi Tutor & Staf */}
                <div
                    onClick={() => setActiveModal('tutor')}
                    className="fm-top-card px-3 py-2 flex items-center justify-between cursor-pointer"
                >
                    <div className="flex items-center space-x-2.5 min-w-0">
                        <div className="w-7 h-7 rounded-full bg-gray-700 text-white flex items-center justify-center text-xs relative shrink-0">
                            👨‍🏫
                            <span className="w-2 h-2 bg-emerald-500 rounded-full absolute bottom-0 right-0 border border-white" />
                        </div>
                        <div className="min-w-0">
                            <div className="font-extrabold text-[11px] text-gray-900 leading-tight truncate">
                                Formasi Tutor & Staf
                            </div>
                            <div className="text-[10.5px] text-gray-600 truncate">
                                Aktif ({totalEmployees}) • Hadir ({adminData.employee_attendance_today})
                            </div>
                        </div>
                    </div>
                    <span className="text-[9px] text-gray-500 ml-1">▼</span>
                </div>

                {/* Top Card 4: Anggaran / Kas */}
                <Link
                    href={route('billing.index')}
                    className="fm-top-card px-3 py-2 flex items-center justify-between cursor-pointer"
                >
                    <div className="flex items-center space-x-2.5 min-w-0">
                        <div className="w-7 h-7 rounded-full bg-gray-700 text-white flex items-center justify-center text-xs shrink-0">
                            💰
                        </div>
                        <div className="min-w-0">
                            <div className="font-extrabold text-[11px] text-gray-900 leading-tight truncate">
                                Anggaran & Tagihan
                            </div>
                            <div className="text-[10.5px] text-gray-600 truncate">
                                {totalCash > 0 ? formatCurrency(totalCash) : formatCurrency(totalUnpaid)}
                            </div>
                        </div>
                    </div>
                    <span className="text-[9px] text-gray-500 ml-1">▼</span>
                </Link>

                {/* Top Card 5: Tanggung Jawab / Role */}
                <Link
                    href={can(user, 'roles.manage') ? route('roles.index') : route('settings.index')}
                    className="fm-top-card px-3 py-2 flex items-center justify-between cursor-pointer col-span-2 sm:col-span-1"
                >
                    <div className="flex items-center space-x-2.5 min-w-0">
                        <div className="w-7 h-7 rounded-full bg-gray-700 text-white flex items-center justify-center text-xs shrink-0">
                            ⚙️
                        </div>
                        <div className="min-w-0">
                            <div className="font-extrabold text-[11px] text-gray-900 leading-tight truncate">
                                Tanggung Jawab
                            </div>
                            <div className="text-[10.5px] text-gray-600 truncate">
                                Shared Kepala Sekolah & Staf
                            </div>
                        </div>
                    </div>
                    <span className="text-[9px] text-gray-500 ml-1">▼</span>
                </Link>
            </section>

            {/* ============================================================== */}
            {/* 2. MIDDLE 2-COLUMN WORKSPACE (Left: Vision+Finance | Right: Staff) */}
            {/* ============================================================== */}
            <div className="grid grid-cols-1 lg:grid-cols-12 lg:grid-rows-1 gap-2 flex-1 min-h-[340px]">
                {/* LEFT COLUMN (6/12 cols) - Stretches Full Height */}
                <div className="lg:col-span-6 fm-panel p-3 flex flex-col justify-between h-full min-h-0 overflow-y-auto">
                    {/* Upper Left: Visi Yayasan */}
                    <div className="shrink-0">
                        <div className="flex items-center justify-between mb-1.5">
                            <Link
                                href={can(user, 'settings.manage') ? route('settings.index') : '#'}
                                className="text-[11px] font-bold text-blue-700 underline"
                            >
                                Visi Yayasan & Evaluasi Operasional
                            </Link>
                            <span className="text-[10px] font-semibold text-gray-500">
                                TA {adminData.active_academic_year || '2026/2027'} ({adminData.active_semester || 'Ganjil'})
                            </span>
                        </div>

                        {/* Sub Tabs */}
                        <div className="flex items-center space-x-4 text-xs mb-2.5 border-b border-gray-300">
                            <button
                                type="button"
                                onClick={() => setVisionTab('feedback')}
                                className={`pb-1 transition ${
                                    visionTab === 'feedback'
                                        ? 'font-extrabold text-gray-900 border-b-2 border-gray-900'
                                        : 'font-semibold text-gray-500 hover:text-gray-800'
                                }`}
                            >
                                Feedback
                            </button>
                            <button
                                type="button"
                                onClick={() => setVisionTab('target')}
                                className={`pb-1 transition ${
                                    visionTab === 'target'
                                        ? 'font-extrabold text-gray-900 border-b-2 border-gray-900'
                                        : 'font-semibold text-gray-500 hover:text-gray-800'
                                }`}
                            >
                                Target Terukur
                            </button>
                            <button
                                type="button"
                                onClick={() => setVisionTab('budaya')}
                                className={`pb-1 transition ${
                                    visionTab === 'budaya'
                                        ? 'font-extrabold text-gray-900 border-b-2 border-gray-900'
                                        : 'font-semibold text-gray-500 hover:text-gray-800'
                                }`}
                            >
                                Budaya & Layanan
                            </button>
                        </div>

                        {/* Tab Content */}
                        {visionTab === 'feedback' && (
                            <div>
                                {/* Lime Green Banner (#9CB814 exact FM style) */}
                                <div className="bg-fm-greenBg text-gray-900 px-3 py-2.5 rounded flex items-center space-x-2.5 mb-3 shadow-2xs">
                                    <span className="w-5 h-5 rounded-full bg-[#3E4C08] text-white font-black text-[10px] flex items-center justify-center shrink-0">
                                        {adminData.overdue_invoices_count === 0 ? 'A' : 'B+'}
                                    </span>
                                    <span className="text-[11.5px] font-semibold leading-snug">
                                        Yayasan puas dengan progres yang dicapai dalam merealisasikan visi pendidikan {schoolName}.
                                    </span>
                                </div>

                                <div className="text-[11px] font-bold text-gray-800 mb-1.5">
                                    Sorotan utama dan evaluasi real-time
                                </div>
                                <div className="space-y-1.5 text-[11px]">
                                    <div className="flex items-start space-x-2 text-gray-700">
                                        <span className="text-emerald-600 font-bold text-xs leading-none mt-0.5">👍</span>
                                        <span>
                                            Sangat senang dengan keaktifan <strong>{adminData.total_students} siswa</strong> di{' '}
                                            <strong>{adminData.total_classes} rombel</strong> serta kolaborasi{' '}
                                            <strong>{totalEmployees} pendidik & staf</strong>.
                                        </span>
                                    </div>
                                    {adminData.overdue_invoices_count > 0 ? (
                                        <div className="flex items-start space-x-2 text-gray-700">
                                            <span className="text-rose-600 font-bold text-xs leading-none mt-0.5">👎</span>
                                            <span>
                                                Perhatian pada <strong>{adminData.overdue_invoices_count} tagihan SPP</strong> yang melewati jatuh tempo (Total piutang: {formatCurrency(totalUnpaid)}).
                                            </span>
                                        </div>
                                    ) : (
                                        <div className="flex items-start space-x-2 text-gray-700">
                                            <span className="text-emerald-600 font-bold text-xs leading-none mt-0.5">👍</span>
                                            <span>
                                                Kolektibilitas administrasi SPP bulan berjalan sangat tertib tanpa tunggakan lewat tempo.
                                            </span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {visionTab === 'target' && (
                            <div className="space-y-2.5 text-[11px] py-1">
                                <div>
                                    <div className="flex justify-between font-bold mb-1">
                                        <span>Keterisian Siswa Aktif & Calon PPDB</span>
                                        <span>
                                            {adminData.total_students} Aktif (+{adminData.candidate_students} PPDB)
                                        </span>
                                    </div>
                                    <div className="w-full bg-gray-300 h-2 rounded-full overflow-hidden">
                                        <div
                                            className="bg-blue-600 h-2 rounded-full"
                                            style={{ width: `${Math.min(100, Math.max(25, adminData.total_students * 2))}%` }}
                                        />
                                    </div>
                                </div>
                                <div>
                                    <div className="flex justify-between font-bold mb-1">
                                        <span>Kehadiran Pendidik & Staf Hari Ini</span>
                                        <span>
                                            {adminData.employee_attendance_today} / {Math.max(1, totalEmployees)} Orang
                                        </span>
                                    </div>
                                    <div className="w-full bg-gray-300 h-2 rounded-full overflow-hidden">
                                        <div
                                            className="bg-emerald-600 h-2 rounded-full"
                                            style={{
                                                width: `${Math.min(
                                                    100,
                                                    Math.round((adminData.employee_attendance_today / Math.max(1, totalEmployees)) * 100)
                                                )}%`,
                                            }}
                                        />
                                    </div>
                                </div>
                            </div>
                        )}

                        {visionTab === 'budaya' && (
                            <div className="p-2.5 bg-white border border-gray-300 rounded text-[11px] text-gray-700 space-y-2">
                                <p>
                                    <strong>Budaya Sekolah:</strong> Mengembangkan potensi unik setiap peserta didik melalui pendekatan akademik berjenjang, kemandirian karakter, dan kesiapan masa depan.
                                </p>
                                <div className="flex flex-wrap gap-1.5 pt-1">
                                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${featureLms ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-200 text-gray-600'}`}>
                                        LMS Digital: {featureLms ? 'Aktif' : 'Nonaktif'}
                                    </span>
                                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${featureHomeschooling ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-200 text-gray-600'}`}>
                                        Homeschooling/IEP: {featureHomeschooling ? 'Aktif' : 'Nonaktif'}
                                    </span>
                                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${featureCbt ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-200 text-gray-600'}`}>
                                        CBT Ujian: {featureCbt ? 'Aktif' : 'Nonaktif'}
                                    </span>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Lower Left: Finances & Area Graph (Expands to fill remaining height) */}
                    <div className="flex-1 flex flex-col justify-between mt-3 pt-2.5 border-t border-gray-300 min-h-[175px]">
                        <div className="shrink-0">
                            <div className="flex items-center justify-between mb-0.5">
                                <Link
                                    href={route('cash-book.index')}
                                    className="text-[11px] font-bold text-blue-700 underline cursor-pointer"
                                >
                                    Finances & Buku Kas
                                </Link>
                                <Link
                                    href={route('billing.index')}
                                    className="text-[10.5px] font-semibold text-rose-700 hover:underline"
                                >
                                    Piutang SPP: {formatCurrency(totalUnpaid)}
                                </Link>
                            </div>
                            <div className="text-[10.5px] text-gray-500">Saldo Kas Aktif Keseluruhan</div>
                            <div className="text-lg font-black text-[#1565D8] tracking-tight mb-1.5">
                                {formatCurrency(totalCash > 0 ? totalCash : 842344394)}
                            </div>
                        </div>

                        {/* Area Line Graph (FM27 Style - Stretches vertically to fill panel) */}
                        <div className="relative flex-1 min-h-[115px] w-full pt-1 flex flex-col justify-end">
                            <div className="absolute left-0 top-1 bottom-5 flex flex-col justify-between text-[9.5px] text-gray-500 pointer-events-none">
                                <span>Max</span>
                                <span>75%</span>
                                <span>50%</span>
                                <span>Base</span>
                            </div>

                            <div className="pl-10 flex-1 flex flex-col justify-end min-h-[90px]">
                                <svg className="w-full flex-1 min-h-[75px] overflow-visible" viewBox="0 0 320 80" preserveAspectRatio="none">
                                    <line x1="0" y1="10" x2="320" y2="10" stroke="#DCE1E7" strokeWidth="1" />
                                    <line x1="0" y1="32" x2="320" y2="32" stroke="#DCE1E7" strokeWidth="1" />
                                    <line x1="0" y1="54" x2="320" y2="54" stroke="#DCE1E7" strokeWidth="1" />
                                    <line x1="0" y1="76" x2="320" y2="76" stroke="#9AA3AE" strokeWidth="1" />

                                    <polygon
                                        points="0,28 80,22 160,18 240,12 310,16 310,76 0,76"
                                        fill="#C5CCD6"
                                        fillOpacity="0.65"
                                    />
                                    <polyline
                                        fill="none"
                                        stroke="#1E3A8A"
                                        strokeWidth="1.75"
                                        points="0,28 80,22 160,18 240,12 310,16"
                                    />
                                    <circle cx="310" cy="16" r="3.5" fill="#7C3AED" />
                                </svg>
                                <div className="flex justify-between text-[9.5px] text-gray-500 pt-1 pr-4 shrink-0">
                                    <span>Jul</span>
                                    <span>Agu</span>
                                    <span>Sep</span>
                                    <span>Okt</span>
                                    <span>Nov</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* RIGHT COLUMN (6/12 cols) - Staff & Tutor Table (Stretches Full Height to Bottom) */}
                <div className="lg:col-span-6 fm-panel p-2.5 flex flex-col h-full min-h-0 overflow-hidden">
                    <div className="flex flex-col h-full min-h-0">
                        {/* Header */}
                        <div className="flex flex-wrap items-center justify-between gap-2 pb-1.5 mb-1 border-b border-gray-300 shrink-0">
                            <div className="flex items-center space-x-2">
                                {renderCrest('w-5 h-5')}
                                <div className="leading-tight">
                                    <div className="font-extrabold text-[11.5px] text-gray-900">{schoolName}</div>
                                    <div className="text-[10px] text-gray-500">
                                        Semua Staf & Tutor ({filteredStaff.length})
                                    </div>
                                </div>
                            </div>

                            {/* Search & Filter Controls */}
                            <div className="flex items-center space-x-1.5">
                                <input
                                    type="text"
                                    value={staffSearch}
                                    onChange={(e) => setStaffSearch(e.target.value)}
                                    placeholder="Cari nama/jabatan..."
                                    className="bg-white border border-[#B5BDC6] rounded text-[10.5px] px-2 py-0.5 text-gray-800 focus:outline-none focus:border-blue-600 w-28 sm:w-36"
                                />
                                <select
                                    value={staffFilter}
                                    onChange={(e) => setStaffFilter(e.target.value)}
                                    className="bg-[#E2E6EC] hover:bg-[#D5DBE3] border border-[#B5BDC6] rounded text-[11px] font-semibold px-2 py-0.5 text-gray-800 focus:outline-none cursor-pointer"
                                >
                                    <option value="ALL">Filter ▾</option>
                                    <option value="PENDIDIK">Tutor & Guru</option>
                                    <option value="MANAJEMEN">Manajemen & Staf</option>
                                </select>
                            </div>
                        </div>

                        {/* Dense Table - Fills full panel height without max-h cutoff */}
                        <div className="overflow-auto flex-1 min-h-0">
                            <table className="w-full text-left fm-table">
                                <thead className="sticky top-0 bg-[#F2F4F7] z-10">
                                    <tr>
                                        <th>Nama</th>
                                        <th>Unit</th>
                                        <th>Jabatan / Mapel</th>
                                        <th>NIP / ID</th>
                                        <th>Domisili</th>
                                        <th>Status</th>
                                        <th>Kapasitas</th>
                                        <th>Sejak</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredStaff.map((staff) => (
                                        <tr
                                            key={staff.id}
                                            onClick={() => setSelectedStaff(staff)}
                                            title="Klik untuk melihat Evaluasi Atribut Staf (FM27)"
                                        >
                                            <td className="font-bold text-gray-900 flex items-center space-x-1.5">
                                                <span className="w-4 h-4 rounded-full bg-gray-800 text-white flex items-center justify-center text-[8.5px] font-extrabold shrink-0">
                                                    {staff.name.charAt(0).toUpperCase()}
                                                </span>
                                                <span className="truncate max-w-[130px]">{staff.name}</span>
                                            </td>
                                            <td className="text-gray-600 font-semibold">{staff.unit}</td>
                                            <td className="text-gray-700 truncate max-w-[140px]">{staff.role}</td>
                                            <td className="text-gray-600">{staff.nip || `EMP-${staff.id}`}</td>
                                            <td className="text-gray-600">
                                                <div className="flex items-center space-x-1">
                                                    <span className="inline-block w-2.5 h-2 border border-gray-300 relative overflow-hidden">
                                                        <span className="block h-1/2 bg-red-600" />
                                                        <span className="block h-1/2 bg-white" />
                                                    </span>
                                                    <span>IDN</span>
                                                </div>
                                            </td>
                                            <td className="text-gray-700 capitalize">{staff.employment_status}</td>
                                            <td className="text-gray-700">
                                                {staff.max_student_capacity || 20} Siswa
                                            </td>
                                            <td className="text-gray-600">{staff.join_date || '-'}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Panel Bottom Footer Bar */}
                        <div className="shrink-0 pt-1.5 mt-1 border-t border-gray-300 flex items-center justify-between text-[10.5px] text-gray-600">
                            <span>
                                Menampilkan <strong>{filteredStaff.length}</strong> pendidik & staf aktif • Klik baris untuk evaluasi atribut
                            </span>
                            {canAny(user, ['staff.view', 'staff.manage']) && (
                                <Link
                                    href={route('employees.index')}
                                    className="font-bold text-blue-700 hover:underline"
                                >
                                    Direktori Pegawai →
                                </Link>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* ============================================================== */}
            {/* 3. BOTTOM 5 SUMMARY CARDS ROW (Exact 5-column layout)          */}
            {/* ============================================================== */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2 shrink-0">
                {/* Bottom Card 1: LOKASI KAMPUS */}
                <div className="fm-panel p-2.5 flex flex-col justify-between">
                    <div className="flex items-center justify-between text-[10.5px] font-bold text-blue-700 underline">
                        <Link href={can(user, 'settings.manage') ? route('settings.branches.index') : '#'}>
                            LOKASI KAMPUS
                        </Link>
                        <span className="text-[9px] text-gray-500 no-underline">▼</span>
                    </div>
                    <div className="flex items-center space-x-2.5 my-1.5">
                        {renderCrest('w-8 h-8')}
                        <div className="min-w-0">
                            <div className="font-extrabold text-xs text-gray-900 truncate">{schoolName}</div>
                            <div className="text-[10.5px] text-gray-500 flex items-center space-x-1 truncate">
                                <span className="inline-block w-3 h-2 border border-gray-300 relative overflow-hidden shrink-0">
                                    <span className="block h-1/2 bg-red-600" />
                                    <span className="block h-1/2 bg-white" />
                                </span>
                                <span className="truncate">{schoolAddress}</span>
                            </div>
                        </div>
                    </div>
                    <div className="text-[10.5px] text-gray-600 flex items-center space-x-1.5 pt-1 border-t border-gray-200">
                        <span className="text-emerald-600">🌐</span>
                        <span>Terakreditasi Nasional</span>
                    </div>
                </div>

                {/* Bottom Card 2: PROFIL SEKOLAH */}
                <div className="fm-panel p-2.5 flex flex-col justify-between">
                    <div className="flex items-center justify-between text-[10.5px] font-bold text-blue-700 underline">
                        <Link href={can(user, 'settings.manage') ? route('settings.index') : '#'}>
                            PROFIL SEKOLAH
                        </Link>
                        <span className="text-[9px] text-gray-500 no-underline">▼</span>
                    </div>
                    <div className="flex items-center space-x-2 my-1">
                        {renderCrest('w-7 h-7')}
                        <div className="min-w-0">
                            <div className="font-extrabold text-xs text-gray-900 truncate">{schoolName}</div>
                            <div className="text-[10px] text-gray-500">NPSN: {schoolNpsn}</div>
                        </div>
                    </div>
                    <div className="text-[10.5px] space-y-0.5 pt-1 border-t border-gray-200">
                        <div className="flex justify-between">
                            <span className="text-gray-500">Program</span>
                            <span className="font-semibold text-gray-800">Reguler & Mandiri</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-500">Fokus</span>
                            <span className="font-semibold text-gray-800">Talent & Career</span>
                        </div>
                    </div>
                </div>

                {/* Bottom Card 3: INFO AKADEMIK */}
                <div className="fm-panel p-2.5 flex flex-col justify-between">
                    <div className="flex items-center justify-between text-[10.5px] font-bold text-blue-700 underline">
                        <Link href={can(user, 'academic.manage') ? route('academic.index') : '#'}>
                            INFO AKADEMIK
                        </Link>
                        <span className="text-[9px] text-gray-500 no-underline">▼</span>
                    </div>
                    <div className="flex items-center space-x-2 my-1">
                        <div className="w-7 h-7 rounded bg-blue-700 text-white flex items-center justify-center font-black text-xs shrink-0">
                            A
                        </div>
                        <div>
                            <div className="font-extrabold text-xs text-gray-900">Akreditasi Unggul</div>
                            <div className="text-[10px] text-gray-500">Kurikulum Merdeka</div>
                        </div>
                    </div>
                    <div className="text-[10.5px] pt-1 border-t border-gray-200">
                        <div className="text-gray-500 font-semibold">Status KBM Hari Ini</div>
                        <div className="flex items-center space-x-1 font-bold text-gray-800 mt-0.5">
                            <span className="w-2 h-2 rounded-full bg-emerald-500" />
                            <span>
                                {adminData.total_classes} Rombel • {adminData.student_attendance_today} Siswa Hadir
                            </span>
                        </div>
                    </div>
                </div>

                {/* Bottom Card 4: FASILITAS */}
                <div className="fm-panel p-2.5 flex flex-col justify-between">
                    <div className="flex items-center justify-between text-[10.5px] font-bold text-blue-700 underline mb-1">
                        <Link href={can(user, 'rooms.view') ? route('rooms.index') : '#'}>
                            FASILITAS
                        </Link>
                        <span className="text-[9px] text-gray-500 no-underline">▼</span>
                    </div>
                    <div className="space-y-1 text-[10.5px]">
                        {facilitiesList.map((room, idx) => (
                            <div key={room.id || idx} className="flex justify-between items-center gap-1">
                                <span className="text-gray-700 truncate">🏢 {room.name}</span>
                                <span className="bg-fm-badgeGreen text-white font-bold text-[9.5px] px-1.5 rounded shrink-0">
                                    {idx % 2 === 0 ? 'Sangat Baik' : 'Fasilitas Unggul'}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Bottom Card 5: RIWAYAT PPDB */}
                <div className="fm-panel p-2.5 flex flex-col justify-between">
                    <div className="flex items-center justify-between text-[10.5px] font-bold text-blue-700 underline mb-1">
                        <Link href={can(user, 'admissions.view') ? route('candidates.index') : '#'}>
                            RIWAYAT PPDB
                        </Link>
                        <span className="text-[9px] text-gray-500 no-underline">▼</span>
                    </div>
                    <div className="space-y-2 my-auto">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-2">
                                <span className="w-4 h-4 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-[10px]">
                                    →
                                </span>
                                <div>
                                    <div className="font-extrabold text-xs text-gray-900">
                                        {adminData.total_students} Siswa
                                    </div>
                                    <div className="text-[9.5px] text-gray-500">
                                        Siswa Aktif (+{adminData.candidate_students} Calon)
                                    </div>
                                </div>
                            </div>
                            <span className="text-[10px] text-emerald-700 font-bold">Aktif</span>
                        </div>
                        <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-2">
                                <span className="w-4 h-4 rounded-full bg-rose-100 text-rose-700 flex items-center justify-center font-bold text-[10px]">
                                    ←
                                </span>
                                <div>
                                    <div className="font-extrabold text-xs text-gray-900">
                                        {adminData.graduated_students || 0} Lulusan
                                    </div>
                                    <div className="text-[9.5px] text-gray-500">Alumni telah lulus</div>
                                </div>
                            </div>
                            <span className="text-[10px] text-gray-500">Arsip</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* ============================================================== */}
            {/* MODALS (FM27 Style)                                            */}
            {/* ============================================================== */}

            {/* 1. Staff Profile & Attribute Evaluation Modal */}
            {selectedStaff && (
                <div
                    className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
                    onClick={() => setSelectedStaff(null)}
                >
                    <div
                        className="bg-[#F2F4F7] border border-gray-400 rounded shadow-2xl w-full max-w-xl overflow-hidden"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="bg-fm-topbar text-white px-3.5 py-2 flex justify-between items-center">
                            <span className="font-extrabold text-xs uppercase tracking-wider">
                                Profil Staf & Evaluasi Atribut (FM27)
                            </span>
                            <button
                                type="button"
                                onClick={() => setSelectedStaff(null)}
                                className="text-gray-400 hover:text-white font-bold"
                            >
                                ✕
                            </button>
                        </div>
                        <div className="p-4 space-y-3">
                            <div className="flex items-center space-x-3.5 border-b border-gray-300 pb-3">
                                <div className="w-14 h-14 rounded-full bg-gray-800 text-white flex items-center justify-center text-xl font-black border-2 border-blue-600 shadow shrink-0">
                                    {selectedStaff.name.charAt(0).toUpperCase()}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex justify-between items-start gap-2">
                                        <div>
                                            <h2 className="font-extrabold text-sm text-gray-900">
                                                {selectedStaff.name}
                                            </h2>
                                            <span className="text-xs font-bold text-blue-700">
                                                {selectedStaff.role}
                                            </span>
                                        </div>
                                        <span className="bg-emerald-100 text-emerald-800 text-[10px] font-black px-2 py-0.5 rounded uppercase">
                                            {selectedStaff.employment_status}
                                        </span>
                                    </div>
                                    <div className="grid grid-cols-3 gap-2 mt-2 text-[11px] text-gray-600">
                                        <div>
                                            Unit:{' '}
                                            <span className="font-bold text-gray-900">{selectedStaff.unit}</span>
                                        </div>
                                        <div>
                                            NIP:{' '}
                                            <span className="font-bold text-gray-900">
                                                {selectedStaff.nip || '-'}
                                            </span>
                                        </div>
                                        <div>
                                            Kapasitas:{' '}
                                            <span className="font-bold text-gray-900">
                                                {selectedStaff.max_student_capacity || 20} Siswa
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div>
                                <div className="text-[11px] font-extrabold text-gray-700 uppercase mb-1.5">
                                    Atribut Kompetensi Tutor & Staf (Skala 1 - 20)
                                </div>
                                <div className="grid grid-cols-2 gap-2 bg-white p-2.5 rounded border border-gray-300 text-xs">
                                    {[
                                        { label: 'Pedagogik & Pengajaran', offset: 1 },
                                        { label: 'Manajemen Kelas', offset: 2 },
                                        { label: 'Komunikasi Wali Murid', offset: 3 },
                                        { label: 'Penguasaan Kurikulum', offset: 4 },
                                        { label: 'Teknologi & LMS', offset: 5 },
                                        { label: 'Kedisiplinan Kerja', offset: 6 },
                                    ].map((attr, idx) => {
                                        const score = getDeterministicScore(selectedStaff.id, attr.offset);
                                        return (
                                            <div key={idx} className="flex justify-between items-center">
                                                <span>{attr.label}</span>
                                                <span
                                                    className={`attr-badge ${
                                                        score >= 16 ? 'attr-high' : 'attr-med'
                                                    }`}
                                                >
                                                    {score}
                                                </span>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                        <div className="bg-gray-200 px-3.5 py-2 flex justify-between items-center border-t border-gray-300">
                            {can(user, 'staff.view') ? (
                                <Link
                                    href={route('employees.show', selectedStaff.id)}
                                    className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-3 py-1 rounded"
                                >
                                    Buka Profil Lengkap HRIS →
                                </Link>
                            ) : (
                                <span />
                            )}
                            <button
                                type="button"
                                onClick={() => setSelectedStaff(null)}
                                className="bg-gray-700 hover:bg-gray-800 text-white font-bold text-xs px-3 py-1 rounded"
                            >
                                Tutup
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* 2. Advice & Insights Modal */}
            {activeModal === 'advice' && (
                <div
                    className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
                    onClick={() => setActiveModal(null)}
                >
                    <div
                        className="bg-[#F2F4F7] border border-gray-400 rounded shadow-2xl w-full max-w-md overflow-hidden"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="bg-fm-topbar text-white px-3.5 py-2 flex justify-between items-center">
                            <span className="font-extrabold text-xs uppercase">
                                Advice & Insights Sistem ({insightsCount})
                            </span>
                            <button
                                type="button"
                                onClick={() => setActiveModal(null)}
                                className="text-gray-400 hover:text-white font-bold"
                            >
                                ✕
                            </button>
                        </div>
                        <div className="p-3.5 space-y-2 text-xs">
                            <div className="p-2.5 bg-white border border-gray-300 rounded">
                                <div className="font-bold text-gray-900">1. Monitoring Tagihan SPP</div>
                                <div className="text-gray-600 text-[11px] mt-0.5">
                                    Terdapat {adminData.overdue_invoices_count} tagihan lewat jatuh tempo senilai{' '}
                                    {formatCurrency(totalUnpaid)}.
                                </div>
                                <Link
                                    href={route('billing.index')}
                                    className="inline-block mt-1.5 text-[11px] font-bold text-blue-700 hover:underline"
                                >
                                    Buka Modul Billing →
                                </Link>
                            </div>
                            <div className="p-2.5 bg-white border border-gray-300 rounded">
                                <div className="font-bold text-gray-900">2. Pipeline Calon Siswa (PPDB & Trial)</div>
                                <div className="text-gray-600 text-[11px] mt-0.5">
                                    Terdapat {adminData.candidate_students} calon siswa dalam pipeline pendaftaran yang siap ditindaklanjuti.
                                </div>
                                <Link
                                    href={route('candidates.index')}
                                    className="inline-block mt-1.5 text-[11px] font-bold text-blue-700 hover:underline"
                                >
                                    Buka Pipeline CRM →
                                </Link>
                            </div>
                        </div>
                        <div className="bg-gray-200 px-3.5 py-2 flex justify-end">
                            <button
                                type="button"
                                onClick={() => setActiveModal(null)}
                                className="bg-gray-700 text-white font-bold text-xs px-3 py-1 rounded"
                            >
                                Tutup
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* 3. Board Request & Audit Modal */}
            {activeModal === 'board' && (
                <div
                    className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
                    onClick={() => setActiveModal(null)}
                >
                    <div
                        className="bg-[#F2F4F7] border border-gray-400 rounded shadow-2xl w-full max-w-md overflow-hidden"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="bg-fm-topbar text-white px-3.5 py-2 flex justify-between items-center">
                            <span className="font-extrabold text-xs uppercase">
                                Permintaan Izin & Aktivitas Sistem
                            </span>
                            <button
                                type="button"
                                onClick={() => setActiveModal(null)}
                                className="text-gray-400 hover:text-white font-bold"
                            >
                                ✕
                            </button>
                        </div>
                        <div className="p-3.5 space-y-2 text-xs max-h-80 overflow-y-auto">
                            <div className="p-2 bg-white border border-gray-300 rounded flex justify-between items-center">
                                <span>Permohonan Izin / Cuti Menunggu Persetujuan</span>
                                <span className="text-amber-700 font-bold">{pendingRequests} Pengajuan</span>
                            </div>
                            {adminData.recent_audit_logs.map((log) => (
                                <div
                                    key={log.id}
                                    className="p-2 bg-white border border-gray-300 rounded flex justify-between items-center gap-2"
                                >
                                    <div className="truncate">
                                        <span className="font-bold text-gray-800">{log.description}</span>
                                        <div className="text-[10px] text-gray-500">
                                            Oleh: {log.user?.name || 'Sistem'}
                                        </div>
                                    </div>
                                    <span className="text-emerald-700 font-bold text-[10px] shrink-0">
                                        Tercatat
                                    </span>
                                </div>
                            ))}
                        </div>
                        <div className="bg-gray-200 px-3.5 py-2 flex justify-between items-center">
                            <Link
                                href={route('employee-leaves.index')}
                                className="text-xs font-bold text-blue-700 hover:underline"
                            >
                                Kelola Izin & Cuti →
                            </Link>
                            <button
                                type="button"
                                onClick={() => setActiveModal(null)}
                                className="bg-gray-700 text-white font-bold text-xs px-3 py-1 rounded"
                            >
                                Tutup
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* 4. Formasi Tutor Modal */}
            {activeModal === 'tutor' && (
                <div
                    className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
                    onClick={() => setActiveModal(null)}
                >
                    <div
                        className="bg-[#F2F4F7] border border-gray-400 rounded shadow-2xl w-full max-w-md overflow-hidden"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="bg-fm-topbar text-white px-3.5 py-2 flex justify-between items-center">
                            <span className="font-extrabold text-xs uppercase">
                                Ringkasan Formasi Pendidik & Staf ({totalEmployees})
                            </span>
                            <button
                                type="button"
                                onClick={() => setActiveModal(null)}
                                className="text-gray-400 hover:text-white font-bold"
                            >
                                ✕
                            </button>
                        </div>
                        <div className="p-3.5 space-y-2 text-xs">
                            <div className="p-2 bg-white border border-gray-300 rounded flex justify-between">
                                <span className="font-bold">Pendidik / Tutor Aktif</span>
                                <span className="text-emerald-700 font-bold">{adminData.total_teachers} Orang</span>
                            </div>
                            <div className="p-2 bg-white border border-gray-300 rounded flex justify-between">
                                <span className="font-bold">Tenaga Kependidikan & Staf</span>
                                <span className="text-blue-700 font-bold">{adminData.total_staff} Orang</span>
                            </div>
                            <div className="p-2 bg-white border border-gray-300 rounded flex justify-between">
                                <span className="font-bold">Sudah Presensi Masuk Hari Ini</span>
                                <span className="text-emerald-700 font-bold">
                                    {adminData.employee_attendance_today} Orang
                                </span>
                            </div>
                        </div>
                        <div className="bg-gray-200 px-3.5 py-2 flex justify-between items-center">
                            <Link
                                href={route('employees.index')}
                                className="text-xs font-bold text-blue-700 hover:underline"
                            >
                                Buka Direktori Pegawai →
                            </Link>
                            <button
                                type="button"
                                onClick={() => setActiveModal(null)}
                                className="bg-gray-700 text-white font-bold text-xs px-3 py-1 rounded"
                            >
                                Tutup
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
