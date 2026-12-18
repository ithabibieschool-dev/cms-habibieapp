import DangerButton from '@/Components/DangerButton';
import SecondaryButton from '@/Components/SecondaryButton';
import { AcademicQuarter, AcademicYear, SchoolClass, Semester } from '@/types';
import React from 'react';

export interface AcademicYearItem extends AcademicYear {
    school_classes?: SchoolClass[];
    quarters?: AcademicQuarter[];
}

interface Props {
    academicYears: AcademicYearItem[];
    currentYear: AcademicYearItem | undefined;
    onSelectYear: (yearId: number) => void;
    onSetActiveYear: (year: AcademicYearItem) => void;
    onOpenAddYearModal: () => void;
    onOpenEditYearModal: (year: AcademicYearItem) => void;
    onDeleteYear: (year: AcademicYearItem) => void;
    onOpenEditSemesterModal: (sem: Semester) => void;
    onSetActiveSemester: (semesterId: number, semesterName: string) => void;
    onOpenEditQuarterModal: (quarter: AcademicQuarter) => void;
    onSetActiveQuarter: (quarterId: number, quarterName: string) => void;
}

export default function AcademicYearHeaderBar({
    academicYears,
    currentYear,
    onSelectYear,
    onSetActiveYear,
    onOpenAddYearModal,
    onOpenEditYearModal,
    onDeleteYear,
    onOpenEditSemesterModal,
    onSetActiveSemester,
    onOpenEditQuarterModal,
    onSetActiveQuarter,
}: Props) {
    return (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Academic Year Selection */}
            <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm lg:col-span-1">
                <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                    <h3 className="text-sm font-semibold text-gray-900">
                        Tahun Ajaran
                    </h3>
                    <button
                        type="button"
                        onClick={onOpenAddYearModal}
                        className="text-xs font-semibold text-brand-primary hover:text-brand-dark cursor-pointer"
                    >
                        + Tambah Baru
                    </button>
                </div>

                <div className="mt-4 space-y-2">
                    {academicYears.map((year) => {
                        const isSelected = year.id === currentYear?.id;
                        return (
                            <div
                                key={year.id}
                                onClick={() => onSelectYear(year.id)}
                                className={`flex cursor-pointer items-center justify-between rounded-xl border p-3.5 transition ${
                                    isSelected
                                        ? 'border-brand-primary bg-brand-light shadow-xs'
                                        : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                                }`}
                            >
                                <div>
                                    <div className="flex items-center gap-2">
                                        <span
                                            className={`text-sm font-bold ${
                                                isSelected ? 'text-brand-dark' : 'text-gray-900'
                                            }`}
                                        >
                                            {year.name}
                                        </span>
                                        {year.is_active && (
                                            <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                                                Aktif Utama
                                            </span>
                                        )}
                                    </div>
                                    <span className="text-[11px] text-gray-500 font-mono">
                                        {year.start_date || '-'} s/d {year.end_date || '-'}
                                    </span>
                                </div>

                                <div className="flex items-center gap-2">
                                    {!year.is_active && (
                                        <button
                                            type="button"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                onSetActiveYear(year);
                                            }}
                                            className="rounded-lg border border-gray-300 bg-white px-2 py-1 text-[11px] font-medium text-gray-600 hover:bg-gray-100 cursor-pointer"
                                            title="Set Sebagai Tahun Ajaran Aktif"
                                        >
                                            Set Aktif
                                        </button>
                                    )}
                                    <span className="rounded-lg bg-gray-100 px-2 py-1 text-[11px] font-semibold text-gray-700">
                                        {year.school_classes_count ?? year.school_classes?.length ?? 0} Kelas
                                    </span>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Active Year Detail & Semesters Card */}
            {currentYear && (
                <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm lg:col-span-2 flex flex-col justify-between">
                    <div>
                        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-gray-100 pb-4">
                            <div>
                                <div className="flex items-center gap-2">
                                    <h3 className="text-lg font-bold text-gray-900">
                                        Tahun Ajaran {currentYear.name}
                                    </h3>
                                    {currentYear.is_active ? (
                                        <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                                            Status: Sedang Berjalan
                                        </span>
                                    ) : (
                                        <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-600">
                                            Nonaktif
                                        </span>
                                    )}
                                </div>
                                <p className="mt-1 text-xs text-gray-500 font-mono">
                                    Periode: {currentYear.start_date} s/d {currentYear.end_date}
                                </p>
                            </div>

                            {/* Action buttons for Academic Year */}
                            <div className="flex items-center gap-2">
                                <SecondaryButton
                                    type="button"
                                    onClick={() => onOpenEditYearModal(currentYear)}
                                    className="inline-flex items-center gap-1.5 text-xs"
                                >
                                    <svg className="w-3.5 h-3.5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                                    </svg>
                                    Edit Tahun Ajaran
                                </SecondaryButton>

                                {!currentYear.is_active && (currentYear.school_classes_count ?? 0) === 0 && (
                                    <DangerButton
                                        type="button"
                                        onClick={() => onDeleteYear(currentYear)}
                                        className="inline-flex items-center gap-1 text-xs"
                                        title="Hapus Tahun Ajaran (Hanya jika belum memiliki data rombel)"
                                    >
                                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                        </svg>
                                        Hapus
                                    </DangerButton>
                                )}
                            </div>
                        </div>

                        {/* Semesters in this Academic Year */}
                        <h4 className="mt-4 text-xs font-bold uppercase tracking-wider text-gray-500">
                            Semester Akademik
                        </h4>
                        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                            {currentYear.semesters?.map((sem) => (
                                <div
                                    key={sem.id}
                                    className={`flex items-center justify-between rounded-xl border p-3.5 transition bg-white ${
                                        sem.is_active
                                            ? 'border-brand-sky ring-1 ring-brand-sky/50 shadow-xs'
                                            : 'border-gray-200'
                                    }`}
                                >
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs font-bold text-gray-900">
                                                {sem.name}
                                            </span>
                                            {sem.is_active ? (
                                                <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                                                    Semester Berjalan
                                                </span>
                                            ) : (
                                                <span className="text-[10px] text-gray-400">
                                                    Nonaktif
                                                </span>
                                            )}
                                        </div>
                                        <span className="text-[11px] text-gray-500 font-mono mt-0.5 block">
                                            {sem.start_date || '-'} s/d {sem.end_date || '-'}
                                        </span>
                                    </div>

                                    <div className="flex items-center gap-1.5">
                                        <button
                                            type="button"
                                            onClick={() => onOpenEditSemesterModal(sem)}
                                            className="rounded-lg p-1 text-gray-500 hover:text-brand-primary hover:bg-gray-100 transition cursor-pointer"
                                            title="Ubah Tanggal Semester"
                                        >
                                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                                            </svg>
                                        </button>

                                        {!sem.is_active && currentYear.is_active && (
                                            <button
                                                type="button"
                                                onClick={() => onSetActiveSemester(sem.id, sem.name)}
                                                className="rounded-lg border border-brand-sky bg-brand-light px-2.5 py-1 text-xs font-semibold text-brand-primary hover:bg-brand-light transition cursor-pointer"
                                            >
                                                Aktifkan
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Quarters in this Academic Year (Per 3 Bulan) */}
                        <h4 className="mt-5 text-xs font-bold uppercase tracking-wider text-gray-500">
                            Quarter Akademik (Per 3 Bulan)
                        </h4>
                        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                            {currentYear.semesters?.map((sem) => {
                                const semQuarters = sem.quarters || [];
                                return (
                                    <div key={`q-group-${sem.id}`} className="rounded-xl border border-gray-200 bg-slate-50/60 p-3 space-y-2">
                                        <div className="flex items-center justify-between">
                                            <span className="text-[11px] font-bold text-slate-700">{sem.name}</span>
                                            <span className="text-[10px] text-slate-400">
                                                {sem.semester_number === 1 ? 'Q1 & Q2' : 'Q3 & Q4'}
                                            </span>
                                        </div>
                                        <div className="space-y-2">
                                            {semQuarters.map((q) => (
                                                <div
                                                    key={q.id}
                                                    className={`flex items-center justify-between rounded-lg border bg-white p-2.5 transition ${
                                                        q.is_active
                                                            ? 'border-indigo-400 ring-1 ring-indigo-300/60 shadow-2xs'
                                                            : 'border-gray-200'
                                                    }`}
                                                >
                                                    <div>
                                                        <div className="flex items-center gap-1.5">
                                                            <span className="text-xs font-extrabold text-gray-900">{q.name}</span>
                                                            {q.is_active ? (
                                                                <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-bold text-indigo-800">
                                                                    Quarter Berjalan
                                                                </span>
                                                            ) : (
                                                                <span className="text-[10px] text-gray-400">Nonaktif</span>
                                                            )}
                                                        </div>
                                                        <span className="text-[11px] text-gray-500 font-mono mt-0.5 block">
                                                            {q.start_date || '-'} s/d {q.end_date || '-'}
                                                        </span>
                                                    </div>
                                                    <div className="flex items-center gap-1">
                                                        <button
                                                            type="button"
                                                            onClick={() => onOpenEditQuarterModal(q)}
                                                            className="rounded-lg p-1 text-gray-500 hover:text-brand-primary hover:bg-gray-100 transition cursor-pointer"
                                                            title="Ubah Tanggal Quarter"
                                                        >
                                                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                                                            </svg>
                                                        </button>
                                                        {!q.is_active && currentYear.is_active && (
                                                            <button
                                                                type="button"
                                                                onClick={() => onSetActiveQuarter(q.id, `${q.name} (${sem.name})`)}
                                                                className="rounded-lg border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-100 transition cursor-pointer"
                                                            >
                                                                Aktifkan
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>
                                            ))}
                                            {semQuarters.length === 0 && (
                                                <div className="text-[11px] text-slate-400 italic py-1">
                                                    Belum ada data quarter untuk semester ini.
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
