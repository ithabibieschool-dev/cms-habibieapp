import DangerButton from '@/Components/DangerButton';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import React from 'react';
import { EmployeeLeaveItem } from './LeaveTable';

interface Props {
    show: boolean;
    onClose: () => void;
    leave: EmployeeLeaveItem | null;
    canManage: boolean;
    currentEmployeeId?: number | null;
    onApprove: (id: number) => void;
    onOpenReject: (item: EmployeeLeaveItem) => void;
    onCancel: (id: number) => void;
}

export default function LeaveDetailModal({
    show,
    onClose,
    leave,
    canManage,
    currentEmployeeId,
    onApprove,
    onOpenReject,
    onCancel,
}: Props) {
    if (!leave) return null;

    const isOwner = currentEmployeeId && leave.employee_id === currentEmployeeId;

    return (
        <Modal show={show} onClose={onClose} maxWidth="lg">
            <div className="p-6">
                {/* Header */}
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                    <div>
                        <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-md">
                            {leave.leave_type_label}
                        </span>
                        <h3 className="text-base font-bold text-slate-900 mt-1">
                            Rincian Pengajuan Cuti / Izin
                        </h3>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-xl p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition"
                    >
                        ✕
                    </button>
                </div>

                <div className="mt-5 space-y-4 text-xs">
                    {/* Pegawai Info */}
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                        <div>
                            <span className="text-[10px] text-slate-400 font-bold uppercase block">Pegawai Pemohon</span>
                            <h4 className="text-sm font-bold text-slate-900 mt-0.5">{leave.employee?.name}</h4>
                            <p className="text-[10px] text-slate-500 font-mono">
                                {leave.employee?.nip ? `NIP: ${leave.employee.nip}` : 'Non-NIP'} &bull; {leave.employee?.type}
                            </p>
                        </div>
                        <div className="text-right">
                            <span className="text-[10px] text-slate-400 font-bold uppercase block">Tanggal Pengajuan</span>
                            <span className="font-semibold text-slate-700">
                                {new Date(leave.created_at).toLocaleDateString('id-ID', {
                                    day: 'numeric',
                                    month: 'long',
                                    year: 'numeric',
                                })}
                            </span>
                        </div>
                    </div>

                    {/* Periode & Durasi */}
                    <div className="grid grid-cols-2 gap-3">
                        <div className="p-3 rounded-xl border border-slate-100 bg-white">
                            <span className="text-[10px] text-slate-400 font-bold uppercase block">Periode Tanggal</span>
                            <span className="font-bold text-slate-900 block mt-0.5">
                                {new Date(leave.start_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })} s/d{' '}
                                {new Date(leave.end_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                            </span>
                        </div>
                        <div className="p-3 rounded-xl border border-slate-100 bg-white">
                            <span className="text-[10px] text-slate-400 font-bold uppercase block">Total Hari Kerja</span>
                            <span className="font-extrabold text-indigo-700 text-sm block mt-0.5">
                                {leave.total_days} Hari Kerja
                            </span>
                        </div>
                    </div>

                    {/* Alasan */}
                    <div>
                        <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                            Alasan / Keperluan:
                        </span>
                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-slate-800 leading-relaxed">
                            {leave.reason}
                        </div>
                    </div>

                    {/* Guru Pengganti / Inval */}
                    {leave.substitute_teacher && (
                        <div className="p-3 rounded-xl bg-blue-50/50 border border-blue-100 space-y-1">
                            <span className="text-[10px] font-bold text-blue-700 uppercase tracking-wider">
                                🔄 Guru Pengganti (Inval): {leave.substitute_teacher.name}
                            </span>
                            {leave.substitute_notes && (
                                <p className="text-slate-600 text-[11px] italic">
                                    Catatan: "{leave.substitute_notes}"
                                </p>
                            )}
                        </div>
                    )}

                    {/* Lampiran Dokumen */}
                    {leave.attachment_path && (
                        <div className="flex items-center justify-between p-3 rounded-xl bg-indigo-50/50 border border-indigo-100">
                            <span className="font-semibold text-indigo-900">📎 Bukti Dokumen Terlampir</span>
                            <a
                                href={`/storage/${leave.attachment_path}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-3 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold text-[11px] shadow-2xs transition"
                            >
                                Buka Dokumen &rarr;
                            </a>
                        </div>
                    )}

                    {/* Status & Review Notes */}
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                        <div className="flex items-center justify-between">
                            <span className="text-[10px] font-bold text-slate-400 uppercase">Status Saat Ini:</span>
                            <span className="font-bold capitalize">{leave.status_label || leave.status}</span>
                        </div>
                        {leave.approver && (
                            <div className="text-[11px] text-slate-500">
                                Ditinjau oleh: <strong>{leave.approver.name}</strong> ({leave.approved_at})
                            </div>
                        )}
                        {leave.rejection_reason && (
                            <div className="text-[11px] text-rose-700 bg-rose-50 p-2 rounded-lg border border-rose-100 mt-1">
                                <strong>Alasan Penolakan:</strong> {leave.rejection_reason}
                            </div>
                        )}
                    </div>
                </div>

                {/* Footer Buttons */}
                <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4">
                    <div>
                        {leave.status === 'menunggu_persetujuan' && isOwner && (
                            <DangerButton
                                type="button"
                                onClick={() => onCancel(leave.id)}
                                className="text-xs rounded-xl"
                            >
                                Batalkan Pengajuan
                            </DangerButton>
                        )}
                    </div>

                    <div className="flex items-center gap-2">
                        {canManage && leave.status === 'menunggu_persetujuan' && (
                            <>
                                <button
                                    type="button"
                                    onClick={() => onOpenReject(leave)}
                                    className="px-3 py-1.5 rounded-xl border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 text-xs font-bold transition shadow-2xs"
                                >
                                    Tolak Permohonan
                                </button>
                                <button
                                    type="button"
                                    onClick={() => onApprove(leave.id)}
                                    className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition shadow-2xs"
                                >
                                    ✓ Setujui Cuti
                                </button>
                            </>
                        )}
                        <SecondaryButton type="button" onClick={onClose} className="text-xs rounded-xl">
                            Tutup
                        </SecondaryButton>
                    </div>
                </div>
            </div>
        </Modal>
    );
}
