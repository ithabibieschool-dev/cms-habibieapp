import Modal from '@/Components/Modal';
import SecondaryButton from '@/Components/SecondaryButton';
import { Link } from '@inertiajs/react';
import React, { useState } from 'react';
import { ClassItem } from './AcademicClassTable';

interface Props {
    show: boolean;
    onClose: () => void;
    viewingClass: ClassItem | null;
}

export default function ClassEnrolledStudentsModal({
    show,
    onClose,
    viewingClass,
}: Props) {
    const [studentSearch, setStudentSearch] = useState('');

    if (!viewingClass) return null;

    const filteredEnrolledStudents = (viewingClass.enrolled_students || []).filter((s) => {
        if (!studentSearch) return true;
        const q = studentSearch.toLowerCase();
        return (
            s.name.toLowerCase().includes(q) ||
            (s.nisn && s.nisn.toLowerCase().includes(q)) ||
            (s.nis && s.nis.toLowerCase().includes(q))
        );
    });

    return (
        <Modal show={show} onClose={onClose} maxWidth="3xl">
            <div className="p-6">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-gray-100 pb-4">
                    <div>
                        <div className="flex items-center gap-2">
                            <h3 className="text-base font-bold text-gray-900">
                                Anggota Siswa: {viewingClass.name}
                            </h3>
                            <span className="rounded-md bg-brand-light px-2 py-0.5 text-xs font-semibold text-brand-primary">
                                {viewingClass.grade_level?.name || '-'}
                            </span>
                        </div>
                        <p className="text-xs text-gray-500 mt-1">
                            Wali Kelas:{' '}
                            <span className="font-medium text-gray-800">
                                {viewingClass.homeroom_teacher?.name || 'Belum ditugaskan'}
                            </span>{' '}
                            • Okupansi:{' '}
                            <span className="font-medium text-gray-800">
                                {viewingClass.students_count || 0} / {viewingClass.capacity} Siswa
                            </span>
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600 cursor-pointer"
                    >
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* Search Filter Inside Modal */}
                <div className="mt-4 flex items-center justify-between gap-3">
                    <div className="relative w-full max-w-sm">
                        <input
                            type="text"
                            value={studentSearch}
                            onChange={(e) => setStudentSearch(e.target.value)}
                            placeholder="Cari nama siswa, NISN, atau NIS..."
                            className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-gray-300 focus:ring-brand-light focus:border-brand-primary shadow-2xs"
                        />
                        <svg
                            className="w-4 h-4 text-gray-400 absolute left-2.5 top-2"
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
                    </div>
                    <span className="text-xs text-gray-500 font-medium whitespace-nowrap">
                        {viewingClass.active_students_count || 0} Siswa Aktif
                    </span>
                </div>

                {/* Student List Table */}
                <div className="mt-3 max-h-96 overflow-y-auto rounded-lg border border-gray-200">
                    <table className="w-full text-left text-xs">
                        <thead className="bg-gray-50 sticky top-0 text-gray-600 font-semibold border-b border-gray-200">
                            <tr>
                                <th className="py-2.5 px-3 text-center w-12">No</th>
                                <th className="py-2.5 px-3">Nama Siswa</th>
                                <th className="py-2.5 px-3">NISN / NIS</th>
                                <th className="py-2.5 px-3 text-center w-16">L/P</th>
                                <th className="py-2.5 px-3">Jalur Belajar</th>
                                <th className="py-2.5 px-3 text-center">Status</th>
                                <th className="py-2.5 px-3 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {filteredEnrolledStudents.length > 0 ? (
                                filteredEnrolledStudents.map((s, idx) => (
                                    <tr key={s.id} className="hover:bg-slate-50/60 transition">
                                        <td className="py-2.5 px-3 text-center text-gray-400 font-mono">
                                            {idx + 1}
                                        </td>
                                        <td className="py-2.5 px-3">
                                            <Link
                                                href={route('students.show', s.id)}
                                                className="font-semibold text-gray-900 hover:text-brand-primary hover:underline"
                                            >
                                                {s.name}
                                            </Link>
                                        </td>
                                        <td className="py-2.5 px-3 font-mono text-gray-500">
                                            {s.nisn || s.nis || '-'}
                                        </td>
                                        <td className="py-2.5 px-3 text-center">
                                            <span
                                                className={`inline-flex px-1.5 py-0.5 rounded text-[10px] font-bold ${
                                                    s.gender === 'L' ? 'bg-blue-100 text-blue-700' : 'bg-rose-100 text-rose-700'
                                                }`}
                                            >
                                                {s.gender}
                                            </span>
                                        </td>
                                        <td className="py-2.5 px-3">
                                            {s.learning_type === 'homeschooling' ? (
                                                <span className="text-purple-700 font-semibold text-[11px]">
                                                    ★ Homeschooling
                                                </span>
                                            ) : (
                                                <span className="text-gray-600 text-[11px]">
                                                    Reguler
                                                </span>
                                            )}
                                        </td>
                                        <td className="py-2.5 px-3 text-center">
                                            <span
                                                className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-semibold capitalize ${
                                                    s.status === 'aktif'
                                                        ? 'bg-emerald-100 text-emerald-800'
                                                        : s.status === 'lulus'
                                                        ? 'bg-blue-100 text-blue-800'
                                                        : 'bg-rose-100 text-rose-800'
                                                }`}
                                            >
                                                {s.status.replace('_', ' ')}
                                            </span>
                                        </td>
                                        <td className="py-2.5 px-3 text-right">
                                            <Link
                                                href={route('students.show', s.id)}
                                                className="text-brand-primary hover:text-brand-dark font-semibold text-xs inline-flex items-center gap-1"
                                            >
                                                Detail
                                                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                                                </svg>
                                            </Link>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={7} className="py-8 text-center text-gray-400">
                                        {studentSearch
                                            ? `Tidak ditemukan siswa dengan kata kunci "${studentSearch}".`
                                            : 'Belum ada siswa yang dialokasikan ke dalam rombel/kelas ini.'}
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-gray-100 mt-4">
                    <span className="text-xs text-gray-500">
                        Total: {filteredEnrolledStudents.length} siswa ditampilkan
                    </span>
                    <SecondaryButton type="button" onClick={onClose}>
                        Tutup
                    </SecondaryButton>
                </div>
            </div>
        </Modal>
    );
}
