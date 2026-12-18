import { Student } from '@/types';
import React from 'react';

interface Props {
    student: Student;
    availableStudents: Student[];
    activeStudentId: number | null;
    onSwitchChild: (studentId: number) => void;
    onOpenLeaveModal: () => void;
}

export default function ParentPortalHeader({
    student,
    availableStudents,
    activeStudentId,
    onSwitchChild,
    onOpenLeaveModal,
}: Props) {
    return (
        <div className="space-y-4">
            {/* Switcher Anak (Jika Memiliki Lebih dari 1 Anak) */}
            {availableStudents.length > 1 && (
                <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 bg-white p-3 rounded-2xl border border-slate-100 shadow-2xs">
                    <span className="text-xs font-semibold text-slate-500 whitespace-nowrap">
                        Pilih Putra/Putri:
                    </span>
                    {availableStudents.map((child) => (
                        <button
                            key={child.id}
                            type="button"
                            onClick={() => onSwitchChild(child.id)}
                            className={`inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                                child.id === activeStudentId
                                    ? 'bg-indigo-600 text-white shadow-xs ring-2 ring-indigo-600 ring-offset-2'
                                    : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
                            }`}
                        >
                            <div
                                className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold ${
                                    child.id === activeStudentId
                                        ? 'bg-indigo-500 text-white'
                                        : 'bg-indigo-100 text-indigo-700'
                                }`}
                            >
                                {child.name.charAt(0).toUpperCase()}
                            </div>
                            <span className="truncate max-w-[140px]">{child.name}</span>
                        </button>
                    ))}
                </div>
            )}

            {/* Profil Banner Anak Terpilih */}
            <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white p-5 sm:p-6 shadow-xs">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-4">
                        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-tr from-indigo-600 to-indigo-400 text-xl font-black text-white shadow-md shadow-indigo-100">
                            {student.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                            <div className="flex items-center gap-2 flex-wrap">
                                <h2 className="text-lg font-bold text-slate-900 sm:text-xl">{student.name}</h2>
                                <span
                                    className={`rounded-md px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider ${
                                        student.learning_type === 'homeschooling'
                                            ? 'bg-amber-50 text-amber-800 border border-amber-200'
                                            : 'bg-blue-50 text-blue-800 border border-blue-200'
                                    }`}
                                >
                                    {student.learning_type === 'homeschooling'
                                        ? 'Homeschooling Mandiri'
                                        : 'Kelas Reguler'}
                                </span>
                            </div>
                            <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                                <span>
                                    NIS: <strong className="text-slate-700">{student.nis}</strong>
                                </span>
                                {student.nisn && (
                                    <>
                                        <span>&bull;</span>
                                        <span>
                                            NISN: <strong className="text-slate-700">{student.nisn}</strong>
                                        </span>
                                    </>
                                )}
                                <span>&bull;</span>
                                <span>
                                    Rombel:{' '}
                                    <strong className="text-slate-700">
                                        {student.current_class?.name || 'Tanpa Rombel'}
                                    </strong>
                                </span>
                                {student.current_class?.homeroom_teacher && (
                                    <>
                                        <span>&bull;</span>
                                        <span>
                                            Wali Kelas:{' '}
                                            <strong className="text-slate-700">
                                                {student.current_class.homeroom_teacher.name}
                                            </strong>
                                        </span>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Action & Status */}
                    <div className="flex items-center gap-2.5">
                        <button
                            type="button"
                            onClick={onOpenLeaveModal}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs shadow-xs shadow-indigo-100 transition"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                            </svg>
                            <span>Ajukan Izin / Sakit</span>
                        </button>

                        <div className="rounded-xl bg-slate-50 px-3.5 py-2 text-xs border border-slate-100">
                            <span className="text-slate-400 block text-[10px] uppercase font-bold">
                                Status Belajar
                            </span>
                            <span className="font-semibold text-emerald-700 flex items-center gap-1.5">
                                <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
                                Siswa Aktif Terdaftar
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
