import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import { UserItem } from '@/types';
import { useForm } from '@inertiajs/react';
import React, { useEffect } from 'react';

interface Props {
    show: boolean;
    editingUser: UserItem | null;
    roles: string[];
    onClose: () => void;
}

export default function UserFormModal({ show, editingUser, roles, onClose }: Props) {
    const form = useForm({
        name: '',
        email: '',
        password: '',
        role: roles[0] || 'Guru',
    });

    useEffect(() => {
        if (show) {
            form.clearErrors();
            if (editingUser) {
                form.setData({
                    name: editingUser.name,
                    email: editingUser.email,
                    password: '',
                    role: editingUser.roles && editingUser.roles.length > 0 ? editingUser.roles[0].name : roles[0] || 'Guru',
                });
            } else {
                form.reset();
                form.setData({
                    name: '',
                    email: '',
                    password: '',
                    role: roles[0] || 'Guru',
                });
            }
        }
    }, [show, editingUser]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (editingUser) {
            form.put(route('users.update', editingUser.id), {
                onSuccess: () => onClose(),
            });
        } else {
            form.post(route('users.store'), {
                onSuccess: () => onClose(),
            });
        }
    };

    return (
        <Modal show={show} onClose={onClose} maxWidth="md">
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
                    {editingUser ? 'Ubah Data Pengguna' : 'Tambah Pengguna Baru'}
                </h3>

                <div>
                    <InputLabel htmlFor="user_modal_name" value="Nama Lengkap" />
                    <TextInput
                        id="user_modal_name"
                        type="text"
                        value={form.data.name}
                        onChange={(e) => form.setData('name', e.target.value)}
                        className="mt-1 block w-full text-xs"
                        placeholder="Contoh: Muhammad Budi Pratama"
                        required
                    />
                    <InputError message={form.errors.name} className="mt-1" />
                </div>

                <div>
                    <InputLabel htmlFor="user_modal_email" value="Alamat Email" />
                    <TextInput
                        id="user_modal_email"
                        type="email"
                        value={form.data.email}
                        onChange={(e) => form.setData('email', e.target.value)}
                        className="mt-1 block w-full text-xs"
                        placeholder="budi@sekolah.sch.id"
                        required
                    />
                    <InputError message={form.errors.email} className="mt-1" />
                </div>

                {!editingUser && (
                    <div>
                        <InputLabel htmlFor="user_modal_password" value="Kata Sandi Awal" />
                        <TextInput
                            id="user_modal_password"
                            type="password"
                            value={form.data.password}
                            onChange={(e) => form.setData('password', e.target.value)}
                            className="mt-1 block w-full text-xs"
                            placeholder="Minimal 8 karakter"
                            required
                        />
                        <InputError message={form.errors.password} className="mt-1" />
                    </div>
                )}

                <div>
                    <InputLabel htmlFor="user_modal_role" value="Peran Akses (Role)" />
                    <select
                        id="user_modal_role"
                        value={form.data.role}
                        onChange={(e) => form.setData('role', e.target.value)}
                        className="mt-1 block w-full text-xs rounded-xl border-slate-200 focus:border-indigo-500 focus:ring-indigo-500 shadow-2xs"
                        required
                    >
                        {roles.map((r) => (
                            <option key={r} value={r}>
                                {r}
                            </option>
                        ))}
                    </select>
                    <InputError message={form.errors.role} className="mt-1" />
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                    <SecondaryButton type="button" onClick={onClose} className="text-xs">
                        Batal
                    </SecondaryButton>
                    <PrimaryButton type="submit" disabled={form.processing} className="text-xs">
                        {form.processing ? 'Menyimpan...' : 'Simpan Pengguna'}
                    </PrimaryButton>
                </div>
            </form>
        </Modal>
    );
}
