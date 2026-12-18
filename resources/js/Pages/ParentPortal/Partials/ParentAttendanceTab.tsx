import { ParentPortalOverview } from '@/types';
import React from 'react';

interface Props {
    attendance: ParentPortalOverview['attendance'];
    leaves?: ParentPortalOverview['leaves'];
    onOpenLeaveModal: () => void;
}

export default function ParentAttendanceTab({ attendance, leaves, onOpenLeaveModal }: Props) {
    return (
        <div className="space-y-6">
            {/* Riwayat Pengajuan Izin & Surat Sakit */}
            {leaves && leaves.length > 0 && (
                <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-xs space-y-3">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <span className="px-2 py-0.5 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-bold">
                                IZIN / SAKIT
                            </span>
                            <h3 className="text-sm font-bold text-slate-900">
                                Status Pengajuan Izin & Surat Sakit Anak
                            </h3>
                        </div>
                        <button
                            type="button"
                            onClick={onOpenLeaveModal}
                            className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 transition"
                        >
                            + Buat Izin Baru
                        </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {leaves.map((leave) => (
                            <div
                                key={leave.id}
                                className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5"
                            >
                                <div className="flex items-center justify-between">
                                    <span
                                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                                            leave.permission_type === 'sakit'
                                                ? 'bg-amber-50 text-amber-700 border-amber-200'
                                                : 'bg-indigo-50 text-indigo-700 border-indigo-200'
                                        }`}
                                    >
                                        {leave.permission_type_label}
                                    </span>
                                    <span
                                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                                            leave.status === 'disetujui'
                                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                                : leave.status === 'ditolak'
                                                  ? 'bg-rose-50 text-rose-700 border-rose-200'
                                                  : 'bg-amber-50 text-amber-700 border-amber-200'
                                        }`}
                                    >
                                        {leave.status_label}
                                    </span>
                                </div>
                                <div className="text-xs font-semibold text-slate-900">
                                    {leave.start_date} s/d {leave.end_date} ({leave.total_days} Hari)
                                </div>
                                <p className="text-xs text-slate-600 line-clamp-2">{leave.reason}</p>
                                <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1 border-t border-slate-200/60">
                                    <span>
                                        {leave.status === 'disetujui' && leave.approver
                                            ? `Disetujui: ${leave.approver.name}`
                                            : leave.status === 'ditolak' && leave.rejection_reason
                                              ? `Alasan ditolak: ${leave.rejection_reason}`
                                              : 'Menunggu verifikasi wali kelas'}
                                    </span>
                                    {leave.attachment_path && (
                                        <a
                                            href={`/storage/${leave.attachment_path}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-indigo-600 font-medium hover:underline flex items-center gap-1"
                                        >
                                            <span>Surat Dokter ↗</span>
                                        </a>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Tabel Catatan Presensi Harian */}
            <div className="rounded-2xl border border-slate-100 bg-white shadow-xs overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                    <div>
                        <h3 className="text-sm font-bold text-slate-900">Catatan Kehadiran 30 Hari Terakhir</h3>
                        <p className="text-xs text-slate-500">Rekap presensi harian siswa di sekolah.</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={onOpenLeaveModal}
                            className="px-3 py-1.5 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-700 font-semibold text-xs hover:bg-indigo-100 transition"
                        >
                            + Ajukan Izin / Sakit
                        </button>
                        <span className="text-xs font-semibold text-slate-500">
                            Tingkat Kehadiran: <strong className="text-emerald-600">{attendance.rate}%</strong>
                        </span>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-100 text-left text-xs">
                        <thead className="bg-slate-50/75 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                            <tr>
                                <th className="px-5 py-3">Tanggal</th>
                                <th className="px-5 py-3">Status Kehadiran</th>
                                <th className="px-5 py-3">Catatan / Keterangan</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-slate-600">
                            {attendance.recent_logs.length === 0 ? (
                                <tr>
                                    <td colSpan={3} className="px-5 py-8 text-center text-slate-400">
                                        Belum ada catatan presensi yang terekam.
                                    </td>
                                </tr>
                            ) : (
                                attendance.recent_logs.map((log) => (
                                    <tr key={log.id} className="hover:bg-slate-50/50">
                                        <td className="px-5 py-3.5 font-medium text-slate-900">{log.date}</td>
                                        <td className="px-5 py-3.5">
                                            <span
                                                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold capitalize ${
                                                    log.status === 'hadir'
                                                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                                        : log.status === 'sakit'
                                                          ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                                          : log.status === 'izin'
                                                            ? 'bg-blue-50 text-blue-700 border border-blue-200'
                                                            : 'bg-rose-50 text-rose-700 border border-rose-200'
                                                }`}
                                            >
                                                {log.status}
                                            </span>
                                        </td>
                                        <td className="px-5 py-3.5 text-slate-500">{log.remarks || '-'}</td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
