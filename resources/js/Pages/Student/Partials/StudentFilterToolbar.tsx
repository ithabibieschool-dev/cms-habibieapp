import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import { SchoolBranch, SchoolClass } from '@/types';
import React from 'react';

interface Props {
    branches?: SchoolBranch[];
    classes: Array<SchoolClass & { grade_level?: { name: string } }>;
    searchQuery: string;
    selectedStatus: string;
    selectedLearningType: string;
    selectedClassId: string;
    selectedBranchId: string;
    onSearchChange: (value: string) => void;
    onSearchSubmit: (e: React.FormEvent) => void;
    onFilterChange: (params: {
        search?: string;
        status?: string;
        learning_type?: string;
        class_id?: string;
        branch_id?: string;
    }) => void;
    onResetFilters: () => void;
}

export default function StudentFilterToolbar({
    branches = [],
    classes = [],
    searchQuery = '',
    selectedStatus = '',
    selectedLearningType = '',
    selectedClassId = '',
    selectedBranchId = '',
    onSearchChange,
    onSearchSubmit,
    onFilterChange,
    onResetFilters,
}: Props) {
    const hasActiveFilters =
        Boolean(searchQuery) ||
        Boolean(selectedStatus) ||
        Boolean(selectedLearningType) ||
        Boolean(selectedClassId) ||
        Boolean(selectedBranchId);

    return (
        <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-xs space-y-3.5">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                {/* Status & Learning Type Pill Badges */}
                <div className="flex flex-wrap items-center gap-1.5">
                    <button
                        type="button"
                        onClick={() =>
                            onFilterChange({ learning_type: '', status: '' })
                        }
                        className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                            selectedLearningType === '' && selectedStatus === ''
                                ? 'bg-brand-primary text-white shadow-xs'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                    >
                        Semua Siswa
                    </button>
                    <button
                        type="button"
                        onClick={() =>
                            onFilterChange({
                                learning_type: 'reguler',
                                status: 'aktif',
                            })
                        }
                        className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                            selectedLearningType === 'reguler' && selectedStatus === 'aktif'
                                ? 'bg-blue-600 text-white shadow-xs'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                    >
                        Reguler Aktif
                    </button>
                    <button
                        type="button"
                        onClick={() =>
                            onFilterChange({
                                learning_type: 'homeschooling',
                                status: 'aktif',
                            })
                        }
                        className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                            selectedLearningType === 'homeschooling' && selectedStatus === 'aktif'
                                ? 'bg-purple-600 text-white shadow-xs'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                    >
                        Homeschooling Aktif
                    </button>
                    <button
                        type="button"
                        onClick={() =>
                            onFilterChange({
                                learning_type: '',
                                status: 'belum_ada_kelas',
                            })
                        }
                        className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                            selectedStatus === 'belum_ada_kelas'
                                ? 'bg-slate-700 text-white shadow-xs'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                    >
                        Belum Ada Kelas
                    </button>
                    <button
                        type="button"
                        onClick={() =>
                            onFilterChange({
                                learning_type: '',
                                status: 'calon_siswa',
                            })
                        }
                        className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                            selectedStatus === 'calon_siswa'
                                ? 'bg-amber-600 text-white shadow-xs'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                    >
                        Calon Siswa (PPDB)
                    </button>
                    <button
                        type="button"
                        onClick={() =>
                            onFilterChange({
                                learning_type: '',
                                status: 'lulus',
                            })
                        }
                        className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                            selectedStatus === 'lulus'
                                ? 'bg-emerald-600 text-white shadow-xs'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                    >
                        Alumni / Lulus
                    </button>
                </div>

                {/* Dropdown Filters & Search Bar */}
                <div className="flex flex-col sm:flex-row items-center gap-2">
                    {/* Branch filter if multiple branches */}
                    {branches.length > 1 && (
                        <select
                            value={selectedBranchId}
                            onChange={(e) =>
                                onFilterChange({ branch_id: e.target.value })
                            }
                            className="rounded-xl border-gray-300 text-xs py-1.5 focus:border-brand-primary focus:ring-brand-light w-full sm:w-auto"
                        >
                            <option value="">-- Semua Cabang --</option>
                            {branches.map((b) => (
                                <option key={b.id} value={b.id}>
                                    {b.name} ({b.code})
                                </option>
                            ))}
                        </select>
                    )}

                    {/* Class Rombel Filter */}
                    <select
                        value={selectedClassId}
                        onChange={(e) =>
                            onFilterChange({ class_id: e.target.value })
                        }
                        className="rounded-xl border-gray-300 text-xs py-1.5 focus:border-brand-primary focus:ring-brand-light w-full sm:w-auto"
                    >
                        <option value="">-- Semua Rombel Kelas --</option>
                        {classes.map((c) => (
                            <option key={c.id} value={c.id}>
                                {c.name}
                            </option>
                        ))}
                    </select>

                    {/* Search Form */}
                    <form onSubmit={onSearchSubmit} className="flex items-center gap-1.5 w-full sm:w-auto">
                        <div className="relative w-full sm:w-60">
                            <TextInput
                                type="text"
                                placeholder="Cari nama, NISN, NIK..."
                                value={searchQuery}
                                onChange={(e) => onSearchChange(e.target.value)}
                                className="w-full text-xs py-1.5 pl-8 pr-7"
                            />
                            <svg
                                className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-gray-400"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                                />
                            </svg>
                            {searchQuery && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        onSearchChange('');
                                        onFilterChange({ search: '' });
                                    }}
                                    className="absolute right-2 top-2 text-gray-400 hover:text-gray-600"
                                >
                                    <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            )}
                        </div>
                        <SecondaryButton type="submit" className="text-xs py-1.5 px-3">
                            Cari
                        </SecondaryButton>
                    </form>

                    {hasActiveFilters && (
                        <button
                            type="button"
                            onClick={onResetFilters}
                            className="text-xs text-rose-600 hover:text-rose-800 font-semibold px-2 py-1 transition"
                            title="Reset semua filter pencarian"
                        >
                            Reset
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
