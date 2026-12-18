import Pagination from '@/Components/Pagination';
import SecondaryButton from '@/Components/SecondaryButton';
import React from 'react';

interface EmployeeItem {
    id: number;
    name: string;
    nip: string | null;
    type: string;
}

export interface EmployeeLeaveItem {
    id: number;
    employee_id: number;
    leave_type: string;
    leave_type_label: string;
    start_date: string;
    end_date: string;
    total_days: number;
    reason: string;
    attachment_path: string | null;
    substitute_teacher_id: number | null;
    substitute_notes: string | null;
    status: 'menunggu_persetujuan' | 'disetujui' | 'ditolak' | 'dibatalkan';
    status_label: string;
    approved_by_id: number | null;
    approved_at: string | null;
    rejection_reason: string | null;
    created_at: string;
    employee?: EmployeeItem;
    substitute_teacher?: EmployeeItem | null;
    approver?: { id: number; name: string } | null;
}

interface Props {
    leaves: {
        data: EmployeeLeaveItem[];
        current_page: number;
        last_page: number;
        total: number;
        links: Array<{ url: string | null; label: string; active: boolean }>;
    };
    canManage: boolean;
    onOpenDetail: (item: EmployeeLeaveItem) => void;
    onApprove: (id: number) => void;
    onOpenReject: (item: EmployeeLeaveItem) => void;
}

