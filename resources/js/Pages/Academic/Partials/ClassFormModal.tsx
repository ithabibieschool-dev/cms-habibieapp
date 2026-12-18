import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import { GradeLevel, SchoolBranch, SchoolClass } from '@/types';
import { useForm } from '@inertiajs/react';
import React, { FormEventHandler, useEffect } from 'react';

interface Props {
    show: boolean;
    onClose: () => void;
    editingClass: SchoolClass | null;
    academicYearId: number;
    branches: SchoolBranch[];
    gradeLevels: GradeLevel[];
    teachers: Array<{ id: number; name: string; nip?: string | null }>;
    defaultBranchId?: number | null;
}

export default function ClassFormModal({
    show,
    onClose,
    editingClass,
    academicYearId,
    branches,
    gradeLevels,
    teachers,
    defaultBranchId,
}: Props) {
    const form = useForm<{
        academic_year_id: number;
        school_branch_id: number | null;
        grade_level_ids: number[];
        name: string;
        capacity: number;
        homeroom_teacher_id: number | null;
    }>({
        academic_year_id: academicYearId,
        school_branch_id: defaultBranchId || branches[0]?.id || null,
        grade_level_ids: gradeLevels[0]?.id ? [gradeLevels[0].id] : [],
        name: '',
        capacity: 32,
        homeroom_teacher_id: null,
    });

    useEffect(() => {
        if (show) {
            if (editingClass) {
                const existingIds = editingClass.grade_levels && editingClass.grade_levels.length > 0
                    ? editingClass.grade_levels.map((gl) => gl.id)
                    : editingClass.grade_level_id
                        ? [editingClass.grade_level_id]
                        : [];
                form.setData({
                    academic_year_id: editingClass.academic_year_id,
                    school_branch_id: editingClass.school_branch_id || editingClass.branch?.id || branches[0]?.id || null,
                    grade_level_ids: existingIds,
                    name: editingClass.name,
                    capacity: editingClass.capacity,
                    homeroom_teacher_id: editingClass.homeroom_teacher_id || null,
                });
            } else {
                form.reset();
                form.setData({
                    academic_year_id: academicYearId,
                    school_branch_id: defaultBranchId || branches[0]?.id || null,
                    grade_level_ids: gradeLevels[0]?.id ? [gradeLevels[0].id] : [],
                    name: '',
                    capacity: 32,
                    homeroom_teacher_id: null,
                });
            }
            form.clearErrors();
        }
    }, [show, editingClass, academicYearId, defaultBranchId]);

    const toggleGradeLevel = (glId: number) => {
        const current = form.data.grade_level_ids || [];
        if (current.includes(glId)) {
            form.setData('grade_level_ids', current.filter((id) => id !== glId));
        } else {
            form.setData('grade_level_ids', [...current, glId]);
        }
    };

    const handleSubmit: FormEventHandler = (e) => {
        e.preventDefault();
        if (editingClass) {
            form.put(route('academic.classes.update', editingClass.id), {
                preserveScroll: true,
                onSuccess: () => {
                    onClose();
                },
            });
        } else {
            form.post(route('academic.classes.store'), {
                preserveScroll: true,
                onSuccess: () => {
                    onClose();
                },
            });
        }
    };

    return (
        <Modal show={show} onClose={onClose} maxWidth="md">
            <form onSubmit={handleSubmit} className="p-6">
                <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                    <h3 className="text-base font-bold text-gray-900">
                        {editingClass ? 'Edit Rombel / Kelas' : 'Tambah Rombel / Kelas Baru'}
                    </h3>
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

                <div className="mt-4 space-y-4">
                    {branches.length > 0 && (
                        <div>
                            <InputLabel htmlFor="class_branch_id" value="Cabang / Unit Lembaga *" />
                            <select
                                id="class_branch_id"
                                className="mt-1 block w-full rounded-md border-gray-300 text-xs shadow-xs focus:border-brand-primary focus:ring-brand-light"
                                value={form.data.school_branch_id || ''}
                                onChange={(e) =>
                                    form.setData(
                                        'school_branch_id',
                                        e.target.value ? Number(e.target.value) : null
                                    )
                                }
                                required
                            >
                                {branches.map((b) => (
                                    <option key={b.id} value={b.id}>
                                        {b.name} ({b.code}) - {b.type === 'pusat' ? 'Kampus Pusat' : b.type === 'tempat_les' ? 'Tempat Les / Bimbel' : 'Cabang'}
                                    </option>
                                ))}
                            </select>
                            <InputError
                                message={form.errors.school_branch_id}
                                className="mt-1 text-xs"
                            />
                        </div>
                    )}

                    <div>
                        <InputLabel htmlFor="class_name" value="Nama Rombel / Kelas *" />
                        <TextInput
                            id="class_name"
                            type="text"
                            className="mt-1 block w-full text-xs"
                            value={form.data.name}
                            onChange={(e) => form.setData('name', e.target.value)}
                            placeholder="Contoh: 10-IPA-1, 7-A, Homeschooling Alpha"
                            required
                        />
                        <InputError message={form.errors.name} className="mt-1 text-xs" />
                    </div>

                    <div>
                        <InputLabel value="Tingkatan di Dalam Kelas Ini * (Bisa pilih lebih dari 1)" />
                        <div className="mt-1.5 grid grid-cols-2 sm:grid-cols-3 gap-1.5 max-h-40 overflow-y-auto rounded-lg border border-gray-200 p-2 bg-slate-50/60">
                            {gradeLevels.map((gl) => {
                                const checked = form.data.grade_level_ids.includes(gl.id);
                                return (
                                    <label
                                        key={gl.id}
                                        className={`flex items-center gap-1.5 rounded-md border px-2 py-1.5 text-[11px] font-semibold cursor-pointer transition ${
                                            checked
                                                ? 'border-indigo-500 bg-indigo-50 text-indigo-800'
                                                : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
                                        }`}
                                    >
                                        <input
                                            type="checkbox"
                                            checked={checked}
                                            onChange={() => toggleGradeLevel(gl.id)}
                                            className="rounded text-indigo-600 focus:ring-indigo-500"
                                        />
                                        <span className="truncate">{gl.name}</span>
                                    </label>
                                );
                            })}
                        </div>
                        <InputError
                            message={form.errors.grade_level_ids}
                            className="mt-1 text-xs"
                        />
                    </div>

                    <div>
                        <InputLabel htmlFor="capacity" value="Kapasitas Kursi *" />
                        <TextInput
                            id="capacity"
                            type="number"
                            min="1"
                            max="100"
                            className="mt-1 block w-full text-xs"
                            value={form.data.capacity}
                            onChange={(e) =>
                                form.setData('capacity', Number(e.target.value))
                            }
                            required
                        />
                        <InputError message={form.errors.capacity} className="mt-1 text-xs" />
                    </div>

                    <div>
                        <InputLabel htmlFor="homeroom_teacher_id" value="Guru Wali Kelas" />
                        <select
                            id="homeroom_teacher_id"
                            className="mt-1 block w-full rounded-md border-gray-300 text-xs shadow-xs focus:border-brand-primary focus:ring-brand-light"
                            value={form.data.homeroom_teacher_id || ''}
                            onChange={(e) =>
                                form.setData(
                                    'homeroom_teacher_id',
                                    e.target.value ? Number(e.target.value) : null
                                )
                            }
                        >
                            <option value="">-- Belum Ditentukan --</option>
                            {teachers.map((teacher) => (
                                <option key={teacher.id} value={teacher.id}>
                                    {teacher.name} {teacher.nip ? `(${teacher.nip})` : ''}
                                </option>
                            ))}
                        </select>
                        <InputError
                            message={form.errors.homeroom_teacher_id}
                            className="mt-1 text-xs"
                        />
                    </div>
                </div>

                <div className="mt-6 flex items-center justify-end gap-3 pt-3 border-t border-gray-100">
                    <SecondaryButton type="button" onClick={onClose}>
                        Batal
                    </SecondaryButton>
                    <PrimaryButton type="submit" disabled={form.processing}>
                        {editingClass ? 'Perbarui Rombel' : 'Tambah Rombel'}
                    </PrimaryButton>
                </div>
            </form>
        </Modal>
    );
}
