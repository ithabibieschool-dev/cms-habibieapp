import { Curriculum, CurriculumCategory, SchoolClass, Subject } from '@/types';
import { Link } from '@inertiajs/react';
import React, { useState } from 'react';

interface Props {
    curriculums: Curriculum[];
    curriculumCategories: CurriculumCategory[];
    subjects: Subject[];
    classes: SchoolClass[];
    selectedBranchId: number | null;
}

export default function AcademicCurriculumSection({
    curriculums = [],
    curriculumCategories = [],
    subjects = [],
    classes = [],
    selectedBranchId,
}: Props) {
    const [selectedCurriculumId, setSelectedCurriculumId] = useState<string>('');
    const [search, setSearch] = useState('');
    const [perPage, setPerPage] = useState<number>(10);
    const [currentPage, setCurrentPage] = useState<number>(1);

    const filteredSubjects = subjects.filter((s) => {
        if (selectedBranchId && s.school_branch_id && s.school_branch_id !== selectedBranchId) {
            return false;
        }
        if (selectedCurriculumId && String(s.curriculum_id || '') !== selectedCurriculumId) {
            return false;
        }
        const q = search.trim().toLowerCase();
        if (!q) return true;
        return (
            s.name.toLowerCase().includes(q) ||
            s.code.toLowerCase().includes(q) ||
            (s.category?.name || '').toLowerCase().includes(q)
        );
    });

    const getClassesUsingSubject = (subjectId: number) =>
        classes.filter((c) => (c.class_subjects || []).some((cs) => cs.subject_id === subjectId));

    const totalItems = filteredSubjects.length;
    const effectivePerPage = perPage === 0 ? Math.max(totalItems, 1) : perPage;
    const totalPages = Math.max(1, Math.ceil(totalItems / effectivePerPage));
    const safePage = Math.min(currentPage, totalPages);
    const startIndex = (safePage - 1) * effectivePerPage;
    const paginatedSubjects =
        perPage === 0 ? filteredSubjects : filteredSubjects.slice(startIndex, startIndex + effectivePerPage);
    const showingFrom = totalItems === 0 ? 0 : startIndex + 1;
    const showingTo = Math.min(startIndex + paginatedSubjects.length, totalItems);

    return (
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm space-y-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-gray-100 pb-4">
                <div>
                    <h3 className="text-base font-semibold text-gray-900">
                        Kurikulum &amp; Mata Pelajaran
                    </h3>
                    <p className="text-xs text-gray-500">
                        Ringkasan kurikulum aktif, kategori kurikulum, serta daftar mata pelajaran yang tersedia untuk dialokasikan ke rombel.
                    </p>
                </div>
                <Link
                    href={route('curriculum.index')}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 transition shrink-0"
                >
                    <span>Kelola Kurikulum &amp; Mapel</span>
                    <span>&rarr;</span>
                </Link>
            </div>

            {/* Ringkasan Kurikulum & Kategori Kurikulum */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-xl border border-gray-200/80 bg-gray-50/50 p-4 space-y-2.5">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wider text-gray-600">
                            Kurikulum ({curriculums.length})
                        </span>
                    </div>
                    {curriculums.length === 0 ? (
                        <p className="text-xs text-gray-400">Belum ada kurikulum terdaftar.</p>
                    ) : (
                        <div className="flex flex-wrap gap-2">
                            {curriculums.map((curr) => (
                                <button
                                    key={curr.id}
                                    type="button"
                                    onClick={() => {
                                        setSelectedCurriculumId((prev) =>
                                            prev === String(curr.id) ? '' : String(curr.id)
                                        );
                                        setCurrentPage(1);
                                    }}
                                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                                        selectedCurriculumId === String(curr.id)
                                            ? 'border-indigo-500 bg-indigo-600 text-white'
                                            : 'border-gray-200 bg-white text-gray-800 hover:border-indigo-300'
                                    }`}
                                >
                                    <span>{curr.name}</span>
                                    <span
                                        className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                                            selectedCurriculumId === String(curr.id)
                                                ? 'bg-indigo-700 text-white'
                                                : 'bg-indigo-50 text-indigo-700'
                                        }`}
                                    >
                                        {curr.subjects_count ?? 0} Mapel
                                    </span>
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                <div className="rounded-xl border border-gray-200/80 bg-gray-50/50 p-4 space-y-2.5">
                    <span className="text-xs font-bold uppercase tracking-wider text-gray-600 block">
                        Kategori Kurikulum ({curriculumCategories.length})
                    </span>
                    {curriculumCategories.length === 0 ? (
                        <p className="text-xs text-gray-400">Belum ada kategori kurikulum (mis. Wajib, Lifeskill).</p>
                    ) : (
                        <div className="flex flex-wrap gap-2">
                            {curriculumCategories.map((cc) => (
                                <span
                                    key={cc.id}
                                    className="inline-flex items-center gap-1.5 rounded-lg border border-purple-200 bg-purple-50/70 px-2.5 py-1 text-xs font-semibold text-purple-800"
                                >
                                    <span>{cc.name}</span>
                                    <span className="text-[10px] font-mono text-purple-600">({cc.code})</span>
                                </span>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Filter & Tabel Mata Pelajaran */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <input
                    type="text"
                    value={search}
                    onChange={(e) => {
                        setSearch(e.target.value);
                        setCurrentPage(1);
                    }}
                    placeholder="Cari kode, nama mata pelajaran, atau kategori..."
                    className="w-full sm:w-80 rounded-lg border-gray-300 text-xs focus:border-indigo-500 focus:ring-indigo-500"
                />
                <div className="flex flex-wrap items-center gap-3">
                    <label className="inline-flex items-center gap-1.5 text-xs text-gray-600">
                        <span>Tampilkan:</span>
                        <select
                            value={perPage}
                            onChange={(e) => {
                                setPerPage(Number(e.target.value));
                                setCurrentPage(1);
                            }}
                            className="rounded-lg border-gray-300 py-1 pl-2 pr-7 text-xs font-semibold text-gray-700 focus:border-indigo-500 focus:ring-indigo-500"
                        >
                            <option value={10}>10</option>
                            <option value={25}>25</option>
                            <option value={50}>50</option>
                            <option value={100}>100</option>
                            <option value={0}>Semua</option>
                        </select>
                    </label>
                    <span className="text-xs text-gray-500">
                        Menampilkan <strong className="text-gray-800">{showingFrom}–{showingTo}</strong> dari{' '}
                        <strong className="text-gray-800">{totalItems}</strong> mata pelajaran
                    </span>
                </div>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-gray-700">
                    <thead className="bg-gray-50 text-gray-600 uppercase font-semibold border-b border-gray-200">
                        <tr>
                            <th className="px-3 py-2.5">Kode</th>
                            <th className="px-3 py-2.5">Mata Pelajaran</th>
                            <th className="px-3 py-2.5">Kurikulum &amp; Kategori</th>
                            <th className="px-3 py-2.5">Jam / Mgg</th>
                            <th className="px-3 py-2.5">Dipakai di Kelas</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {paginatedSubjects.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="text-center py-8 text-gray-400">
                                    Tidak ada mata pelajaran yang sesuai filter.
                                </td>
                            </tr>
                        ) : (
                            paginatedSubjects.map((subj) => {
                                const usedClasses = getClassesUsingSubject(subj.id);
                                return (
                                    <tr key={subj.id} className="hover:bg-gray-50/70 transition">
                                        <td className="px-3 py-2.5 font-mono font-bold text-indigo-700">{subj.code}</td>
                                        <td className="px-3 py-2.5 font-semibold text-gray-900">{subj.name}</td>
                                        <td className="px-3 py-2.5 text-gray-600">
                                            <div className="flex flex-wrap items-center gap-1">
                                                {subj.curriculum && (
                                                    <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-700">
                                                        {subj.curriculum.name}
                                                    </span>
                                                )}
                                                {subj.category?.curriculum_category && (
                                                    <span className="rounded bg-purple-50 px-1.5 py-0.5 text-[10px] font-semibold text-purple-700">
                                                        {subj.category.curriculum_category.name}
                                                    </span>
                                                )}
                                                {subj.category && (
                                                    <span className="rounded bg-indigo-50 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-700">
                                                        {subj.category.name}
                                                    </span>
                                                )}
                                                {!subj.curriculum && !subj.category && <span className="text-gray-400">-</span>}
                                            </div>
                                        </td>
                                        <td className="px-3 py-2.5 font-medium">{subj.hours_per_week ?? 2} Jam</td>
                                        <td className="px-3 py-2.5">
                                            {usedClasses.length > 0 ? (
                                                <div className="flex flex-wrap gap-1">
                                                    {usedClasses.map((c) => (
                                                        <span
                                                            key={c.id}
                                                            className="rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 border border-emerald-200/70"
                                                        >
                                                            {c.name}
                                                        </span>
                                                    ))}
                                                </div>
                                            ) : (
                                                <span className="text-[11px] text-gray-400">Belum diatur di kelas</span>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>

            {/* Pagination Footer */}
            {totalItems > 0 && (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-gray-100 pt-3">
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                        <span>
                            Halaman <strong className="text-gray-800">{safePage}</strong> dari{' '}
                            <strong className="text-gray-800">{totalPages}</strong>
                        </span>
                    </div>

                    {totalPages > 1 && (
                        <div className="flex flex-wrap items-center gap-1">
                            <button
                                type="button"
                                disabled={safePage <= 1}
                                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                                className="rounded-lg border border-gray-200 bg-white px-2.5 py-1 text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                &laquo; Sebelumnya
                            </button>

                            {Array.from({ length: totalPages }, (_, i) => i + 1)
                                .filter((page) => page === 1 || page === totalPages || Math.abs(page - safePage) <= 1)
                                .reduce<Array<number | 'ellipsis'>>((acc, page, idx, arr) => {
                                    if (idx > 0 && page - arr[idx - 1] > 1) {
                                        acc.push('ellipsis');
                                    }
                                    acc.push(page);
                                    return acc;
                                }, [])
                                .map((entry, idx) =>
                                    entry === 'ellipsis' ? (
                                        <span key={`ellipsis-${idx}`} className="px-1.5 text-xs text-gray-400">
                                            ...
                                        </span>
                                    ) : (
                                        <button
                                            key={entry}
                                            type="button"
                                            onClick={() => setCurrentPage(entry)}
                                            className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                                                entry === safePage
                                                    ? 'bg-indigo-600 text-white shadow-sm'
                                                    : 'border border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
                                            }`}
                                        >
                                            {entry}
                                        </button>
                                    )
                                )}

                            <button
                                type="button"
                                disabled={safePage >= totalPages}
                                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                                className="rounded-lg border border-gray-200 bg-white px-2.5 py-1 text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                Berikutnya &raquo;
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