export default function LeaveTable({
    leaves,
    canManage,
    onOpenDetail,
    onApprove,
    onOpenReject,
}: Props) {
    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'disetujui':
                return (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-0.5 text-[10px] font-bold">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
                        Disetujui
                    </span>
                );
            case 'menunggu_persetujuan':
                return (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 px-2.5 py-0.5 text-[10px] font-bold animate-pulse">
                        <span className="h-1.5 w-1.5 rounded-full bg-amber-500"></span>
                        Menunggu Review
                    </span>
                );
            case 'ditolak':
                return (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 px-2.5 py-0.5 text-[10px] font-bold">
                        <span className="h-1.5 w-1.5 rounded-full bg-rose-500"></span>
                        Ditolak
                    </span>
                );
            case 'dibatalkan':
            default:
                return (
                    <span className="inline-flex items-center rounded-full bg-slate-100 text-slate-500 border border-slate-200 px-2.5 py-0.5 text-[10px] font-bold">
                        Dibatalkan
                    </span>
                );
        }
    };

    const getTypeBadge = (type: string, label: string) => {
        switch (type) {
            case 'cuti_tahunan':
                return (
                    <span className="rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-100 px-2 py-0.5 text-[10px] font-bold">
                        🏖️ {label}
                    </span>
                );
            case 'sakit':
                return (
                    <span className="rounded-lg bg-purple-50 text-purple-700 border border-purple-100 px-2 py-0.5 text-[10px] font-bold">
                        🏥 {label}
                    </span>
                );
            case 'izin_penting':
                return (
                    <span className="rounded-lg bg-blue-50 text-blue-700 border border-blue-100 px-2 py-0.5 text-[10px] font-bold">
                        📄 {label}
                    </span>
                );
            case 'cuti_melahirkan':
                return (
                    <span className="rounded-lg bg-pink-50 text-pink-700 border border-pink-100 px-2 py-0.5 text-[10px] font-bold">
                        👶 {label}
                    </span>
                );
            case 'dinas_luar':
                return (
                    <span className="rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-100 px-2 py-0.5 text-[10px] font-bold">
                        🚗 {label}
                    </span>
                );
            default:
                return (
                    <span className="rounded-lg bg-slate-100 text-slate-700 border border-slate-200 px-2 py-0.5 text-[10px] font-bold">
                        {label}
                    </span>
                );
        }
    };

    const formatDateRange = (start: string, end: string) => {
        const s = new Date(start).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
        const e = new Date(end).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
        return `${s} - ${e}`;
    };

    return (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
            {leaves.data.length === 0 ? (
                <div className="py-16 text-center">
                    <div className="mx-auto w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center text-xl mb-3">
                        🏖️
                    </div>
                    <h4 className="text-sm font-bold text-slate-800">
                        Tidak ada riwayat cuti / izin
                    </h4>
                    <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                        Belum ada permohonan yang sesuai dengan filter pencarian atau status terpilih.
                    </p>
                </div>
            ) : (
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                        <thead className="border-b border-slate-200 bg-slate-50/80 text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
                            <tr>
                                <th className="py-3.5 pl-4 pr-3 min-w-[200px]">Pegawai Pemohon</th>
                                <th className="py-3.5 px-3 min-w-[140px]">Jenis Cuti</th>
                                <th className="py-3.5 px-3 min-w-[180px]">Periode & Durasi</th>
                                <th className="py-3.5 px-3 min-w-[180px]">Alasan & Pengganti</th>
                                <th className="py-3.5 px-3 text-center min-w-[120px]">Status</th>
                                <th className="py-3.5 pr-4 text-right min-w-[130px]">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {leaves.data.map((item) => {
                                const initials = (item.employee?.name || 'P')
                                    .split(' ')
                                    .map((n) => n[0])
                                    .slice(0, 2)
                                    .join('')
                                    .toUpperCase();

                                return (
                                    <tr key={item.id} className="transition hover:bg-slate-50/70">
                                        {/* Pegawai Info */}
                                        <td className="py-3.5 pl-4 pr-3">
                                            <div className="flex items-center gap-3">
                                                <div className="w-9 h-9 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-xs shrink-0 shadow-2xs">
                                                    {initials}
                                                </div>
                                                <div>
                                                    <h4 className="font-bold text-slate-900 leading-tight">
                                                        {item.employee?.name || 'Pegawai'}
                                                    </h4>
                                                    <p className="text-[10px] text-slate-400 font-mono mt-0.5">
                                                        {item.employee?.nip ? `NIP: ${item.employee.nip}` : 'Non-NIP'}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>

                                        {/* Jenis Cuti */}
                                        <td className="py-3.5 px-3">
                                            {getTypeBadge(item.leave_type, item.leave_type_label)}
                                        </td>

                                        {/* Periode & Durasi */}
                                        <td className="py-3.5 px-3">
                                            <div className="flex flex-col gap-0.5">
                                                <span className="font-bold text-slate-800">
                                                    {formatDateRange(item.start_date, item.end_date)}
                                                </span>
                                                <span className="text-[10px] font-semibold text-slate-500">
                                                    Durasi: <strong className="text-indigo-600">{item.total_days} Hari Kerja</strong>
                                                </span>
                                            </div>
                                        </td>

                                        {/* Alasan & Guru Pengganti */}
                                        <td className="py-3.5 px-3 max-w-xs">
                                            <p className="truncate text-slate-700" title={item.reason}>
                                                {item.reason}
                                            </p>
                                            {item.substitute_teacher && (
                                                <p className="text-[10px] text-slate-500 mt-0.5 flex items-center gap-1">
                                                    <span className="text-indigo-600">🔄 Inval:</span> {item.substitute_teacher.name}
                                                </p>
                                            )}
                                        </td>

                                        {/* Status Badge */}
                                        <td className="py-3.5 px-3 text-center">
                                            {getStatusBadge(item.status)}
                                        </td>

                                        {/* Aksi Button */}
                                        <td className="py-3.5 pr-4 text-right">
                                            <div className="flex items-center justify-end gap-1.5">
                                                {canManage && item.status === 'menunggu_persetujuan' && (
                                                    <>
                                                        <button
                                                            type="button"
                                                            onClick={() => onApprove(item.id)}
                                                            className="p-1.5 rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition shadow-2xs"
                                                            title="Setujui Cuti"
                                                        >
                                                            ✓
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => onOpenReject(item)}
                                                            className="p-1.5 rounded-lg border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 transition shadow-2xs"
                                                            title="Tolak Cuti"
                                                        >
                                                            ✕
                                                        </button>
                                                    </>
                                                )}
                                                <SecondaryButton
                                                    type="button"
                                                    onClick={() => onOpenDetail(item)}
                                                    className="text-[11px] py-1 px-2.5 rounded-xl font-bold shadow-2xs hover:border-indigo-300 hover:text-indigo-600"
                                                >
                                                    Detail
                                                </SecondaryButton>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Pagination */}
            {leaves.total > leaves.data.length && (
                <div className="p-4 border-t border-slate-100">
                    <Pagination links={leaves.links} />
                </div>
            )}
        </div>
    );
}
