import { RoleItem } from '@/types';
import React from 'react';

interface Props {
    roles: RoleItem[];
    selectedRoleId: number;
    onSelectRole: (roleId: number) => void;
}

export default function RoleCardsHeader({ roles, selectedRoleId, onSelectRole }: Props) {
    const getRoleBadgeStyle = (name: string, isSelected: boolean) => {
        switch (name) {
            case 'Superadmin':
                return isSelected
                    ? 'bg-rose-600 text-white border-rose-600 ring-2 ring-rose-200'
                    : 'bg-rose-50 text-rose-700 border-rose-200 hover:border-rose-400';
            case 'Admin':
                return isSelected
                    ? 'bg-indigo-600 text-white border-indigo-600 ring-2 ring-indigo-200'
                    : 'bg-indigo-50 text-indigo-700 border-indigo-200 hover:border-indigo-400';
            case 'Guru':
                return isSelected
                    ? 'bg-emerald-600 text-white border-emerald-600 ring-2 ring-emerald-200'
                    : 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:border-emerald-400';
            case 'Karyawan':
                return isSelected
                    ? 'bg-amber-600 text-white border-amber-600 ring-2 ring-amber-200'
                    : 'bg-amber-50 text-amber-700 border-amber-200 hover:border-amber-400';
            case 'Siswa':
                return isSelected
                    ? 'bg-sky-600 text-white border-sky-600 ring-2 ring-sky-200'
                    : 'bg-sky-50 text-sky-700 border-sky-200 hover:border-sky-400';
            case 'Orang Tua':
                return isSelected
                    ? 'bg-purple-600 text-white border-purple-600 ring-2 ring-purple-200'
                    : 'bg-purple-50 text-purple-700 border-purple-200 hover:border-purple-400';
            default:
                return isSelected
                    ? 'bg-slate-800 text-white border-slate-800'
                    : 'bg-slate-50 text-slate-700 border-slate-200';
        }
    };

    return (
        <div className="space-y-2">
            <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-800 tracking-tight">
                    Pilih Peran untuk Dikonfigurasi:
                </h3>
                <span className="text-xs text-slate-500">Klik salah satu kartu peran di bawah</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                {roles.map((r) => {
                    const isSelected = r.id === selectedRoleId;
                    const badgeStyle = getRoleBadgeStyle(r.name, isSelected);

                    return (
                        <button
                            key={r.id}
                            type="button"
                            onClick={() => onSelectRole(r.id)}
                            className={`p-3.5 rounded-2xl border text-left transition duration-150 flex flex-col justify-between h-28 relative overflow-hidden ${
                                isSelected
                                    ? 'shadow-md border-transparent bg-white ring-2 ring-indigo-500'
                                    : 'bg-white hover:bg-slate-50/80 border-slate-200/90 shadow-2xs'
                            }`}
                        >
                            <div className="flex items-center justify-between w-full">
                                <span className={`px-2 py-0.5 rounded-lg text-[10px] font-bold border ${badgeStyle}`}>
                                    {r.name}
                                </span>
                                {r.name === 'Superadmin' && (
                                    <span title="Terkunci Absolut" className="text-rose-500">
                                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth="2"
                                                d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                                            />
                                        </svg>
                                    </span>
                                )}
                            </div>

                            <div>
                                <div className="text-lg font-black text-slate-800">
                                    {r.users_count}{' '}
                                    <span className="text-xs font-medium text-slate-500">Akun</span>
                                </div>
                                <div className="text-[11px] text-slate-400 font-medium truncate">
                                    {r.name === 'Superadmin' ? 'Semua Izin' : `${r.permissions.length} Izin Aktif`}
                                </div>
                            </div>

                            {isSelected && (
                                <div className="absolute bottom-0 left-0 right-0 h-1 bg-indigo-600 rounded-b-2xl" />
                            )}
                        </button>
                    );
                })}
            </div>
        </div>
    );
}
