import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import { SchoolClass, Semester, Subject } from '@/types';
import React from 'react';

interface Props {
    classes: Array<SchoolClass & { grade_level?: { name: string } }>;
    subjects: Subject[];
    semesters: Semester[];
    selectedClassId: number;
    selectedSubjectId: number;
    selectedSemesterId: number | null;
    onNavigate: (params: { class_id?: number; subject_id?: number; semester_id?: number | null }) => void;
    onOpenCreateModal: () => void;
}

export default function GradebookFilterBar({
    classes,
    subjects,
    semesters,
    selectedClassId,
    selectedSubjectId,
    selectedSemesterId,
    onNavigate,
    onOpenCreateModal,
}: Props) {
    return (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
                {/* 3 Selectors */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 flex-1">
                    {/* Class Selector */}
                    <div>
                        <InputLabel htmlFor="filter_class" value="Pilih Kelas Rombel" className="text-xs font-bold text-slate-700 mb-1" />
                        <select
                            id="filter_class"
                            value={selectedClassId}
                            onChange={(e) => onNavigate({ class_id: parseInt(e.target.value, 10) })}
                            className="w-full rounded-xl border-slate-300 text-xs font-bold shadow-2xs focus:border-indigo-500 focus:ring-indigo-500 py-2"
                        >
                            {classes.map((c) => (
                                <option key={c.id} value={c.id}>
                                    {c.name} {c.grade_level ? `(${c.grade_level.name})` : ''}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Subject Selector */}
                    <div>
                        <InputLabel htmlFor="filter_subject" value="Pilih Mata Pelajaran" className="text-xs font-bold text-slate-700 mb-1" />
                        <select
                            id="filter_subject"
                            value={selectedSubjectId}
                            onChange={(e) => onNavigate({ subject_id: parseInt(e.target.value, 10) })}
                            className="w-full rounded-xl border-slate-300 text-xs font-bold shadow-2xs focus:border-indigo-500 focus:ring-indigo-500 py-2"
                        >
                            {subjects.map((s) => (
                                <option key={s.id} value={s.id}>
                                    [{s.code}] {s.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Semester Selector */}
                    <div>
                        <InputLabel htmlFor="filter_semester" value="Semester Akademik" className="text-xs font-bold text-slate-700 mb-1" />
                        <select
                            id="filter_semester"
                            value={selectedSemesterId || ''}
                            onChange={(e) =>
                                onNavigate({
                                    semester_id: e.target.value ? parseInt(e.target.value, 10) : null,
                                })
                            }
                            className="w-full rounded-xl border-slate-300 text-xs font-bold shadow-2xs focus:border-indigo-500 focus:ring-indigo-500 py-2"
                        >
                            {semesters.map((sem) => (
                                <option key={sem.id} value={sem.id}>
                                    {sem.name} ({sem.academic_year?.name}) {sem.is_active ? '★ Aktif' : ''}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* Action: New Assessment Component */}
                <div className="shrink-0">
                    <PrimaryButton
                        type="button"
                        onClick={onOpenCreateModal}
                        disabled={!selectedClassId || !selectedSubjectId}
                        className="text-xs py-2 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 focus:bg-indigo-700 shadow-2xs inline-flex items-center gap-1.5 whitespace-nowrap"
                    >
                        <span className="text-sm font-bold">+</span> Komponen Asesmen Baru
                    </PrimaryButton>
                </div>
            </div>
        </div>
    );
}
