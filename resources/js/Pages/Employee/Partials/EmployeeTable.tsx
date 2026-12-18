import DangerButton from '@/Components/DangerButton';
import SecondaryButton from '@/Components/SecondaryButton';
import { Employee } from '@/types';
import { Link } from '@inertiajs/react';
import React from 'react';

interface Props {
    employees: Employee[];
    onOpenEditModal: (emp: Employee) => void;
    onOpenCompetencyModal: (emp: Employee) => void;
    onDelete: (emp: Employee) => void;
}

export default function EmployeeTable({
    employees,
    onOpenEditModal,
    onOpenCompetencyModal,
    onDelete,
}: Props) {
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
                        Guru / Mentor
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

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'tetap':
                return (
                    <span className="inline-flex items-center rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 text-[10px] font-bold">
                        Tetap
                    </span>
                );
            case 'kontrak':
                return (
                    <span className="inline-flex items-center rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 px-2 py-0.5 text-[10px] font-bold">
                        Kontrak
                    </span>
                );
            case 'honorer':
            default:
                return (
                    <span className="inline-flex items-center rounded-full bg-slate-100 text-slate-700 border border-slate-200 px-2 py-0.5 text-[10px] font-bold">
                        Honorer
                    </span>
                );
        }
    };

    return (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
            {employees.length === 0 ? (
                <div className="py-16 text-center">
                    <div className="mx-auto w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center text-xl mb-3">
                        👥
                    </div>
                    <h4 className="text-sm font-bold text-slate-800">
                        Tidak ada pegawai yang ditemukan
                    </h4>
                    <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                        Coba sesuaikan kata kunci pencarian atau ganti filter kategori pegawai.
                    </p>
                </div>
            ) : (
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                        <thead className="border-b border-slate-200 bg-slate-50/80 text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
                            <tr>
                                <th className="py-3.5 pl-4 pr-3 min-w-[220px]">Nama Pegawai & Legalitas</th>
                                <th className="py-3.5 px-3 min-w-[140px]">Tipe & Peran</th>
                                <th className="py-3.5 px-3 min-w-[110px]">Status Kerja</th>
                                <th className="py-3.5 px-3 min-w-[180px]">Kontak & Akun</th>
                                <th className="py-3.5 px-3 min-w-[180px]">Mata Pelajaran</th>
                                <th className="py-3.5 px-3 text-center min-w-[90px]">Status</th>
                                <th className="py-3.5 pr-4 text-right min-w-[180px]">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {employees.map((emp) => {
                                const initials = (emp.name || 'P')
                                    .split(' ')
                                    .map((n) => n[0])
                                    .slice(0, 2)
                                    .join('')
                                    .toUpperCase();

                                const cleanPhone = emp.phone?.replace(/[^0-9]/g, '');
                                const waUrl = cleanPhone
                                    ? `https://wa.me/${cleanPhone.startsWith('0') ? '62' + cleanPhone.slice(1) : cleanPhone}`
                                    : null;

                                return (
                                    <tr
                                        key={emp.id}
                                        className="transition hover:bg-slate-50/70"
                                    >
                                        {/* Nama & NIP */}
                                        <td className="py-3.5 pl-4 pr-3">
                                            <div className="flex items-center gap-3">
                                                <div
                                                    className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-xs shrink-0 shadow-2xs ${
                                                        emp.gender === 'P'
                                                            ? 'bg-rose-100 text-rose-700'
                                                            : 'bg-indigo-100 text-indigo-700'
                                                    }`}
                                                >
                                                    {initials}
                                                </div>
                                                <div>
                                                    <Link
                                                        href={route('employees.show', emp.id)}
                                                        className="font-bold text-slate-900 hover:text-indigo-600 transition leading-tight block"
                                                    >
                                                        {emp.name}
                                                    </Link>
                                                    <div className="flex items-center gap-1.5 mt-0.5 text-[10px] text-slate-400 font-mono">
                                                        <span>{emp.nip ? `NIP: ${emp.nip}` : 'Non-NIP'}</span>
                                                        {emp.nuptk && <span>&bull; NUPTK: {emp.nuptk}</span>}
                                                    </div>
                                                </div>
                                            </div>
                                        </td>

                                        {/* Tipe & Peran */}
                                        <td className="py-3.5 px-3">
                                            {getTypeBadge(emp.type)}
                                        </td>

                                        {/* Status Kerja */}
                                        <td className="py-3.5 px-3">
                                            {getStatusBadge(emp.employment_status)}
                                        </td>

                                        {/* Kontak & Akun */}
                                        <td className="py-3.5 px-3">
                                            <div className="flex flex-col gap-1 items-start">
                                                {waUrl ? (
                                                    <a
                                                        href={waUrl}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="inline-flex items-center gap-1 font-semibold text-emerald-600 hover:text-emerald-700 hover:underline"
                                                    >
                                                        <span>💬</span>
                                                        <span>{emp.phone}</span>
                                                    </a>
                                                ) : (
                                                    <span className="text-slate-400 text-[11px]">-</span>
                                                )}
                                                {emp.email && (
                                                    <span className="text-[10px] text-slate-500 truncate max-w-[160px]">
                                                        {emp.email}
                                                    </span>
                                                )}
                                            </div>
                                        </td>

                                        {/* Mata Pelajaran (untuk guru) */}
                                        <td className="py-3.5 px-3">
                                            {emp.subjects && emp.subjects.length > 0 ? (
                                                <div className="flex flex-wrap gap-1 max-w-[200px]">
                                                    {emp.subjects.slice(0, 2).map((s) => (
                                                        <span
                                                            key={s.id}
                                                            className="rounded bg-indigo-50 border border-indigo-100 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-700"
                                                        >
                                                            {s.name}
                                                        </span>
                                                    ))}
                                                    {emp.subjects.length > 2 && (
                                                        <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                                                            +{emp.subjects.length - 2}
                                                        </span>
                                                    )}
                                                </div>
                                            ) : (
                                                <span className="text-slate-300 text-[11px]">-</span>
                                            )}
                                        </td>

                                        {/* Status Aktif */}
                                        <td className="py-3.5 px-3 text-center">
                                            {emp.is_active ? (
                                                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 border border-emerald-200">
                                                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
                                                    Aktif
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-500 border border-slate-200">
                                                    Nonaktif
                                                </span>
                                            )}
                                        </td>

                                        {/* Aksi Button */}
                                        <td className="py-3.5 pr-4 text-right">
                                            <div className="flex items-center justify-end gap-1.5">
                                                {emp.type === 'guru' && (
                                                    <button
                                                        type="button"
                                                        onClick={() => onOpenCompetencyModal(emp)}
                                                        className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-indigo-600 hover:border-indigo-300 hover:bg-indigo-50 transition shadow-2xs"
                                                        title="Matriks Kompetensi Ajar"
                                                    >
                                                        🎯
                                                    </button>
                                                )}

                                                <Link
                                                    href={route('employees.show', emp.id)}
                                                    className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-indigo-600 hover:border-indigo-300 hover:bg-indigo-50 transition shadow-2xs"
                                                    title="Profil & Dossier Lengkap"
                                                >
                                                    👁️
                                                </Link>

                                                <button
                                                    type="button"
                                                    onClick={() => onOpenEditModal(emp)}
                                                    className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-indigo-600 hover:border-indigo-300 hover:bg-indigo-50 transition shadow-2xs"
                                                    title="Edit Data Pegawai"
                                                >
                                                    ✏️
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() => onDelete(emp)}
                                                    className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-rose-600 hover:border-rose-300 hover:bg-rose-50 transition shadow-2xs"
                                                    title="Hapus Pegawai"
                                                >
                                                    🗑️
                                                </button>
                                            </div>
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
