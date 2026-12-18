import Checkbox from '@/Components/Checkbox';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import { Employee } from '@/types';
import { useForm } from '@inertiajs/react';
import React, { FormEventHandler, useEffect } from 'react';

interface EmployeeEditModalProps {
    show: boolean;
    onClose: () => void;
    employee: Employee;
}

export default function EmployeeEditModal({ show, onClose, employee }: EmployeeEditModalProps) {
    const {
        data: editData,
        setData: setEditData,
        put: putEdit,
        processing: editProcessing,
        errors: editErrors,
    } = useForm({
        nip: employee.nip || '',
        nuptk: employee.nuptk || '',
        nik: employee.nik || '',
        name: employee.name || '',
        gender: employee.gender || 'L',
        type: employee.type || 'guru',
        employment_status: employee.employment_status || 'tetap',
        phone: employee.phone || '',
        email: employee.email || '',
        address: employee.address || '',
        join_date: employee.join_date ? employee.join_date.substring(0, 10) : '',
        is_active: employee.is_active ?? true,
        create_user_account: false,
        subject_ids: employee.subjects ? employee.subjects.map((s) => s.id) : [],
    });

    useEffect(() => {
        if (show) {
            setEditData({
                nip: employee.nip || '',
                nuptk: employee.nuptk || '',
                nik: employee.nik || '',
                name: employee.name || '',
                gender: employee.gender || 'L',
                type: employee.type || 'guru',
                employment_status: employee.employment_status || 'tetap',
                phone: employee.phone || '',
                email: employee.email || '',
                address: employee.address || '',
                join_date: employee.join_date ? employee.join_date.substring(0, 10) : '',
                is_active: employee.is_active ?? true,
                create_user_account: false,
                subject_ids: employee.subjects ? employee.subjects.map((s) => s.id) : [],
            });
        }
    }, [show, employee]);

    const handleEditSubmit: FormEventHandler = (e) => {
        e.preventDefault();
        putEdit(route('employees.update', employee.id), {
            onSuccess: () => onClose(),
        });
    };

    return (
        <Modal show={show} onClose={onClose} maxWidth="2xl">
            <form onSubmit={handleEditSubmit} className="p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                    <h3 className="text-base font-bold text-gray-900">
                        Edit Data Pegawai: {employee.name}
                    </h3>
                    <button
                        type="button"
                        onClick={onClose}
                        className="text-gray-400 hover:text-gray-600"
                    >
                        ✕
                    </button>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                        <InputLabel htmlFor="edit_name" value="Nama Lengkap *" />
                        <TextInput
                            id="edit_name"
                            type="text"
                            className="mt-1 block w-full text-xs"
                            value={editData.name}
                            onChange={(e) => setEditData('name', e.target.value)}
                            required
                        />
                        <InputError message={editErrors.name} className="mt-1" />
                    </div>

                    <div>
                        <InputLabel htmlFor="edit_type" value="Jenis Pegawai *" />
                        <select
                            id="edit_type"
                            className="mt-1 block w-full rounded-md border-gray-300 text-xs shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                            value={editData.type}
                            onChange={(e) => setEditData('type', e.target.value as any)}
                        >
                            <option value="guru">Guru & Pendidik</option>
                            <option value="staf">Staf Karyawan</option>
                            <option value="kepala_sekolah">Kepala Sekolah</option>
                            <option value="konselor_bk">Konselor BK</option>
                        </select>
                    </div>

                    <div>
                        <InputLabel htmlFor="edit_nip" value="NIP" />
                        <TextInput
                            id="edit_nip"
                            type="text"
                            className="mt-1 block w-full text-xs font-mono"
                            value={editData.nip}
                            onChange={(e) => setEditData('nip', e.target.value)}
                        />
                    </div>

                    <div>
                        <InputLabel htmlFor="edit_nuptk" value="NUPTK" />
                        <TextInput
                            id="edit_nuptk"
                            type="text"
                            className="mt-1 block w-full text-xs font-mono"
                            value={editData.nuptk}
                            onChange={(e) => setEditData('nuptk', e.target.value)}
                        />
                    </div>

                    <div>
                        <InputLabel htmlFor="edit_email" value="Email Kontak" />
                        <TextInput
                            id="edit_email"
                            type="email"
                            className="mt-1 block w-full text-xs"
                            value={editData.email}
                            onChange={(e) => setEditData('email', e.target.value)}
                        />
                        <InputError message={editErrors.email} className="mt-1" />
                    </div>

                    <div>
                        <InputLabel htmlFor="edit_phone" value="No. Telepon / WhatsApp" />
                        <TextInput
                            id="edit_phone"
                            type="text"
                            className="mt-1 block w-full text-xs"
                            value={editData.phone}
                            onChange={(e) => setEditData('phone', e.target.value)}
                        />
                    </div>

                    <div>
                        <InputLabel htmlFor="edit_employment_status" value="Status Kepegawaian" />
                        <select
                            id="edit_employment_status"
                            className="mt-1 block w-full rounded-md border-gray-300 text-xs shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                            value={editData.employment_status}
                            onChange={(e) => setEditData('employment_status', e.target.value as any)}
                        >
                            <option value="tetap">Tetap</option>
                            <option value="kontrak">Kontrak</option>
                            <option value="honorer">Honorer</option>
                        </select>
                    </div>

                    <div>
                        <InputLabel htmlFor="edit_gender" value="Jenis Kelamin" />
                        <select
                            id="edit_gender"
                            className="mt-1 block w-full rounded-md border-gray-300 text-xs shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                            value={editData.gender}
                            onChange={(e) => setEditData('gender', e.target.value as any)}
                        >
                            <option value="L">Laki-laki</option>
                            <option value="P">Perempuan</option>
                        </select>
                    </div>
                </div>

                <div>
                    <InputLabel htmlFor="edit_address" value="Alamat Lengkap" />
                    <textarea
                        id="edit_address"
                        rows={2}
                        className="mt-1 block w-full rounded-md border-gray-300 text-xs shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                        value={editData.address}
                        onChange={(e) => setEditData('address', e.target.value)}
                    />
                </div>

                <div className="flex items-center gap-2 pt-2">
                    <Checkbox
                        id="edit_is_active"
                        checked={editData.is_active}
                        onChange={(e) => setEditData('is_active', e.target.checked)}
                    />
                    <label htmlFor="edit_is_active" className="text-xs font-semibold text-gray-700">
                        Pegawai ini berstatus aktif
                    </label>
                </div>

                <div className="flex justify-end gap-2 border-t border-gray-100 pt-4">
                    <SecondaryButton type="button" onClick={onClose}>
                        Batal
                    </SecondaryButton>
                    <PrimaryButton type="submit" disabled={editProcessing}>
                        {editProcessing ? 'Menyimpan...' : 'Simpan Perubahan'}
                    </PrimaryButton>
                </div>
            </form>
        </Modal>
    );
}
