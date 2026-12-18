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
    user: UserItem | null;
    onClose: () => void;
}

export default function UserResetPasswordModal({ show, user, onClose }: Props) {
    const form = useForm({
        password: '',
    });

    useEffect(() => {
        if (show) {
            form.reset();
            form.clearErrors();
        }
    }, [show]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!user) return;
        form.patch(route('users.reset-password', user.id), {
            onSuccess: () => onClose(),
        });
    };

    return (
        <Modal show={show} onClose={onClose} maxWidth="sm">
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
                    Atur Ulang Kata Sandi
                </h3>
                <p className="text-xs text-slate-500">
                    Masukkan kata sandi baru untuk akun <strong className="text-slate-800">{user?.name}</strong> (
                    {user?.email}).
                </p>

                <div>
                    <InputLabel htmlFor="user_reset_new_password" value="Kata Sandi Baru" />
                    <TextInput
                        id="user_reset_new_password"
                        type="password"
                        value={form.data.password}
                        onChange={(e) => form.setData('password', e.target.value)}
                        className="mt-1 block w-full text-xs"
                        placeholder="Minimal 8 karakter baru"
                        required
                    />
                    <InputError message={form.errors.password} className="mt-1" />
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                    <SecondaryButton type="button" onClick={onClose} className="text-xs">
                        Batal
                    </SecondaryButton>
                    <PrimaryButton
                        type="submit"
                        disabled={form.processing}
                        className="text-xs bg-amber-600 hover:bg-amber-700"
                    >
                        {form.processing ? 'Memproses...' : 'Simpan Sandi Baru'}
                    </PrimaryButton>
                </div>
            </form>
        </Modal>
    );
}
