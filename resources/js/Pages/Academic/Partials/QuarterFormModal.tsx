import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import { AcademicQuarter } from '@/types';
import { useForm } from '@inertiajs/react';
import React, { FormEventHandler, useEffect } from 'react';

interface Props {
    show: boolean;
    onClose: () => void;
    editingQuarter: AcademicQuarter | null;
}

export default function QuarterFormModal({
    show,
    onClose,
    editingQuarter,
}: Props) {
    const form = useForm({
        name: '',
        start_date: '',
        end_date: '',
    });

    useEffect(() => {
        if (show && editingQuarter) {
            form.setData({
                name: editingQuarter.name,
                start_date: editingQuarter.start_date ? editingQuarter.start_date.substring(0, 10) : '',
                end_date: editingQuarter.end_date ? editingQuarter.end_date.substring(0, 10) : '',
            });
            form.clearErrors();
        }
    }, [show, editingQuarter]);

    if (!editingQuarter) return null;

    const handleSubmit: FormEventHandler = (e) => {
        e.preventDefault();
        form.put(route('academic.quarters.update', editingQuarter.id), {
            preserveScroll: true,
            onSuccess: () => {
                onClose();
            },
        });
    };

    return (
        <Modal show={show} onClose={onClose} maxWidth="sm">
            <form onSubmit={handleSubmit} className="p-6">
                <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                    <h3 className="text-base font-bold text-gray-900">
                        Edit Data Quarter ({editingQuarter.name})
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
                        <InputLabel htmlFor="qtr_name" value="Nama Quarter *" />
                        <TextInput
                            id="qtr_name"
                            type="text"
                            className="mt-1 block w-full text-xs"
                            value={form.data.name}
                            onChange={(e) => form.setData('name', e.target.value)}
                            required
                        />
                        <InputError message={form.errors.name} className="mt-1 text-xs" />
                    </div>

                    <div>
                        <InputLabel htmlFor="qtr_start_date" value="Tanggal Mulai Pelaksanaan" />
                        <TextInput
                            id="qtr_start_date"
                            type="date"
                            className="mt-1 block w-full text-xs"
                            value={form.data.start_date}
                            onChange={(e) => form.setData('start_date', e.target.value)}
                        />
                        <InputError message={form.errors.start_date} className="mt-1 text-xs" />
                    </div>

                    <div>
                        <InputLabel htmlFor="qtr_end_date" value="Tanggal Selesai Pelaksanaan" />
                        <TextInput
                            id="qtr_end_date"
                            type="date"
                            className="mt-1 block w-full text-xs"
                            value={form.data.end_date}
                            onChange={(e) => form.setData('end_date', e.target.value)}
                        />
                        <InputError message={form.errors.end_date} className="mt-1 text-xs" />
                    </div>
                </div>

                <div className="mt-6 flex items-center justify-end gap-3 border-t border-gray-100 pt-4">
                    <SecondaryButton type="button" onClick={onClose} disabled={form.processing}>
                        Batal
                    </SecondaryButton>
                    <PrimaryButton disabled={form.processing}>
                        {form.processing ? 'Menyimpan...' : 'Simpan Quarter'}
                    </PrimaryButton>
                </div>
            </form>
        </Modal>
    );
}
