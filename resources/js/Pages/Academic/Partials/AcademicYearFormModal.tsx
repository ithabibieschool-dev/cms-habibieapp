import Checkbox from '@/Components/Checkbox';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import { AcademicYear } from '@/types';
import { useForm } from '@inertiajs/react';
import React, { FormEventHandler, useEffect } from 'react';

interface Props {
    show: boolean;
    onClose: () => void;
    editingYear: AcademicYear | null;
}

export default function AcademicYearFormModal({
    show,
    onClose,
    editingYear,
}: Props) {
    const form = useForm({
        name: '',
        start_date: '',
        end_date: '',
        is_active: false,
    });

    useEffect(() => {
        if (show) {
            if (editingYear) {
                form.setData({
                    name: editingYear.name,
                    start_date: editingYear.start_date ? editingYear.start_date.substring(0, 10) : '',
                    end_date: editingYear.end_date ? editingYear.end_date.substring(0, 10) : '',
                    is_active: editingYear.is_active,
                });
            } else {
                form.reset();
                form.setData({
                    name: '',
                    start_date: '',
                    end_date: '',
                    is_active: false,
                });
            }
            form.clearErrors();
        }
    }, [show, editingYear]);

    const handleSubmit: FormEventHandler = (e) => {
        e.preventDefault();
        if (editingYear) {
            form.put(route('academic.years.update', editingYear.id), {
                preserveScroll: true,
                onSuccess: () => {
                    onClose();
                },
            });
        } else {
            form.post(route('academic.years.store'), {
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
                        {editingYear ? 'Edit Tahun Ajaran' : 'Tambah Tahun Ajaran Baru'}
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
                    <div>
                        <InputLabel htmlFor="year_name" value="Nama Tahun Ajaran *" />
                        <TextInput
                            id="year_name"
                            type="text"
                            className="mt-1 block w-full text-xs"
                            value={form.data.name}
                            onChange={(e) => form.setData('name', e.target.value)}
                            placeholder="Contoh: 2026/2027"
                            required
                        />
                        <InputError message={form.errors.name} className="mt-1 text-xs" />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <InputLabel htmlFor="start_date" value="Tanggal Mulai *" />
                            <TextInput
                                id="start_date"
                                type="date"
                                className="mt-1 block w-full text-xs"
                                value={form.data.start_date}
                                onChange={(e) => form.setData('start_date', e.target.value)}
                                required
                            />
                            <InputError message={form.errors.start_date} className="mt-1 text-xs" />
                        </div>
                        <div>
                            <InputLabel htmlFor="end_date" value="Tanggal Selesai *" />
                            <TextInput
                                id="end_date"
                                type="date"
                                className="mt-1 block w-full text-xs"
                                value={form.data.end_date}
                                onChange={(e) => form.setData('end_date', e.target.value)}
                                required
                            />
                            <InputError message={form.errors.end_date} className="mt-1 text-xs" />
                        </div>
                    </div>

                    <div className="flex items-center gap-2 pt-2">
                        <Checkbox
                            id="is_active"
                            checked={form.data.is_active}
                            onChange={(e) => form.setData('is_active', e.target.checked)}
                        />
                        <InputLabel
                            htmlFor="is_active"
                            value={editingYear ? 'Status Aktif Berjalan' : 'Jadikan Sebagai Tahun Ajaran Aktif Saat Ini'}
                        />
                    </div>
                </div>

                <div className="mt-6 flex items-center justify-end gap-3 pt-3 border-t border-gray-100">
                    <SecondaryButton type="button" onClick={onClose}>
                        Batal
                    </SecondaryButton>
                    <PrimaryButton type="submit" disabled={form.processing}>
                        {editingYear ? 'Perbarui Tahun Ajaran' : 'Simpan Tahun Ajaran'}
                    </PrimaryButton>
                </div>
            </form>
        </Modal>
    );
}
