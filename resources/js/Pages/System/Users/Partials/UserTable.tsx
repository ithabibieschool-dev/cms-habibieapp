import { PaginatedData, UserItem } from '@/types';
import { Link } from '@inertiajs/react';
import React from 'react';

interface Props {
    users: PaginatedData<UserItem>;
    currentUserId: number;
    onOpenEditModal: (u: UserItem) => void;
    onOpenResetPasswordModal: (u: UserItem) => void;
    onOpenDeleteModal: (u: UserItem) => void;
}

export default function UserTable({
    users,
    currentUserId,
    onOpenEditModal,
    onOpenResetPasswordModal,
    onOpenDeleteModal,
}: Props) {
    const getRoleBadgeClass = (roleName?: string) => {
        switch (roleName) {
            case 'Superadmin':
                return 'bg-purple-100 text-purple-800 border-purple-200';
            case 'Admin':
                return 'bg-blue-100 text-blue-800 border-blue-200';
            case 'Guru':
                return 'bg-emerald-100 text-emerald-800 border-emerald-200';
            case 'Karyawan':
                return 'bg-teal-100 text-teal-800 border-teal-200';
            case 'Siswa':
                return 'bg-amber-100 text-amber-800 border-amber-200';
            case 'Orang Tua':
                return 'bg-rose-100 text-rose-800 border-rose-200';
            default:
                return 'bg-slate-100 text-slate-700 border-slate-200';
        }
    };

    return (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-100 text-xs">
                    <thead className="bg-slate-50/75">
                        <tr>
                            <th className="px-5 py-3.5 text-left font-semibold text-slate-600 uppercase tracking-wider">
                                Pengguna
                            </th>
                            <th className="px-5 py-3.5 text-left font-semibold text-slate-600 uppercase tracking-wider">
                                Alamat Email
                            </th>
                            <th className="px-5 py-3.5 text-left font-semibold text-slate-600 uppercase tracking-wider">
                                Peran (Role)
                            </th>
                            <th className="px-5 py-3.5 text-left font-semibold text-slate-600 uppercase tracking-wider">
                                Terhubung Ke
                            </th>
                            <th className="px-5 py-3.5 text-left font-semibold text-slate-600 uppercase tracking-wider">
                                Terdaftar Pada
                            </th>
                            <th className="px-5 py-3.5 text-right font-semibold text-slate-600 uppercase tracking-wider">
                                Aksi
                            </th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                        {users.data.length > 0 ? (
                            users.data.map((u) => {
                                const roleName = u.roles && u.roles.length > 0 ? u.roles[0].name : '-';
                                const isCurrent = u.id === currentUserId;

                                return (
                                    <tr key={u.id} className="hover:bg-slate-50/60 transition">
                                        <td className="px-5 py-3.5 whitespace-nowrap">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-700 font-bold flex items-center justify-center text-xs shrink-0 border border-indigo-100">
                                                    {u.name.charAt(0).toUpperCase()}
                                                </div>
                                                <div>
                                                    <div className="font-semibold text-slate-900 flex items-center gap-2">
                                                        <span>{u.name}</span>
                                                        {isCurrent && (
                                                            <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-indigo-100 text-indigo-700">
                                                                Saya
                                                            </span>
                                                        )}
                                                    </div>
                                                    <div className="text-[11px] text-slate-400">ID: #{u.id}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-5 py-3.5 whitespace-nowrap text-slate-700 font-mono">
                                            {u.email}
                                        </td>
                                        <td className="px-5 py-3.5 whitespace-nowrap">
                                            <span
                                                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${getRoleBadgeClass(
                                                    roleName
                                                )}`}
                                            >
                                                {roleName}
                                            </span>
                                        </td>
                                        <td className="px-5 py-3.5">
                                            {u.employee ? (
                                                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-medium">
                                                    <span>👨‍🏫</span>
                                                    <span>{u.employee.name}</span>
                                                    {u.employee.nip && (
                                                        <span className="text-[10px] text-emerald-600">({u.employee.nip})</span>
                                                    )}
                                                </div>
                                            ) : u.student ? (
                                                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-medium">
                                                    <span>🎓</span>
                                                    <span>{u.student.name}</span>
                                                    {(u.student.nisn || u.student.nis) && (
                                                        <span className="text-[10px] text-amber-600">
                                                            ({u.student.nisn || u.student.nis})
                                                        </span>
                                                    )}
                                                </div>
                                            ) : u.children && u.children.length > 0 ? (
                                                <div className="flex flex-wrap gap-1">
                                                    {u.children.map((child) => (
                                                        <span
                                                            key={child.id}
                                                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-[11px] font-medium"
                                                        >
                                                            <span>👨‍👩‍👧</span>
                                                            <span>{child.name}</span>
                                                        </span>
                                                    ))}
                                                </div>
                                            ) : (
                                                <span className="text-[11px] text-slate-400 italic">
                                                    Belum terhubung
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-5 py-3.5 whitespace-nowrap text-slate-500">
                                            {new Date(u.created_at).toLocaleDateString('id-ID', {
                                                day: 'numeric',
                                                month: 'short',
                                                year: 'numeric',
                                            })}
                                        </td>
                                        <td className="px-5 py-3.5 whitespace-nowrap text-right">
                                            <div className="flex items-center justify-end gap-1.5">
                                                <button
                                                    type="button"
                                                    onClick={() => onOpenEditModal(u)}
                                                    className="p-1.5 text-slate-500 hover:text-indigo-600 rounded-lg hover:bg-slate-100 transition"
                                                    title="Edit Pengguna"
                                                >
                                                    <svg
                                                        className="w-4 h-4"
                                                        fill="none"
                                                        stroke="currentColor"
                                                        viewBox="0 0 24 24"
                                                    >
                                                        <path
                                                            strokeLinecap="round"
                                                            strokeLinejoin="round"
                                                            strokeWidth="2"
                                                            d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
                                                        />
                                                    </svg>
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() => onOpenResetPasswordModal(u)}
                                                    className="p-1.5 text-slate-500 hover:text-amber-600 rounded-lg hover:bg-slate-100 transition"
                                                    title="Reset Kata Sandi"
                                                >
                                                    <svg
                                                        className="w-4 h-4"
                                                        fill="none"
                                                        stroke="currentColor"
                                                        viewBox="0 0 24 24"
                                                    >
                                                        <path
                                                            strokeLinecap="round"
                                                            strokeLinejoin="round"
                                                            strokeWidth="2"
                                                            d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"
                                                        />
                                                    </svg>
                                                </button>

                                                {!isCurrent && (
                                                    <button
                                                        type="button"
                                                        onClick={() => onOpenDeleteModal(u)}
                                                        className="p-1.5 text-slate-500 hover:text-rose-600 rounded-lg hover:bg-slate-100 transition"
                                                        title="Hapus Pengguna"
                                                    >
                                                        <svg
                                                            className="w-4 h-4"
                                                            fill="none"
                                                            stroke="currentColor"
                                                            viewBox="0 0 24 24"
                                                        >
                                                            <path
                                                                strokeLinecap="round"
                                                                strokeLinejoin="round"
                                                                strokeWidth="2"
                                                                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                                            />
                                                        </svg>
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })
                        ) : (
                            <tr>
                                <td colSpan={5} className="px-5 py-12 text-center text-slate-400">
                                    Tidak ditemukan pengguna yang sesuai dengan kriteria filter.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Pagination Links */}
            {users.links && users.links.length > 3 && (
                <div className="px-5 py-3.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                    <div>
                        Menampilkan <span className="font-semibold text-slate-700">{users.from || 0}</span> sampai{' '}
                        <span className="font-semibold text-slate-700">{users.to || 0}</span> dari{' '}
                        <span className="font-semibold text-slate-700">{users.total}</span> pengguna
                    </div>
                    <div className="flex gap-1">
                        {users.links.map((link, idx) => (
                            <Link
                                key={idx}
                                href={link.url || '#'}
                                preserveState
                                className={`px-3 py-1 rounded-lg transition ${
                                    link.active
                                        ? 'bg-indigo-600 text-white font-bold'
                                        : link.url
                                          ? 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                                          : 'text-slate-300 cursor-not-allowed bg-transparent'
                                }`}
                                dangerouslySetInnerHTML={{ __html: link.label }}
                            />
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
