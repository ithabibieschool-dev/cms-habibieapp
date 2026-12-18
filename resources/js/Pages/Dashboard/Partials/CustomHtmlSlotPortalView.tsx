import { can } from '@/Utils/authorization';
import { sanitizeHtml } from '@/Utils/sanitizeHtml';
import { Link } from '@inertiajs/react';
import React, { useMemo, useState } from 'react';
import { AdminStats } from './AdminDashboardView';
import AdminQuickModules from './AdminQuickModules';
import { FmFacilityItem, FmStaffItem } from './Fm27AdminPortalView';

interface CustomHtmlSlotPortalViewProps {
    user: any;
    portalHtml?: string | null;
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
    formatCurrency: (amount: number) => string;
    roleSwitcherNode?: React.ReactNode;
}

export default function CustomHtmlSlotPortalView({
    user,
    portalHtml,
    adminData,
    schoolName,
    schoolNpsn,
    schoolAddress,
    formatCurrency,
    roleSwitcherNode,
}: CustomHtmlSlotPortalViewProps) {
    const [staffSearch, setStaffSearch] = useState('');
    const [selectedStaff, setSelectedStaff] = useState<FmStaffItem | null>(null);

    const totalEmployees = adminData.total_teachers + adminData.total_staff;
    const totalCash = adminData.total_cash_balance || 0;
    const totalUnpaid = adminData.total_unpaid_amount || 0;

    const processedHtml = useMemo(() => {
        const raw =
            portalHtml ||
            `<div class="space-y-4">
                [slot:quick-modules]
                [slot:kpi-cards]
                <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    [slot:vision-panel]
                    [slot:staff-table]
                </div>
                <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    [slot:attendance-today]
                    [slot:audit-logs]
                </div>
            </div>`;

        return raw
            .replace(/\{\{school_name\}\}/g, schoolName)
            .replace(/\{\{school_npsn\}\}/g, String(schoolNpsn))
            .replace(/\{\{school_address\}\}/g, schoolAddress)
            .replace(/\{\{total_students\}\}/g, String(adminData.total_students))
            .replace(/\{\{candidate_students\}\}/g, String(adminData.candidate_students))
            .replace(/\{\{graduated_students\}\}/g, String(adminData.graduated_students || 0))
            .replace(/\{\{total_teachers\}\}/g, String(adminData.total_teachers))
            .replace(/\{\{total_staff\}\}/g, String(adminData.total_staff))
            .replace(/\{\{total_employees\}\}/g, String(totalEmployees))
            .replace(/\{\{total_classes\}\}/g, String(adminData.total_classes))
            .replace(/\{\{total_cash_balance\}\}/g, formatCurrency(totalCash))
            .replace(/\{\{total_unpaid_amount\}\}/g, formatCurrency(totalUnpaid))
            .replace(/\{\{overdue_invoices_count\}\}/g, String(adminData.overdue_invoices_count))
            .replace(/\{\{employee_attendance_today\}\}/g, String(adminData.employee_attendance_today))
            .replace(/\{\{student_attendance_today\}\}/g, String(adminData.student_attendance_today))
            .replace(/\{\{active_academic_year\}\}/g, adminData.active_academic_year || '2026/2027')
            .replace(/\{\{active_semester\}\}/g, adminData.active_semester || 'Ganjil');
    }, [portalHtml, schoolName, schoolNpsn, schoolAddress, adminData, totalEmployees, totalCash, totalUnpaid, formatCurrency]);

    const staffList = adminData.staff_list || [];
    const filteredStaff = staffList.filter(
        (s) =>
            !staffSearch.trim() ||
            s.name.toLowerCase().includes(staffSearch.toLowerCase()) ||
            s.role.toLowerCase().includes(staffSearch.toLowerCase())
    );

    const renderSlot = (slotKey: string, idx: number) => {
        switch (slotKey) {
            case '[slot:role-switcher]':
                return <div key={idx}>{roleSwitcherNode}</div>;

            case '[slot:quick-modules]':
                return <AdminQuickModules key={idx} user={user} adminData={adminData} />;

            case '[slot:kpi-cards]':
                return (
                    <div key={idx} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
                            <div className="text-xs text-slate-500">Siswa Aktif & PPDB</div>
                            <div className="text-xl font-extrabold text-slate-900 mt-1">
                                {adminData.total_students}{' '}
                                <span className="text-xs font-semibold text-amber-600">
                                    (+{adminData.candidate_students} Calon)
                                </span>
                            </div>
                        </div>
                        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
                            <div className="text-xs text-slate-500">Pendidik & Staf</div>
                            <div className="text-xl font-extrabold text-slate-900 mt-1">
                                {totalEmployees}{' '}
                                <span className="text-xs font-normal text-slate-500">
                                    ({adminData.total_teachers} Guru, {adminData.total_staff} Staf)
                                </span>
                            </div>
                        </div>
                        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
                            <div className="text-xs text-slate-500">Rombongan Belajar</div>
                            <div className="text-xl font-extrabold text-slate-900 mt-1">
                                {adminData.total_classes} Kelas
                            </div>
                        </div>
                        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
                            <div className="text-xs text-slate-500">Piutang SPP</div>
                            <div className="text-lg font-extrabold text-rose-600 mt-1">
                                {formatCurrency(totalUnpaid)}
                            </div>
                        </div>
                    </div>
                );

            case '[slot:vision-panel]':
                return (
                    <div key={idx} className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs space-y-2.5">
                        <div className="text-xs font-extrabold text-indigo-700 uppercase">
                            Visi Yayasan & Evaluasi Operasional
                        </div>
                        <div className="bg-[#9CB814] text-slate-900 px-3 py-2 rounded-lg text-xs font-semibold">
                            Yayasan puas dengan progres operasional {schoolName} pada TA{' '}
                            {adminData.active_academic_year || '2026/2027'}.
                        </div>
                        <div className="text-xs text-slate-700 space-y-1">
                            <div>
                                👍 <strong>{adminData.total_students} siswa aktif</strong> belajar di{' '}
                                <strong>{adminData.total_classes} rombel</strong>.
                            </div>
                            <div>
                                {adminData.overdue_invoices_count > 0
                                    ? `👎 Perhatian pada ${adminData.overdue_invoices_count} tagihan SPP lewat jatuh tempo.`
                                    : '👍 Kolektibilitas SPP bulan berjalan terkendali.'}
                            </div>
                        </div>
                    </div>
                );

            case '[slot:finance-chart]':
                return (
                    <div key={idx} className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-extrabold text-slate-800 uppercase">
                                Ringkasan Kas & Finansial
                            </span>
                            <Link href={route('cash-book.index')} className="text-xs font-bold text-indigo-600 hover:underline">
                                Buku Kas →
                            </Link>
                        </div>
                        <div className="text-xl font-black text-blue-700 font-mono mt-1">
                            {formatCurrency(totalCash > 0 ? totalCash : 842344394)}
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                            Piutang SPP Berjalan: {formatCurrency(totalUnpaid)}
                        </p>
                    </div>
                );

            case '[slot:staff-table]':
                return (
                    <div key={idx} className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
                        <div className="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-slate-200">
                            <div>
                                <h3 className="text-xs font-extrabold text-slate-900 uppercase">
                                    Direktori Staf & Tutor ({filteredStaff.length})
                                </h3>
                            </div>
                            <input
                                type="text"
                                value={staffSearch}
                                onChange={(e) => setStaffSearch(e.target.value)}
                                placeholder="Cari staf/tutor..."
                                className="rounded-lg border-slate-300 text-xs px-2.5 py-1 w-36"
                            />
                        </div>
                        <div className="overflow-x-auto max-h-72">
                            <table className="w-full text-left text-xs">
                                <thead>
                                    <tr className="border-b border-slate-200 text-slate-500">
                                        <th className="py-1.5 px-2">Nama</th>
                                        <th className="py-1.5 px-2">Unit</th>
                                        <th className="py-1.5 px-2">Jabatan</th>
                                        <th className="py-1.5 px-2">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {filteredStaff.map((s) => (
                                        <tr
                                            key={s.id}
                                            onClick={() => setSelectedStaff(s)}
                                            className="hover:bg-slate-50 cursor-pointer"
                                        >
                                            <td className="py-1.5 px-2 font-bold text-slate-900">{s.name}</td>
                                            <td className="py-1.5 px-2 text-slate-600">{s.unit}</td>
                                            <td className="py-1.5 px-2 text-slate-700">{s.role}</td>
                                            <td className="py-1.5 px-2 text-emerald-700 font-semibold">
                                                {s.employment_status}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                );

            case '[slot:attendance-today]':
                return (
                    <div key={idx} className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
                        <h3 className="text-xs font-extrabold text-slate-900 uppercase mb-2">
                            Presensi Hari Ini
                        </h3>
                        <div className="grid grid-cols-2 gap-3 text-xs">
                            <div className="p-3 rounded-lg bg-blue-50 border border-blue-100">
                                <div className="text-slate-600">Pendidik & Staf</div>
                                <div className="text-lg font-extrabold text-blue-700 mt-0.5">
                                    {adminData.employee_attendance_today} Hadir
                                </div>
                            </div>
                            <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-100">
                                <div className="text-slate-600">Siswa Masuk</div>
                                <div className="text-lg font-extrabold text-emerald-700 mt-0.5">
                                    {adminData.student_attendance_today} Siswa
                                </div>
                            </div>
                        </div>
                    </div>
                );

            case '[slot:facilities-list]':
                return (
                    <div key={idx} className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
                        <h3 className="text-xs font-extrabold text-slate-900 uppercase mb-2">
                            Fasilitas & Ruangan
                        </h3>
                        <div className="space-y-1.5 text-xs">
                            {(adminData.facilities || []).map((f) => (
                                <div key={f.id} className="flex justify-between items-center">
                                    <span className="font-semibold text-slate-800">{f.name}</span>
                                    <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                                        Aktif ({f.capacity || 25} Kursi)
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                );

            case '[slot:audit-logs]':
                return (
                    <div key={idx} className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
                        <div className="flex items-center justify-between mb-2">
                            <h3 className="text-xs font-extrabold text-slate-900 uppercase">
                                Log Aktivitas Terkini
                            </h3>
                            {can(user, 'audit_logs.view') && (
                                <Link href={route('audit-logs.index')} className="text-xs font-bold text-indigo-600">
                                    Semua →
                                </Link>
                            )}
                        </div>
                        <div className="divide-y divide-slate-100 text-xs">
                            {adminData.recent_audit_logs.map((log) => (
                                <div key={log.id} className="py-1.5 flex justify-between gap-2">
                                    <span className="font-medium text-slate-800 truncate">{log.description}</span>
                                    <span className="text-slate-400 shrink-0">{log.user?.name || 'Sistem'}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                );

            default:
                return null;
        }
    };

    const slotRegex =
        /(\[slot:(?:role-switcher|quick-modules|kpi-cards|vision-panel|finance-chart|staff-table|attendance-today|facilities-list|audit-logs)\])/g;
    const segments = processedHtml.split(slotRegex);

    return (
        <div className="space-y-4">
            {segments.map((segment, idx) => {
                if (segment.startsWith('[slot:') && segment.endsWith(']')) {
                    return renderSlot(segment, idx);
                }
                if (!segment.trim()) {
                    return null;
                }
                return <div key={idx} className="contents" dangerouslySetInnerHTML={{ __html: sanitizeHtml(segment) }} />;
            })}

            {selectedStaff && (
                <div
                    className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
                    onClick={() => setSelectedStaff(null)}
                >
                    <div
                        className="bg-white rounded-xl shadow-xl border border-slate-300 max-w-md w-full p-4 space-y-3"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex justify-between items-center border-b border-slate-200 pb-2">
                            <h3 className="text-sm font-extrabold text-slate-900">{selectedStaff.name}</h3>
                            <button
                                type="button"
                                onClick={() => setSelectedStaff(null)}
                                className="text-slate-400 hover:text-slate-700 font-bold"
                            >
                                ✕
                            </button>
                        </div>
                        <div className="text-xs text-slate-600 space-y-1">
                            <div>
                                Jabatan: <strong className="text-slate-900">{selectedStaff.role}</strong>
                            </div>
                            <div>
                                Unit: <strong className="text-slate-900">{selectedStaff.unit}</strong>
                            </div>
                            <div>
                                Status: <strong className="text-emerald-700">{selectedStaff.employment_status}</strong>
                            </div>
                        </div>
                        <div className="flex justify-end pt-2">
                            <button
                                type="button"
                                onClick={() => setSelectedStaff(null)}
                                className="px-3 py-1.5 rounded-lg bg-slate-800 text-white text-xs font-bold"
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
