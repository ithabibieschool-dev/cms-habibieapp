import SecondaryButton from '@/Components/SecondaryButton';
import { EmployeeAttendanceItem } from '@/types';
import React from 'react';

interface Props {
    items: EmployeeAttendanceItem[];
    onOpenEditModal: (item: EmployeeAttendanceItem) => void;
}

export default function EmployeeAttendanceTable({ items, onOpenEditModal }: Props) {
    const getTypeBadge = (type: string) => {
        switch (type) {
            case 'kepala_sekolah':
                return (
                    <span className="inline-flex items-center rounded-lg bg-purple-50 text-purple-700 border border-purple-100 px-2 py-0.5 text-[10px] font-bold">
                        Kepala Sekolah
                    </span>
                );
            case 'guru':
                return (
                    <span className="inline-flex items-center rounded-lg bg-blue-50 text-blue-700 border border-blue-100 px-2 py-0.5 text-[10px] font-bold">
                        Guru
                    </span>
                );
            case 'konselor_bk':
                return (
                    <span className="inline-flex items-center rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-100 px-2 py-0.5 text-[10px] font-bold">
                        Konselor BK
                    </span>
                );
            case 'staf':
            default:
                return (
                    <span className="inline-flex items-center rounded-lg bg-amber-50 text-amber-700 border border-amber-100 px-2 py-0.5 text-[10px] font-bold">
                        Staf Karyawan
                    </span>
                );
        }
    };

    const getAttendanceBadge = (status?: string) => {
        switch (status) {
            case 'hadir':
                return (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-1 text-[11px] font-bold">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
                        Hadir
                    </span>
                );
            case 'terlambat':
                return (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 px-2.5 py-1 text-[11px] font-bold">
                        <span className="h-1.5 w-1.5 rounded-full bg-amber-500"></span>
                        Terlambat
                    </span>
                );
            case 'izin':
                return (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 text-sky-700 border border-sky-200 px-2.5 py-1 text-[11px] font-bold">
                        <span className="h-1.5 w-1.5 rounded-full bg-sky-500"></span>
                        Izin
                    </span>
                );
            case 'sakit':
                return (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-purple-50 text-purple-700 border border-purple-200 px-2.5 py-1 text-[11px] font-bold">
                        <span className="h-1.5 w-1.5 rounded-full bg-purple-500"></span>
                        Sakit
                    </span>
                );
            case 'alpa':
                return (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 px-2.5 py-1 text-[11px] font-bold">
                        <span className="h-1.5 w-1.5 rounded-full bg-rose-500"></span>
                        Alpa
                    </span>
                );
            default:
                return (
                    <span className="inline-flex items-center rounded-full bg-slate-100 text-slate-500 px-2.5 py-1 text-[11px] font-semibold">
                        Belum Absen
                    </span>
                );
        }
    };

    return (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
            {items.length === 0 ? (
                <div className="py-16 text-center">
                    <div className="mx-auto w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center text-xl mb-3">
                        🔍
                    </div>
                    <h4 className="text-sm font-bold text-slate-800">
                        Tidak ada pegawai ditemukan
                    </h4>
                    <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                        Coba sesuaikan kata kunci pencarian atau ganti filter tipe pegawai.
                    </p>
                </div>
            ) : (
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                        <thead className="border-b border-slate-200 bg-slate-50/80 text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
                            <tr>
                                <th className="py-3.5 pl-4 pr-3 min-w-[220px]">Pegawai & Identitas</th>
                                <th className="py-3.5 px-3 min-w-[140px]">Tipe & Status</th>
                                <th className="py-3.5 px-3 min-w-[130px]">Status Kehadiran</th>
                                <th className="py-3.5 px-3 min-w-[100px]">Jam Masuk</th>
                                <th className="py-3.5 px-3 min-w-[100px]">Jam Pulang</th>
                                <th className="py-3.5 px-3 min-w-[180px]">Catatan / Keterangan</th>
                                <th className="py-3.5 pr-4 text-right min-w-[130px]">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {items.map((item) => {
                                const att = item.attendance;
                                const initials = (item.name || 'P')
                                    .split(' ')
                                    .map((n) => n[0])
                                    .slice(0, 2)
                                    .join('')
                                    .toUpperCase();

                                return (
                                    <tr
                                        key={item.id}
                                        className="transition hover:bg-slate-50/70"
                                    >
                                        {/* Pegawai Info */}
                                        <td className="py-3.5 pl-4 pr-3">
                                            <div className="flex items-center gap-3">
                                                <div className="w-9 h-9 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-xs shrink-0 shadow-2xs">
                                                    {initials}
                                                </div>
                                                <div>
                                                    <h4 className="font-bold text-slate-900 leading-tight">
                                                        {item.name}
                                                    </h4>
                                                    <p className="text-[10px] text-slate-400 font-mono mt-0.5">
                                                        {item.nip ? `NIP: ${item.nip}` : item.nuptk ? `NUPTK: ${item.nuptk}` : 'Non-NIP'}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>

                                        {/* Tipe & Status Kepegawaian */}
                                        <td className="py-3.5 px-3">
                                            <div className="flex flex-col gap-1 items-start">
                                                {getTypeBadge(item.type)}
                                                <span className="text-[10px] font-semibold text-slate-500 capitalize">
                                                    Pegawai {item.employment_status || 'Tetap'}
                                                </span>
                                            </div>
                                        </td>

                                        {/* Status Kehadiran Badge */}
                                        <td className="py-3.5 px-3">
                                            {getAttendanceBadge(att?.status)}
                                        </td>

                                        {/* Jam Masuk */}
                                        <td className="py-3.5 px-3 font-mono">
                                            {att?.check_in ? (
                                                <span className="font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded-md">
                                                    {att.check_in}
                                                </span>
                                            ) : (
                                                <span className="text-slate-300 font-sans">-</span>
                                            )}
                                        </td>

                                        {/* Jam Pulang */}
                                        <td className="py-3.5 px-3 font-mono">
                                            {att?.check_out ? (
                                                <span className="font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded-md">
                                                    {att.check_out}
                                                </span>
                                            ) : (
                                                <span className="text-slate-300 font-sans">-</span>
                                            )}
                                        </td>

                                        {/* Catatan / Keterangan */}
                                        <td className="py-3.5 px-3 max-w-xs truncate text-slate-600">
                                            {att?.notes ? (
                                                <span title={att.notes} className="italic text-slate-700">
                                                    "{att.notes}"
                                                </span>
                                            ) : (
                                                <span className="text-slate-300">-</span>
                                            )}
                                        </td>

                                        {/* Aksi Button */}
                                        <td className="py-3.5 pr-4 text-right">
                                            <SecondaryButton
                                                type="button"
                                                onClick={() => onOpenEditModal(item)}
                                                className="text-[11px] py-1 px-3 rounded-xl font-bold shadow-2xs hover:border-indigo-300 hover:text-indigo-600"
                                            >
                                                {att ? '✏️ Ubah' : '➕ Catat'}
                                            </SecondaryButton>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
