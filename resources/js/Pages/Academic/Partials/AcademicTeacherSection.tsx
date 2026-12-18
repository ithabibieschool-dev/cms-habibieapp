import { Employee, Subject } from '@/types';
import { Link } from '@inertiajs/react';
import React, { useState } from 'react';

interface Props {
    teachers: Employee[];
    subjects: Subject[];
    selectedBranchId: number | null;
}

export default function AcademicTeacherSection({
    teachers = [],
    subjects = [],
    selectedBranchId,
}: Props) {
    const [search, setSearch] = useState('');
    const [selectedSubjectId, setSelectedSubjectId] = useState('');

    const filteredTeachers = teachers.filter((t) => {
        if (selectedBranchId && t.branches && t.branches.length > 0) {
            if (!t.branches.some((b) => b.id === selectedBranchId)) {
                return false;
            }
        }
        if (selectedSubjectId) {
            if (!(t.subjects || []).some((s) => String(s.id) === selectedSubjectId)) {
                return false;
            }
        }
        const q = search.trim().toLowerCase();
        if (!q) return true;
        return (
            t.name.toLowerCase().includes(q) ||
            (t.nip || '').toLowerCase().includes(q) ||
            (t.specialization_notes || '').toLowerCase().includes(q)
        );
    });

    return (
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-gray-100 pb-4">
                <div>
                    <h3 className="text-base font-semibold text-gray-900">
                        Guru &amp; Kompetensi Mengajar
                    </h3>
                    <p className="text-xs text-gray-500">
                        Daftar pendidik beserta spesialisasi mata pelajaran dan tingkatan yang dikuasai. Pengaturan kompetensi dilakukan di halaman Kurikulum.
                    </p>
                </div>
                <Link
                    href={`${route('curriculum.index')}?tab=teacher_competencies`}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 transition shrink-0"
                >
                    <span>Atur Kompetensi di Kurikulum</span>
                    <span>&rarr;</span>
                </Link>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Cari nama guru atau spesialisasi..."
                        className="w-full sm:w-64 rounded-lg border-gray-300 text-xs focus:border-indigo-500 focus:ring-indigo-500"
                    />
                    <select
                        value={selectedSubjectId}
                        onChange={(e) => setSelectedSubjectId(e.target.value)}
                        className="rounded-lg border-gray-300 text-xs focus:border-indigo-500 focus:ring-indigo-500"
                    >
                        <option value="">Semua Mata Pelajaran</option>
                        {subjects.map((s) => (
                            <option key={s.id} value={s.id}>
                                {s.name} ({s.code})
                            </option>
                        ))}
                    </select>
                </div>
                <span className="text-xs text-gray-500">
                    Menampilkan <strong className="text-gray-800">{filteredTeachers.length}</strong> pendidik
                </span>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-gray-700">
                    <thead className="bg-gray-50 text-gray-600 uppercase font-semibold border-b border-gray-200">
                        <tr>
                            <th className="px-3 py-2.5">Nama Pendidik</th>
                            <th className="px-3 py-2.5">Mata Pelajaran Diampu</th>
                            <th className="px-3 py-2.5">Tingkatan</th>
                            <th className="px-3 py-2.5">Spesialisasi / Gaya Mengajar</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {filteredTeachers.length === 0 ? (
                            <tr>
                                <td colSpan={4} className="text-center py-8 text-gray-400">
                                    Tidak ada data pendidik yang sesuai filter.
                                </td>
                            </tr>
                        ) : (
                            filteredTeachers.map((teacher) => (
                                <tr key={teacher.id} className="hover:bg-gray-50/70 transition">
                                    <td className="px-3 py-2.5">
                                        <Link
                                            href={route('employees.show', teacher.id)}
                                            className="font-semibold text-gray-900 hover:text-indigo-600 hover:underline"
                                        >
                                            {teacher.name}
                                        </Link>
                                        <div className="text-[11px] text-gray-400">
                                            NIP: {teacher.nip || '-'}
                                        </div>
                                    </td>
                                    <td className="px-3 py-2.5">
                                        {teacher.subjects && teacher.subjects.length > 0 ? (
                                            <div className="flex flex-wrap gap-1">
                                                {teacher.subjects.map((s) => (
                                                    <span
                                                        key={s.id}
                                                        className="rounded bg-indigo-50 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-700"
                                                    >
                                                        {s.name}
                                                    </span>
                                                ))}
                                            </div>
                                        ) : (
                                            <span className="text-gray-400 italic">Belum diatur</span>
                                        )}
                                    </td>
                                    <td className="px-3 py-2.5">
                                        {teacher.grade_levels && teacher.grade_levels.length > 0 ? (
                                            <div className="flex flex-wrap gap-1">
                                                {teacher.grade_levels.map((g) => (
                                                    <span
                                                        key={g.id}
                                                        className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-700"
                                                    >
                                                        {g.name}
                                                    </span>
                                                ))}
                                            </div>
                                        ) : (
                                            <span className="text-gray-400">-</span>
                                        )}
                                    </td>
                                    <td className="px-3 py-2.5 text-gray-600 max-w-xs">
                                        {teacher.specialization_notes || (teacher.teaching_styles && teacher.teaching_styles.length > 0 ? teacher.teaching_styles.join(', ') : '-')}
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
