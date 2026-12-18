import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import { AcademicYear, GradeLevel, SchoolBranch, SchoolClass } from '@/types';
import React from 'react';

export interface EnrolledStudentItem {
    id: number;
    name: string;
    nisn?: string | null;
    nis?: string | null;
    gender: 'L' | 'P';
    learning_type: string;
    status: string;
}

export interface ClassItem extends SchoolClass {
    students_count?: number;
    active_students_count?: number;
    enrolled_students?: EnrolledStudentItem[];
}

interface Props {
    classes: ClassItem[];
    currentYear: AcademicYear | undefined;
    branches: SchoolBranch[];
    selectedBranchId: number | null;
    availableSourceYearsCount: number;
    onSelectBranch: (branchId: number | null) => void;
    onOpenCloneModal: () => void;
    onOpenCreateClassModal: () => void;
    onOpenEditClassModal: (cls: SchoolClass) => void;
    onOpenClassSubjectsModal: (cls: SchoolClass) => void;
    onDeleteClass: (cls: SchoolClass) => void;
    onViewStudents: (cls: ClassItem) => void;
}

export default function AcademicClassTable({
    classes,
    currentYear,
    branches,
    selectedBranchId,
    availableSourceYearsCount,
    onSelectBranch,
    onOpenCloneModal,
    onOpenCreateClassModal,
    onOpenEditClassModal,
    onOpenClassSubjectsModal,
    onDeleteClass,
    onViewStudents,
}: Props) {
    return (
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-gray-100 pb-4">
                <div>
                    <h3 className="text-base font-semibold text-gray-900">
                        Daftar Rombel / Kelas ({currentYear?.name || '-'})
                    </h3>
                    <p className="text-xs text-gray-500">
                        Alokasi ruang kelas, wali kelas, serta okupansi siswa per rombongan belajar.
                    </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                    {branches.length > 1 && (
                        <div className="flex items-center gap-1.5">
                            <label htmlFor="branch_filter" className="text-xs font-semibold text-gray-500">
                                Cabang:
                            </label>
                            <select
                                id="branch_filter"
                                value={selectedBranchId || ''}
                                onChange={(e) => onSelectBranch(e.target.value ? Number(e.target.value) : null)}
                                className="rounded-lg border-gray-300 py-1 pl-2.5 pr-8 text-xs font-medium text-gray-800 shadow-2xs focus:border-brand-primary focus:ring-brand-light"
                            >
                                <option value="">Semua Cabang ({branches.length})</option>
                                {branches.map((b) => (
                                    <option key={b.id} value={b.id}>
                                        {b.name} ({b.code})
                                    </option>
                                ))}
                            </select>
                        </div>
                    )}
                    {availableSourceYearsCount > 0 && (
                        <button
                            type="button"
                            onClick={onOpenCloneModal}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-brand-primary bg-brand-light border border-brand-sky rounded-lg hover:bg-brand-light transition shadow-xs cursor-pointer"
                        >
                            <svg className="w-3.5 h-3.5 text-brand-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                            </svg>
                            Salin Rombel dari Tahun Lain
                        </button>
                    )}
                    <span className="text-xs font-medium text-gray-600 bg-gray-100 px-2.5 py-1.5 rounded-lg">
                        {classes.length} Kelas Terdaftar
                    </span>
                </div>
            </div>

            {classes.length === 0 ? (
                <div className="my-10 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-gray-100 text-gray-400">
                        <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                        </svg>
                    </div>
                    <h4 className="mt-3 text-sm font-semibold text-gray-800">
                        Belum ada rombel pada tahun ajaran ini
                    </h4>
                    <p className="mt-1 text-xs text-gray-500">
                        Anda dapat menyalin rombel dari tahun ajaran sebelumnya atau menambahkan rombel baru secara manual.
                    </p>
                    <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
                        {availableSourceYearsCount > 0 && (
                            <SecondaryButton type="button" onClick={onOpenCloneModal}>
                                <svg className="w-4 h-4 mr-1.5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                </svg>
                                Salin Rombel dari Tahun Lalu
                            </SecondaryButton>
                        )}
                        <PrimaryButton type="button" onClick={onOpenCreateClassModal}>
                            + Tambah Kelas Baru
                        </PrimaryButton>
                    </div>
                </div>
            ) : (
                <div className="mt-6 overflow-x-auto">
                    <table className="w-full text-left text-xs sm:text-sm">
                        <thead>
                            <tr className="border-b border-gray-100 text-gray-500 font-medium text-xs">
                                <th className="pb-3 pl-2">Nama Rombel / Kelas</th>
                                <th className="pb-3">Jenjang Tingkat</th>
                                <th className="pb-3">Wali Kelas</th>
                                <th className="pb-3">Okupansi Siswa</th>
                                <th className="pb-3">Status Kursi</th>
                                <th className="pb-3 text-right pr-2">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {classes.map((cls) => {
                                const enrolledCount = cls.students_count || 0;
                                const capacity = cls.capacity || 30;
                                const isFull = enrolledCount >= capacity;
                                const remainingSeats = Math.max(0, capacity - enrolledCount);
                                const percentFilled = Math.min(100, Math.round((enrolledCount / capacity) * 100));

                                return (
                                    <tr key={cls.id} className="transition hover:bg-gray-50/60">
                                        <td className="py-3.5 pl-2 font-semibold text-gray-900">
                                            <div className="flex items-center gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => onViewStudents(cls)}
                                                    className="hover:text-brand-primary hover:underline text-left font-bold cursor-pointer"
                                                    title="Klik untuk melihat daftar siswa di rombel ini"
                                                >
                                                    {cls.name}
                                                </button>
                                                {cls.branch && (
                                                    <span
                                                        className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-mono font-bold ${
                                                            cls.branch.type === 'pusat'
                                                                ? 'bg-brand-light text-brand-primary border border-brand-sky'
                                                                : cls.branch.type === 'tempat_les'
                                                                ? 'bg-amber-50 text-amber-800 border border-amber-200'
                                                                : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                                                        }`}
                                                        title={`Unit: ${cls.branch.name} (${cls.branch.type === 'pusat' ? 'Pusat' : cls.branch.type === 'tempat_les' ? 'Tempat Les' : 'Cabang'})`}
                                                    >
                                                        {cls.branch.code}
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="py-3.5 text-gray-600">
                                            {cls.grade_levels && cls.grade_levels.length > 0 ? (
                                                <div className="flex flex-wrap gap-1">
                                                    {cls.grade_levels.map((gl) => (
                                                        <span key={gl.id} className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                                                            {gl.name}
                                                        </span>
                                                    ))}
                                                </div>
                                            ) : (
                                                <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700">
                                                    {cls.grade_level?.name || '-'}
                                                </span>
                                            )}
                                        </td>
                                        <td className="py-3.5 text-gray-700">
                                            {cls.homeroom_teacher ? (
                                                <div className="flex items-center gap-1.5">
                                                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-light text-[10px] font-bold text-brand-primary">
                                                        {cls.homeroom_teacher.name.substring(0, 1)}
                                                    </div>
                                                    <span className="font-medium text-xs">
                                                        {cls.homeroom_teacher.name}
                                                    </span>
                                                </div>
                                            ) : (
                                                <span className="italic text-gray-400 text-xs">
                                                    Belum Ditugaskan
                                                </span>
                                            )}
                                        </td>
                                        <td className="py-3.5">
                                            <div className="flex items-center gap-2 max-w-xs">
                                                <div className="flex-1">
                                                    <div className="flex justify-between text-[11px] font-medium text-gray-600 mb-1">
                                                        <span>{enrolledCount} / {capacity} Siswa</span>
                                                        <span>{percentFilled}%</span>
                                                    </div>
                                                    <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
                                                        <div
                                                            className={`h-full rounded-full transition-all ${
                                                                isFull
                                                                    ? 'bg-rose-500'
                                                                    : percentFilled > 80
                                                                    ? 'bg-amber-500'
                                                                    : 'bg-emerald-500'
                                                            }`}
                                                            style={{ width: `${percentFilled}%` }}
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="py-3.5">
                                            {isFull ? (
                                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-rose-100 text-rose-800">
                                                    <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
                                                    Penuh
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800">
                                                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                                    Tersisa {remainingSeats} Kursi
                                                </span>
                                            )}
                                        </td>
                                        <td className="py-3.5 text-right pr-2">
                                            <div className="flex items-center justify-end gap-1.5">
                                                <button
                                                    type="button"
                                                    onClick={() => onOpenClassSubjectsModal(cls)}
                                                    className="rounded-lg px-2 py-1 text-[11px] font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 transition cursor-pointer"
                                                    title="Atur Mata Pelajaran Kelas"
                                                >
                                                    📚 Mapel ({cls.class_subjects?.length ?? 0})
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => onViewStudents(cls)}
                                                    className="rounded-lg p-1.5 text-brand-primary hover:bg-brand-light transition cursor-pointer"
                                                    title="Lihat Anggota Siswa"
                                                >
                                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                                                    </svg>
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => onOpenEditClassModal(cls)}
                                                    className="rounded-lg p-1.5 text-gray-500 hover:text-brand-primary hover:bg-gray-100 transition cursor-pointer"
                                                    title="Edit Rombel"
                                                >
                                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                                                    </svg>
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => onDeleteClass(cls)}
                                                    className="rounded-lg p-1.5 text-gray-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                                                    title="Hapus Rombel"
                                                >
                                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                    </svg>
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
