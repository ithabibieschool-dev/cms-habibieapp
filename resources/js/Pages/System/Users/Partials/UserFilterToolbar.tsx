import PrimaryButton from '@/Components/PrimaryButton';
import React from 'react';

interface Props {
    search: string;
    roleFilter: string;
    roles: string[];
    onSearchChange: (val: string) => void;
    onRoleChange: (val: string) => void;
    onFilter: (e: React.FormEvent) => void;
    onResetFilter: () => void;
    onOpenCreateModal: () => void;
}

export default function UserFilterToolbar({
    search,
    roleFilter,
    roles,
    onSearchChange,
    onRoleChange,
    onFilter,
    onResetFilter,
    onOpenCreateModal,
}: Props) {
    return (
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
            <form onSubmit={onFilter} className="flex-1 flex flex-col sm:flex-row items-center gap-3">
                <div className="w-full sm:w-72">
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => onSearchChange(e.target.value)}
                        placeholder="Cari nama atau email..."
                        className="w-full text-xs rounded-xl border-slate-200 focus:border-indigo-500 focus:ring-indigo-500 shadow-2xs"
                    />
                </div>

                <div className="w-full sm:w-48">
                    <select
                        value={roleFilter}
                        onChange={(e) => onRoleChange(e.target.value)}
                        className="w-full text-xs rounded-xl border-slate-200 focus:border-indigo-500 focus:ring-indigo-500 shadow-2xs"
                    >
                        <option value="">Semua Peran</option>
                        {roles.map((r) => (
                            <option key={r} value={r}>
                                {r}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                    <button
                        type="submit"
                        className="w-full sm:w-auto px-4 py-2 bg-indigo-50 text-indigo-600 hover:bg-indigo-100 font-semibold text-xs rounded-xl transition"
                    >
                        Terapkan
                    </button>

                    {(search || roleFilter) && (
                        <button
                            type="button"
                            onClick={onResetFilter}
                            className="w-full sm:w-auto px-4 py-2 text-slate-500 hover:text-slate-700 text-xs font-medium transition"
                        >
                            Reset
                        </button>
                    )}
                </div>
            </form>

            <PrimaryButton
                type="button"
                onClick={onOpenCreateModal}
                className="text-xs inline-flex items-center gap-2 self-start sm:self-auto shrink-0"
            >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                </svg>
                Tambah Pengguna Baru
            </PrimaryButton>
        </div>
    );
}
