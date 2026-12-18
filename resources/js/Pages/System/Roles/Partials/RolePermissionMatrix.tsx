import { PermissionGroup, RoleItem } from '@/types';
import React, { useMemo, useState } from 'react';

interface Props {
    activeRole: RoleItem;
    isSuperadmin: boolean;
    groupedPermissions: PermissionGroup[];
    permissions: string[];
    totalSystemPermissions: number;
    isDirty: boolean;
    processing: boolean;
    onTogglePermission: (permName: string) => void;
    onSelectAllInGroup: (group: PermissionGroup) => void;
    onDeselectAllInGroup: (group: PermissionGroup) => void;
    onReset: () => void;
    onSubmit: (e: React.FormEvent) => void;
}

export default function RolePermissionMatrix({
    activeRole,
    isSuperadmin,
    groupedPermissions,
    permissions,
    totalSystemPermissions,
    isDirty,
    processing,
    onTogglePermission,
    onSelectAllInGroup,
    onDeselectAllInGroup,
    onReset,
    onSubmit,
}: Props) {
    const [searchKeyword, setSearchKeyword] = useState('');

    const filteredGroupedPermissions = useMemo(() => {
        if (!searchKeyword.trim()) return groupedPermissions;

        const term = searchKeyword.toLowerCase();
        return groupedPermissions
            .map((grp) => {
                const filteredPerms = grp.permissions.filter(
                    (p) =>
                        p.name.toLowerCase().includes(term) ||
                        p.label.toLowerCase().includes(term) ||
                        p.description?.toLowerCase().includes(term)
                );
                return {
                    ...grp,
                    permissions: filteredPerms,
                };
            })
            .filter((grp) => grp.permissions.length > 0);
    }, [groupedPermissions, searchKeyword]);

    return (
        <form onSubmit={onSubmit} className="space-y-6">
            {/* Banner Ringkasan Peran Aktif & Filter Izin */}
            <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                    <div className="flex items-center gap-2.5">
                        <h3 className="text-base font-bold text-slate-900">
                            Matriks Izin: <span className="text-indigo-600">{activeRole.name}</span>
                        </h3>
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
                            {isSuperadmin ? totalSystemPermissions : permissions.length} dari {totalSystemPermissions}{' '}
                            Izin Terpasang
                        </span>
                    </div>
                    <p className="text-xs text-slate-600 max-w-2xl leading-relaxed">{activeRole.description}</p>
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-2.5 self-stretch md:self-center shrink-0">
                    <div className="relative w-full sm:w-56">
                        <input
                            type="text"
                            value={searchKeyword}
                            onChange={(e) => setSearchKeyword(e.target.value)}
                            placeholder="Cari izin modul..."
                            className="w-full text-xs rounded-xl border-slate-200 pl-8 pr-3 py-1.5 focus:border-indigo-500 focus:ring-indigo-500 shadow-2xs"
                        />
                        <svg
                            className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                            />
                        </svg>
                        {searchKeyword && (
                            <button
                                type="button"
                                onClick={() => setSearchKeyword('')}
                                className="absolute right-2 top-2 text-slate-400 hover:text-slate-600 text-xs"
                            >
                                ✕
                            </button>
                        )}
                    </div>

                    {!isSuperadmin && (
                        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                            {isDirty && (
                                <button
                                    type="button"
                                    onClick={onReset}
                                    className="px-3.5 py-2 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition"
                                >
                                    Batal Ubah
                                </button>
                            )}
                            <button
                                type="submit"
                                disabled={processing}
                                className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-xs hover:shadow-indigo-200 transition disabled:opacity-50"
                            >
                                {processing ? (
                                    <>
                                        <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                        Menyimpan...
                                    </>
                                ) : (
                                    <>
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                                        </svg>
                                        Simpan
                                    </>
                                )}
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* Banner Pemberitahuan jika Superadmin Terpilih */}
            {isSuperadmin && (
                <div className="p-4 rounded-2xl bg-rose-50/80 border border-rose-200/80 text-rose-800 flex items-start gap-3">
                    <span className="p-1.5 bg-rose-100 text-rose-600 rounded-lg shrink-0 mt-0.5">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                            />
                        </svg>
                    </span>
                    <div className="text-xs leading-relaxed">
                        <span className="font-bold">Peran Superadmin Terkunci Mutlak:</span> Akun dengan peran Superadmin
                        selalu memiliki bypass otorisasi global ke seluruh modul dan fitur aplikasi untuk mencegah
                        terkuncinya sistem. Izin di bawah ini aktif secara otomatis dan permanen.
                    </div>
                </div>
            )}

            {/* Grid Kelompok Modul Izin */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {filteredGroupedPermissions.map((group) => {
                    const groupPermNames = group.permissions.map((p) => p.name);
                    const activeCountInGroup = isSuperadmin
                        ? groupPermNames.length
                        : groupPermNames.filter((p) => permissions.includes(p)).length;

                    return (
                        <div
                            key={group.module_key}
                            className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden flex flex-col justify-between"
                        >
                            {/* Header Kartu Modul */}
                            <div className="px-5 py-3.5 bg-slate-50/60 border-b border-slate-100 flex items-center justify-between">
                                <div className="flex items-center gap-2.5">
                                    <div className="w-2 h-2 rounded-full bg-indigo-500" />
                                    <h4 className="font-bold text-xs text-slate-800">{group.module_name}</h4>
                                    <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-100 text-slate-600 border border-slate-200">
                                        {activeCountInGroup} / {groupPermNames.length}
                                    </span>
                                </div>

                                {/* Aksi Cepat: Pilih Semua / Batal Pilih */}
                                {!isSuperadmin && (
                                    <div className="flex items-center gap-2 text-[11px]">
                                        <button
                                            type="button"
                                            onClick={() => onSelectAllInGroup(group)}
                                            className="text-indigo-600 hover:text-indigo-800 font-medium hover:underline"
                                        >
                                            Pilih Semua
                                        </button>
                                        <span className="text-slate-300">•</span>
                                        <button
                                            type="button"
                                            onClick={() => onDeselectAllInGroup(group)}
                                            className="text-slate-400 hover:text-rose-600 font-medium hover:underline"
                                        >
                                            Kosongkan
                                        </button>
                                    </div>
                                )}
                            </div>

                            {/* Daftar Checkbox Izin */}
                            <div className="p-4 divide-y divide-slate-100/80 space-y-2">
                                {group.permissions.map((perm) => {
                                    const isChecked = isSuperadmin || permissions.includes(perm.name);

                                    return (
                                        <label
                                            key={perm.name}
                                            className={`flex items-start gap-3 pt-2.5 first:pt-0 pb-1 cursor-pointer select-none group ${
                                                isSuperadmin ? 'cursor-default' : ''
                                            }`}
                                        >
                                            <input
                                                type="checkbox"
                                                checked={isChecked}
                                                disabled={isSuperadmin}
                                                onChange={() => onTogglePermission(perm.name)}
                                                className="mt-0.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 disabled:opacity-75 disabled:cursor-default"
                                            />
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-xs font-semibold text-slate-800 group-hover:text-indigo-600 transition">
                                                        {perm.label}
                                                    </span>
                                                    <code className="text-[10px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded-md border border-slate-200 font-mono">
                                                        {perm.name}
                                                    </code>
                                                </div>
                                                <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
                                                    {perm.description}
                                                </p>
                                            </div>
                                        </label>
                                    );
                                })}
                            </div>
                        </div>
                    );
                })}

                {filteredGroupedPermissions.length === 0 && (
                    <div className="col-span-2 p-8 text-center bg-white rounded-2xl border border-slate-200 text-slate-400 text-xs">
                        Tidak ditemukan izin modul yang cocok dengan kata kunci &quot;{searchKeyword}&quot;.
                    </div>
                )}
            </div>

            {/* Bottom Action Footer */}
            {!isSuperadmin && (
                <div className="sticky bottom-4 bg-white/95 backdrop-blur-md p-4 rounded-2xl border border-slate-200/90 shadow-lg flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs text-slate-600">
                        <span className="font-semibold text-slate-800">Status Perubahan:</span>
                        {isDirty ? (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                                Ada perubahan yang belum disimpan
                            </span>
                        ) : (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                Tersinkronisasi dengan database
                            </span>
                        )}
                    </div>

                    <div className="flex items-center gap-2">
                        {isDirty && (
                            <button
                                type="button"
                                onClick={onReset}
                                className="px-4 py-2 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition"
                            >
                                Batal Ubah
                            </button>
                        )}
                        <button
                            type="submit"
                            disabled={processing}
                            className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md hover:shadow-indigo-200 transition disabled:opacity-50"
                        >
                            {processing ? (
                                <>
                                    <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    Menyimpan...
                                </>
                            ) : (
                                <>
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                                    </svg>
                                    Simpan Perubahan Hak Akses
                                </>
                            )}
                        </button>
                    </div>
                </div>
            )}
        </form>
    );
}
