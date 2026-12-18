import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import { Semester } from '@/types';
import { useForm } from '@inertiajs/react';
import React, { FormEventHandler, useEffect } from 'react';

interface Props {
    show: boolean;
    onClose: () => void;
    editingSemester: Semester | null;
}

export default function SemesterFormModal({
    show,
    onClose,
    editingSemester,
}: Props) {
    const form = useForm({
        name: '',
        start_date: '',
        end_date: '',
    });

    useEffect(() => {
        if (show && editingSemester) {
            form.setData({
                name: editingSemester.name,
                start_date: editingSemester.start_date ? editingSemester.start_date.substring(0, 10) : '',
                end_date: editingSemester.end_date ? editingSemester.end_date.substring(0, 10) : '',
            });
            form.clearErrors();
        }
    }, [show, editingSemester]);

    if (!editingSemester) return null;

    const handleSubmit: FormEventHandler = (e) => {
        e.preventDefault();
        form.put(route('academic.semesters.update', editingSemester.id), {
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
                        Edit Data Semester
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
                        <InputLabel htmlFor="sem_name" value="Nama Semester *" />
                        <TextInput
                            id="sem_name"
                            type="text"
                            className="mt-1 block w-full text-xs"
                            value={form.data.name}
                            onChange={(e) => form.setData('name', e.target.value)}
                            required
                        />
                        <InputError message={form.errors.name} className="mt-1 text-xs" />
                    </div>

                    <div>
                        <InputLabel htmlFor="sem_start_date" value="Tanggal Mulai Pelaksanaan" />
                        <TextInput
                            id="sem_start_date"
                            type="date"
                            className="mt-1 block w-full text-xs"
                            value={form.data.start_date}
                            onChange={(e) => form.setData('start_date', e.target.value)}
                        />
                        <InputError message={form.errors.start_date} className="mt-1 text-xs" />
                    </div>

                    <div>
                        <InputLabel htmlFor="sem_end_date" value="Tanggal Selesai Pelaksanaan" />
                        <TextInput
                            id="sem_end_date"
                            type="date"
                            className="mt-1 block w-full text-xs"
                            value={form.data.end_date}
                            onChange={(e) => form.setData('end_date', e.target.value)}
                        />
                        <InputError message={form.errors.end_date} className="mt-1 text-xs" />
                    </div>
                </div>

                <div className="mt-6 flex items-center justify-end gap-3 pt-3 border-t border-gray-100">
                    <SecondaryButton type="button" onClick={onClose}>
                        Batal
                    </SecondaryButton>
                    <PrimaryButton type="submit" disabled={form.processing}>
                        Simpan Perubahan
                    </PrimaryButton>
                </div>
            </form>
        </Modal>
    );
}
