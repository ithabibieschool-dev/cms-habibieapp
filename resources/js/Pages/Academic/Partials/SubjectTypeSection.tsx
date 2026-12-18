import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import { SubjectTypeItem } from '@/types';
import { router, useForm } from '@inertiajs/react';
import React, { FormEventHandler, useState } from 'react';

interface Props {
    subjectTypes: SubjectTypeItem[];
}

export default function SubjectTypeSection({ subjectTypes }: Props) {
    const [showModal, setShowModal] = useState(false);
    const [editingType, setEditingType] = useState<SubjectTypeItem | null>(null);

    const form = useForm({
        name: '',
        code: '',
        description: '',
        order: subjectTypes.length + 1,
        is_active: true,
    });

    const openCreate = () => {
        setEditingType(null);
        form.setData({
            name: '',
            code: '',
            description: '',
            order: subjectTypes.length + 1,
            is_active: true,
        });
        form.clearErrors();
        setShowModal(true);
    };

    const openEdit = (item: SubjectTypeItem) => {
        setEditingType(item);
        form.setData({
            name: item.name,
            code: item.code,
            description: item.description ?? '',
            order: item.order,
            is_active: item.is_active,
        });
        form.clearErrors();
        setShowModal(true);
    };

    const handleSubmit: FormEventHandler = (e) => {
        e.preventDefault();
        if (editingType) {
            form.patch(route('academic.subject-types.update', editingType.id), {
                preserveScroll: true,
                onSuccess: () => setShowModal(false),
            });
        } else {
            form.post(route('academic.subject-types.store'), {
                preserveScroll: true,
                onSuccess: () => {
                    form.reset();
                    setShowModal(false);
                },
            });
        }
    };

    const handleDelete = (item: SubjectTypeItem) => {
        if (!confirm(`Hapus tipe mapel "${item.name}"?`)) return;
        router.delete(route('academic.subject-types.destroy', item.id), {
            preserveScroll: true,
        });
    };

    return (
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h3 className="text-sm font-bold text-gray-900">
                        Pengaturan Tipe Mata Pelajaran (Custom)
                    </h3>
                    <p className="mt-0.5 text-xs text-gray-500">
                        Kelola daftar tipe mapel yang tersedia saat menambah atau mengubah mata pelajaran.
                    </p>
                </div>
                <PrimaryButton type="button" onClick={openCreate}>
                    + Tambah Tipe Mapel
                </PrimaryButton>
            </div>

            {subjectTypes.length === 0 ? (
                <div className="rounded-lg border border-dashed border-gray-200 py-6 text-center text-xs text-gray-500">
                    Belum ada tipe mata pelajaran terdaftar.
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    {subjectTypes.map((item) => (
                        <div
                            key={item.id}
                            className={`flex flex-col justify-between rounded-xl border p-3.5 transition ${
                                item.is_active
                                    ? 'border-gray-200 bg-gray-50/60'
                                    : 'border-gray-200 bg-gray-100/60 opacity-70'
                            }`}
                        >
                            <div>
                                <div className="flex items-start justify-between gap-2">
                                    <div>
                                        <span className="font-mono text-[10px] font-semibold text-indigo-600">
                                            {item.code}
                                        </span>
                                        <h4 className="text-sm font-bold text-gray-900">{item.name}</h4>
                                    </div>
                                    <span
                                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                            item.is_active
                                                ? 'bg-emerald-50 text-emerald-700'
                                                : 'bg-gray-200 text-gray-600'
                                        }`}
                                    >
                                        {item.is_active ? 'Aktif' : 'Nonaktif'}
                                    </span>
                                </div>
                                {item.description && (
                                    <p className="mt-1.5 text-[11px] leading-relaxed text-gray-500">
                                        {item.description}
                                    </p>
                                )}
                            </div>

                            <div className="mt-3 flex items-center justify-between border-t border-gray-200/70 pt-2.5 text-[11px]">
                                <span className="text-gray-500">
                                    {item.subjects_count ?? 0} mapel
                                </span>
                                <div className="flex items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={() => openEdit(item)}
                                        className="font-semibold text-indigo-600 hover:text-indigo-800"
                                    >
                                        Edit
                                    </button>
                                    {(item.subjects_count ?? 0) === 0 && (
                                        <button
                                            type="button"
                                            onClick={() => handleDelete(item)}
                                            className="font-semibold text-rose-600 hover:text-rose-800"
                                        >
                                            Hapus
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <Modal show={showModal} onClose={() => setShowModal(false)} maxWidth="md">
                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <h3 className="text-base font-bold text-gray-900">
                        {editingType ? 'Edit Tipe Mata Pelajaran' : 'Tambah Tipe Mata Pelajaran'}
                    </h3>

                    <div>
                        <InputLabel htmlFor="st_name" value="Nama Tipe Mapel" />
                        <TextInput
                            id="st_name"
                            type="text"
                            className="mt-1 block w-full"
                            placeholder="Contoh: Lifeskill / Bahasa Asing / Wajib"
                            value={form.data.name}
                            onChange={(e) => form.setData('name', e.target.value)}
                            required
                        />
                        <InputError message={form.errors.name} className="mt-1" />
                    </div>

                    <div>
                        <InputLabel htmlFor="st_code" value="Kode Tipe (Opsional)" />
                        <TextInput
                            id="st_code"
                            type="text"
                            className="mt-1 block w-full font-mono text-xs"
                            placeholder="Otomatis dari nama jika dikosongkan"
                            value={form.data.code}
                            onChange={(e) => form.setData('code', e.target.value)}
                        />
                        <InputError message={form.errors.code} className="mt-1" />
                    </div>

                    <div>
                        <InputLabel htmlFor="st_desc" value="Deskripsi (Opsional)" />
                        <TextInput
                            id="st_desc"
                            type="text"
                            className="mt-1 block w-full"
                            placeholder="Keterangan singkat tipe mata pelajaran"
                            value={form.data.description}
                            onChange={(e) => form.setData('description', e.target.value)}
                        />
                        <InputError message={form.errors.description} className="mt-1" />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <InputLabel htmlFor="st_order" value="Urutan" />
                            <TextInput
                                id="st_order"
                                type="number"
                                min={0}
                                className="mt-1 block w-full"
                                value={form.data.order}
                                onChange={(e) => form.setData('order', parseInt(e.target.value, 10) || 0)}
                            />
                        </div>
                        <div className="flex items-end pb-2">
                            <label className="inline-flex items-center gap-2 text-xs font-medium text-gray-700">
                                <input
                                    type="checkbox"
                                    className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                                    checked={form.data.is_active}
                                    onChange={(e) => form.setData('is_active', e.target.checked)}
                                />
                                <span>Aktif</span>
                            </label>
                        </div>
                    </div>

                    <div className="flex justify-end gap-2 border-t border-gray-100 pt-3">
                        <SecondaryButton type="button" onClick={() => setShowModal(false)}>
                            Batal
                        </SecondaryButton>
                        <PrimaryButton disabled={form.processing}>
                            {editingType ? 'Simpan Perubahan' : 'Simpan'}
                        </PrimaryButton>
                    </div>
                </form>
            </Modal>
        </div>
    );
}
