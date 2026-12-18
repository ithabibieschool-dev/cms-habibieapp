import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import { GradeLevel } from '@/types';
import { useForm } from '@inertiajs/react';
import React, { FormEventHandler, useEffect, useState } from 'react';

export interface GradeLevelItem extends GradeLevel {
    school_classes_count?: number;
}

interface Props {
    show: boolean;
    onClose: () => void;
    gradeLevels: GradeLevelItem[];
    onDeleteGradeLevel: (gl: GradeLevelItem) => void;
}

export default function GradeLevelModal({
    show,
    onClose,
    gradeLevels,
    onDeleteGradeLevel,
}: Props) {
    const [editingGradeLevel, setEditingGradeLevel] = useState<GradeLevelItem | null>(null);

    const form = useForm<{
        name: string;
        level_number: number;
    }>({
        name: '',
        level_number: 1,
    });

    useEffect(() => {
        if (show) {
            cancelEdit();
        }
    }, [show, gradeLevels]);

    const cancelEdit = () => {
        setEditingGradeLevel(null);
        const nextLevel =
            gradeLevels.length > 0
                ? Math.max(...gradeLevels.map((g) => g.level_number || 0)) + 1
                : 1;
        form.setData({
            name: '',
            level_number: nextLevel,
        });
        form.clearErrors();
    };

    const handleStartEdit = (gl: GradeLevelItem) => {
        setEditingGradeLevel(gl);
        form.setData({
            name: gl.name,
            level_number: gl.level_number,
        });
        form.clearErrors();
    };

    const handleSubmit: FormEventHandler = (e) => {
        e.preventDefault();
        if (editingGradeLevel) {
            form.put(route('academic.grade-levels.update', editingGradeLevel.id), {
                preserveScroll: true,
                onSuccess: () => {
                    cancelEdit();
                },
            });
        } else {
            form.post(route('academic.grade-levels.store'), {
                preserveScroll: true,
                onSuccess: () => {
                    cancelEdit();
                },
            });
        }
    };

    return (
        <Modal show={show} onClose={onClose} maxWidth="2xl">
            <div className="p-6">
                <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                    <div>
                        <h3 className="text-base font-bold text-gray-900">
                            Kelola Jenjang / Tingkat Kelas
                        </h3>
                        <p className="text-xs text-gray-500">
                            Daftar tingkatan kelas (misal: Tingkat 1–12, TK/PAUD) yang digunakan sebagai acuan pengelompokan rombel belajar.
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

                {/* Form Tambah / Edit Jenjang */}
                <form onSubmit={handleSubmit} className="mt-4 p-4 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                            {editingGradeLevel ? `Edit Jenjang: ${editingGradeLevel.name}` : '+ Tambah Jenjang Baru'}
                        </span>
                        {editingGradeLevel && (
                            <button
                                type="button"
                                onClick={cancelEdit}
                                className="text-xs text-gray-500 hover:text-rose-600 font-medium underline cursor-pointer"
                            >
                                Batal Edit
                            </button>
                        )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                            <InputLabel htmlFor="gl_level_number" value="No. Tingkat / Urutan *" />
                            <TextInput
                                id="gl_level_number"
                                type="number"
                                min="0"
                                max="99"
                                className="mt-1 block w-full text-xs"
                                value={form.data.level_number}
                                onChange={(e) => form.setData('level_number', Number(e.target.value))}
                                required
                            />
                            <InputError message={form.errors.level_number} className="mt-1 text-xs" />
                        </div>
                        <div className="sm:col-span-2">
                            <InputLabel htmlFor="gl_name" value="Nama Jenjang / Tingkat *" />
                            <TextInput
                                id="gl_name"
                                type="text"
                                className="mt-1 block w-full text-xs"
                                value={form.data.name}
                                onChange={(e) => form.setData('name', e.target.value)}
                                placeholder="Contoh: Kelas 10, Tingkat 1, TK A"
                                required
                            />
                            <InputError message={form.errors.name} className="mt-1 text-xs" />
                        </div>
                    </div>

                    <div className="mt-3 flex justify-end">
                        <PrimaryButton type="submit" disabled={form.processing}>
                            {editingGradeLevel ? 'Perbarui Jenjang' : 'Simpan Jenjang'}
                        </PrimaryButton>
                    </div>
                </form>

                {/* Tabel Daftar Jenjang */}
                <div className="mt-5">
                    <h4 className="text-xs font-bold text-gray-700 mb-2">
                        Daftar Jenjang Terdaftar ({gradeLevels.length})
                    </h4>
                    <div className="max-h-72 overflow-y-auto rounded-lg border border-gray-200">
                        <table className="w-full text-left text-xs">
                            <thead className="bg-gray-50 sticky top-0 text-gray-600 font-semibold border-b border-gray-200">
                                <tr>
                                    <th className="py-2.5 px-3 text-center w-16">Tingkat</th>
                                    <th className="py-2.5 px-3">Nama Jenjang</th>
                                    <th className="py-2.5 px-3 text-center">Rombel Terkait</th>
                                    <th className="py-2.5 px-3 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {gradeLevels.length > 0 ? (
                                    gradeLevels.map((gl) => (
                                        <tr key={gl.id} className="hover:bg-slate-50/70 transition">
                                            <td className="py-2.5 px-3 text-center font-bold text-brand-primary">
                                                <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-brand-light border border-brand-sky">
                                                    {gl.level_number}
                                                </span>
                                            </td>
                                            <td className="py-2.5 px-3 font-semibold text-gray-900">
                                                {gl.name}
                                            </td>
                                            <td className="py-2.5 px-3 text-center">
                                                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-gray-100 text-gray-700">
                                                    {gl.school_classes_count ?? 0} Kelas
                                                </span>
                                            </td>
                                            <td className="py-2.5 px-3 text-right space-x-1.5">
                                                <button
                                                    type="button"
                                                    onClick={() => handleStartEdit(gl)}
                                                    className="rounded-md p-1 text-gray-500 hover:text-brand-primary hover:bg-gray-100 transition cursor-pointer"
                                                    title="Edit Jenjang"
                                                >
                                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                                                    </svg>
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => onDeleteGradeLevel(gl)}
                                                    className={`rounded-md p-1 transition cursor-pointer ${
                                                        (gl.school_classes_count ?? 0) > 0
                                                            ? 'text-gray-300 cursor-not-allowed'
                                                            : 'text-gray-500 hover:text-rose-600 hover:bg-rose-50'
                                                    }`}
                                                    disabled={(gl.school_classes_count ?? 0) > 0}
                                                    title={
                                                        (gl.school_classes_count ?? 0) > 0
                                                            ? 'Tidak dapat dihapus karena masih digunakan oleh kelas'
                                                            : 'Hapus Jenjang'
                                                    }
                                                >
                                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                    </svg>
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={4} className="py-6 text-center text-gray-400">
                                            Belum ada data jenjang/tingkat.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div className="mt-5 flex justify-end pt-3 border-t border-gray-100">
                    <SecondaryButton type="button" onClick={onClose}>
                        Tutup
                    </SecondaryButton>
                </div>
            </div>
        </Modal>
    );
}
